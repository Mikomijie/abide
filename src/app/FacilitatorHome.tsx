import { useState } from 'react'
import { ArrowIcon, BookIcon, CheckIcon, NotesIcon, ProgressIcon, QuestionIcon, ShareIcon, UsersIcon } from '../components/Icons'
import { statusTone } from '../components/status'
import { db } from '../lib/supabase'
import { byNeed, caredFor, type Cared } from './care'
import { loadCare } from './care-load'
import { Empty, IconTile, PageTitle, type Tone } from './cards'
import { ClassSwitcher } from './ClassSwitcher'
import { useClasses, type ClassInfo } from './classes-context'
import { CreateClass } from './CreateClass'
import { firstName } from './format'
import { inviteWords } from './invite'
import { AppLink } from './router'
import { card, label, primary, secondary } from './styles'
import type { Profile } from './types'
import { LoadError, Loading, SecondaryButton } from './ui'
import { useLoad } from './useLoad'

export function FacilitatorHome({ profile }: { profile: Profile }) {
  const { classes, current, failed, reload } = useClasses()
  return (
    <div className="stagger space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PageTitle>Welcome, {firstName(profile.full_name)}</PageTitle>
        <ClassSwitcher />
      </div>
      {!classes ? (
        failed ? <LoadError what="your classes" retry={reload} /> : <Loading label="Loading your classes" />
      ) : !current ? (
        <Empty Icon={BookIcon} title="Create your first class" action={<CreateClass />}>
          Give it a name your members will know. You get a code to share with them.
        </Empty>
      ) : (
        <Week key={current.id} cls={current} />
      )}
    </div>
  )
}

async function loadWeek(classId: string) {
  const [care, lessons, questions] = await Promise.all([
    loadCare(classId),
    db().from('lessons').select('id', { count: 'exact', head: true }).eq('class_id', classId).eq('status', 'published'),
    db().from('question_log').select('id', { count: 'exact', head: true }).eq('class_id', classId).is('reply', null),
  ])
  const error = care.error ?? lessons.error ?? questions.error
  if (error || !care.data) return { data: null, error: error ?? 'missing' }
  const { rows, now } = care.data
  const people = rows.map((r) => caredFor(r, now)).sort(byNeed)
  return { data: { people, lessons: lessons.count ?? 0, waiting: questions.count ?? 0 }, error: null }
}

function Week({ cls }: { cls: ClassInfo }) {
  const { data, failed, reload } = useLoad(`week:${cls.id}`, () => loadWeek(cls.id))
  const [note, setNote] = useState('')
  if (!data) return failed ? <LoadError what="this week" retry={reload} /> : <Loading label="Looking at this week" />

  const { people, lessons, waiting } = data
  const need = people.filter((p) => p.status !== 'On track')
  const possible = people.length * lessons
  const average = possible ? Math.round((100 * people.reduce((sum, p) => sum + p.lessons_done, 0)) / possible) : 0

  async function shareCode() {
    const text = inviteWords(cls)
    try {
      if ('share' in navigator) return await navigator.share({ text })
      await (navigator as Navigator).clipboard.writeText(text)
      setNote(`Invite copied. Your class code is ${cls.code}.`)
    } catch {
      setNote(`Your class code is ${cls.code}.`)
    }
  }

  return (
    <div className="space-y-6">
      <ThisWeek need={need} total={people.length} />
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat Icon={UsersIcon} tone="navy" value={people.length} name="Students" />
        <Stat Icon={BookIcon} tone="sage" value={lessons} name="Lessons published" />
        <Stat Icon={ProgressIcon} tone="gold" value={`${average}%`} name="Average completion" />
        <Stat Icon={QuestionIcon} tone="navy" value={waiting} name="Questions waiting" />
      </ul>
      <section aria-label="Quick actions">
        <div className="flex flex-wrap gap-3">
          <AppLink href="/app/teaching" className={primary}>
            <NotesIcon size={18} />
            Add teaching
          </AppLink>
          <AppLink href="/app/checkin" className={secondary}>
            <CheckIcon size={18} />
            Check in
          </AppLink>
          <SecondaryButton onClick={() => void shareCode()}>
            <ShareIcon size={18} />
            Share class code
          </SecondaryButton>
        </div>
        <p role="status" className="mt-3 text-sm text-ink-muted empty:hidden">
          {note}
        </p>
      </section>
    </div>
  )
}

function ThisWeek({ need, total }: { need: Cared[]; total: number }) {
  const summary =
    total === 0
      ? 'No one has joined yet. Share your class code.'
      : need.length === 0
        ? 'Everyone is on track.'
        : need.length === 1
          ? 'One person may need a hello.'
          : `${need.length} people may need a hello.`
  return (
    <section aria-labelledby="this-week" className={card}>
      <h2 id="this-week" className={label}>
        This week
      </h2>
      <p className="mt-2 text-lg font-semibold">{summary}</p>
      {need.length > 0 && (
        <ul className="mt-3 divide-y divide-border border-y border-border">
          {need.slice(0, 3).map((p) => (
            <li key={p.student_id} className="flex items-start justify-between gap-3 py-3">
              <span className="min-w-0">
                <span className="block font-semibold [overflow-wrap:anywhere]">{p.full_name}</span>
                <span className="block text-sm text-ink-muted">{p.reason}</span>
              </span>
              <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusTone[p.status]}`}>{p.status}</span>
            </li>
          ))}
        </ul>
      )}
      <AppLink href="/app/checkin" className={`${primary} mt-4`}>
        Open check in
        <ArrowIcon size={18} />
      </AppLink>
    </section>
  )
}

function Stat({ Icon, tone, value, name }: { Icon: typeof UsersIcon; tone: Tone; value: number | string; name: string }) {
  return (
    <li className="rounded-card border border-border bg-surface p-4">
      <IconTile Icon={Icon} tone={tone} small />
      <p className="mt-3 text-2xl font-semibold tabular-nums">{value}</p>
      <p className="text-xs text-ink-muted">{name}</p>
    </li>
  )
}
