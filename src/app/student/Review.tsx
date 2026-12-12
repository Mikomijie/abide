import { useState } from 'react'
import { primaryButton } from '../../components/layout'
import { card, textLink } from '../cards'
import { AppLink } from '../router'
import { logActivity } from '../saved'
import { LoadError, Loading, PrimaryButton, SecondaryButton } from '../ui'
import { useLoad } from '../useLoad'
import { cardsDue, loadClass, reviewCard, type ReviewCard, type StudentClass } from './data'
import { VerseCard } from './VerseCard'

export function Review({ classId }: { classId: string }) {
  const { data: cls, loading, failed, reload, setData } = useLoad(`class:${classId}`, () => loadClass(classId), { keep: true })
  // Wait for the newest copy, so a card reviewed on another phone does not come back.
  if (loading || !cls) return failed ? <LoadError what="your cards" retry={reload} /> : <Loading label="Getting your cards…" />
  return <Session cls={cls} change={(c) => setData((old) => ({ ...old, cards: old.cards.map((o) => (o.id === c.id ? c : o)) }))} />
}

function Session({ cls, change }: { cls: StudentClass; change: (card: ReviewCard) => void }) {
  // The pile is fixed when the review starts.
  const [pile] = useState(() => cardsDue(cls, Date.now()))
  const [at, setAt] = useState(0)
  const [turned, setTurned] = useState(false)
  const current = pile[at]
  const verse = pile.find((c) => c.kind === 'verse')

  function answer(known: boolean) {
    if (at === 0) logActivity(cls.id, 'review')
    change(reviewCard(current!, known))
    setTurned(false)
    setAt(at + 1)
  }

  return (
    <div className="mx-auto max-w-[40rem]">
      <AppLink href={`/app/class/${cls.id}`} className={`inline-flex min-h-11 items-center ${textLink}`}>
        Back to class
      </AppLink>
      <h1 className="mt-1 text-2xl">Today’s review</h1>
      {current ? (
        <section aria-label={`Card ${at + 1} of ${pile.length}`} className={`mt-5 ${card}`}>
          <p className="text-sm text-ink-muted">
            Card {at + 1} of {pile.length}
          </p>
          <div key={current.id} className="demo-panel is-entering">
            <h2 tabIndex={-1} ref={at > 0 ? (el) => el?.focus() : undefined} className="mt-2 text-xl outline-none">
              {current.front}
            </h2>
            <div aria-live="polite" className="min-h-32">
              {turned && <p className="demo-panel is-entering mt-5 border-t border-border pt-5 prose-width text-lg">{current.back}</p>}
            </div>
          </div>
          {turned ? (
            <div className="mt-6 flex flex-wrap gap-3">
              <PrimaryButton type="button" onClick={() => answer(true)}>
                I remembered
              </PrimaryButton>
              <SecondaryButton onClick={() => answer(false)} className="min-h-12">
                Not yet
              </SecondaryButton>
            </div>
          ) : (
            <PrimaryButton type="button" onClick={() => setTurned(true)} className="mt-6">
              Show the answer
            </PrimaryButton>
          )}
        </section>
      ) : (
        <section className={`mt-5 ${card}`}>
          <h2 tabIndex={-1} ref={pile.length ? (el) => el?.focus() : undefined} className="text-xl outline-none">
            {pile.length ? 'That is all for today' : 'Nothing to review today'}
          </h2>
          <p className="mt-2 text-ink-muted">
            {pile.length ? 'Cards you remembered will wait longer before they come back.' : 'Cards come back when it is time to remember them again.'}
          </p>
          <AppLink href={`/app/class/${cls.id}`} className={`${primaryButton} mt-6`}>
            Back to class
          </AppLink>
        </section>
      )}
      {!current && verse && /^[1-3]?\s?[A-Z][a-z]+ \d+:\d+/.test(verse.front) && <VerseCard reference={verse.front} text={verse.back.replace(/^["“]|["”]$/g, '')} />}
    </div>
  )
}
