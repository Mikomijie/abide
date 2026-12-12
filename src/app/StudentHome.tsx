import { useEffect, useState, type FormEvent } from 'react'
import { BookSproutIcon, SproutIcon } from '../components/Icons'
import { db } from '../lib/supabase'
import { card, IconTile } from './cards'
import type { Membership, Profile } from './types'
import { firstName, formatDate } from './format'
import { Field, FormAlert, Loading, PrimaryButton, SecondaryButton, SuccessNote } from './ui'

function joinMessage(error: { code?: string; message?: string }) {
  if (error.code === 'P0002') return 'No class has that code. Check it with your class leader and try again.'
  if (error.code === '42501') return 'Only members joining a class can use a code. Class leaders create classes instead.'
  return 'We could not join the class. Check your connection and try again.'
}

export function StudentHome({ profile }: { profile: Profile }) {
  const [classes, setClasses] = useState<Membership[] | null>(null)
  const [loadError, setLoadError] = useState('')
  const [reload, setReload] = useState(0)

  useEffect(() => {
    let live = true
    db()
      .from('class_members')
      .select('joined_at, classes(id, name, code)')
      .order('joined_at', { ascending: false })
      .then(({ data, error }) => {
        if (!live) return
        if (error) setLoadError('We could not load your classes. Check your connection and try again.')
        else {
          setLoadError('')
          type Raw = { joined_at: string; classes: Membership['class'] | Membership['class'][] | null }
          setClasses(
            ((data ?? []) as Raw[]).flatMap((r) => {
              const c = Array.isArray(r.classes) ? r.classes[0] : r.classes
              return c ? [{ joined_at: r.joined_at, class: c }] : []
            }),
          )
        }
      })
    return () => {
      live = false
    }
  }, [reload])

  return (
    <>
    <h1 className="text-3xl">Welcome, {firstName(profile.full_name)}</h1>
    <div className="mt-6 grid items-start gap-5 lg:mt-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-6">
      <section aria-labelledby="join-title" className={card}>
        <JoinClass
          onJoined={(m) => setClasses((list) => [m, ...(list ?? []).filter((x) => x.class.id !== m.class.id)])}
        />
      </section>

      <section aria-labelledby="classes-title" className={card}>
        <div className="flex items-center gap-3">
          <IconTile Icon={BookSproutIcon} small />
          <h2 id="classes-title" className="text-xl">
            Your classes
          </h2>
        </div>
        {loadError ? (
          <div className="mt-4 space-y-4">
            <FormAlert>{loadError}</FormAlert>
            <SecondaryButton onClick={() => setReload((n) => n + 1)}>Try again</SecondaryButton>
          </div>
        ) : !classes ? (
          <Loading label="Loading your classes…" />
        ) : classes.length === 0 ? (
          <p className="mt-5 text-ink-muted">You have not joined a class yet. Enter the code from your class leader to begin.</p>
        ) : (
          <ul className="mt-5 -mb-4 border-t border-border">
            {classes.map(({ class: c, joined_at }) => (
              <li key={c.id} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 border-b border-border py-4 last:border-b-0">
                <span className="min-w-0 font-semibold text-ink [overflow-wrap:anywhere]">{c.name}</span>
                <span className="text-sm text-ink-muted tabular-nums">Joined {formatDate(joined_at)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
    </>
  )
}

function JoinClass({ onJoined }: { onJoined: (m: Membership) => void }) {
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [joined, setJoined] = useState('')

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (busy) return
    const clean = code.replace(/[^a-z0-9]/gi, '')
    if (clean.length !== 6) {
      setError('Class codes have 6 letters and numbers, like ABZ-4KD.')
      setJoined('')
      return
    }
    setBusy(true)
    setError('')
    setJoined('')
    const { data, error } = await db().rpc('join_class', { p_code: clean })
    setBusy(false)
    const row = (Array.isArray(data) ? data[0] : data) as Membership['class'] | undefined
    if (error || !row) setError(joinMessage(error ?? {}))
    else {
      setJoined(`You joined ${row.name}.`)
      setCode('')
      onJoined({ joined_at: new Date().toISOString(), class: row })
    }
  }

  return (
    <>
      <div className="flex items-center gap-3">
        <IconTile Icon={SproutIcon} tone="teal" small />
        <h2 id="join-title" className="text-xl">
          Join a class
        </h2>
      </div>
      <p className="mt-4 text-ink-muted">Enter the code your class leader shared.</p>
      <form onSubmit={submit} noValidate className="mt-6 space-y-4">
        <Field
          label="Class code"
          name="code"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="ABZ-4KD"
          autoComplete="off"
          autoCapitalize="characters"
          autoCorrect="off"
          spellCheck={false}
          maxLength={8}
          error={error}
        />
        <PrimaryButton type="submit" busy={busy} busyLabel="Joining…" className="w-full">
          Join class
        </PrimaryButton>
        <div aria-live="polite" className="empty:hidden">{joined && <SuccessNote>{joined}</SuccessNote>}</div>
      </form>
    </>
  )
}
