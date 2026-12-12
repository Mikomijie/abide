import { useEffect, useState, type FormEvent } from 'react'
import { BookSproutIcon, SproutIcon } from '../components/Icons'
import { db } from '../lib/supabase'
import { card, IconTile } from './cards'
import type { ClassRow, Profile, RosterRow } from './types'
import { firstName, formatDate } from './format'
import { Field, FormAlert, Loading, PrimaryButton, SecondaryButton, TextButton } from './ui'

const canShare = typeof navigator !== 'undefined' && 'share' in navigator

export function FacilitatorHome({ profile }: { profile: Profile }) {
  const [classes, setClasses] = useState<ClassRow[] | null>(null)
  const [loadError, setLoadError] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [reload, setReload] = useState(0)

  useEffect(() => {
    let live = true
    db()
      .from('classes')
      .select('id, name, code, created_at')
      .order('created_at')
      .then(({ data, error }) => {
        if (!live) return
        if (error) setLoadError('We could not load your classes. Check your connection and try again.')
        else {
          setLoadError('')
          setClasses((data ?? []) as ClassRow[])
        }
      })
    return () => {
      live = false
    }
  }, [reload])

  const selected = classes?.find((c) => c.id === selectedId) ?? classes?.[0] ?? null

  function added(row: ClassRow) {
    setClasses((list) => [...(list ?? []), row])
    setSelectedId(row.id)
  }

  return (
    <>
      <h1 className="text-3xl">Welcome, {firstName(profile.full_name)}</h1>

      {loadError ? (
        <div className="mt-8 space-y-4">
          <FormAlert>{loadError}</FormAlert>
          <SecondaryButton onClick={() => setReload((n) => n + 1)}>Try again</SecondaryButton>
        </div>
      ) : !classes ? (
        <Loading label="Loading your classes…" />
      ) : classes.length === 0 ? (
        <section aria-labelledby="first-class" className={`mt-8 max-w-[40rem] ${card}`}>
          <IconTile Icon={BookSproutIcon} />
          <h2 id="first-class" className="mt-5 text-xl">
            Create your first class
          </h2>
          <p className="mt-2 text-ink-muted">Give it a name your members will recognise. You will get a code to share with them.</p>
          <CreateClass onCreated={added} submitLabel="Create class" />
        </section>
      ) : (
        <>
          {classes.length > 1 && (
            <nav aria-label="Your classes" className="mt-6 flex flex-wrap gap-2">
              {classes.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={c.id === selected?.id}
                  onClick={() => setSelectedId(c.id)}
                  className="min-h-11 max-w-full rounded-ui border border-border-strong bg-surface px-4 py-2 text-left font-medium [overflow-wrap:anywhere] text-ink hover:border-primary aria-pressed:border-2 aria-pressed:border-primary aria-pressed:bg-primary-tint aria-pressed:text-primary"
                >
                  {c.name}
                </button>
              ))}
            </nav>
          )}
          {selected && <ClassPanel key={selected.id} cls={selected} />}

          <details className="mt-8 max-w-[40rem]">
            <summary className="flex min-h-11 cursor-pointer list-none items-center font-semibold text-teal-text underline decoration-1 underline-offset-4 hover:text-primary [&::-webkit-details-marker]:hidden">
              Create another class
            </summary>
            <CreateClass onCreated={added} submitLabel="Create class" />
          </details>
        </>
      )}
    </>
  )
}

function CreateClass({ onCreated, submitLabel }: { onCreated: (row: ClassRow) => void; submitLabel: string }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (busy) return
    const formEl = e.currentTarget
    const name = String(new FormData(formEl).get('name')).trim()
    if (!name) {
      setError('Enter a name for the class.')
      formEl.querySelector<HTMLInputElement>('[name="name"]')?.focus()
      return
    }
    setBusy(true)
    setError('')
    const { data, error } = await db().from('classes').insert({ name }).select('id, name, code, created_at').single()
    setBusy(false)
    if (error) setError('We could not create the class. Check your connection and try again.')
    else {
      formEl.reset()
      onCreated(data as ClassRow)
    }
  }

  return (
    <form onSubmit={submit} noValidate className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-start">
      <Field label="Class name" name="name" maxLength={80} autoComplete="off" placeholder="Sunday discipleship, Ikeja…" error={error} className="flex-1" />
      <PrimaryButton type="submit" busy={busy} busyLabel="Creating…" className="sm:mt-[2.3rem] sm:min-h-13">
        {submitLabel}
      </PrimaryButton>
    </form>
  )
}

function ClassPanel({ cls }: { cls: ClassRow }) {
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
    <div className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-6">
      <section aria-labelledby="class-name" className="on-primary rounded-ui bg-primary p-6 text-on-primary shadow-lift sm:p-8">
        <h2 id="class-name" className="text-xl text-on-primary [overflow-wrap:anywhere]">
          {cls.name}
        </h2>
        <div className="mt-6">
          <p className="text-sm font-medium text-on-primary/80">Join code</p>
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
