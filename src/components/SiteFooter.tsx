import { Church } from './Church'
import { container } from './layout'
import { SproutMark } from './SproutMark'

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className={`${container} flex flex-col gap-6 py-10 text-sm text-ink-muted sm:flex-row sm:items-start sm:justify-between`}>
        <div>
          <div className="flex items-center gap-2 text-primary">
            <SproutMark size={22} />
            <span className="font-heading text-lg font-semibold [font-variation-settings:'SOFT'_100,'WONK'_0]" translate="no">Abide</span>
          </div>
          <p className="mt-2">A companion for <Church /> discipleship classes.</p>
        </div>
        <p className="sm:text-right">
          “Abide in me, and I in you.”
          <br />
          John 15:4, KJV
        </p>
      </div>
    </footer>
  )
}
