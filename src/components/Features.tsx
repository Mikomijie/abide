import type { ComponentType, ReactNode } from 'react'
import { Church } from './Church'
import { ListenIcon, LowDataIcon, ProgressIcon, QuestionIcon } from './Icons'
import { container } from './layout'
import { ListenPreview } from './ListenPreview'

type Feature = { Icon: ComponentType<{ className?: string; size?: number }>; title: string; body: ReactNode }

const more: Feature[] = [
  {
    Icon: QuestionIcon,
    title: 'Guided questions',
    body: 'A few questions each week help you think the passage through and bring something to share in class.',
  },
  {
    Icon: LowDataIcon,
    title: 'Light on data',
    body: 'Made to load on a weak signal and use as little data as possible, so it is gentle on your data bundle.',
  },
  {
    Icon: ProgressIcon,
    title: 'Progress for class leaders',
    body: (
      <>
        Class leaders at <Church /> see who has opened the lesson and answered the questions, so
        they know who to encourage during the week.
      </>
    ),
  },
]

export function Features() {
  return (
    <section aria-labelledby="features-title" className="border-t border-border bg-surface section-pad">
      <div className={`${container} grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-20`}>
        <div className="lg:order-2">
          <div className="flex items-center gap-3 text-teal-text">
            <ListenIcon className="text-teal" />
            <span className="font-semibold">Read aloud</span>
          </div>
          <h2 id="features-title" className="mt-3 text-3xl">
            Hear the lesson, even on your busiest day
          </h2>
          <p className="mt-5 prose-width">
            Every lesson can be read aloud. Listen with your earphones in traffic, while you
            cook, or when your eyes are tired at the end of the day. You can slow it down or
            go back a little whenever you need to.
          </p>

          <ul className="mt-10 hidden border-t border-border lg:block">
            <FeatureList />
          </ul>
        </div>

        <ListenPreview
          className="mx-auto w-full max-w-[18.5rem] lg:order-1 lg:ml-0 lg:max-w-[20rem]"
        />

        <ul className="border-t border-border lg:hidden">
          <FeatureList />
        </ul>
      </div>
    </section>
  )
}

function FeatureList() {
  return more.map(({ Icon, title, body }) => (
    <li key={title} className="flex gap-4 border-b border-border py-5">
      <Icon className="mt-0.5 shrink-0 text-teal" />
      <div>
        <h3 className="font-body text-body font-semibold text-ink [font-variation-settings:normal]">{title}</h3>
        <p className="mt-1 text-ink-muted">{body}</p>
      </div>
    </li>
  ))
}
