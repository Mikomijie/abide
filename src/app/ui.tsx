import { useId, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react'
import { AlertIcon, ArrowIcon, CheckIcon } from '../components/Icons'
import { SproutMark } from '../components/SproutMark'
import { AuthContext } from './auth-context'
import { use } from 'react'
import { primary, secondary } from './styles'

/* Form and feedback pieces for the app, built only from DESIGN.md tokens. */

const inputClass =
  'block w-full min-h-12 rounded-control border border-border-strong bg-surface px-4 py-2.5 text-[1rem] text-ink placeholder:text-ink-muted focus:border-primary focus:outline-3 focus:outline-offset-0 focus:outline-primary/20 aria-[invalid=true]:border-error'

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  hint?: string
  error?: string
}

export function Field({ label, hint, error, id, className = '', ...input }: FieldProps) {
  const auto = useId()
  const inputId = id ?? auto
  const describedBy = [hint && `${inputId}-hint`, error && `${inputId}-error`].filter(Boolean).join(' ') || undefined
  return (
    <div className={className}>
      <label htmlFor={inputId} className="block font-semibold text-ink">
        {label}
      </label>
      {hint && (
        <p id={`${inputId}-hint`} className="mt-0.5 text-sm text-ink-muted">
          {hint}
        </p>
      )}
      <input id={inputId} aria-invalid={error ? true : undefined} aria-describedby={describedBy} className={`mt-1.5 ${inputClass}`} {...input} />
      {error && <FieldError id={`${inputId}-error`}>{error}</FieldError>}
    </div>
  )
}

export function PasswordField({ label, hint, error, id, className = '', ...input }: Omit<FieldProps, 'type'>) {
  const [shown, setShown] = useState(false)
  const auto = useId()
  const inputId = id ?? auto
  const describedBy = [hint && `${inputId}-hint`, error && `${inputId}-error`].filter(Boolean).join(' ') || undefined
  return (
    <div className={className}>
      <label htmlFor={inputId} className="block font-semibold text-ink">
        {label}
      </label>
      {hint && (
        <p id={`${inputId}-hint`} className="mt-0.5 text-sm text-ink-muted">
          {hint}
        </p>
      )}
      <div className="relative mt-1.5">
        <input
          {...input}
          id={inputId}
          type={shown ? 'text' : 'password'}
          autoCapitalize="none"
          spellCheck={false}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`${inputClass} pr-20`}
        />
        <button
          type="button"
          onClick={() => setShown((s) => !s)}
          aria-controls={inputId}
          className="absolute inset-y-0.5 right-0.5 min-w-16 rounded-control px-3 text-sm font-semibold text-link hover:underline"
        >
          {shown ? 'Hide' : 'Show'}
          <span className="sr-only"> password</span>
        </button>
      </div>
      {error && <FieldError id={`${inputId}-error`}>{error}</FieldError>}
    </div>
  )
}

/* Errors use the error token, always with an icon and plain words. */
export function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className="mt-2 flex gap-2 text-sm font-medium text-error">
      <AlertIcon size={18} className="mt-0.5 shrink-0" />
      <span className="min-w-0">{children}</span>
    </p>
  )
}

export function FormAlert({ children }: { children: ReactNode }) {
  return (
    <div role="alert" className="flex gap-3 rounded-control border border-error/40 bg-error-tint px-4 py-3 font-medium text-error">
      <AlertIcon size={20} className="mt-0.5 shrink-0" />
      <p className="min-w-0">{children}</p>
    </div>
  )
}

export function SuccessNote({ children }: { children: ReactNode }) {
  return (
    <div className="flex gap-3 rounded-control border border-sage/50 bg-sage/12 px-4 py-3 text-ink">
      <CheckIcon size={20} className="mt-0.5 shrink-0 text-sage-text" />
      <p className="min-w-0 [overflow-wrap:anywhere]">{children}</p>
    </div>
  )
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { busy?: boolean; busyLabel?: string; arrow?: boolean }

/** Solid navy, once on a screen. While busy it keeps its look and says what is happening. */
export function PrimaryButton({ busy, busyLabel, arrow = false, children, className = '', ...rest }: ButtonProps) {
  return (
    <button {...rest} aria-disabled={busy || undefined} className={`${primary} ${busy ? 'cursor-progress' : 'disabled:cursor-default disabled:opacity-60'} ${className}`}>
      {busy ? busyLabel : children}
      {!busy && arrow && <ArrowIcon size={18} />}
    </button>
  )
}

export function SecondaryButton({ className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" {...rest} className={`${secondary} ${className}`} />
}

export function TextButton({ className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...rest}
      className={`min-h-11 px-1 font-semibold text-link underline decoration-1 underline-offset-4 hover:text-primary ${className}`}
    />
  )
}

type AreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; hint?: string; error?: string; hideLabel?: boolean }

export function TextArea({ label, hint, error, hideLabel = false, rows = 3, className = '', ...input }: AreaProps) {
  const id = useId()
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined
  return (
    <div className={className}>
      <label htmlFor={id} className={hideLabel ? 'sr-only' : 'block font-semibold text-ink'}>
        {label}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="mt-0.5 text-sm text-ink-muted">
          {hint}
        </p>
      )}
      <textarea
        id={id}
        rows={rows}
        // Grows with the words, but never starts smaller than its rows.
        style={{ minHeight: `calc(${rows} * 1lh + 1.5rem)` }}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={`mt-1.5 ${inputClass} max-h-[28rem] [field-sizing:content]`}
        {...input}
      />
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </div>
  )
}

/** Something went wrong while loading: plain words and a way forward. */
export function LoadError({ what, retry }: { what: string; retry: () => void }) {
  const auth = use(AuthContext)
  return (
    <div role="alert" className="mx-auto flex max-w-md flex-col items-center rounded-card border border-border bg-surface px-6 py-10 text-center">
      <span className="grid size-16 place-items-center rounded-card bg-error-tint text-error">
        <AlertIcon size={32} />
      </span>
      <p className="mt-5 text-lg font-semibold text-ink">We could not load {what}</p>
      <p className="mt-1 text-ink-muted">Check your connection and try again.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <PrimaryButton type="button" onClick={retry}>
          Try again
        </PrimaryButton>
        {auth?.status === 'signedIn' && (
          <SecondaryButton onClick={() => void auth.signOut()} className="min-h-12">
            Log out
          </SecondaryButton>
        )}
      </div>
    </div>
  )
}

export function Loading({ label }: { label: string }) {
  return (
    <div role="status" className="flex flex-col items-center gap-3 py-16 text-ink-muted">
      <SproutMark size={44} className="pulse-soft text-primary" />
      <p className="text-sm">{label}</p>
    </div>
  )
}
