import { useEffect, useEffectEvent } from 'react'
import { ArrowIcon, BookIcon, CheckIcon } from '../../components/Icons'
import { Bar, Chip, Empty, IconTile } from '../cards'
import { ClassSwitcher } from '../ClassSwitcher'
import { useClasses } from '../classes-context'
import { AppLink } from '../router'
import { card, label, pageTitle, row } from '../styles'
import type { StudentClass } from './data'
import { JoinClass } from './Join'
import { lessonStates, type LessonState } from './lessons'
import { NextLesson } from './NextLesson'
import { StudentPage } from './StudentPage'
import { WatchCard } from './WatchCard'

export function ClassHome({ classId }: { classId?: string }) {
  const { choose } = useClasses()
  const pick = useEffectEvent((id: string) => choose(id))
  useEffect(() => {
    if (classId) pick(classId)
  }, [classId])
  return <StudentPage>{(cls) => <MyClass cls={cls} />}</StudentPage>
}

function MyClass({ cls }: { cls: StudentClass }) {
  const states = lessonStates(cls)
  const done = states.filter((s) => s.done).length
  const current = states.find((s) => !s.done)
  const left = states.length - done
  const warm = !left
    ? 'You have finished every lesson. Well done.'
    : done === 0
      ? 'You are just getting started. No pressure, take it one step at a time.'
      : `${left === 1 ? '1 lesson' : `${left} lessons`} left. You are doing great.`

  return (
    <div className="stagger space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-4">
          <IconTile Icon={BookIcon} />
          <div className="min-w-0">
            <p className={label}>Class</p>
            <h1 className={pageTitle}>{cls.name}</h1>
          </div>
        </div>
        <ClassSwitcher />
      </div>

      {states.length === 0 ? (
        <Empty Icon={BookIcon} title="Lessons are on the way">
          Your leader has not published a lesson yet. Come back after your next class.
        </Empty>
      ) : (
        <>
          <section aria-labelledby="journey" className={card}>
            <h2 id="journey" className={label}>
              Your journey
            </h2>
            <Journey states={states} current={current} />
            <div className="mt-4">
              <Bar value={done / states.length} label={`${done} of ${states.length} lessons done`} />
            </div>
            <p className="mt-3 text-sm text-ink-muted">{warm}</p>
          </section>
          {current && <NextLesson state={current} />}
          <WatchCard classId={cls.id} />
          <section aria-labelledby="all-lessons">
            <h2 id="all-lessons" className={label}>
              All lessons
            </h2>
            <ol className="mt-3 space-y-3">
              {states.map((s, i) => (
                <li key={s.lesson.id}>
                  <LessonRow state={s} number={i + 1} current={s === current} />
                </li>
              ))}
            </ol>
          </section>
        </>
      )}

      <details>
        <summary className="flex min-h-11 cursor-pointer items-center text-sm font-semibold text-link">Join another class</summary>
        <div className={`mt-2 max-w-md ${card}`}>
          <JoinClass />
        </div>
      </details>
    </div>
  )
}

function Journey({ states, current }: { states: LessonState[]; current: LessonState | undefined }) {
  return (
    <ol className="mt-4 flex items-center overflow-x-auto py-1" aria-label="Lessons in order">
      {states.map((s, i) => (
        <li key={s.lesson.id} className={`flex items-center ${i ? 'flex-1' : ''}`}>
          {i > 0 && <span aria-hidden="true" className={`h-0.5 min-w-3 flex-1 ${states[i - 1]!.done ? 'bg-sage' : 'bg-border'}`} />}
          <span
            className={`grid size-8 shrink-0 place-items-center rounded-full text-sm font-semibold ${
              s.done ? 'bg-sage text-app-bg' : s === current ? 'pulse-soft bg-primary text-app-bg' : 'bg-surface-sunk text-ink-muted'
            }`}
          >
            {s.done ? <CheckIcon size={18} /> : i + 1}
            <span className="sr-only">
              {s.done ? ' finished' : s === current ? ' current lesson' : ' coming up'}
            </span>
          </span>
        </li>
      ))}
    </ol>
  )
}

function LessonRow({ state, number, current }: { state: LessonState; number: number; current: boolean }) {
  return (
    <AppLink href={`/app/lesson/${state.lesson.id}`} className={row}>
      <span
        className={`grid size-10 shrink-0 place-items-center rounded-control font-semibold ${
          state.done ? 'bg-sage text-app-bg' : state.started ? 'bg-primary-tint text-primary' : 'bg-surface-sunk text-ink-muted'
        }`}
        aria-hidden="true"
      >
        {state.done ? <CheckIcon size={20} /> : number}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold [overflow-wrap:anywhere]">{state.lesson.title}</span>
        <span className="block text-xs text-ink-muted">{state.line}</span>
      </span>
      {current && <Chip>Current</Chip>}
      <ArrowIcon size={18} className="shrink-0 text-ink-muted" />
    </AppLink>
  )
}
