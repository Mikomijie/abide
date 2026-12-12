import type { ReactNode } from 'react'

type Props = {
  children: ReactNode
  /** Read by screen readers in place of the miniature screen. */
  description: string
  caption: string
  /** Extra content after the caption text, such as a pause control. */
  captionAfter?: ReactNode
  className?: string
  frameClassName?: string
  /** A soft cream panel behind the phone, so it stands in the layout. */
  ground?: boolean
  /** Something standing in front of the phone, such as a second phone. */
  front?: ReactNode
}

/** A phone frame around a static, token-built screen, always labelled as a preview. */
export function PhoneFrame({
  children,
  description,
  caption,
  captionAfter,
  className = '',
  frameClassName = '',
  ground = false,
  front,
}: Props) {
  return (
    <figure className={className}>
      <div className="relative">
        {ground && (
          <div
            className="absolute -inset-x-3 top-[14%] -bottom-4 rounded-ui border border-border bg-surface-sunk sm:-inset-x-6 sm:-bottom-6"
            aria-hidden="true"
          />
        )}
        <div className={`relative rounded-phone bg-ink p-2 shadow-lift ${frameClassName}`}>
          <div
            className="flex aspect-[9/16] flex-col rounded-[calc(var(--radius-phone)-0.5rem)] bg-surface"
            aria-hidden="true"
          >
            <div className="flex items-center justify-between px-5 pt-3 text-2xs font-semibold text-ink">
              <span>7:15</span>
              <svg viewBox="0 0 16 12" width="16" height="12">
                <path d="M2 10.5v-2M6 10.5v-4.5M10 10.5V4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                <path d="M14 10.5V1.5" stroke="currentColor" strokeOpacity=".3" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </div>
            {children}
          </div>
        </div>
        {front}
      </div>
      <figcaption className={`${ground ? 'mt-8 sm:mt-10' : 'mt-4'} text-center text-sm text-ink-muted`}>
        <span className="sr-only">{description} </span>
        {caption}
        {captionAfter}
      </figcaption>
    </figure>
  )
}
