import { container } from './layout'
import { revealIndex, useReveal } from './useReveal'

const week = [
  ['Monday', 'The lesson is still fresh. Your notes are in your bag.'],
  ['Wednesday', 'A long day, then the light goes off. The notes stay where they are.'],
  ['Friday', 'Data is low, so the long teaching video can wait.'],
  ['Saturday', 'Class is tomorrow. What was last week’s passage again?'],
] as const

export function Problem() {
  const weekRef = useReveal<HTMLDivElement>()

  return (
    <section aria-labelledby="problem-title" className="on-primary bg-primary text-on-primary section-pad">
      <div className={`${container} grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20`}>
        <div>
          <h2 id="problem-title" className="text-3xl text-on-primary">
            Sunday ends. Then the week begins.
          </h2>
          <p className="mt-5 prose-width text-on-primary/85">
            In class the Word feels close and the questions feel alive. Then Monday arrives
            with work, traffic and school runs, and by Saturday last week’s lesson is hard to
            recall.
          </p>
          <figure className="mt-10 hidden border-l-2 border-on-primary/30 pl-5 lg:block">
            <blockquote className="font-heading text-xl text-on-primary [font-variation-settings:'SOFT'_100,'WONK'_0]">
              “Let the word of Christ dwell in you richly.”
            </blockquote>
            <figcaption className="mt-2 text-sm text-on-primary/75">Colossians 3:16, KJV</figcaption>
          </figure>
        </div>

        <div ref={weekRef}>
          <dl className="border-b border-on-primary/20">
            {week.map(([day, line], i) => (
              <div key={day} style={revealIndex(i)} className="reveal-item grid gap-1 border-t border-on-primary/20 py-5 sm:grid-cols-[9rem_1fr] sm:gap-6">
                <dt className="font-heading text-lg text-on-primary [font-variation-settings:'SOFT'_100,'WONK'_0]">
                  {day}
                </dt>
                <dd className="text-on-primary/85">{line}</dd>
              </div>
            ))}
          </dl>
          <p style={revealIndex(4)} className="reveal-item mt-8 text-lg text-on-primary">
            Abide keeps the lesson within reach on each of those days, so what was planted on
            Sunday has room to grow.
          </p>
          <figure style={revealIndex(5)} className="reveal-item mt-10 border-l-2 border-on-primary/30 pl-5 lg:hidden">
            <blockquote className="font-heading text-xl text-on-primary [font-variation-settings:'SOFT'_100,'WONK'_0]">
              “Let the word of Christ dwell in you richly.”
            </blockquote>
            <figcaption className="mt-2 text-sm text-on-primary/75">Colossians 3:16, KJV</figcaption>
          </figure>
        </div>
      </div>
    </section>
  )
}
