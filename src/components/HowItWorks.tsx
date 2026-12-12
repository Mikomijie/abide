import type { ComponentType } from 'react'
import { PlantIcon, SeedIcon, SproutIcon } from './Icons'
import { container } from './layout'
import { revealIndex, useReveal } from './useReveal'

type Stage = { Icon: ComponentType<{ className?: string; size?: number }>; title: string; body: string }

const stages: Stage[] = [
  {
    Icon: SeedIcon,
    title: 'The lesson is planted',
    body: 'After class, this week’s lesson is on your phone: the passage, a short reading, and a few questions from your class leader.',
  },
  {
    Icon: SproutIcon,
    title: 'It grows through the week',
    body: 'Read on your break, or listen on the bus or while you cook. Answer the questions in your own words, a little at a time.',
  },
  {
    Icon: PlantIcon,
    title: 'You come to class ready',
    body: 'You arrive with the passage fresh and something to share. Your leader can see who is keeping up and who might need a call.',
  },
]

/** A small marker on the line for the two Sundays. */
function Sunday({ label, i }: { label: string; i: number }) {
  return (
    <li style={revealIndex(i)} className="reveal-item relative flex items-center gap-4 pl-14 text-sm text-ink-muted">
      <span className="absolute left-[1.375rem] size-2.5 -translate-x-1/2 rounded-full border-2 border-primary bg-canvas" />
      {label}
    </li>
  )
}

export function HowItWorks() {
  const pathRef = useReveal<HTMLDivElement>()

  return (
    <section id="how-it-works" aria-labelledby="how-title" className="section-pad">
      <div className={`${container} grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20`}>
        <div className="lg:sticky lg:top-12 lg:self-start">
          <h2 id="how-title" className="text-3xl">
            How a week with Abide works
          </h2>
          <p className="mt-5 prose-width text-ink-muted">
            Each lesson follows the rhythm of your class, from one Sunday to the next. A
            little each day is enough.
          </p>
        </div>

        {/* The growth path: the line from one Sunday to the next, turned upright. */}
        <div ref={pathRef} className="relative">
          <div className="absolute top-2 bottom-2 left-[1.375rem] w-0.5 -translate-x-1/2 bg-border" aria-hidden="true" />
          <div
            className="reveal-grow absolute top-2 bottom-2 left-[1.375rem] w-0.5 -translate-x-1/2 bg-teal"
            aria-hidden="true"
          />
          <ol className="relative space-y-10">
            <Sunday label="Sunday class" i={0} />
            {stages.map(({ Icon, title, body }, i) => (
              <li key={title} style={revealIndex(i + 1)} className="reveal-item relative pl-16">
                <span className="absolute top-0 left-0 grid size-11 place-items-center rounded-full border border-border bg-canvas text-teal">
                  <Icon size={24} />
                </span>
                <h3 className="pt-1.5 text-xl">{title}</h3>
                <p className="mt-2 prose-width">{body}</p>
              </li>
            ))}
            <Sunday label="Next Sunday" i={4} />
          </ol>
        </div>
      </div>
    </section>
  )
}
