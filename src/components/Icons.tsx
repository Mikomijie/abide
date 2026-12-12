/* Custom icon set in the sprout's stroke style: 24px grid, round caps and
   joins, no fills, currentColor. Decorative unless a title is given. */
import type { ReactNode } from 'react'

type IconProps = { size?: number; className?: string }

function Icon({ size = 24, className = '', children }: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  )
}

export const SeedIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 5c4 2.6 5 7.6 0 13.5C7 12.6 8 7.6 12 5Z" />
    <path d="M12 9.5v5" />
  </Icon>
)

export const SproutIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M5 20h14" />
    <path d="M12 20v-7.5" />
    <path d="M12 14.5c0-3.2-2.2-5-5.5-5 0 3.2 2.2 5 5.5 5Z" />
    <path d="M12 12.5c0-3.6 2.4-6 6-6 0 3.6-2.4 6-6 6Z" />
  </Icon>
)

export const PlantIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M5 21h14" />
    <path d="M12 21V4" />
    <path d="M12 17c0-2.6-1.8-4-4.5-4 0 2.6 1.8 4 4.5 4Z" />
    <path d="M12 14c0-2.6 1.8-4 4.5-4 0 2.6-1.8 4-4.5 4Z" />
    <path d="M12 9.5c0-2.4-1.6-3.8-4-3.8 0 2.4 1.6 3.8 4 3.8Z" />
    <path d="M12 6.5c0-2 1.3-3.2 3.3-3.2 0 2-1.3 3.2-3.3 3.2Z" />
  </Icon>
)

export const ListenIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M4.5 15.5V12a7.5 7.5 0 0 1 15 0v3.5" />
    <path d="M4.5 15h2.5v5H5.5a1 1 0 0 1-1-1v-4Z" />
    <path d="M19.5 15H17v5h1.5a1 1 0 0 0 1-1v-4Z" />
  </Icon>
)

export const QuestionIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M4.5 5.5h15v10H11l-4.5 3.5v-3.5h-2Z" />
    <path d="M10.2 8.6a1.9 1.9 0 1 1 2.6 1.8c-.5.2-.8.6-.8 1.1v.3" />
    <path d="M12 13.4v.1" />
  </Icon>
)

export const LowDataIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M5 19v-2.5" />
    <path d="M9.5 19v-5" />
    <path d="M14 19v-7.5" strokeOpacity=".35" />
    <path d="M18.5 19V9" strokeOpacity=".35" />
  </Icon>
)

export const ProgressIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="m4 6.5 1.4 1.4L8 5.3" />
    <path d="m4 12.5 1.4 1.4L8 11.3" />
    <path d="M11 6.5h9" />
    <path d="M11 12.5h9" />
    <path d="M11 18.5h9" />
    <path d="M5.5 18.5h1" />
  </Icon>
)

export const PhoneIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="7" y="3" width="10" height="18" rx="2" />
    <path d="M11 17.5h2" />
  </Icon>
)

export const ChevronIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="m6.5 9.5 5.5 5.5 5.5-5.5" />
  </Icon>
)

/** An open book with a sprout growing from its spine: someone who leads a class. */
export const BookSproutIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 20.5c-2-1.6-4.7-2.2-8.5-2.2V10c3.8 0 6.5.6 8.5 2.2 2-1.6 4.7-2.2 8.5-2.2v8.3c-3.8 0-6.5.6-8.5 2.2Z" />
    <path d="M12 20.5V7.5" />
    <path d="M12 8.5c0-2.3-1.5-3.6-4-3.6 0 2.3 1.5 3.6 4 3.6Z" />
    <path d="M12 7c0-2.5 1.6-4 4.4-4 0 2.5-1.6 4-4.4 4Z" />
  </Icon>
)

export const MailIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M5.5 5.5h13a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Z" />
    <path d="m4.2 7.5 7.8 5.7 7.8-5.7" />
  </Icon>
)

export const AlertIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.8v5" />
    <path d="M12 16.2v.1" />
  </Icon>
)

export const CheckIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="m8.3 12.3 2.5 2.5 5-5.2" />
  </Icon>
)

export const ArrowIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M5 12h13.5" />
    <path d="m13 6.5 5.5 5.5-5.5 5.5" />
  </Icon>
)
