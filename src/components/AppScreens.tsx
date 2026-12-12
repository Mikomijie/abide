import type { ReactNode } from 'react'
import { serif } from './layout'

/*
 * Pieces of the app's screens for the landing page, built from the same tokens
 * as src/app. They are pictures of controls, so nothing in here is focusable.
 * When a screen changes in the app, change it here too.
 */

type ScreenProps = { label: string; children: ReactNode; className?: string }

/** A cropped piece of an app screen. The label tells screen readers what it shows. */
export function Screen({ label, children, className = '' }: ScreenProps) {
  return (
    <figure className={`rounded-ui border border-border bg-surface p-5 shadow-lift sm:p-6 ${className}`}>
      <figcaption className="sr-only">Preview: {label}</figcaption>
      {children}
    </figure>
  )
}

export function PreviewNote({
  children = 'Previews with example names. We are finishing these screens now.',
  className = '',
}: {
  children?: ReactNode
  className?: string
}) {
  return <p className={`text-sm text-ink-muted ${className}`}>{children}</p>
}

export function PrimaryLook({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex min-h-11 items-center justify-center rounded-ui bg-primary px-5 font-semibold text-on-primary">
      {children}
    </span>
  )
}

export function QuietLook({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex min-h-11 items-center justify-center rounded-ui border border-border-strong bg-surface px-4 text-sm font-semibold text-primary">
      {children}
    </span>
  )
}

export function PlayGlyph({ size = 12 }: { size?: number }) {
  return (
    <svg viewBox="0 0 12 12" width={size} height={size} aria-hidden="true">
      <path d="M3.5 2.2v7.6L9.6 6z" fill="currentColor" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />
    </svg>
  )
}

/** The title bar of one lesson layer, with its Listen button. */
export function LayerHead({ title }: { title: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <p className={`${serif} text-lg font-semibold text-primary`}>{title}</p>
      <span className="inline-flex min-h-9 shrink-0 items-center gap-2 rounded-ui border border-border-strong px-3 text-sm font-semibold text-primary">
        <PlayGlyph />
        Listen
      </span>
    </div>
  )
}

/** The picture layer for "Remaining in the vine": one branch, joined and bearing fruit. */
export function VinePicture() {
  return (
    <svg
      viewBox="0 0 320 150"
      width="320"
      height="150"
      className="mt-4 h-auto w-full rounded-ui bg-primary-tint"
      role="img"
      aria-label="A drawing of a branch joined to a vine, with leaves and grapes"
    >
      <g fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3">
        <path className="stroke-primary" strokeWidth="6" d="M52 150 C46 112 64 92 56 58 C51 36 58 18 54 0" />
        <path className="stroke-primary" d="M57 70 C96 60 128 78 168 64 C204 52 236 56 276 42" />
        <path className="fill-teal/20 stroke-teal" d="M112 69 C106 44 122 28 146 26 C150 50 136 66 112 69 Z" />
        <path className="fill-teal/20 stroke-teal" d="M222 53 C220 30 236 16 258 16 C260 38 246 52 222 53 Z" />
        <path className="fill-teal/20 stroke-teal" d="M86 66 C76 84 82 104 98 114 C110 98 106 78 86 66 Z" />
        <path className="stroke-primary" d="M182 61 V78" />
        <g className="fill-surface stroke-primary">
          <circle cx="166" cy="86" r="8" />
          <circle cx="182" cy="86" r="8" />
          <circle cx="198" cy="86" r="8" />
          <circle cx="174" cy="100" r="8" />
          <circle cx="190" cy="100" r="8" />
          <circle cx="182" cy="114" r="8" />
        </g>
      </g>
    </svg>
  )
}

/** The lesson an answer came from. In the app, tapping it opens that lesson. */
export function SourceChip({ children, small = false }: { children: ReactNode; small?: boolean }) {
  const size = small ? 13 : 18
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-ui border border-teal bg-surface font-semibold text-teal-text ${small ? 'px-2 py-1 text-2xs' : 'min-h-9 px-3 py-1 text-sm'}`}
    >
      <svg viewBox="0 0 24 24" width={size} height={size} className="shrink-0" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 19.5c-2-1.6-4.7-2.2-8.5-2.2V6c3.8 0 6.5.6 8.5 2.2 2-1.6 4.7-2.2 8.5-2.2v11.3c-3.8 0-6.5.6-8.5 2.2Z" />
        <path d="M12 19.5V8.2" />
      </svg>
      {children}
    </span>
  )
}

export function Tick({ size = 18 }: { size?: number }) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} className="shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="8" cy="8" r="6.5" />
      <path d="m5.2 8.2 1.9 1.9 3.8-4" />
    </svg>
  )
}
