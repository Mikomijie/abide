import { useState, type FormEvent } from 'react'
import { SproutIcon } from '../../components/Icons'
import { db } from '../../lib/supabase'
import { IconTile, PageTitle } from '../cards'
import { useClasses, type ClassInfo } from '../classes-context'
import { navigate } from '../navigation'
import { card, secondary } from '../styles'
import { SAMPLE } from './sample-id'
import { Field, PrimaryButton, SuccessNote } from '../ui'

function joinMessage(error: { code?: string }) {
  if (error.code === 'P0002') return 'No class has that code. Check it with your class leader and try again.'
  if (error.code === '42501') return 'Only members can use a class code. Class leaders create classes instead.'
  return 'We could not join the class. Check your connection and try again.'
}

/** Takes a code however it is typed: spaces, small letters or a dash. */
export function JoinClass({ start = '' }: { start?: string }) {
  const { add, choose } = useClasses()
  const [code, setCode] = useState(start)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [joined, setJoined] = useState('')

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (busy) return
    const clean = code.replace(/[^a-z0-9]/gi, '')
    setJoined('')
    if (clean.length !== 6) return setError('Class codes have 6 letters and numbers, like ABZ 4KD.')
    setBusy(true)
    setError('')
    const { data, error } = await db().rpc('join_class', { p_code: clean })
    setBusy(false)
    const row = (Array.isArray(data) ? data[0] : data) as ClassInfo | undefined
    if (error || !row) return setError(joinMessage(error ?? {}))
    setCode('')
    setJoined(row.name)
    add({ ...row, joined_at: new Date().toISOString() })
    choose(row.id)
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4 text-left">
      <Field
        label="Class code"
        name="code"
        value={code}
        onChange={(e) => setCode(e.target.value.toUpperCase())}
        placeholder="ABZ 4KD"
        autoComplete="off"
        autoCapitalize="characters"
        autoCorrect="off"
        spellCheck={false}
        maxLength={12}
        error={error}
      />
      <PrimaryButton type="submit" busy={busy} busyLabel="Joining" className="w-full" arrow>
        Join class
      </PrimaryButton>
      <div aria-live="polite" className="empty:hidden">
        {joined && <SuccessNote>You joined {joined}.</SuccessNote>}
      </div>
    </form>
  )
}

/** The one friendly home for a student with no class yet. */
export function NoClass() {
  const { choose } = useClasses()
  return (
    <div className="stagger mx-auto max-w-md space-y-6">
      <div className="flex flex-col items-center text-center">
        <IconTile Icon={SproutIcon} tone="sage" />
        <div className="mt-4">
          <PageTitle line="It is six letters and numbers, and looks like ABZ 4KD.">Ask your class leader for your code</PageTitle>
        </div>
      </div>
      <div className={card}>
        <JoinClass />
      </div>
      <button
        type="button"
        onClick={() => {
          choose(SAMPLE)
          navigate('/app/class')
        }}
        className={`w-full ${secondary}`}
      >
        Try a sample class
      </button>
    </div>
  )
}
