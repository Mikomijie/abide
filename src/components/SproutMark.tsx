type Props = {
  size?: number
  draw?: boolean
  className?: string
  title?: string
}

/** The Abide sprout: a stem in the text color, one sage leaf, one gold leaf. pathLength=1 lets CSS draw it. */
export function SproutMark({ size = 28, draw = false, className = '', title }: Props) {
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      className={`${draw ? 'sprout-draw ' : ''}${className}`}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      focusable="false"
    >
      <g strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
        <path d="M13 42 C19 42 24 40 24 34 V22" pathLength={1} fill="none" stroke="currentColor" />
        <path d="M24 27 C16 27 11 22 11 15 C19 15 24 20 24 27" pathLength={1} className="fill-sage stroke-sage" />
        <path d="M24 22 C24 14 30 8 38 8 C38 16 32 22 24 22" pathLength={1} className="fill-gold stroke-gold" />
      </g>
    </svg>
  )
}
