import { container } from './layout'
import { SproutMark } from './SproutMark'

/** Midnight while it stands on a midnight band, light on the rest. src/client.ts switches it. */
export function SiteHeader() {
  return (
    <header data-header className="midnight sticky top-0 z-10">
      <div className={`${container} flex h-16 items-center justify-between gap-4`}>
        <a href="/" className="flex min-h-11 items-center gap-2 text-primary no-underline hover:text-primary-hover" aria-label="Abide home">
          {/* The one load moment: the sprout draws itself once, then stays still. */}
          <SproutMark size={30} draw />
          <span translate="no" className="font-heading text-[1.375rem] font-semibold leading-none [font-variation-settings:'SOFT'_100,'WONK'_0]">
            Abide
          </span>
        </a>
        <a
          href="/app"
          className="press inline-flex min-h-11 items-center rounded-ui border border-border-strong px-4 text-sm font-semibold text-primary no-underline hover:border-primary"
        >
          Log in
        </a>
      </div>
    </header>
  )
}
