import { useState } from 'react'
import { LeafIcon, ListenIcon } from '../../components/Icons'
import { useClasses } from '../classes-context'
import { AppLink } from '../router'
import { logActivity } from '../saved'
import { Focused } from '../Shell'
import { secondary } from '../styles'
import { LoadError, Loading, PrimaryButton, SecondaryButton } from '../ui'
import { useLoad } from '../useLoad'
import { allDue, loadClass, reviewCard, type ReviewCard, type StudentClass } from './data'
import { useSpeech } from './speech'
import { VerseCard } from './VerseCard'

const back = { back: '/app/cards', backLabel: 'Back to Cards' }

export function Review({ lessonId }: { lessonId?: string }) {
  const { current } = useClasses()
  if (!current)
    return (
      <Focused {...back}>
        <Loading label="Getting your cards" />
      </Focused>
    )
  return <Pile key={current.id} classId={current.id} lessonId={lessonId} />
}

function Pile({ classId, lessonId }: { classId: string; lessonId?: string }) {
  const { data: cls, loading, failed, reload, setData } = useLoad(`class:${classId}`, () => loadClass(classId), { keep: true })
  // Wait for the newest copy, so a card reviewed on another phone does not come back.
  if (loading || !cls) return <Focused {...back}>{failed ? <LoadError what="your cards" retry={reload} /> : <Loading label="Getting your cards" />}</Focused>
  return <Session cls={cls} lessonId={lessonId} change={(c) => setData((old) => ({ ...old, cards: old.cards.map((o) => (o.id === c.id ? c : o)) }))} />
}

function Session({ cls, lessonId, change }: { cls: StudentClass; lessonId?: string; change: (card: ReviewCard) => void }) {
  // The pile is fixed when the review starts.
  const [pile] = useState(() =>
    allDue(cls, Date.now())
      .filter((c) => !lessonId || c.lesson_id === lessonId)
      .slice(0, 10),
  )
  const [at, setAt] = useState(0)
  const [turned, setTurned] = useState(false)
  const speech = useSpeech()
  const current = pile[at]

  function answer(known: boolean) {
    if (at === 0) logActivity(cls.id, 'review')
    speech.stop()
    change(reviewCard(current!, known))
    setTurned(false)
    setAt(at + 1)
  }

  if (!current)
    return (
      <Focused {...back}>
        <Finished pile={pile} />
      </Focused>
    )

  const words = turned ? current.back : current.front
  return (
    <Focused {...back} pill={`${at + 1} of ${pile.length}`}>
      <section key={current.id} aria-label={`Card ${at + 1} of ${pile.length}`} className="demo-panel is-entering">
        <div className="flex min-h-72 flex-col justify-center rounded-card border border-border bg-surface p-7 text-center">
          <h1 tabIndex={-1} ref={at > 0 ? (el) => el?.focus() : undefined} className="font-body text-xl font-semibold text-ink outline-none">
            {current.front}
          </h1>
          <div aria-live="polite">{turned && <p className="demo-panel is-entering mt-5 border-t border-border pt-5 text-lg">{current.back}</p>}</div>
        </div>
        <div className="mt-4 flex justify-center">
          <SecondaryButton onClick={() => (speech.state === 'playing' ? speech.stop() : speech.play(words, 'en'))}>
            <ListenIcon size={18} />
            {speech.state === 'playing' ? 'Stop' : 'Listen'}
          </SecondaryButton>
        </div>
        <p role="status" className="mt-2 text-center text-sm text-ink-muted empty:hidden">
          {speech.note}
        </p>
        {turned ? (
          <div className="mt-5 grid grid-cols-2 gap-3">
            <SecondaryButton onClick={() => answer(false)} className="min-h-12">
              Show me again
            </SecondaryButton>
            <PrimaryButton type="button" onClick={() => answer(true)}>
              I remember
            </PrimaryButton>
          </div>
        ) : (
          <PrimaryButton type="button" onClick={() => setTurned(true)} className="mt-5 w-full">
            Turn the card
          </PrimaryButton>
        )}
      </section>
    </Focused>
  )
}

function Finished({ pile }: { pile: ReviewCard[] }) {
  const [sharing, setSharing] = useState(false)
  const verse = pile.find((c) => c.kind === 'verse' && /^[1-3]?\s?[A-Z][a-z]+ \d+:\d+/.test(c.front))
  return (
    <div className="stagger flex flex-col items-center py-6 text-center">
      <span className="grid size-20 place-items-center rounded-full bg-sage/14 text-sage-text">
        <LeafIcon size={36} />
      </span>
      <h1 tabIndex={-1} ref={(el) => el?.focus()} className="mt-4 font-body text-[1.75rem] font-semibold text-primary outline-none">
        {pile.length ? 'Well done' : 'Nothing to review today'}
      </h1>
      <p className="mt-2 max-w-sm text-ink-muted">{pile.length ? 'The ones you remember will wait longer before they return.' : 'Cards come back when it is time.'}</p>
      <div className="mt-6 flex w-full flex-col justify-center gap-3 sm:flex-row">
        {verse && !sharing && (
          <PrimaryButton type="button" onClick={() => setSharing(true)}>
            Share verse card
          </PrimaryButton>
        )}
        <AppLink href="/app" className={secondary}>
          Back to Home
        </AppLink>
      </div>
      {verse && sharing && (
        <div className="mt-6 w-full text-left">
          <VerseCard reference={verse.front} text={verse.back.replace(/^["“]|["”]$/g, '')} />
        </div>
      )}
    </div>
  )
}
