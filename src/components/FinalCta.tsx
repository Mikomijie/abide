import { JoinDemo } from './Demos'
import { container } from './layout'
import { SproutMark } from './SproutMark'

export function FinalCta() {
  return (
    <section aria-labelledby="join-title" className="midnight">
      <div className={`${container} grid gap-9 py-18 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-20 lg:py-24`}>
        <div>
          <SproutMark size={96} className="mb-6 size-16 lg:size-24" />
          <h2 id="join-title" className="text-3xl">
            Join a class that will miss you
          </h2>
          <p className="mt-4 text-lg text-ink-muted">Your class leader gives you the code.</p>
          <p className="mt-4 text-ink-muted">
            Already have an account?{' '}
            <a
              href="/app"
              className="inline-flex min-h-11 items-center font-medium text-link underline decoration-1 underline-offset-4 hover:text-primary hover:decoration-2"
            >
              Log in
            </a>
          </p>
        </div>
        <JoinDemo />
      </div>
    </section>
  )
}
