import { useId, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react'
import { AlertIcon, CheckIcon } from '../components/Icons'
import { primaryButton } from '../components/layout'

/* Form and feedback pieces for the app, built only from DESIGN.md tokens. */

const inputClass =
  'block w-full min-h-13 rounded-ui border border-ink-muted/70 bg-surface px-4 py-3 text-body text-ink placeholder:text-ink-muted/80 aria-[invalid=true]:border-2 aria-[invalid=true]:border-error'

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
        <p id={`${inputId}-hint`} className="mt-1 text-sm text-ink-muted">
          {hint}
        </p>
      )}
      <input id={inputId} aria-invalid={error ? true : undefined} aria-describedby={describedBy} className={`mt-2 ${inputClass}`} {...input} />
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
        <p id={`${inputId}-hint`} className="mt-1 text-sm text-ink-muted">
          {hint}
        </p>
      )}
      <div className="relative mt-2">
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
          className="absolute inset-y-1 right-1 min-w-16 rounded-ui px-3 text-sm font-semibold text-teal-text hover:text-primary hover:underline"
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
      <AlertIcon size={20} className="mt-0.5 shrink-0" />
      <span className="min-w-0">{children}</span>
    </p>
  )
}

export function FormAlert({ children }: { children: ReactNode }) {
  return (
    <div role="alert" className="flex gap-3 rounded-ui border border-error bg-error-tint px-4 py-3 font-medium text-error">
      <AlertIcon className="mt-0.5 shrink-0" />
      <p className="min-w-0">{children}</p>
    </div>
  )
}

export function SuccessNote({ children }: { children: ReactNode }) {
  return (
    <div className="flex gap-3 rounded-ui border border-teal bg-surface px-4 py-3 text-ink">
      <CheckIcon className="mt-0.5 shrink-0 text-teal" />
      <p className="min-w-0 [overflow-wrap:anywhere]">{children}</p>
    </div>
  )
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { busy?: boolean; busyLabel?: string }

/** The one primary button. While busy it keeps its look and says what is happening. */
export function PrimaryButton({ busy, busyLabel, children, className = '', ...rest }: ButtonProps) {
  return (
    <button {...rest} aria-disabled={busy || undefined} className={`${primaryButton} ${busy ? 'cursor-progress' : 'disabled:cursor-default disabled:opacity-60'} ${className}`}>
      {busy ? busyLabel : children}
    </button>
  )
}

/** A quieter outlined action: copy, share, refresh, sign out. */
export function SecondaryButton({ className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...rest}
      className={`press inline-flex min-h-11 items-center justify-center gap-2 rounded-ui border border-border-strong bg-surface px-4 font-semibold text-primary hover:border-primary ${className}`}
    />
  )
}

export function TextButton({ className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...rest}
      className={`min-h-11 px-1 font-medium text-teal-text underline decoration-1 underline-offset-4 hover:text-primary hover:decoration-2 ${className}`}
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
        <p id={`${id}-hint`} className="mt-1 text-sm text-ink-muted">
          {hint}
        </p>
      )}
      <textarea
        id={id}
        rows={rows}
        // Grows with the words, but never starts smaller than its rows.
        style={{ minHeight: `calc(${rows} * 1lh + 1.625rem)` }}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={`mt-2 ${inputClass} max-h-[28rem] [field-sizing:content]`}
        {...input}
      />
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </div>
  )
}

/** Something went wrong while loading: plain words and one way forward. */
export function LoadError({ what, retry }: { what: string; retry: () => void }) {
  return (
    <div className="space-y-4 py-4">
      <FormAlert>We could not load {what}. Check your connection and try again.</FormAlert>
      <SecondaryButton onClick={retry}>Try again</SecondaryButton>
    </div>
  )
}

export function Loading({ label }: { label: string }) {
  return (
    <p role="status" className="py-10 text-ink-muted">
      {label}
    </p>
  )
}
