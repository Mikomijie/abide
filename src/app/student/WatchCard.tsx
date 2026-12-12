import { ArrowIcon, VideoIcon } from '../../components/Icons'
import { Chip, IconTile } from '../cards'
import { AppLink } from '../router'
import { useActiveSession } from '../sessions'
import { card, secondary } from '../styles'

export function WatchCard({ classId }: { classId: string }) {
  const session = useActiveSession(classId)
  if (!session) return null
  return (
    <section aria-label="Watch the class" className={card}>
      <div className="flex flex-wrap items-center gap-4">
        <IconTile Icon={VideoIcon} small />
        <div className="min-w-[10rem] flex-1">
          <Chip tone={session.kind === 'live' ? 'sage' : 'navy'}>{session.kind === 'live' ? 'Live now' : 'This week’s class'}</Chip>
          <p className="mt-1 font-semibold [overflow-wrap:anywhere]">{session.title}</p>
        </div>
        <AppLink href={`/app/session/${session.id}`} className={`${secondary} w-full sm:w-auto`}>
          Watch the class
          <ArrowIcon size={18} />
        </AppLink>
      </div>
    </section>
  )
}
