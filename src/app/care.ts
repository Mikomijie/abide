import { firstName } from './format'
import type { Language } from './language'

export type CareRow = {
  student_id: string
  full_name: string
  phone: string | null
  language: Language
  joined_at: string
  last_active_at: string | null
  lessons_done: number
  lessons_published: number
  needs_care_at: string | null
  last_nudge_at: string | null
  last_check_in_at: string | null
}

export type CareStatus = 'Needs care' | 'Drifting' | 'Quiet' | 'On track'
export type Cared = CareRow & { status: CareStatus; reason: string; days: number }

const QUIET_DAYS = 5
const DRIFTING_DAYS = 10
const order: CareStatus[] = ['Needs care', 'Drifting', 'Quiet', 'On track']

const daysSince = (iso: string, now: number) => Math.max(0, Math.floor((now - Date.parse(iso)) / 86_400_000))
const ago = (days: number) => (days === 0 ? 'today' : days === 1 ? 'yesterday' : `${days} days ago`)

/** Works out who may need a hello, and says why in plain words. It never judges faith or growth. */
export function caredFor(row: CareRow, now: number): Cared {
  const quietFor = daysSince(row.last_active_at ?? row.joined_at, now)
  // A leader who has just checked in does not need to be told again.
  const days = row.last_check_in_at ? Math.min(quietFor, daysSince(row.last_check_in_at, now)) : quietFor
  const status: CareStatus = row.needs_care_at ? 'Needs care' : days >= DRIFTING_DAYS ? 'Drifting' : days >= QUIET_DAYS ? 'Quiet' : 'On track'
  const said = [
    row.needs_care_at && `Wrote something ${ago(daysSince(row.needs_care_at, now))} that needs a personal check in.`,
    row.last_active_at ? `Last here ${ago(quietFor)}.` : `Joined ${ago(quietFor)} and has not opened a lesson yet.`,
    row.lessons_published > 0 && `${row.lessons_done} of ${row.lessons_published} lessons done.`,
    row.last_check_in_at && `You checked in ${ago(daysSince(row.last_check_in_at, now))}.`,
    row.last_nudge_at && `You sent a nudge ${ago(daysSince(row.last_nudge_at, now))}.`,
  ]
  return { ...row, status, days, reason: said.filter(Boolean).join(' ') }
}

/** Whoever needs a person most comes first. */
export const byNeed = (a: Cared, b: Cared) => order.indexOf(a.status) - order.indexOf(b.status) || b.days - a.days

/** A short, warm message in the student's own language. The leader reads it before sending. */
export function nudgeText(name: string, language: Language) {
  const first = firstName(name)
  return {
    en: `Hello ${first}. We have missed you. How are you doing? I just wanted to check on you.`,
    pidgin: `Hello ${first}. We don miss you. How you dey? I just wan check on you.`,
    yo: `Ẹ ǹlẹ́ o ${first}. Àárò yín ń sọ wá. Ṣé dáadáa ni ẹ wà? Mo kàn fẹ́ béèrè àlàáfíà yín ni.`,
  }[language]
}
