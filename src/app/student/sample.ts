import { kjv, lessons } from '../../../supabase/demo/lessons.mjs'
import { questions } from '../../../supabase/demo/people.mjs'
import type { StudentClass, StudentLesson } from './data'
import { SAMPLE, sampleClass } from './sample-id'

/*
 * Built from the same words as the demo seed, and loaded only when someone
 * opens the sample. Nothing here is read from or written to the database.
 */
const idOf = (key: string) => `${SAMPLE}-${key}`
const verseTexts = (refs: string[]) => Object.fromEntries(refs.map((ref) => [ref, kjv[ref] ?? '']))

export const sampleStudentClass = (): StudentClass => ({
  id: SAMPLE,
  name: sampleClass.name,
  lessons: lessons.map((l, i) => ({ id: idOf(l.key), title: l.title, summary: l.summary, position: i + 1, quiz_questions: [{ count: l.quiz.length }] })),
  progress: [],
  links: [],
  asked: [],
  cards: [],
})

export function sampleLesson(lessonId: string): StudentLesson | null {
  const at = lessons.findIndex((l) => idOf(l.key) === lessonId)
  const l = lessons[at]
  if (!l) return null
  return {
    id: lessonId,
    class_id: SAMPLE,
    title: l.title,
    summary: l.summary,
    position: at + 1,
    layers: { ...l.layers, verse_texts: verseTexts(l.verses) },
    verses: l.verses,
    translations: { pidgin: l.pidgin, yoruba: l.yoruba },
    quiz_questions: l.quiz.map((q, n) => ({ ...q, id: `${lessonId}-${n}`, position: n + 1 })),
    lesson_progress: [],
    lesson_answers: [],
  }
}

const plain = (s: string) => s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim()

/** Suggested questions that have a saved answer. */
export const sampleChips = (lessonId?: string) =>
  questions
    .filter((q) => q.cites && (!lessonId || q.cites.some((c) => idOf(c) === lessonId)))
    .slice(0, 3)
    .map((q) => q.q)

/** A saved answer, or the kind refusal. No AI, and nothing is kept. */
export function sampleAnswer(question: string) {
  const found = questions.find((q) => plain(q.q) === plain(question))
  const sources = (found?.cites ?? []).flatMap((key) => {
    const l = lessons.find((x) => x.key === key)
    return l ? [{ id: idOf(key), title: l.title }] : []
  })
  return {
    id: null,
    answer: found?.a ?? 'The sample lessons do not cover this yet, and Abide only answers from what a leader has taught. Ask your facilitator.',
    refused: !sources.length,
    needs_care: false,
    sources,
  }
}
