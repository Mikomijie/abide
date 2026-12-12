import type { ComponentType } from 'react'
import { JoinDemo } from './Demos'
import { BookSproutIcon, CheckIcon, PlantIcon, QuestionIcon, SeedIcon, SproutIcon } from './Icons'
import { container } from './layout'
import { revealIndex } from './reveal'

type Step = { Icon: ComponentType<{ className?: string; size?: number }>; label: string; leader?: boolean }

/* One path shared by both: the leader plants, the student grows, the leader tends. */
const steps: Step[] = [
  { Icon: SeedIcon, label: 'Leader adds the teaching', leader: true },
  { Icon: BookSproutIcon, label: 'Leader checks and publishes', leader: true },
  { Icon: SproutIcon, label: 'Student joins with a code' },
  { Icon: QuestionIcon, label: 'Student learns and asks' },
  { Icon: PlantIcon, label: 'Student grows a leaf' },
  { Icon: CheckIcon, label: 'Leader sees who needs care', leader: true },
]

export function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-title" className="scroll-mt-16 py-14 lg:py-22">
      <div className={`${container} grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-20`}>
        <div>
          <h2 id="how-title" className="text-3xl">
            How it works
          </h2>
          <p className="mt-4 text-lg text-ink-muted">One path, shared by leaders and students.</p>

          {/* The growth path: a line that grows down from the first step. */}
          <div data-reveal-group className="relative mt-9">
            <div className="absolute top-4 bottom-4 left-[1.375rem] w-0.5 -translate-x-1/2 bg-border" aria-hidden="true" />
            <div className="reveal-grow absolute top-4 bottom-4 left-[1.375rem] w-0.5 -translate-x-1/2 bg-sage" aria-hidden="true" />
            <ol className="relative space-y-5">
              {steps.map(({ Icon, label, leader }, i) => (
                <li key={label} style={revealIndex(i)} className="reveal-item flex items-center gap-4">
                  <span
                    className={`grid size-11 shrink-0 place-items-center rounded-full border bg-surface ${leader ? 'border-primary text-primary' : 'border-sage text-sage'}`}
                  >
                    <Icon size={24} />
                  </span>
                  <span className="text-lg font-semibold text-primary">{label}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
        <div className="-mx-2 rounded-ui bg-surface-sunk p-2.5 sm:mx-0 sm:p-8">
          <JoinDemo />
        </div>
      </div>
    </section>
  )
}
