import { useState, type FormEvent } from 'react'
import { ArrowIcon, BookSproutIcon } from '../components/Icons'
import { db } from '../lib/supabase'
import { card, IconTile } from './cards'
import { firstName } from './format'
import { navigate } from './navigation'
import { AppLink } from './router'
import type { ClassRow, Profile } from './types'
import { Field, LoadError, Loading, PrimaryButton } from './ui'
import { useLoad } from './useLoad'

export function FacilitatorHome({ profile }: { profile: Profile }) {
  const { data: classes, failed, reload } = useLoad<ClassRow[]>('classes', () =>
    db().from('classes').select('id, name, code, created_at').order('created_at'),
  )

  return (
    <>
      <h1 className="text-3xl">Welcome, {firstName(profile.full_name)}</h1>

      {!classes ? (
        failed ? <LoadError what="your classes" retry={reload} /> : <Loading label="Loading your classes…" />
      ) : classes.length === 0 ? (
        <section aria-labelledby="first-class" className={`mt-8 max-w-[40rem] ${card}`}>
          <IconTile Icon={BookSproutIcon} />
          <h2 id="first-class" className="mt-5 text-xl">
            Create your first class
          </h2>
          <p className="mt-2 text-ink-muted">Give it a name your members will recognise. You will get a code to share with them.</p>
          <CreateClass />
        </section>
      ) : (
        <>
          <h2 className="mt-8 text-xl">Your classes</h2>
          <ul className="mt-4 grid gap-4 md:grid-cols-2">
            {classes.map((c) => (
              <li key={c.id}>
                <AppLink
                  href={`/app/class/${c.id}`}
                  className="choice-card flex h-full items-center gap-4 rounded-ui border border-border bg-surface p-5 text-ink no-underline shadow-lift"
                >
                  <IconTile Icon={BookSproutIcon} small />
                  <span className="mr-auto min-w-0">
                    <span className="block font-semibold [overflow-wrap:anywhere]">{c.name}</span>
                    <span className="text-sm text-ink-muted">
                      Join code <span translate="no">{c.code}</span>
                    </span>
                  </span>
                  <ArrowIcon size={20} className="choice-arrow shrink-0 text-primary" />
                </AppLink>
              </li>
            ))}
          </ul>

          <details className="mt-8 max-w-[40rem]">
            <summary className="flex min-h-11 cursor-pointer list-none items-center font-semibold text-teal-text underline decoration-1 underline-offset-4 hover:text-primary [&::-webkit-details-marker]:hidden">
              Create another class
            </summary>
            <CreateClass />
          </details>
        </>
      )}
    </>
  )
}

function CreateClass() {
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
    const { data, error } = await db().from('classes').insert({ name }).select('id').single()
    setBusy(false)
    if (error) setError('We could not create the class. Check your connection and try again.')
    else navigate(`/app/class/${data.id as string}`)
  }

  return (
    <form onSubmit={submit} noValidate className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-start">
      <Field label="Class name" name="name" maxLength={80} autoComplete="off" placeholder="Sunday discipleship, Ikeja…" error={error} className="flex-1" />
      <PrimaryButton type="submit" busy={busy} busyLabel="Creating…" className="sm:mt-[2.3rem] sm:min-h-13">
        Create class
      </PrimaryButton>
    </form>
  )
}
