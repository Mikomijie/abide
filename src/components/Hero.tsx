import { Church } from './Church'
import { container, primaryButton } from './layout'
import { StoryDemo } from './StoryDemo'

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="midnight relative isolate">
      <div className="hero-glow absolute inset-0 -z-10" aria-hidden="true" />
      <div className={`${container} grid gap-14 pt-8 pb-16 lg:grid-cols-[1.2fr_0.8fr] lg:items-start lg:gap-16 lg:pt-10 lg:pb-24`}>
        <div className="relative lg:pt-20 xl:pt-24">
          <h1 id="hero-title" className="hero-rise text-display">
            No one drifts away unseen.
          </h1>
          <p className="hero-rise hero-rise-2 mt-5 max-w-[34rem] text-lg text-ink-muted">
            For the church discipleship classes at <Church />, and the leaders who care for them.
          </p>
          <div className="hero-rise hero-rise-3 mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <a href="/app/signup" className={primaryButton}>
              Join a class
            </a>
            <a
              href="#how-it-works"
              className="inline-flex min-h-11 items-center font-medium text-link underline decoration-1 underline-offset-4 hover:text-primary hover:decoration-2"
            >
              See how it works
            </a>
          </div>
        </div>

        <div className="mx-auto w-full max-w-[18.5rem] lg:mr-0 lg:max-w-[20rem] xl:max-w-[22rem]">
          <StoryDemo className="hero-rise hero-rise-4" />
        </div>
      </div>
    </section>
  )
}
