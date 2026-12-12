import { container } from './layout'
import { SproutMark } from './SproutMark'

export function SiteHeader() {
  return (
    <header className="border-b border-border">
      <div className={`${container} flex h-16 items-center justify-between gap-4`}>
        <a href="/" className="flex items-center gap-2 text-primary no-underline hover:text-primary-hover" aria-label="Abide home">
          {/* The one load moment: the sprout draws itself once, then stays still. */}
          <SproutMark size={30} draw />
          <span translate="no" className="font-heading text-[1.375rem] font-semibold leading-none [font-variation-settings:'SOFT'_100,'WONK'_0]">
            Abide
          </span>
        </a>
        <a
          href="/app"
          className="press inline-flex min-h-11 items-center rounded-ui border border-primary bg-surface px-4 text-sm font-semibold text-primary no-underline hover:bg-primary-tint"
        >
          Log in
        </a>
      </div>
    </header>
  )
}
