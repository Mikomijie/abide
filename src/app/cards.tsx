import { useEffect, useRef, type ComponentType, type CSSProperties, type ReactNode } from 'react'
import { ArrowIcon } from '../components/Icons'
import { container } from '../components/layout'
import { SproutMark } from '../components/SproutMark'
import { AppLink } from './router'

/* Cards, icon tiles and the centered layout shared by every app screen. */

type IconType = ComponentType<{ size?: number; className?: string }>
type Tone = 'purple' | 'teal' | 'error'

const tones: Record<Tone, string> = {
  purple: 'bg-primary-tint text-primary',
  teal: 'bg-teal/12 text-teal-text',
  error: 'bg-error-tint text-error',
}

export function IconTile({ Icon, tone = 'purple', small = false }: { Icon: IconType; tone?: Tone; small?: boolean }) {
  return (
    <span className={`grid shrink-0 place-items-center rounded-ui ${small ? 'size-11' : 'size-16'} ${tones[tone]}`}>
      <Icon size={small ? 24 : 36} />
    </span>
  )
}

/** A resting card: surface, hairline, the one radius and the one soft shadow. */
export const card = 'rounded-ui border border-border bg-surface p-6 shadow-lift sm:p-8'

export const textLink =
  'font-medium text-teal-text underline decoration-1 underline-offset-4 hover:text-primary hover:decoration-2'

export function Brand({ size = 30 }: { size?: number }) {
  return (
    <a href="/" className="inline-flex min-h-11 items-center gap-2 text-primary no-underline hover:text-primary-hover" aria-label="Abide home">
      <SproutMark size={size} />
      <span
        translate="no"
        className={`font-heading font-semibold leading-none [font-variation-settings:'SOFT'_100,'WONK'_0] ${size > 30 ? 'text-xl' : 'text-[1.375rem]'}`}
      >
        Abide
      </span>
    </a>
  )
}

/** Signed-out and in-between screens: the brand on top, everything centered on cream. */
export function CenteredLayout({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return (
    <main className={`${container} flex min-h-dvh flex-col items-center py-8 sm:py-12`}>
      <Brand size={40} />
      <div className={`my-auto w-full py-8 ${wide ? 'max-w-[50rem]' : 'max-w-[29rem]'}`}>{children}</div>
    </main>
  )
}

type ChoiceProps = { href: string; Icon: IconType; tone: 'purple' | 'teal'; title: string; body: string }

export function ChoiceCard({ href, Icon, tone, title, body }: ChoiceProps) {
  const accent = { '--card-accent': `var(--color-${tone === 'purple' ? 'primary' : 'teal'})` } as CSSProperties
  return (
    <AppLink href={href} style={accent} className={`choice-card flex flex-col text-ink no-underline ${card}`}>
      <IconTile Icon={Icon} tone={tone} />
      <h2 className="mt-5 text-xl">{title}</h2>
      <p className="mt-2 mb-5 text-ink-muted">{body}</p>
      <span className={`mt-auto flex items-center gap-2 font-semibold ${tone === 'purple' ? 'text-primary' : 'text-teal-text'}`}>
        Get started
        <ArrowIcon size={20} className="choice-arrow" />
      </span>
    </AppLink>
  )
}

type StatusProps = { Icon: IconType; tone?: Tone; title: string; children: ReactNode; action: ReactNode; after?: ReactNode }

/** A full screen moment: tile, short heading, one line, one button. Focus moves to the heading so it is announced. */
export function StatusScreen({ Icon, tone = 'teal', title, children, action, after }: StatusProps) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus(), [])
  return (
    <div className="flex flex-col items-center text-center">
      <IconTile Icon={Icon} tone={tone} />
      <h1 ref={heading} tabIndex={-1} className="mt-6 text-3xl outline-none">
        {title}
      </h1>
      <p className="mt-4 text-ink-muted">{children}</p>
      <div className="mt-8 w-full max-w-[22rem]">{action}</div>
      {after && <div className="mt-6 text-ink-muted">{after}</div>}
    </div>
  )
}
