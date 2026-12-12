import type { ComponentType } from 'react'
import { BookSproutIcon, CheckIcon, PlantIcon, QuestionIcon, SeedIcon, SproutIcon } from './Icons'
import { container } from './layout'
import { revealIndex } from './reveal'

type Step = { who: 'Leader' | 'Student'; Icon: ComponentType<{ className?: string; size?: number }>; title: string; body: string }

/* One path shared by both: the leader plants, the student grows, the leader tends. */
const steps: Step[] = [
  { who: 'Leader', Icon: SeedIcon, title: 'Bring in your teaching', body: 'Paste your notes, or add a PDF or a photo of the handout.' },
  { who: 'Leader', Icon: BookSproutIcon, title: 'Publish the lesson', body: 'Abide drafts it. You check every word before anyone sees it.' },
  { who: 'Student', Icon: SproutIcon, title: 'Join with your class code', body: 'Open the lesson on your phone. Read it or listen to it.' },
  { who: 'Student', Icon: QuestionIcon, title: 'Ask and practise', body: 'Ask what is on your mind, then try the short quiz.' },
  { who: 'Student', Icon: PlantIcon, title: 'Grow a new leaf', body: 'Each lesson you finish adds a leaf to your plant.' },
  { who: 'Leader', Icon: CheckIcon, title: 'See who needs care', body: 'Look through the list, then reach out to the one who has gone quiet.' },
]

export function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-title" className="scroll-mt-4 border-y border-border bg-surface section-pad">
      <div className={container}>
        <div className="max-w-[40rem]">
          <h2 id="how-title" className="text-3xl">
            How it works
          </h2>
          <p className="mt-5 text-ink-muted">The leader plants, the student grows, and the leader comes looking for anyone who goes quiet.</p>
        </div>

        {/* The growth path. On desktop leaders stand on its left and students on its right. */}
        <div data-reveal-group className="relative mt-12 lg:mt-16">
          <div className="absolute top-2 bottom-2 left-[1.375rem] w-0.5 -translate-x-1/2 bg-border lg:left-1/2" aria-hidden="true" />
          <div className="reveal-grow absolute top-2 bottom-2 left-[1.375rem] w-0.5 -translate-x-1/2 bg-teal lg:left-1/2" aria-hidden="true" />
          <ol className="relative space-y-9 lg:space-y-6">
            {steps.map(({ who, Icon, title, body }, i) => {
              const leader = who === 'Leader'
              return (
                <li
                  key={title}
                  style={revealIndex(i)}
                  className={`reveal-item relative pl-16 lg:w-1/2 ${leader ? 'lg:pr-16 lg:pl-0 lg:text-right' : 'lg:ml-auto'}`}
                >
                  <span
                    className={`absolute top-0 left-0 grid size-11 place-items-center rounded-full border bg-surface lg:-translate-x-1/2 ${leader ? 'border-primary text-primary lg:left-full' : 'border-teal text-teal'}`}
                  >
                    <Icon size={24} />
                  </span>
                  <p className={`text-sm font-semibold ${leader ? 'text-primary' : 'text-teal-text'}`}>{who}</p>
                  <h3 className="mt-0.5 text-xl">{title}</h3>
                  <p className="mt-1 text-ink-muted">{body}</p>
                </li>
              )
            })}
          </ol>
        </div>
      </div>
    </section>
  )
}
