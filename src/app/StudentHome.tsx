import { useState, type FormEvent } from 'react'
import { ArrowIcon, BookSproutIcon, SproutIcon } from '../components/Icons'
import { db } from '../lib/supabase'
import { card, IconTile } from './cards'
import type { Membership, Profile } from './types'
import { firstName, formatDate } from './format'
import { navigate } from './navigation'
import { PhoneNumber } from './PhoneNumber'
import { AppLink } from './router'
import { Field, LoadError, Loading, PrimaryButton, SecondaryButton, SuccessNote } from './ui'
import { useLoad } from './useLoad'

function joinMessage(error: { code?: string; message?: string }) {
  if (error.code === 'P0002') return 'No class has that code. Check it with your class leader and try again.'
  if (error.code === '42501') return 'Only members joining a class can use a code. Class leaders create classes instead.'
  return 'We could not join the class. Check your connection and try again.'
}

export function StudentHome({ profile }: { profile: Profile }) {
  const { data: classes, failed, reload, setData } = useLoad<Membership[]>(
    'classes',
    () =>
      db()
        .from('class_members')
        .select('joined_at, classes(id, name, code)')
        .eq('student_id', profile.id)
        .order('joined_at', { ascending: false })
        .then(({ data, error }) => {
          type Raw = { joined_at: string; classes: Membership['class'] | Membership['class'][] | null }
          const rows = ((data ?? []) as Raw[]).flatMap((r) => {
            const c = Array.isArray(r.classes) ? r.classes[0] : r.classes
            return c ? [{ joined_at: r.joined_at, class: c }] : []
          })
          return { data: rows, error }
        }),
    { keep: true },
  )
  // Joining keeps the form where it is, so its message stays in view.
  const [joinedNow, setJoinedNow] = useState(false)
  const joined = (m: Membership) => {
    setJoinedNow(true)
    setData((list) => [m, ...list.filter((x) => x.class.id !== m.class.id)])
  }
  const joinFirst = joinedNow || !classes?.length

  return (
    <>
    <h1 className="text-3xl">Welcome, {firstName(profile.full_name)}</h1>
    <div className="mt-6 grid items-start gap-5 lg:mt-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-6">
      <section aria-labelledby="classes-title" className={card}>
        <div className="flex items-center gap-3">
          <IconTile Icon={BookSproutIcon} small />
          <h2 id="classes-title" className="text-xl">
            Your classes
          </h2>
        </div>
        {!classes ? (
          failed ? <LoadError what="your classes" retry={reload} /> : <Loading label="Loading your classes…" />
        ) : classes.length === 0 ? (
          <p className="mt-5 text-ink-muted">You have not joined a class yet. Enter the code from your class leader to begin.</p>
        ) : (
          <ul className="mt-5 -mb-4 border-t border-border">
            {classes.map(({ class: c, joined_at }) => (
              <li key={c.id} className="border-b border-border last:border-b-0">
                <AppLink href={`/app/class/${c.id}`} className="group flex min-h-16 items-center gap-3 py-3 text-ink no-underline">
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold [overflow-wrap:anywhere] group-hover:underline">{c.name}</span>
                    <span className="text-sm text-ink-muted tabular-nums">Joined {formatDate(joined_at)}</span>
                  </span>
                  <ArrowIcon size={20} className="shrink-0 text-primary" />
                </AppLink>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="join-title" className={`${card} ${joinFirst ? 'max-lg:order-first' : ''}`}>
        <JoinClass onJoined={joined} />
      </section>
    </div>
    <PhoneNumber profile={profile} />
    </>
  )
}

function JoinClass({ onJoined }: { onJoined: (m: Membership) => void }) {
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [joined, setJoined] = useState<Membership['class'] | null>(null)

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (busy) return
    const clean = code.replace(/[^a-z0-9]/gi, '')
    if (clean.length !== 6) {
      setError('Class codes have 6 letters and numbers, like ABZ-4KD.')
      setJoined(null)
      return
    }
    setBusy(true)
    setError('')
    setJoined(null)
    const { data, error } = await db().rpc('join_class', { p_code: clean })
    setBusy(false)
    const row = (Array.isArray(data) ? data[0] : data) as Membership['class'] | undefined
    if (error || !row) setError(joinMessage(error ?? {}))
    else {
      setJoined(row)
      setCode('')
      onJoined({ joined_at: new Date().toISOString(), class: row })
    }
  }

  return (
    <>
      <div className="flex items-center gap-3">
        <IconTile Icon={SproutIcon} tone="sage" small />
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
        <div aria-live="polite" className="empty:hidden">{joined && <SuccessNote>You joined {joined.name}.</SuccessNote>}</div>
        {joined && (
          <SecondaryButton onClick={() => navigate(`/app/class/${joined.id}`)} className="w-full">
            Open the class
          </SecondaryButton>
        )}
      </form>
    </>
  )
}
