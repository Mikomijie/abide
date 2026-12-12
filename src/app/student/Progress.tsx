import { ArrowIcon, CheckIcon, LeafIcon, QuestionIcon } from '../../components/Icons'
import { IconTile, PageTitle, type Tone } from '../cards'
import { AppLink } from '../router'
import { card, label, row } from '../styles'
import { practised, type StudentClass } from './data'
import { lessonStates } from './lessons'
import { StudentPage } from './StudentPage'

export function ProgressPage() {
  return <StudentPage>{(cls) => <Overview cls={cls} />}</StudentPage>
}

function Overview({ cls }: { cls: StudentClass }) {
  const states = lessonStates(cls)
  const done = states.filter((s) => s.done).length
  const opened = practised(cls)
  const ideas = cls.cards.filter((c) => c.kind === 'idea' && opened.has(c.lesson_id))

  return (
    <div className="stagger mx-auto max-w-[45rem] space-y-6">
      <PageTitle line="Your own path. No race, no ranking.">Progress</PageTitle>
      <ul className="grid grid-cols-3 gap-3">
        <Stat Icon={CheckIcon} tone="navy" value={done} name="Lessons done" />
        <Stat Icon={LeafIcon} tone="sage" value={done} name="Leaves" />
        <Stat Icon={QuestionIcon} tone="gold" value={cls.asked.length} name="Questions asked" />
      </ul>
      <section aria-labelledby="progress-lessons">
        <h2 id="progress-lessons" className={label}>
          Lessons
        </h2>
        <ul className="mt-3 space-y-3">
          {states.map((s) => (
            <li key={s.lesson.id}>
              <AppLink href={`/app/lesson/${s.lesson.id}`} className={row}>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold [overflow-wrap:anywhere]">{s.lesson.title}</span>
                  <span className="block text-xs text-ink-muted">{s.line}</span>
                </span>
                <ArrowIcon size={18} className="shrink-0 text-ink-muted" />
              </AppLink>
            </li>
          ))}
        </ul>
        {!states.length && <p className="mt-3 text-ink-muted">Your lessons will show here.</p>}
      </section>
      {ideas.length > 0 && (
        <section aria-labelledby="progress-remember" className={card}>
          <h2 id="progress-remember" className={label}>
            Remember this?
          </h2>
          <ul className="mt-2 divide-y divide-border">
            {ideas.map((c) => (
              <li key={c.id}>
                <details>
                  <summary className="flex min-h-11 cursor-pointer items-center py-2 font-semibold text-primary">{c.front}</summary>
                  <p className="pb-3 text-ink-muted">{c.back}</p>
                </details>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

function Stat({ Icon, tone, value, name }: { Icon: typeof LeafIcon; tone: Tone; value: number; name: string }) {
  return (
    <li className="rounded-card border border-border bg-surface p-3 sm:p-4">
      <IconTile Icon={Icon} tone={tone} small />
      <p className="mt-3 text-2xl font-semibold tabular-nums">{value}</p>
      <p className="text-xs text-ink-muted">{name}</p>
    </li>
  )
}
