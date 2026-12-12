import { container, serif } from './layout'
import { revealIndex } from './reveal'

export function Problem() {
  return (
    <section aria-labelledby="problem-title" className="on-primary bg-primary py-16 text-on-primary lg:py-24">
      <div data-reveal-group className={`${container} grid gap-9 lg:grid-cols-2 lg:items-end lg:gap-20`}>
        <div style={revealIndex(0)} className="reveal-item">
          <h2 id="problem-title" className="text-3xl text-on-primary">
            People rarely leave all at once
          </h2>
          <p className="mt-4 prose-width text-lg text-on-primary/85">
            Life gets heavy, and someone quietly slips away. Leaders often notice when it is too late.
          </p>
        </div>
        <p style={revealIndex(1)} className={`${serif} reveal-item text-2xl text-balance text-on-primary`}>
          Not a smarter class, a class that comes looking for you.
        </p>
      </div>
    </section>
  )
}
