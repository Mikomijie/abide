import { useState } from 'react'
import { Tick } from '../../components/AppScreens'
import { primaryButton } from '../../components/layout'
import { card, textLink } from '../cards'
import { AppLink } from '../router'
import { logActivity } from '../saved'
import { LoadError, Loading, PrimaryButton, SecondaryButton } from '../ui'
import { useLoad } from '../useLoad'
import { loadLesson, saveProgress, withProgress, type StudentLesson } from './data'
import { NewLeaf } from './NewLeaf'
import { VerseCard } from './VerseCard'

export function Quiz({ lessonId }: { lessonId: string }) {
  const { data: lesson, failed, reload, setData } = useLoad(`lesson:${lessonId}`, () => loadLesson(lessonId), { keep: true })
  const [round, setRound] = useState(0)
  if (!lesson) return failed ? <LoadError what="the quiz" retry={reload} /> : <Loading label="Opening the quiz…" />

  function finish(score: number) {
    setData((old) => ({ ...old, lesson_progress: [withProgress(old.lesson_progress[0], old.id, { quiz_score: score })] }))
    void saveProgress(lesson!, { quiz_score: score })
    logActivity(lesson!.class_id, 'quiz')
  }
  return (
    <div className="mx-auto max-w-[40rem]">
      <AppLink href={`/app/lesson/${lessonId}`} className={`inline-flex min-h-11 items-center ${textLink}`}>
        Back to the lesson
      </AppLink>
      <h1 className="mt-1 text-2xl [overflow-wrap:anywhere]">{lesson.title}</h1>
      {lesson.quiz_questions.length === 0 ? (
        <p className="mt-5 text-ink-muted">This lesson has no quiz yet.</p>
      ) : (
        <Round key={round} lesson={lesson} onFinish={finish} again={() => setRound((n) => n + 1)} />
      )}
    </div>
  )
}

function Round({ lesson, onFinish, again }: { lesson: StudentLesson; onFinish: (score: number) => void; again: () => void }) {
  const [at, setAt] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const questions = lesson.quiz_questions
  const question = questions[at]
  if (!question) return <Finished lesson={lesson} score={score} again={again} />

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
    <section aria-labelledby="question" className={`mt-5 ${card}`}>
      <p className="text-sm text-ink-muted">
        Question {at + 1} of {questions.length}
      </p>
      <h2 key={question.id} id="question" tabIndex={-1} ref={at > 0 ? (el) => el?.focus() : undefined} className="mt-1 text-xl outline-none">
        {question.prompt}
      </h2>
      <div role="group" aria-labelledby="question" className="mt-5 grid gap-3">
        {question.options.map((option, i) => {
          const good = picked !== null && i === question.correct_index
          return (
            <button
              key={i}
              type="button"
              aria-disabled={picked !== null || undefined}
              onClick={() => pick(i)}
              className={`flex min-h-12 items-center justify-between gap-3 rounded-ui border px-4 py-2.5 text-left font-medium text-ink ${
                good ? 'border-sage bg-sage/12' : picked === i ? 'border-primary bg-primary-tint' : `border-border-strong bg-surface ${picked === null ? 'hover:border-primary' : ''}`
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
          <p className="demo-panel is-entering mt-5 prose-width">
            <span className="font-semibold">{right ? 'Yes.' : 'Not quite, and that is how we learn.'}</span> {question.explanation}
          </p>
        )}
      </div>
      {picked !== null && (
        <PrimaryButton type="button" onClick={next} className="mt-6 w-full sm:w-auto">
          {at + 1 === questions.length ? 'Finish' : 'Next question'}
        </PrimaryButton>
      )}
    </section>
  )
}

function Finished({ lesson, score, again }: { lesson: StudentLesson; score: number; again: () => void }) {
  const total = lesson.quiz_questions.length
  const complete = Boolean(lesson.lesson_progress[0]?.completed_at)
  const perfect = score === total
  const verse = lesson.verses.find((v) => lesson.layers.verse_texts?.[v])
  return (
    <>
      <section aria-labelledby="done" className={`mt-5 text-center ${card}`}>
        {complete && <NewLeaf />}
        <h2 id="done" tabIndex={-1} ref={(el) => el?.focus()} className="mt-2 text-xl outline-none">
          {complete ? 'You grew a new leaf' : 'You are growing'}
        </h2>
        <p className="mt-2 text-ink-muted">
          You got {score} of {total}. {perfect ? 'Well done.' : 'You are growing. Try again whenever you like.'}
        </p>
        {!complete && <p className="mt-2">One thing is left for your leaf. Write your answer in Try it.</p>}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <AppLink href={complete ? `/app/class/${lesson.class_id}` : `/app/lesson/${lesson.id}`} className={primaryButton}>
            {complete ? 'Back to class' : 'Go to Try it'}
          </AppLink>
          <SecondaryButton onClick={again} className="min-h-12">
            Try again
          </SecondaryButton>
        </div>
      </section>
      {lesson.layers.remember && (
        <section aria-labelledby="remember" className={`mt-5 ${card}`}>
          <h2 id="remember" className="text-lg">
            Remember this
          </h2>
          <p className="mt-2 font-heading text-xl text-primary [font-variation-settings:'SOFT'_100,'WONK'_0]">{lesson.layers.remember}</p>
        </section>
      )}
      {verse && <VerseCard reference={verse} text={lesson.layers.verse_texts![verse]!} />}
    </>
  )
}
