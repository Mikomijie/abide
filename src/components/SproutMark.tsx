type Props = {
  size?: number
  draw?: boolean
  className?: string
  title?: string
}

/** The Abide sprout: one continuous stroke. pathLength=1 lets CSS draw it. */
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
      <path
        d="M13 42 C19 42 24 40 24 34 V27 C24 20 19 15 11 15 C11 22 16 27 24 27 V22 C24 14 30 8 38 8 C38 16 32 22 24 22"
        pathLength={1}
        fill="none"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
