import { useEffect, useState } from 'react'
import { SproutIcon } from '../components/Icons'
import { db } from '../lib/supabase'
import { card, IconTile } from './cards'
import { formatDate } from './format'
import type { ClassRow, RosterRow } from './types'
import { FormAlert, Loading, SecondaryButton, TextButton } from './ui'

const canShare = typeof navigator !== 'undefined' && 'share' in navigator

/** The class tab that opens first: the join code and who has joined. */
export function ClassPanel({ cls }: { cls: ClassRow }) {
  const [copied, setCopied] = useState('')
  const [roster, setRoster] = useState<RosterRow[] | null>(null)
  const [rosterError, setRosterError] = useState('')
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {
    let live = true
    db()
      .from('class_members')
      .select('student_id, joined_at, profiles(full_name)')
      .eq('class_id', cls.id)
      .order('joined_at')
      .then(({ data, error }) => {
        if (!live) return
        if (error) setRosterError('We could not load the students. Check your connection and try again.')
        else {
          setRosterError('')
          type Raw = { student_id: string; joined_at: string; profiles: { full_name: string } | { full_name: string }[] | null }
          setRoster(
            ((data ?? []) as Raw[]).map((r) => ({
              student_id: r.student_id,
              joined_at: r.joined_at,
              full_name: (Array.isArray(r.profiles) ? r.profiles[0]?.full_name : r.profiles?.full_name) ?? 'Member',
            })),
          )
        }
      })
    return () => {
      live = false
    }
  }, [cls.id, refresh])

  async function copy() {
    try {
      await navigator.clipboard.writeText(cls.code)
      setCopied(`Code ${cls.code} copied.`)
    } catch {
      setCopied('Could not copy. Press and hold the code to copy it.')
    }
  }

  function share() {
    navigator
      .share({
        title: `Join ${cls.name} on Abide`,
        text: `Join my class “${cls.name}” on Abide. Open ${window.location.origin}/app, create an account, choose “I’m joining a class”, and enter the code ${cls.code}.`,
      })
      .catch(() => {})
  }

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-6">
      <section aria-labelledby="join-code" className="on-primary rounded-ui bg-primary p-6 text-on-primary shadow-lift sm:p-8">
        <h2 id="join-code" className="text-lg text-on-primary">
          Join code
        </h2>
        <div>
          <p
            translate="no"
            className="mt-1 font-heading text-display whitespace-nowrap select-all [font-variation-settings:'SOFT'_100,'WONK'_0] tracking-[0.04em]"
            aria-label={`Join code ${cls.code.split('').join(' ')}`}
          >
            {cls.code}
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <SecondaryButton onClick={copy}>Copy code</SecondaryButton>
            {canShare && <SecondaryButton onClick={share}>Share</SecondaryButton>}
          </div>
          <p className="mt-5 text-sm text-on-primary/80" aria-live="polite">
            {copied || 'Members create an account, choose “I’m joining a class”, and enter this code.'}
          </p>
        </div>
      </section>

      <section aria-labelledby="roster-title" className={card}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <IconTile Icon={SproutIcon} tone="teal" small />
          <h2 id="roster-title" className="mr-auto text-lg sm:text-xl">
            Students{roster ? ` (${roster.length})` : ''}
          </h2>
          <TextButton onClick={() => setRefresh((n) => n + 1)}>Refresh</TextButton>
        </div>
        {rosterError ? (
          <div className="mt-4">
            <FormAlert>{rosterError}</FormAlert>
          </div>
        ) : !roster ? (
          <Loading label="Loading students…" />
        ) : roster.length === 0 ? (
          <p className="mt-5 text-ink-muted">No one has joined yet. Share your join code with the class, then tap Refresh.</p>
        ) : (
          <ul className="mt-5 -mb-4 border-t border-border">
            {roster.map((s) => (
              <li key={s.student_id} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 border-b border-border py-4 last:border-b-0">
                <span className="min-w-0 font-semibold text-ink [overflow-wrap:anywhere]">{s.full_name}</span>
                <span className="text-sm text-ink-muted tabular-nums">Joined {formatDate(s.joined_at)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
