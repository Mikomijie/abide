import { useEffect, useRef, type ComponentType, type CSSProperties, type ReactNode } from 'react'
import { ArrowIcon } from '../components/Icons'
import { container } from '../components/layout'
import { AppLink } from './router'
import { card, pageTitle } from './styles'


type IconType = ComponentType<{ size?: number; className?: string }>
export type Tone = 'navy' | 'sage' | 'gold' | 'error'

const tones: Record<Tone, string> = {
  navy: 'bg-primary-tint text-primary',
  sage: 'bg-sage/14 text-sage-text',
  gold: 'bg-gold/20 text-gold-text',
  error: 'bg-error-tint text-error',
}

export function IconTile({ Icon, tone = 'navy', small = false }: { Icon: IconType; tone?: Tone; small?: boolean }) {
  return (
    <span className={`grid shrink-0 place-items-center ${small ? 'size-10 rounded-control' : 'size-16 rounded-card'} ${tones[tone]}`}>
      <Icon size={small ? 22 : 32} />
    </span>
  )
}

export function Chip({ tone = 'navy', children }: { tone?: 'navy' | 'sage' | 'gold' | 'quiet'; children: ReactNode }) {
  const look = tone === 'quiet' ? 'bg-surface-sunk text-ink-muted' : tones[tone]
  return <span className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${look}`}>{children}</span>
}

/** Segments: filled up to where you are. */
export function Pills({ done, total }: { done: number; total: number }) {
  return (
    <span className="flex gap-1" aria-hidden="true">
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={`h-1.5 w-6 rounded-full ${i < done ? 'bg-primary' : 'bg-surface-sunk'}`} />
      ))}
    </span>
  )
}

/** A long bar. The fill grows once. */
export function Bar({ value, label }: { value: number; label: string }) {
  const percent = Math.round(Math.min(1, Math.max(0, value)) * 100)
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} className="h-2 overflow-hidden rounded-full bg-surface-sunk">
      <div className="bar-fill h-2 rounded-full bg-primary" style={{ width: `${percent}%` }} />
    </div>
  )
}

export function PageTitle({ children, line }: { children: ReactNode; line?: ReactNode }) {
  return (
    <div>
      <h1 className={pageTitle}>{children}</h1>
      {line && <p className="mt-1 text-ink-muted">{line}</p>}
    </div>
  )
}

/** A friendly empty state with one clear action. */
export function Empty({ Icon, title, children, action }: { Icon: IconType; title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className={`flex flex-col items-center py-10 text-center ${card}`}>
      <IconTile Icon={Icon} />
      <p className="mt-4 text-lg font-semibold">{title}</p>
      <p className="mt-1 max-w-sm text-ink-muted">{children}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function Brand({ size = 28 }: { size?: number }) {
  return (
    <a href="/" className="inline-flex min-h-11 items-center gap-2 text-primary no-underline" aria-label="Abide home">
      <img src="/favicon.svg?v=27" alt="" width={size} height={size} />
      <span translate="no" className="font-heading text-xl leading-none font-semibold [font-variation-settings:'SOFT'_100,'WONK'_0]">
        Abide
      </span>
    </a>
  )
}

/** Signed out and in between screens: the brand on top, everything centered. */
export function CenteredLayout({ children, wide = false, className = '' }: { children: ReactNode; wide?: boolean; className?: string }) {
  return (
    <main className={`${container} flex min-h-dvh flex-col items-center py-8 sm:py-12 ${className}`}>
      <Brand size={36} />
      <div className={`stagger my-auto w-full py-8 ${wide ? 'max-w-[46rem]' : 'max-w-[27.5rem]'}`}>{children}</div>
    </main>
  )
}

type ChoiceProps = { href: string; Icon: IconType; title: string; body: string; main?: boolean }

/** A tappable row. `main` fills it, for the choice most people make. */
export function ChoiceCard({ href, Icon, title, body, main = false }: ChoiceProps) {
  const accent = { '--card-accent': `var(--color-${main ? 'gold' : 'primary'})` } as CSSProperties
  const look = main ? 'border-primary bg-primary text-on-primary' : 'border-border-strong bg-surface text-ink'
  return (
    <AppLink href={href} style={accent} className={`choice-card flex items-center gap-4 rounded-card border p-4 no-underline sm:p-6 ${look}`}>
      <span className={`grid size-12 shrink-0 place-items-center rounded-control ${main ? 'bg-gold text-on-gold' : 'bg-primary-tint text-primary'}`}>
        <Icon size={24} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-lg font-semibold">{title}</span>
        <span className={`mt-1 block text-sm ${main ? '' : 'text-ink-muted'}`}>{body}</span>
      </span>
      <ArrowIcon size={20} className="choice-arrow shrink-0" />
    </AppLink>
  )
}

type StatusProps = { Icon: IconType; tone?: Tone; title: string; children: ReactNode; action: ReactNode; after?: ReactNode }

/** One whole page message: a round tile, a title, a line and one button. */
export function StatusScreen({ Icon, tone = 'sage', title, children, action, after }: StatusProps) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus(), [])
  return (
    <div className="flex flex-col items-center text-center">
      <span className={`grid size-20 place-items-center rounded-full ${tones[tone]}`}>
        <Icon size={36} />
      </span>
      <h1 ref={heading} tabIndex={-1} className={`mt-5 outline-none ${pageTitle}`}>
        {title}
      </h1>
      <p className="mt-2 max-w-sm text-ink-muted">{children}</p>
      <div className="mt-6 w-full max-w-xs">{action}</div>
      {after && <div className="mt-4 text-sm text-ink-muted">{after}</div>}
    </div>
  )
}
