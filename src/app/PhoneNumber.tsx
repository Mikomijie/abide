import { useState, type FormEvent } from 'react'
import { db } from '../lib/supabase'
import { card } from './cards'
import { setSaved } from './saved'
import type { Profile } from './types'
import { Field, SecondaryButton } from './ui'

/** Nigerian numbers may start with 0. Everything else needs its country code. */
function tidy(text: string) {
  const digits = text.replace(/[^\d+]/g, '')
  if (/^0[789]\d{9}$/.test(digits)) return `+234${digits.slice(1)}`
  if (/^234[789]\d{9}$/.test(digits)) return `+${digits}`
  return /^\+[1-9]\d{7,14}$/.test(digits) ? digits : null
}

/** Optional: lets a class leader check in on WhatsApp. */
export function PhoneNumber({ profile }: { profile: Profile }) {
  const [phone, setPhone] = useState(profile.phone ?? '')
  const [error, setError] = useState('')
  const [note, setNote] = useState('')

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const clean = phone.trim() ? tidy(phone) : null
    setNote('')
    if (phone.trim() && !clean) return setError('Check the number. Write it like 0803 123 4567, or start with + and your country code.')
    setError('')
    const { error: problem } = await db().from('profiles').update({ phone: clean }).eq('id', profile.id)
    if (problem) return setError('We could not save it. Check your connection and try again.')
    setSaved('profile', { ...profile, phone: clean })
    setPhone(clean ?? '')
    setNote(clean ? 'Saved. Your class leader can now reach you on WhatsApp.' : 'Removed.')
  }

  return (
    <details className={`mt-5 ${card}`}>
      <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-link hover:text-primary">Your WhatsApp number (optional)</summary>
      <form onSubmit={(e) => void submit(e)} noValidate className="mt-2 max-w-[26rem]">
        <Field
          label="WhatsApp number"
          hint="Only the leaders of your classes can see it."
          name="phone"
          type="tel"
          autoComplete="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          error={error}
        />
        <SecondaryButton type="submit" className="mt-4">
          Save number
        </SecondaryButton>
        <p role="status" className="mt-3 text-sm text-ink-muted empty:hidden">
          {note}
        </p>
      </form>
    </details>
  )
}
