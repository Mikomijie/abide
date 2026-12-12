import { useState } from 'react'
import { ArrowIcon, CardsIcon } from '../../components/Icons'
import { Chip, Empty, IconTile, PageTitle } from '../cards'
import { AppLink } from '../router'
import { primary, row, secondary } from '../styles'
import { allDue, practised, type StudentClass } from './data'
import { StudentPage } from './StudentPage'

export function Cards() {
  return <StudentPage>{(cls) => <Home cls={cls} />}</StudentPage>
}

function Home({ cls }: { cls: StudentClass }) {
  const [now] = useState(() => Date.now())
  const due = allDue(cls, now)
  const opened = practised(cls)
  const lessons = cls.lessons.filter((l) => cls.cards.some((c) => c.lesson_id === l.id))

  return (
    <div className="stagger mx-auto max-w-[45rem] space-y-6">
      <PageTitle line="Short cards that come back just before you forget.">Cards</PageTitle>
      {!lessons.length ? (
        <Empty
          Icon={CardsIcon}
          title="No cards yet"
          action={
            <AppLink href="/app/class" className={secondary}>
              Go to My Class
            </AppLink>
          }
        >
          Cards arrive with your class lessons.
        </Empty>
      ) : (
        <>
          {due.length > 0 && (
            <AppLink href="/app/cards/review" className={`${primary} w-full`}>
              Review {due.length === 1 ? '1 card' : `${Math.min(due.length, 10)} cards`}
              <ArrowIcon size={18} />
            </AppLink>
          )}
          <ul className="space-y-3">
            {lessons.map((l) => {
              const count = due.filter((c) => c.lesson_id === l.id).length
              const open = opened.has(l.id)
              const inside = (
                <>
                  <IconTile Icon={CardsIcon} tone={count ? 'gold' : 'navy'} small />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold [overflow-wrap:anywhere]">{l.title}</span>
                    <span className="block text-xs text-ink-muted">{!open ? 'Take the quiz to open these' : count ? 'Ready to review' : 'Nothing due today'}</span>
                  </span>
                  {count > 0 && <Chip tone="gold">{count} due</Chip>}
                </>
              )
              return (
                <li key={l.id}>
                  {count ? (
                    <AppLink href={`/app/cards/review/${l.id}`} className={row}>
                      {inside}
                    </AppLink>
                  ) : (
                    <div className="flex items-center gap-3 rounded-control border border-border p-4">{inside}</div>
                  )}
                </li>
              )
            })}
          </ul>
        </>
      )}
    </div>
  )
}
