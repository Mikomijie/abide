import { z } from 'zod'
import { Problem, route, type Caller } from '../server/http.js'
import {
  acceptLesson,
  layerPrompt,
  LAYERS,
  layerSchema,
  lessonPrompt,
  lessonSchema,
  MAX_TEACHING,
  onlyTaughtVerses,
  toDraft,
  translatePrompt,
  translationSchema,
} from '../server/lesson.js'
import { askModel } from '../server/openrouter.js'

/*
 * POST /api/generate-lesson, for class leaders.
 *   lesson:    teaching in, a whole draft lesson saved. Already made? The saved one is returned.
 *   layer:     one part written again. Nothing is saved until the leader saves it.
 *   translate: one language for a lesson the leader has checked.
 */

const body = z.discriminatedUnion('action', [
  z.object({ action: z.literal('lesson'), material_id: z.uuid(), again: z.boolean().default(false) }),
  z.object({ action: z.literal('layer'), lesson_id: z.uuid(), layer: z.enum(LAYERS) }),
  z.object({ action: z.literal('translate'), lesson_id: z.uuid(), language: z.enum(['pidgin', 'yoruba']) }),
])

/** Only the class leader's own material, and only text of a sensible size. */
async function teachingOf({ db, userId }: Caller, materialId: string) {
  const { data } = await db
    .from('materials')
    .select('class_id, body_text, classes!materials_class_id_fkey!inner(owner)')
    .eq('id', materialId)
    .eq('classes.owner', userId)
    .maybeSingle()
  const teaching = data?.body_text?.trim()
  if (!data || !teaching) throw new Problem('not_found', 404)
  if (teaching.length > MAX_TEACHING) throw new Problem('too_long', 413)
  return { classId: data.class_id as string, teaching: teaching as string }
}

async function lessonOf({ db, userId }: Caller, lessonId: string) {
  const { data } = await db
    .from('lessons')
    .select('id, status, material_id, layers, translations, classes!lessons_class_id_fkey!inner(owner)')
    .eq('id', lessonId)
    .eq('classes.owner', userId)
    .maybeSingle()
  if (!data) throw new Problem('not_found', 404)
  return data as unknown as { id: string; status: string; material_id: string | null; layers: Record<string, string>; translations: Record<string, unknown> }
}

export const POST = route(4_000, async (input, caller) => {
  const parsed = body.safeParse(input)
  if (!parsed.success) throw new Problem('bad_request', 400)
  const request = parsed.data

  if (request.action === 'lesson') {
    const { classId, teaching } = await teachingOf(caller, request.material_id)
    if (!request.again) {
      const { data } = await caller.db.from('lessons').select('id').eq('material_id', request.material_id).limit(1)
      if (data?.[0]) return { lesson_id: data[0].id, saved: true }
    }
    const lesson = await askModel({
      caller,
      kind: 'lesson',
      ...lessonPrompt(teaching),
      schema: lessonSchema,
      accept: (value) => acceptLesson(value, teaching),
      maxTokens: 5000,
    })
    const { data, error } = await caller.db.rpc('save_lesson_draft', {
      p_class_id: classId,
      p_material_id: request.material_id,
      p_lesson: toDraft(lesson, teaching),
    })
    if (error) throw new Problem('failed', 500)
    return { lesson_id: data as string, saved: false }
  }

  const lesson = await lessonOf(caller, request.lesson_id)

  if (request.action === 'layer') {
    if (!lesson.material_id) throw new Problem('not_found', 404)
    const { teaching } = await teachingOf(caller, lesson.material_id)
    return askModel({
      caller,
      kind: 'lesson',
      ...layerPrompt(teaching, request.layer, lesson.layers[request.layer] ?? ''),
      schema: layerSchema,
      accept: (value) => onlyTaughtVerses(value, teaching),
      maxTokens: 1500,
    })
  }

  const { plain = '', example = '', try_it = '', live_it = '' } = lesson.layers
  const parts = { plain, example, try_it, live_it }
  if (!plain || !example || !try_it || !live_it) throw new Problem('bad_request', 400)
  const translation = await askModel({
    caller,
    kind: 'lesson',
    ...translatePrompt(parts, request.language),
    schema: translationSchema,
    maxTokens: 4000,
    effort: 'minimal',
  })
  // Kept at once for a draft, so a request is never wasted. A live lesson changes only when the leader saves.
  if (lesson.status === 'draft') {
    const translations = { ...lesson.translations, [request.language]: translation }
    await caller.db.from('lessons').update({ translations }).eq('id', lesson.id)
  }
  return { translation }
})
