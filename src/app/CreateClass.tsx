import { useState, type FormEvent } from 'react'
import { db } from '../lib/supabase'
import { useClasses, type ClassInfo } from './classes-context'
import { navigate } from './navigation'
import { Field, PrimaryButton } from './ui'

export function CreateClass() {
  const { add, choose } = useClasses()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (busy) return
    const form = e.currentTarget
    const name = String(new FormData(form).get('name')).trim()
    if (!name) {
      setError('Enter a name for the class.')
      form.querySelector<HTMLInputElement>('[name="name"]')?.focus()
      return
    }
    setBusy(true)
    setError('')
    const { data, error } = await db().from('classes').insert({ name }).select('id, name, code, created_at').single()
    setBusy(false)
    if (error) return setError('We could not create the class. Check your connection and try again.')
    const made = data as ClassInfo
    add(made)
    choose(made.id)
    navigate(`/app/class/${made.id}`)
  }

  return (
    <form onSubmit={submit} noValidate className="flex w-full flex-col gap-3 text-left sm:flex-row sm:items-start">
      <Field label="Class name" name="name" maxLength={80} autoComplete="off" placeholder="Sunday class, Ikeja" error={error} className="flex-1" />
      <PrimaryButton type="submit" busy={busy} busyLabel="Creating" className="sm:mt-[1.75rem]">
        Create class
      </PrimaryButton>
    </form>
  )
}
