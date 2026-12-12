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

export const HomeIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M4 11.5 12 4.5l8 7" />
    <path d="M6 10v9.5h12V10" />
    <path d="M10 19.5v-5h4v5" />
  </Icon>
)

export const BookIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 6.5C10 5 7.3 4.6 4 4.8v13c3.3-.2 6 .3 8 1.7 2-1.4 4.7-1.9 8-1.7v-13c-3.3-.2-6 .2-8 1.7Z" />
    <path d="M12 6.5v13" />
  </Icon>
)

export const CardsIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="7" y="7" width="13" height="13" rx="2.5" />
    <path d="M4 15V6.5A2.5 2.5 0 0 1 6.5 4H15" />
  </Icon>
)

export const SettingsIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="3" />
    <path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4 18 18M18 6l-1.6 1.6M7.6 16.4 6 18" />
  </Icon>
)

export const UsersIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="9" cy="8.5" r="3.2" />
    <path d="M3.5 19.5c.4-3.4 2.6-5.2 5.5-5.2s5.1 1.8 5.5 5.2" />
    <path d="M15.5 5.6a3.1 3.1 0 0 1 0 5.8M17 14.6c2 .6 3.2 2.2 3.5 4.4" />
  </Icon>
)

export const HeartHandIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 19.5S4.5 15 4.5 9.5A3.9 3.9 0 0 1 12 7.8a3.9 3.9 0 0 1 7.5 1.7c0 5.5-7.5 10-7.5 10Z" />
  </Icon>
)

export const MenuIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </Icon>
)

export const CloseIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="m6 6 12 12M18 6 6 18" />
  </Icon>
)

export const BackIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </Icon>
)

export const FocusIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M4 9V5.5A1.5 1.5 0 0 1 5.5 4H9M15 4h3.5A1.5 1.5 0 0 1 20 5.5V9M20 15v3.5a1.5 1.5 0 0 1-1.5 1.5H15M9 20H5.5A1.5 1.5 0 0 1 4 18.5V15" />
    <circle cx="12" cy="12" r="2.5" />
  </Icon>
)

export const LogOutIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M14 4.5H6.5a1.5 1.5 0 0 0-1.5 1.5v12a1.5 1.5 0 0 0 1.5 1.5H14" />
    <path d="M10 12h10M16.5 8.5 20 12l-3.5 3.5" />
  </Icon>
)

export const ChatIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M4.5 6.5A2 2 0 0 1 6.5 4.5h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H10l-4.5 3.5v-3.5h-1v-10Z" />
  </Icon>
)

export const PlayIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M8 5.5v13l10-6.5Z" />
  </Icon>
)

export const VideoIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="3.5" y="6" width="12.5" height="12" rx="2.5" />
    <path d="m16 10.5 4.5-3v9l-4.5-3" />
  </Icon>
)

export const UploadIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 15.5V5M8 8.5 12 4.5l4 4" />
    <path d="M5 15.5v3a1.5 1.5 0 0 0 1.5 1.5h11a1.5 1.5 0 0 0 1.5-1.5v-3" />
  </Icon>
)

export const NotesIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="5.5" y="4.5" width="13" height="16" rx="2.5" />
    <path d="M9 9.5h6M9 13h6M9 16.5h3.5" />
  </Icon>
)

export const CameraIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M4 9a2 2 0 0 1 2-2h1.5L9 5h6l1.5 2H18a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z" />
    <circle cx="12" cy="13" r="3.2" />
  </Icon>
)

export const ShareIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="6.5" cy="12" r="2.5" />
    <circle cx="17" cy="6" r="2.5" />
    <circle cx="17" cy="18" r="2.5" />
    <path d="m8.7 10.8 6.1-3.6M8.7 13.2l6.1 3.6" />
  </Icon>
)

export const CopyIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="8.5" y="8.5" width="11" height="11" rx="2.5" />
    <path d="M15.5 5.5v-.5a1 1 0 0 0-1-1H6a2 2 0 0 0-2 2v8.5a1 1 0 0 0 1 1h.5" />
  </Icon>
)

export const LeafIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M5 19c0-8.5 5.5-13.5 14-14 0 9-5 14-13 14Z" />
    <path d="M5 19c2.5-4.5 5.5-7.5 9.5-9.5" />
  </Icon>
)

export const ClockIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="8" />
    <path d="M12 7.5V12l3 2" />
  </Icon>
)

export const GlobeIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="8" />
    <path d="M4 12h16M12 4c2.4 2.3 3.4 5 3.4 8s-1 5.7-3.4 8c-2.4-2.3-3.4-5-3.4-8s1-5.7 3.4-8Z" />
  </Icon>
)

export const ShieldIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 4 5 6.5V12c0 4 3 6.8 7 8 4-1.2 7-4 7-8V6.5Z" />
    <path d="m9 12 2.2 2.2L15.2 10" />
  </Icon>
)

export const PenIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M5 19l1-4L16 5a2.1 2.1 0 0 1 3 3L9 18Z" />
    <path d="m14 7 3 3" />
  </Icon>
)

export const WifiOffIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M4 4l16 16" />
    <path d="M5 10.5a11 11 0 0 1 4-2.3M19 10.5a11 11 0 0 0-6-2.9M8 14a6.5 6.5 0 0 1 3-1.6M16 14a6.5 6.5 0 0 0-1.2-.9" />
    <path d="M12 18h.01" />
  </Icon>
)
