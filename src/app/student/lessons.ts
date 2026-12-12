import { getSaved } from '../saved'
import type { Progress, StudentClass } from './data'

export const LAYERS = 5

/** Where the reader is inside a lesson, kept on the phone. 0 when not started. */
export const savedLayer = (lessonId: string) => getSaved<number>(`layer:${lessonId}`)

export type LessonState = {
  lesson: StudentClass['lessons'][number]
  progress: Progress | undefined
  done: boolean
  started: boolean
  layer: number
  line: string
}

export function lessonStates(cls: StudentClass): LessonState[] {
  const progress = new Map(cls.progress.map((p) => [p.lesson_id, p]))
  return cls.lessons.map((lesson) => {
    const p = progress.get(lesson.id)
    const done = Boolean(p?.completed_at)
    const layer = savedLayer(lesson.id) ?? 0
    const started = !done && Boolean(p)
    const questions = lesson.quiz_questions?.[0]?.count
    const score = done && p?.quiz_score != null && questions ? `, score ${Math.round((100 * p.quiz_score) / questions)}%` : ''
    const line = done ? `Completed${score}` : started ? `Layer ${layer + 1} of ${LAYERS}, in progress` : 'Ready to start'
    return { lesson, progress: p, done, started, layer, line }
  })
}
