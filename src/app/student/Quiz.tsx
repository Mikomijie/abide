import { useState } from 'react'
import { Tick } from '../../components/AppScreens'
import { ArrowIcon } from '../../components/Icons'
import { Bar } from '../cards'
import { AppLink } from '../router'
import { logActivity } from '../saved'
import { Focused } from '../Shell'
import { card, primary, secondary } from '../styles'
import { LoadError, Loading, PrimaryButton, TextButton } from '../ui'
import { useLoad } from '../useLoad'
import { loadLesson, saveProgress, withProgress, type StudentLesson } from './data'
import { NewLeaf } from './NewLeaf'

export function Quiz({ lessonId }: { lessonId: string }) {
  const { data: lesson, failed, reload, setData } = useLoad(`lesson:${lessonId}`, () => loadLesson(lessonId), { keep: true })
  const [round, setRound] = useState(0)
  if (!lesson)
    return (
      <Focused back={`/app/lesson/${lessonId}`} backLabel="Back to the lesson">
        {failed ? <LoadError what="the quiz" retry={reload} /> : <Loading label="Opening the quiz" />}
      </Focused>
    )

  function finish(score: number) {
    setData((old) => ({ ...old, lesson_progress: [withProgress(old.lesson_progress[0], old.id, { quiz_score: score })] }))
    void saveProgress(lesson!, { quiz_score: score })
    logActivity(lesson!.class_id, 'quiz')
  }
  return <Round key={round} lesson={lesson} onFinish={finish} again={() => setRound((n) => n + 1)} />
}

function Round({ lesson, onFinish, again }: { lesson: StudentLesson; onFinish: (score: number) => void; again: () => void }) {
  const [at, setAt] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const questions = lesson.quiz_questions
  const question = questions[at]
  const back = { back: `/app/lesson/${lesson.id}`, backLabel: lesson.title }

  if (!questions.length)
    return (
      <Focused {...back}>
        <p className="text-ink-muted">This lesson has no quiz yet.</p>
      </Focused>
    )
  if (!question)
    return (
      <Focused back="/app" backLabel="Back to Home">
        <Done lesson={lesson} score={score} again={again} />
      </Focused>
    )

  const right = picked === question.correct_index
  function next() {
    if (at + 1 === questions.length) onFinish(score)
    setPicked(null)
    setAt(at + 1)
  }
  function pick(i: number) {
    if (picked !== null) return
    setPicked(i)
    if (i === question!.correct_index) setScore(score + 1)
  }

  return (
    <Focused {...back} pill={`Question ${at + 1} of ${questions.length}`}>
      <Bar value={at / questions.length} label="How far through the quiz" />
      <section key={question.id} aria-labelledby="question" className="demo-panel is-entering mt-6">
        <h1 id="question" tabIndex={-1} ref={at > 0 ? (el) => el?.focus() : undefined} className="font-body text-xl font-semibold text-ink outline-none">
          {question.prompt}
        </h1>
        <div role="group" aria-labelledby="question" className="mt-5 grid gap-3">
          {question.options.map((option, i) => {
            const good = picked !== null && i === question.correct_index
            return (
              <button
                key={i}
                type="button"
                aria-disabled={picked !== null || undefined}
                onClick={() => pick(i)}
                className={`flex min-h-12 items-center justify-between gap-3 rounded-control border p-4 text-left font-medium text-ink ${
                  good ? 'border-sage bg-sage/12' : picked === i ? 'border-gold bg-gold/12' : `border-border bg-surface ${picked === null ? 'hover:border-primary' : ''}`
                }`}
              >
                {option}
                {good && (
                  <span className="flex shrink-0 text-sage-text">
                    <span className="sr-only">Right answer</span>
                    <Tick />
                  </span>
                )}
              </button>
            )
          })}
        </div>
        <div role="status">
          {picked !== null && (
            <p className={`demo-panel is-entering mt-5 ${card}`}>
              <span className="font-semibold">{right ? 'Yes.' : 'Not quite, and that is how we learn.'}</span> {question.explanation}
            </p>
          )}
        </div>
        {picked !== null && (
          <PrimaryButton type="button" onClick={next} className="mt-5 w-full" arrow>
            {at + 1 === questions.length ? 'Finish' : 'Next'}
          </PrimaryButton>
        )}
      </section>
    </Focused>
  )
}

function Done({ lesson, score, again }: { lesson: StudentLesson; score: number; again: () => void }) {
  const total = lesson.quiz_questions.length
  const complete = Boolean(lesson.lesson_progress[0]?.completed_at)
  return (
    <section aria-labelledby="done" className="stagger flex flex-col items-center py-6 text-center">
      {complete ? (
        <NewLeaf />
      ) : (
        <span className="grid size-20 place-items-center rounded-full bg-sage/14 text-sage-text">
          <Tick />
        </span>
      )}
      <h1 id="done" tabIndex={-1} ref={(el) => el?.focus()} className="mt-4 font-body text-[1.75rem] font-semibold text-primary outline-none">
        {complete ? 'Well done' : 'You are growing'}
      </h1>
      <p className="mt-2 max-w-sm text-ink-muted">
        You got {score} of {total}. {score === total ? 'You grew today.' : 'Try again whenever you like.'}
      </p>
      {!complete && <p className="mt-2">One thing is left for your leaf. Write your answer in Try it.</p>}
      {complete && lesson.layers.remember && <p className="mt-4 max-w-sm text-lg font-semibold text-primary">{lesson.layers.remember}</p>}
      <div className="mt-6 flex w-full flex-col justify-center gap-3 sm:flex-row">
        <AppLink href={complete ? '/app/cards' : `/app/lesson/${lesson.id}`} className={primary}>
          {complete ? 'Go to flashcards' : 'Go to Try it'}
          <ArrowIcon size={18} />
        </AppLink>
        <AppLink href="/app" className={secondary}>
          Back to Home
        </AppLink>
      </div>
      <TextButton onClick={again} className="mt-3">
        Try the quiz again
      </TextButton>
    </section>
  )
}
