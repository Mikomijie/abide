import { Church } from './Church'
import { LowDataIcon, PhoneIcon } from './Icons'
import { container } from './layout'
import { SproutMark } from './SproutMark'

export function TrustLine() {
  return (
    <div className="border-y border-border bg-surface-sunk">
      <ul className={`${container} flex flex-col gap-3 py-6 text-ink sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-10`}>
        <li className="flex items-center gap-3 font-semibold text-primary">
          <SproutMark size={24} className="shrink-0" />
          <span>
            Made for <Church /> discipleship classes
          </span>
        </li>
        <li className="flex items-center gap-3">
          <PhoneIcon className="shrink-0 text-teal" />
          Works on any Android phone
        </li>
        <li className="flex items-center gap-3">
          <LowDataIcon className="shrink-0 text-teal" />
          Light on data
        </li>
      </ul>
    </div>
  )
}
