/** Shared page container: mobile gutters first, then a 72rem max width. */
/* Gutters respect notches when a phone is held sideways (viewport-fit=cover). */
export const container =
  'mx-auto w-full max-w-6xl pl-[max(1.25rem,env(safe-area-inset-left))] pr-[max(1.25rem,env(safe-area-inset-right))] sm:pl-[max(2rem,env(safe-area-inset-left))] sm:pr-[max(2rem,env(safe-area-inset-right))]'

/** The one primary button: gold, once in a section. */
export const primaryButton =
  'press inline-flex min-h-12 items-center justify-center rounded-ui bg-gold px-6 font-semibold text-on-gold no-underline hover:bg-gold-hover'

/** Fraunces for text that is not a real heading, such as a quote or a pictured screen. */
export const serif = "font-heading [font-variation-settings:'SOFT'_100,'WONK'_0]"

/** A quieter outlined button, for everything that is not the main action. */
export const quietButton =
  'press inline-flex min-h-11 items-center justify-center rounded-ui border border-border-strong bg-surface px-4 text-sm font-semibold text-primary hover:border-primary'

/** Navy, for an action on a light section that is not the gold one. */
export const navyButton =
  'press inline-flex min-h-12 items-center justify-center rounded-ui bg-primary px-6 font-semibold text-on-primary no-underline hover:bg-primary-hover'
