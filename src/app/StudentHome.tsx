import { useState } from 'react'
import { ArrowIcon, CardsIcon, ChatIcon, LeafIcon } from '../components/Icons'
import { Chip, IconTile, PageTitle } from './cards'
import { ClassLinks } from './ClassLinks'
import { firstName } from './format'
import { AppLink } from './router'
import { card, label, primary, secondary } from './styles'
import { AskSheet } from './student/AskSheet'
import { cardsDue, reviewCard, type StudentClass } from './student/data'
import { lessonStates } from './student/lessons'
import { NextLesson } from './student/NextLesson'
import { StudentPage } from './student/StudentPage'
import { WatchCard } from './student/WatchCard'
import type { Profile } from './types'

export function StudentHome({ profile }: { profile: Profile }) {
  return <StudentPage>{(cls) => <Home cls={cls} name={firstName(profile.full_name)} />}</StudentPage>
}

function Home({ cls, name }: { cls: StudentClass; name: string }) {
  const states = lessonStates(cls)
  const done = states.filter((s) => s.done).length
  const current = states.find((s) => !s.done)
  const [now] = useState(() => Date.now())
  const [asking, setAsking] = useState(false)
  const due = cardsDue(cls, now)
  const replied = cls.asked.some((q) => q.reply)

  return (
      <div className="stagger max-w-[45rem] space-y-8">
      <div className="flex items-center gap-4">
        <IconTile Icon={LeafIcon} tone="sage" />
        <div>
          <p className={label}>{cls.name}</p>
          <h1 className="font-heading text-3xl leading-tight sm:text-4xl">Hello, {name}</h1>
        </div>
      </div>

      {current ? (
        <NextLesson state={current} />
      ) : (
        <section className={`${card} p-6 sm:p-8`}>
          <h2 className="font-heading text-xl">{states.length ? 'You have finished every lesson' : 'Lessons are on the way'}</h2>
          <p className="mt-2 text-ink-muted">{states.length ? 'Well done. Keep your cards fresh.' : 'Come back after your next class.'}</p>
        </section>
      )}

      <WatchCard classId={cls.id} />

      <Remember cls={cls} due={due} />

      <section aria-labelledby="todays-review" className={`${card} p-6 sm:p-8`}>
        <h2 id="todays-review" className={label}>
          Today's review
        </h2>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <IconTile Icon={CardsIcon} tone="gold" small />
          <p className="min-w-0 flex-1 text-[1.0625rem]">
            {due.length ? `${due.length === 1 ? '1 card is' : `${due.length} cards are`} ready.` : 'Nothing to review today.'}
          </p>
          {due.length > 0 && (
            <AppLink href="/app/cards/review" className={secondary}>
              Review
              <ArrowIcon size={18} />
            </AppLink>
          )}
        </div>
      </section>
 {states.length > 0 && (
        <section aria-labelledby="your-path" className={`${card} p-6 sm:p-8`}>
          <h2 id="your-path" className={label}>
            Your path
          </h2>
          <p className="mt-4 font-heading text-3xl">
            {done} <span className="text-ink-muted">/ {states.length}</span>
          </p>
          <p className="mt-1 text-ink-muted">lessons done</p>
          <div className="mt-5 h-px w-full bg-border">
            <div className="h-px bg-gold" style={{ width: `${states.length ? (done / states.length) * 100 : 0}%` }} />
          </div>
        </section>
      )}

      <ClassLinks links={cls.links} />

      <section aria-label="Ask a question" className={`${card} p-6 sm:p-8`}>
        <div className="flex flex-wrap items-center gap-4">
          <IconTile Icon={ChatIcon} small />
          <p className="min-w-[10rem] flex-1">
            <span className="block font-heading text-lg">Have a question?</span>
            <span className="text-sm text-ink-muted">Answers come from what your leader taught.</span>
          </p>
          {replied && <Chip tone="sage">New reply</Chip>}
          <button type="button" onClick={() => setAsking(true)} className={`${primary} w-full sm:w-auto`}>
            Ask
          </button>
        </div>
      </section>
      <AskSheet open={asking} onClose={() => setAsking(false)} classId={cls.id} />
    </div>
  )
}

/** An earlier idea that is due again. */
function Remember({ cls, due }: { cls: StudentClass; due: ReturnType<typeof cardsDue> }) {
  const [idea, setIdea] = useState(() => due.find((c) => c.kind === 'idea'))
  const [shown, setShown] = useState(false)
  const [note, setNote] = useState('')
  if (!idea && !note) return null
  const source = cls.lessons.find((l) => l.id === idea?.lesson_id)
  return (
    <section aria-labelledby="remember-this" className={`${card} p-6 sm:p-8`}>
      <h2 id="remember-this" className={label}>
        Remember this?
      </h2>
      {idea ? (
        <>
          <p className="mt-3 font-heading text-xl">{idea.front}</p>
          {source && <p className="mt-1 text-xs text-ink-muted">From {source.title}</p>}
          <div aria-live="polite">{shown && <p className="demo-panel is-entering mt-4 border-t border-border pt-4 text-[1.0625rem]">{idea.back}</p>}</div>
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              className={primary}
              onClick={() => {
                // After looking, it comes back tomorrow. From memory, it waits longer.
                reviewCard(idea, !shown)
                setIdea(undefined)
                setNote(shown ? 'It will come back tomorrow.' : 'Lovely. It will wait a little longer.')
              }}
            >
              {shown ? 'Done' : 'I remember'}
            </button>
            {!shown && (
              <button type="button" className={secondary} onClick={() => setShown(true)}>
                Show me again
              </button>
            )}
          </div>
        </>
      ) : (
        <p role="status" className="mt-3">
          {note}
        </p>
      )}
    </section>
  )
}