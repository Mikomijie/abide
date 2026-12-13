import { useState, type FormEvent, type ReactNode } from 'react'
import { BookSproutIcon, MailIcon, SproutIcon } from '../components/Icons'
import { container } from '../components/layout'
import { db } from '../lib/supabase'
import { authMessage } from './auth-context'
import { inviteLink, pendingInvite } from './invite'
import { Brand, CenteredLayout, ChoiceCard, IconTile, StatusScreen } from './cards'
import { AppLink } from './router'
import { card, pageTitle, primary, textLink } from './styles'
import type { Role } from './types'
import { Field, FormAlert, PasswordField, PrimaryButton } from './ui'

const emailPattern = /^\S+@\S+\.\S+$/
const emailHelp = 'Enter an email address like name@example.com.'

function AuthCard({ title, intro, children, footer, className = '' }: { title: string; intro: ReactNode; children: ReactNode; footer: ReactNode; className?: string }) {
  return (
    <CenteredLayout className={className}>
      <div className={`${card} sm:p-8`}>
        <h1 className={pageTitle}>{title}</h1>
        <p className="mt-1 text-ink-muted">{intro}</p>
        {children}
      </div>
      <p className="mt-5 text-center text-ink-muted">{footer}</p>
    </CenteredLayout>
  )
}

/** Moves to the first field with a problem, so the message beside it is read out. */
function focusFirst(form: HTMLFormElement, errors: object) {
  form.querySelector<HTMLInputElement>(`[name="${Object.keys(errors)[0]}"]`)?.focus()
}

export function RolePicker() {
  return (
    <div className="cream-screen bg-app-bg text-ink">
      <main className={`${container} flex min-h-dvh flex-col py-6 sm:py-8`}>
        <div className="self-center lg:self-start">
          <Brand size={36} />
        </div>
        <div className="my-auto grid items-center gap-16 py-8 lg:grid-cols-[1.15fr_1fr]">
          {/* Wide screens only: a lazy image that is not shown is not downloaded on a phone. */}
          <figure className="hidden lg:block">
            <img
              src="/art/room-sunday-school.webp"
              alt="Two friends reading together on a sofa in Lagos"
              width={1200}
              height={800}
              loading="lazy"
              className="aspect-[4/3] w-full rounded-card border-2 border-primary object-cover"
            />
            <figcaption className="mt-4 font-heading text-lg">
              “Abide in me, and I in you.” <span className="font-body text-sm text-ink-muted">John 15:4</span>
            </figcaption>
          </figure>
          <div className="stagger mx-auto w-full max-w-[32rem]">
            <h1 className={pageTitle}>Who are you joining as?</h1>
            <p className="mt-2 text-ink-muted">Pick one to create your account.</p>
            <div className="mt-6 space-y-3">
              <ChoiceCard main href="/app/signup/student" Icon={SproutIcon} title="I’m joining a class" body="Use the code from your class leader and start learning." />
              <ChoiceCard href="/app/signup/leader" Icon={BookSproutIcon} title="I lead a class" body="Create a class and share its code with your members." />
            </div>
            <p className="mt-6 text-ink-muted">
              Already have an account?{' '}
              <AppLink href="/app/login" className={`inline-flex min-h-11 items-center ${textLink}`}>
                Log in
              </AppLink>
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}

type LogInErrors = Partial<Record<'email' | 'password' | 'form', string>>

export function LogIn() {
  const [busy, setBusy] = useState(false)
  const [errors, setErrors] = useState<LogInErrors>({})

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (busy) return
    const form = new FormData(e.currentTarget)
    const email = String(form.get('email')).trim()
    const password = String(form.get('password'))

    const found: LogInErrors = {}
    if (!emailPattern.test(email)) found.email = emailHelp
    if (!password) found.password = 'Enter your password.'
    setErrors(found)
    if (Object.keys(found).length) return focusFirst(e.currentTarget, found)

    setBusy(true)
    const { error } = await db().auth.signInWithPassword({ email, password })
    // On success the auth listener routes to the right home screen.
    if (error) {
      setErrors({ form: authMessage(error) })
      setBusy(false)
    }
  }

  return (
    <AuthCard
      className="cream-screen"
      title="Welcome back"
      intro="Log in to pick up where you left off."
      footer={
        <>
          New to Abide?{' '}
          <AppLink href="/app/signup" className={textLink}>
            Create an account
          </AppLink>
        </>
      }
    >
      <form onSubmit={submit} className="mt-7 space-y-5" noValidate>
        {errors.form && <FormAlert>{errors.form}</FormAlert>}
        <Field label="Email" name="email" type="email" autoComplete="email" inputMode="email" spellCheck={false} error={errors.email} />
        <PasswordField label="Password" name="password" autoComplete="current-password" error={errors.password} />
        <AppLink href="/app/forgot" className={`!mt-1 inline-flex min-h-11 items-center text-sm ${textLink}`}>
          Forgot your password?
        </AppLink>
        <PrimaryButton type="submit" busy={busy} busyLabel="Logging in" className="!mt-2 w-full" arrow>
          Log in
        </PrimaryButton>
      </form>
    </AuthCard>
  )
}

type SignUpErrors = Partial<Record<'full_name' | 'email' | 'password' | 'form', string>>

const roleNotes: Record<Role, { Icon: typeof SproutIcon; tone: 'navy' | 'sage'; label: string }> = {
  facilitator: { Icon: BookSproutIcon, tone: 'navy', label: 'I lead a class' },
  student: { Icon: SproutIcon, tone: 'sage', label: 'I’m joining a class' },
}

export function SignUp({ role }: { role: Role }) {
  const [busy, setBusy] = useState(false)
  const [errors, setErrors] = useState<SignUpErrors>({})
  const [sentTo, setSentTo] = useState<string | null>(null)
  const invite = role === 'student' ? pendingInvite() : null

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (busy) return
    const form = new FormData(e.currentTarget)
    const fullName = String(form.get('full_name')).trim()
    const email = String(form.get('email')).trim()
    const password = String(form.get('password'))

    const found: SignUpErrors = {}
    if (!fullName) found.full_name = 'Enter your full name.'
    if (!emailPattern.test(email)) found.email = emailHelp
    if (password.length < 8) found.password = 'Use at least 8 characters.'
    setErrors(found)
    if (Object.keys(found).length) return focusFirst(e.currentTarget, found)

    setBusy(true)
    const { data, error } = await db().auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName, role }, emailRedirectTo: invite ? inviteLink(invite) : `${window.location.origin}/app` },
    })
    if (error) {
      setErrors({ form: authMessage(error) })
      setBusy(false)
      return
    }
    // With email confirmation on there is no session yet; otherwise the auth listener takes over.
    if (!data.session) setSentTo(email)
  }

  if (sentTo) return <CheckEmail email={sentTo} />

  const note = roleNotes[role]
  return (
    <AuthCard
      className={role === 'student' ? 'cream-screen' : ''}
      title="Create your account"
      intro={invite ? <>You are joining with the class code <strong translate="no" className="font-semibold text-ink">{invite}</strong>.</> : 'It takes about a minute.'}
      footer={
        <>
          Already have an account?{' '}
          <AppLink href="/app/login" className={textLink}>
            Log in
          </AppLink>
        </>
      }
    >
      <div className="mt-6 flex items-center gap-3 border-y border-border py-3">
        <IconTile Icon={note.Icon} tone={note.tone} small />
        <p className="min-w-0 flex-1 font-semibold">{note.label}</p>
        <AppLink href="/app/signup" className={`inline-flex min-h-11 items-center px-1 ${textLink}`}>
          Change<span className="sr-only"> how you are joining</span>
        </AppLink>
      </div>
      <form onSubmit={submit} className="mt-6 space-y-5" noValidate>
        {errors.form && <FormAlert>{errors.form}</FormAlert>}
        <Field label="Full name" name="full_name" autoComplete="name" error={errors.full_name} />
        <Field label="Email" name="email" type="email" autoComplete="email" inputMode="email" spellCheck={false} error={errors.email} />
        <PasswordField label="Password" name="password" autoComplete="new-password" hint="At least 8 characters." error={errors.password} />
        <PrimaryButton type="submit" busy={busy} busyLabel="Creating your account" className="w-full" arrow>
          Create account
        </PrimaryButton>
      </form>
    </AuthCard>
  )
}

function CheckEmail({ email }: { email: string }) {
  // A long address breaks after the @ first, not in the middle of a word.
  const [name, domain] = email.split('@')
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
        after="Nothing after a few minutes? Look in your spam folder."
      >
        We sent a link to <strong className="font-semibold text-ink [overflow-wrap:anywhere]">{name}@<wbr />{domain}</strong>. Open it to confirm your
        account.
      </StatusScreen>
    </CenteredLayout>
  )
}
