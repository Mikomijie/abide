import { ArrowIcon, ClockIcon, ListenIcon } from '../../components/Icons'
import { Pills } from '../cards'
import { AppLink } from '../router'
import { primary } from '../styles'
import { LAYERS, type LessonState } from './lessons'

/** The one highlighted card: where to carry on. */
export function NextLesson({ state }: { state: LessonState }) {
  const { lesson, started, layer } = state
  return (
    <section aria-label={started ? 'Continue here' : 'Start here'} className="rounded-card border-2 border-primary bg-primary-tint/50 p-6">
      <p className="flex items-center gap-2 text-[0.6875rem] font-semibold tracking-[0.12em] text-primary uppercase">
        <span className="pulse-soft size-2 rounded-full bg-primary" aria-hidden="true" />
        {started ? 'Continue here' : 'Start here'}
      </p>
      <h2 className="mt-2 text-xl [overflow-wrap:anywhere]">{lesson.title}</h2>
      {lesson.summary && <p className="mt-1 text-ink-muted">{lesson.summary}</p>}
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-muted">
        <li className="flex items-center gap-1.5">
          <ClockIcon size={18} />
          About 10 minutes
        </li>
        <li className="flex items-center gap-1.5">
          <ListenIcon size={18} />
          Listen support
        </li>
      </ul>
      {started && (
        <div className="mt-4 flex items-center gap-3">
          <Pills done={layer + 1} total={LAYERS} />
          <span className="text-xs text-ink-muted">
            Layer {layer + 1} of {LAYERS}
          </span>
        </div>
      )}
      <AppLink href={`/app/lesson/${lesson.id}`} className={`${primary} mt-5 w-full sm:w-auto`}>
        {started ? 'Continue lesson' : 'Start lesson'}
        <ArrowIcon size={18} />
      </AppLink>
    </section>
  )
}
