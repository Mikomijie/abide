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
    <section id="join" aria-labelledby="join-title" className="on-primary scroll-mt-4 bg-primary text-on-primary">
      <div className={`${container} flex flex-col gap-8 py-18 sm:flex-row sm:items-center sm:justify-between lg:py-24`}>
        <div className="max-w-2xl">
          <CelebrationSprout className="mb-6 size-16 text-on-primary sm:hidden" />
          <h2 id="join-title" className="text-3xl text-on-primary">
            Bring this week’s lesson home with you.
          </h2>
          <div className="mt-8 flex flex-col items-start gap-4">
            <a
              href="#join"
              className="press inline-flex min-h-12 items-center justify-center rounded-ui border-[1.5px] border-on-primary bg-primary px-6 font-semibold text-on-primary no-underline hover:bg-primary-hover"
            >
              Join your class
            </a>
            <p className="text-sm text-on-primary/80">
              Joining opens soon. Ask your class leader at <Church /> how to get started.
            </p>
          </div>
        </div>
        <CelebrationSprout className="hidden size-24 shrink-0 text-on-primary sm:block lg:size-36" />
      </div>
    </section>
  )
}
