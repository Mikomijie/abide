import { container, serif } from './layout'
import { revealIndex } from './reveal'

const sizes = '(min-width: 72rem) 41rem, (min-width: 64rem) 55vw, 100vw'
const files = (type: string) => `/images/learning-class-800.${type} 800w, /images/learning-class-1600.${type} 1600w`

export function Problem() {
  return (
    <section aria-labelledby="problem-title" className="midnight pb-18 lg:pb-28">
      <div data-reveal-group className={`${container} grid gap-8 border-t border-border pt-16 lg:grid-cols-[0.75fr_1.25fr] lg:items-center lg:gap-16 lg:pt-24`}>
        <div style={revealIndex(0)} className="reveal-item max-lg:order-2">
          <h2 id="problem-title" className="text-3xl">
            People rarely leave all at once
          </h2>
          <p className="mt-4 prose-width text-lg text-ink-muted">
            Life gets heavy, and someone quietly slips away. Leaders often notice when it is too late.
          </p>
          <p className={`${serif} mt-7 text-xl text-balance text-gold-text`}>Not a smarter class, a class that comes looking for you.</p>
        </div>
        <figure style={revealIndex(1)} className="reveal-item reveal-fade relative overflow-hidden rounded-ui">
          <picture>
            <source type="image/avif" srcSet={files('avif')} sizes={sizes} />
            <source type="image/webp" srcSet={files('webp')} sizes={sizes} />
            {/* The people sit to the right, so the narrower mobile crop keeps that side. */}
            <img
              src="/images/learning-class-800.webp"
              width={1600}
              height={900}
              loading="lazy"
              decoding="async"
              alt="A class leader and five members sit in a circle with open Bibles, talking and smiling. Some chairs beside them are empty."
              className="block aspect-[4/3] h-auto w-full object-cover object-[100%_50%] sm:aspect-video"
            />
          </picture>
          <figcaption className="absolute bottom-3 left-3 rounded-ui border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-ink sm:bottom-5 sm:left-5">
            No one drifts away unseen.
          </figcaption>
        </figure>
      </div>
    </section>
  )
}
