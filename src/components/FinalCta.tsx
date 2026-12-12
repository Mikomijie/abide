import { Church } from './Church'
import { container, primaryButton } from './layout'
import { SproutMark } from './SproutMark'

export function FinalCta() {
  return (
    <section aria-labelledby="join-title" className="midnight">
      <div className={`${container} flex flex-col gap-8 py-18 sm:flex-row sm:items-center sm:justify-between lg:py-24`}>
        <div className="max-w-2xl">
          <SproutMark size={64} className="mb-6 sm:hidden" />
          <h2 id="join-title" className="text-3xl">
            Come and grow with people who will notice when you are missing.
          </h2>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <a
              href="/app/signup"
              className={primaryButton}
            >
              Join a class
            </a>
            <a
              href="/app"
              className="inline-flex min-h-11 items-center px-1 font-medium text-link underline decoration-1 underline-offset-4 hover:text-primary hover:decoration-2"
            >
              Log in
            </a>
          </div>
          <p className="mt-5 text-sm text-ink-muted">
            Create your account, then enter the class code from your class leader at <Church />.
          </p>
        </div>
        <SproutMark size={144} className="hidden size-24 shrink-0 sm:block lg:size-36" />
      </div>
    </section>
  )
}
