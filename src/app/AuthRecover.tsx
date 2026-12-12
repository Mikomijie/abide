import { useState, type FormEvent } from 'react'
import { AlertIcon, CheckIcon, MailIcon } from '../components/Icons'
import { db } from '../lib/supabase'
import { authMessage } from './auth-context'
import { CenteredLayout, StatusScreen } from './cards'
import { AppLink } from './router'
import { card, pageTitle, primary, textLink } from './styles'
import { Field, FormAlert, PasswordField, PrimaryButton } from './ui'

export function Forgot() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (busy) return
    const email = String(new FormData(e.currentTarget).get('email')).trim()
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError('Enter an email address like name@example.com.')
    setBusy(true)
    setError('')
    const { error } = await db().auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/app/reset` })
    setBusy(false)
    if (error) setError(authMessage(error))
    else setSent(true)
  }

  if (sent)
    return (
      <CenteredLayout>
        <StatusScreen
          Icon={MailIcon}
          title="Check your email"
          action={
            <AppLink href="/app/login" className={`${primary} w-full`}>
              Go to log in
            </AppLink>
          }
        >
          If there is an account for that address, a link to set a new password is on its way.
        </StatusScreen>
      </CenteredLayout>
    )

  return (
    <CenteredLayout>
      <div className={`${card} sm:p-8`}>
        <h1 className={pageTitle}>Forgot your password?</h1>
        <p className="mt-1 text-ink-muted">We will email you a link to set a new one.</p>
        <form onSubmit={submit} noValidate className="mt-5 space-y-4">
          <Field label="Email" name="email" type="email" autoComplete="email" inputMode="email" spellCheck={false} error={error} />
          <PrimaryButton type="submit" busy={busy} busyLabel="Sending" className="w-full" arrow>
            Send the link
          </PrimaryButton>
        </form>
      </div>
      <p className="mt-5 text-center">
        <AppLink href="/app/login" className={textLink}>
          Back to log in
        </AppLink>
      </p>
    </CenteredLayout>
  )
}

/** Reached from the email. The link signs them in, then they choose a new password. */
export function Reset({ signedIn }: { signedIn: boolean }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (busy) return
    const password = String(new FormData(e.currentTarget).get('password'))
    if (password.length < 8) return setError('Use at least 8 characters.')
    setBusy(true)
    setError('')
    const { error } = await db().auth.updateUser({ password })
    setBusy(false)
    if (error) setError(authMessage(error))
    else setDone(true)
  }

  if (done || !signedIn)
    return (
      <CenteredLayout>
        <StatusScreen
          Icon={done ? CheckIcon : AlertIcon}
          tone={done ? 'sage' : 'error'}
          title={done ? 'Password changed' : 'This link has expired'}
          action={
            <AppLink href={done ? '/app' : '/app/forgot'} className={`${primary} w-full`}>
              {done ? 'Open Abide' : 'Send a new link'}
            </AppLink>
          }
        >
          {done ? 'Use your new password the next time you log in.' : 'Links work once, for a short time.'}
        </StatusScreen>
      </CenteredLayout>
    )

  return (
    <CenteredLayout>
      <div className={`${card} sm:p-8`}>
        <h1 className={pageTitle}>Set a new password</h1>
        <form onSubmit={submit} noValidate className="mt-5 space-y-4">
          {error && <FormAlert>{error}</FormAlert>}
          <PasswordField label="New password" name="password" autoComplete="new-password" hint="At least 8 characters." />
          <PrimaryButton type="submit" busy={busy} busyLabel="Saving" className="w-full">
            Save password
          </PrimaryButton>
        </form>
      </div>
    </CenteredLayout>
  )
}
