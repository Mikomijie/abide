import { Church } from './Church'
import { container } from './layout'

/** The sprout drawn large in cream, with its one leaf of amber: the page's single celebration. */
function CelebrationSprout({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" width="120" height="120" className={className} aria-hidden="true" focusable="false">
      <path
        d="M13 42 C19 42 24 40 24 34 V27 C24 20 19 15 11 15 C11 22 16 27 24 27 V22"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M24 22 C24 14 30 8 38 8 C38 16 32 22 24 22"
        className="fill-amber stroke-amber"
        strokeWidth={2}
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function FinalCta() {
  return (
    <section aria-labelledby="join-title" className="on-primary bg-primary text-on-primary">
      <div className={`${container} flex flex-col gap-8 py-18 sm:flex-row sm:items-center sm:justify-between lg:py-24`}>
        <div className="max-w-2xl">
          <CelebrationSprout className="mb-6 size-16 text-on-primary sm:hidden" />
          <h2 id="join-title" className="text-3xl text-on-primary">
            Come and grow with people who will notice when you are missing.
          </h2>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <a
              href="/app/signup"
              className="press inline-flex min-h-12 items-center justify-center rounded-ui border-[1.5px] border-on-primary bg-primary px-6 font-semibold text-on-primary no-underline hover:bg-primary-hover"
            >
              Join a class
            </a>
            <a
              href="/app"
              className="inline-flex min-h-11 items-center px-1 font-medium text-on-primary underline decoration-1 underline-offset-4 hover:decoration-2"
            >
              Log in
            </a>
          </div>
          <p className="mt-5 text-sm text-on-primary/80">
            Create your account, then enter the class code from your class leader at <Church />.
          </p>
        </div>
        <CelebrationSprout className="hidden size-24 shrink-0 text-on-primary sm:block lg:size-36" />
      </div>
    </section>
  )
}
