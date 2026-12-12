import { db } from '../../lib/supabase'
import { flush, send } from '../saved'
import type { Flashcard, Lesson, Material, QuizQuestion } from '../types'
import type { Language } from '../language'
import { isSample } from './sample-id'

export type Progress = { lesson_id: string; tried_at: string | null; lived_at: string | null; quiz_score: number | null; completed_at: string | null }
export type Asked = {
  id: string
  question: string
  answer: string
  refused: boolean
  sent_at: string | null
  reply: string | null
  created_at: string
  cited_lesson_ids: string[]
}
export type ReviewCard = Omit<Flashcard, 'position'> & { lesson_id: string; box: number; due_at: string | null }
type LessonItem = { id: string; title: string; summary: string; position: number; quiz_questions?: { count: number }[] }
export type StudentClass = {
  id: string
  name: string
  lessons: LessonItem[]
  progress: Progress[]
  links: Material[]
  asked: Asked[]
  cards: ReviewCard[]
}

export type StudentLesson = Omit<Lesson, 'status' | 'material_id'> & {
  quiz_questions: QuizQuestion[]
  lesson_progress: Progress[]
  lesson_answers: { try_answer: string | null; reflection: string | null }[]
}

const progressColumns = 'lesson_id, tried_at, lived_at, quiz_score, completed_at'

/** Everything the class page needs, in one go, so it can also open without network. */
export async function loadClass(classId: string): Promise<{ data: StudentClass | null; error: unknown }> {
  if (isSample(classId)) return { data: (await import('./sample')).sampleStudentClass(), error: null }
  await flush() // So the answer includes what was still waiting on this phone.
  const [cls, lessons, progress, links, asked, cards] = await Promise.all([
    db().from('classes').select('id, name').eq('id', classId).single(),
    db().from('lessons').select('id, title, summary, position, quiz_questions(count)').eq('class_id', classId).eq('status', 'published').order('position'),
    db().from('lesson_progress').select(progressColumns).eq('class_id', classId),
    db().rpc('class_links', { p_class_id: classId }),
    db()
      .from('question_log')
      .select('id, question, answer, refused, sent_at, reply, created_at, cited_lesson_ids')
      .eq('class_id', classId)
      .order('created_at', { ascending: false })
      .limit(20),
    db().from('flashcards').select('id, lesson_id, front, back, kind, card_reviews(box, due_at), lessons!inner(class_id)').eq('lessons.class_id', classId).order('position'),
  ])
  const error = [cls, lessons, progress, links, asked, cards].find((r) => r.error)?.error
  if (error || !cls.data) return { data: null, error: error ?? 'missing' }
  type RawCard = Omit<ReviewCard, 'box' | 'due_at'> & { card_reviews: { box: number; due_at: string }[] }
  return {
    error: null,
    data: {
      ...(cls.data as { id: string; name: string }),
      lessons: lessons.data as LessonItem[],
      progress: progress.data as Progress[],
      links: links.data as Material[],
      asked: asked.data as Asked[],
      cards: (cards.data as unknown as RawCard[]).map(({ id, lesson_id, front, back, kind, card_reviews: [review] }) => ({
        id, lesson_id, front, back, kind, box: review?.box ?? 0, due_at: review?.due_at ?? null,
      })),
    },
  }
}

export async function loadLesson(lessonId: string): Promise<{ data: StudentLesson | null; error: unknown }> {
  if (isSample(lessonId)) {
    const lesson = (await import('./sample')).sampleLesson(lessonId)
    return { data: lesson, error: lesson ? null : 'missing' }
  }
  await flush()
  return db()
    .from('lessons')
    .select(
      `id, class_id, title, summary, position, layers, verses, translations,
       quiz_questions(id, position, prompt, options, correct_index, explanation),
       lesson_progress(${progressColumns}), lesson_answers(try_answer, reflection)`,
    )
    .eq('id', lessonId)
    .single()
    .then(({ data, error }) => {
      const lesson = data as unknown as StudentLesson | null
      lesson?.quiz_questions.sort((a, b) => a.position - b.position)
      return { data: lesson, error }
    })
}

export const saveProgress = (lesson: { id: string; class_id: string }, values: Partial<Progress>) =>
  send('lesson_progress', { lesson_id: lesson.id, class_id: lesson.class_id, ...values }, 'lesson_id,student_id')

/** The same rule as the database: the try it box was used and the quiz was done. */
export function withProgress(old: Progress | undefined, lessonId: string, values: Partial<Progress>): Progress {
  const next = { tried_at: null, lived_at: null, quiz_score: null, completed_at: null, ...old, ...values, lesson_id: lessonId }
  next.quiz_score = old?.quiz_score != null && values.quiz_score != null ? Math.max(old.quiz_score, values.quiz_score) : next.quiz_score
  if (next.tried_at && next.quiz_score != null) next.completed_at ??= new Date().toISOString()
  return next
}

/* Memory cards: each time you know one it waits longer, 1, 2, 4, 7, then 14 days. */
const DAYS = [1, 2, 4, 7, 14]
const MOST_A_DAY = 10

/** Cards from lessons you have practised that are new or have waited long enough. */
export const practised = (cls: StudentClass) => new Set(cls.progress.filter((p) => p.quiz_score !== null).map((p) => p.lesson_id))

export function allDue(cls: StudentClass, now: number) {
  const done = practised(cls)
  return cls.cards.filter((c) => done.has(c.lesson_id) && (!c.due_at || Date.parse(c.due_at) <= now))
}
export const cardsDue = (cls: StudentClass, now: number) => allDue(cls, now).slice(0, MOST_A_DAY)

export function reviewCard(card: ReviewCard, known: boolean): ReviewCard {
  const box = known ? Math.min(card.box + 1, DAYS.length) : 1
  const now = Date.now()
  const due_at = new Date(now + DAYS[box - 1]! * 86_400_000).toISOString()
  void send('card_reviews', { card_id: card.id, box, due_at, last_reviewed_at: new Date(now).toISOString() }, 'card_id,student_id')
  return { ...card, box, due_at }
}

type Spoken = 'plain' | 'example' | 'try_it' | 'live_it'

/** One part of the lesson in the chosen language, or in English when that part is not ready. */
export function partIn(lesson: StudentLesson, part: Spoken, language: Language) {
  const translation = language === 'en' ? null : lesson.translations[language === 'yo' ? 'yoruba' : 'pidgin']?.[part]
  return translation ? { text: translation, language } : { text: lesson.layers[part] ?? '', language: 'en' as Language }
}
