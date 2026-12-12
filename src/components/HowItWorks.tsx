import { container } from './layout'
import { revealIndex } from './reveal'

/* One path shared by both: the leader plants, the student grows, the leader tends. */
const steps = ['Leader adds teaching', 'Leader publishes', 'Student joins', 'Student learns', 'A leaf grows', 'Leader cares']

export function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-title" className="scroll-mt-16 border-t border-border py-10 lg:py-16">
      <div className={container}>
        <h2 id="how-title" className="text-3xl">
          How it works
        </h2>
        <ol data-reveal-group className="mt-6 grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-3 lg:grid-cols-6 lg:gap-x-0">
          {steps.map((step, i) => (
            <li key={step} style={revealIndex(i)} className="reveal-item border-t-2 border-sage pt-3 lg:pr-4">
              <span className="-mt-[1.2rem] mb-2 block size-2.5 rounded-full bg-sage" aria-hidden="true" />
              <span className="font-semibold text-primary">{step}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
