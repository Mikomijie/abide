import { z } from 'zod'
import { answerSchema, askPrompt, CARE, CARE_NOT_TOLD, judge, REFUSAL, soundsLikeDanger, type Answer, type Source } from '../server/ask.js'
import { Problem, route } from '../server/http.js'
import { askModel } from '../server/openrouter.js'

/*
 * POST /api/ask, for students: a question in, an answer from their own class's
 * published lessons out, or a kind refusal. In this order:
 *   1. Words that sound like danger: a gentle reply, and the facilitator is told.
 *   2. An answer already saved for this class: no AI request.
 *   3. The model, with only this class's published lessons, then checked again.
 */
const body = z.object({
  class_id: z.uuid(),
  lesson_id: z.uuid().nullable().default(null),
  session_id: z.uuid().nullable().default(null),
  question: z.string().trim().min(3).max(600),
})

type LessonRow = { id: string; title: string; summary: string; layers: Record<string, unknown>; verses: string[] }

/** The most text sent with one question, so many lessons still fit. */
const MAX_SOURCES = 24_000

function toSource(l: LessonRow): Source {
  const part = (key: string) => (typeof l.layers[key] === 'string' ? (l.layers[key] as string) : '')
  const quoted = Object.entries((l.layers.verse_texts ?? {}) as Record<string, string>).map(([ref, text]) => `${ref}: ${text}`)
  const verses = quoted.length ? quoted.join('\n') : l.verses.join(', ')
  return {
    id: l.id,
    title: l.title,
    text: [l.summary, part('plain'), part('example'), part('live_it'), part('remember'), verses].filter(Boolean).join('\n'),
  }
}

export const POST = route(4_000, async (input, caller) => {
  const parsed = body.safeParse(input)
  if (!parsed.success) throw new Problem('bad_request', 400)
  const { class_id, question, session_id } = parsed.data
  const { db, userId } = caller

  // Row Level Security already limits both. Asking for the membership makes a stranger's request a plain "not found".
  const [member, lessons] = await Promise.all([
    db.from('class_members').select('class_id').eq('class_id', class_id).eq('student_id', userId).maybeSingle(),
    db.from('lessons').select('id, title, summary, layers, verses').eq('class_id', class_id).eq('status', 'published').order('position'),
  ])
  if (member.error || lessons.error) throw new Problem('failed', 500)
  if (!member.data) throw new Problem('not_found', 404)
  const rows = lessons.data as LessonRow[]
  const lesson_id = rows.some((l) => l.id === parsed.data.lesson_id) ? parsed.data.lesson_id : null

  // On a session screen the only source is that session's notes. Row Level Security lets students see active ones only.
  let session: { id: string; title: string; notes_text: string } | null = null
  if (session_id) {
    const found = await db.from('sessions').select('id, title, notes_text').eq('id', session_id).eq('class_id', class_id).maybeSingle()
    if (found.error) throw new Problem('failed', 500)
    if (!found.data) throw new Problem('not_found', 404)
    session = found.data as { id: string; title: string; notes_text: string }
  }

  async function decideFromSession({ id, title, notes_text }: NonNullable<typeof session>): Promise<Answer> {
    const { data: saved } = await db.rpc('saved_session_answer', { p_session_id: id, p_question: question })
    const found = (saved as { answer: string; refused: boolean; needs_care: boolean }[] | null)?.[0]
    if (found) return { answer: found.answer, cited: [], refused: found.refused, needsCare: found.needs_care }

    if (!notes_text.trim()) return { answer: REFUSAL, cited: [], refused: true, needsCare: false }
    const sources = [{ id, title, text: notes_text.slice(0, MAX_SOURCES) }]
    const reply = await askModel({ caller, kind: 'ask', ...askPrompt(question, sources), schema: answerSchema, maxTokens: 1500 })
    // The session is not a lesson, so it is recorded as the session, not as a cited lesson.
    return { ...judge(reply, sources), cited: [] }
  }

  async function decide(): Promise<Answer> {
    if (soundsLikeDanger(question)) return { answer: CARE, cited: [], refused: true, needsCare: true }
    if (session) return decideFromSession(session)

    const { data: saved } = await db.rpc('saved_answer', { p_class_id: class_id, p_question: question })
    const found = (saved as { answer: string; cited_lesson_ids: string[]; refused: boolean; needs_care: boolean }[] | null)?.[0]
    if (found) return { answer: found.answer, cited: found.cited_lesson_ids, refused: found.refused, needsCare: found.needs_care }

    if (!rows.length) return { answer: REFUSAL, cited: [], refused: true, needsCare: false }
    // The lesson they are reading goes first, so it is never the one left out.
    const ordered = [...rows].sort((a, b) => Number(b.id === lesson_id) - Number(a.id === lesson_id)).map(toSource)
    let size = 0
    const sources = ordered.filter((s) => (size += s.text.length) <= MAX_SOURCES)
    const reply = await askModel({ caller, kind: 'ask', ...askPrompt(question, sources), schema: answerSchema, maxTokens: 1500 })
    return judge(reply, sources)
  }

  const result = await decide()
  const { data: row, error } = await db
    .from('question_log')
    .insert({
      class_id,
      lesson_id,
      question,
      answer: result.answer,
      cited_lesson_ids: result.cited,
      refused: result.refused,
      needs_care: result.needsCare,
      // Left out for lessons, so they keep working before the sessions update is run.
      ...(session && { session_id: session.id }),
    })
    .select('id')
    .single()
  await db.from('activity').insert({ class_id, type: 'question' })

  return {
    id: (row?.id as string | undefined) ?? null,
    answer: error && result.needsCare ? CARE_NOT_TOLD : result.answer,
    refused: result.refused,
    needs_care: result.needsCare,
    sources: session
      ? result.refused
        ? []
        : [{ id: session.id, title: session.title, session: true }]
      : rows.filter((l) => result.cited.includes(l.id)).map(({ id, title }) => ({ id, title })),
  }
})
