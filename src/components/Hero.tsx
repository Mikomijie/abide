import { Church } from './Church'
import { container, primaryButton } from './layout'
import { LessonPreview } from './LessonPreview'

export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className={`${container} grid gap-14 pt-10 pb-16 lg:grid-cols-[1.2fr_0.8fr] lg:items-start lg:gap-16 lg:pt-16 lg:pb-24`}
    >
      <div className="lg:pt-20 xl:pt-24">
        <h1 id="hero-title" className="hero-rise text-display">
          What you learn in class can keep growing all week.
        </h1>
        <p className="hero-rise hero-rise-2 mt-5 max-w-[34rem] text-lg text-ink-muted">
          The companion for <Church /> discipleship classes. Read or listen to this week’s
          lesson, reflect on a few questions, and come to class ready.
        </p>
        <div className="hero-rise hero-rise-3 mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          <a href="/app/signup" className={primaryButton}>
            Join a class
          </a>
          <a
            href="#how-it-works"
            className="font-medium text-teal-text underline decoration-1 underline-offset-4 hover:text-primary hover:decoration-2"
          >
            See how a lesson works
          </a>
        </div>
      </div>

      <LessonPreview className="hero-rise hero-rise-4 mx-auto w-full max-w-[18.5rem] lg:mr-0 lg:max-w-[20rem] xl:max-w-[22rem]" />
    </section>
  )
}
