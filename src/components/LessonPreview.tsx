import { PhoneFrame } from './PhoneFrame'

/**
 * The sprout from the logo plus one extra leaf, which grows in as the demo's
 * reward beat. Each leaf is its own small <svg> so the browser can animate it
 * on the GPU (transforms on SVG paths run on the main thread). The leaves grow
 * from the top of the stem: 24,22 in the 48 unit box, 50% 45.8% of the icon.
 */
function GrowingSprout() {
  const leaf = 'M24 22 V14 C24 9.5 21 6 16 6 C16 10.5 19 14 24 14'
  const leafSvg = 'demo-part absolute inset-0 origin-[50%_45.8%]'
  return (
    <span className="relative size-[30px] shrink-0 text-primary" aria-hidden="true">
      <svg viewBox="0 0 48 48" width="30" height="30" className="absolute inset-0">
        <path
          d="M13 42 C19 42 24 40 24 34 V27 C24 20 19 15 11 15 C11 22 16 27 24 27 V22 C24 14 30 8 38 8 C38 16 32 22 24 22"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.75}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {/* Final state: a teal leaf. In the demo it grows in amber first, then settles to teal. */}
      <svg viewBox="0 0 48 48" width="30" height="30" className={`${leafSvg} demo-leaf`}>
        <path d={leaf} className="stroke-teal" fill="none" strokeWidth={2.75} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <svg viewBox="0 0 48 48" width="30" height="30" className={`${leafSvg} demo-leaf-amber opacity-0`}>
        <path d={leaf} className="fill-amber stroke-amber" strokeWidth={2.75} strokeLinejoin="round" />
      </svg>
    </span>
  )
}

/**
 * The hero's lesson screen. The static markup is the demo's final frame, so
 * it reads complete without JavaScript and under reduced motion. With motion
 * allowed, CSS plays a 12s loop over it (see "Hero lesson demo" in index.css).
 */
export function LessonPreview({ className = '' }: { className?: string }) {
  return (
    <PhoneFrame
      className={`demo ${className}`}
      frameClassName="phone-tilt"
      ground
      description="Preview of an Abide lesson screen: week 3 of 12, “Remaining in the vine”, a verse from John 15:4, a button to listen to the lesson read aloud, and a guided question marked done."
      captionAfter={
        <>
          {' '}
          {/* Wired up in src/client.ts: toggles .is-paused on the .demo figure. */}
          <button
            type="button"
            className="demo-toggle min-h-11 items-center px-1 align-middle font-medium text-teal-text underline decoration-1 underline-offset-4 hover:text-primary hover:decoration-2"
          >
            <span className="demo-when-playing inline-flex items-center gap-1.5">
              <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" fill="currentColor">
                <path d="M2.5 1.5h2.5v9H2.5zM7 1.5h2.5v9H7z" />
              </svg>
              Pause preview
            </span>
            <span className="demo-when-paused items-center gap-1.5">
              <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" fill="currentColor">
                <path d="M3 1.8v8.4L10 6z" />
              </svg>
              Play preview
            </span>
          </button>
        </>
      }
    >
      <div className="flex items-center gap-3 px-5 pt-4">
        <GrowingSprout />
        <div className="flex-1">
          <div className="text-2xs text-ink-muted">Week 3 of 12</div>
          <div className="mt-1 h-1 overflow-hidden rounded-full bg-surface-sunk">
            <div className="demo-part demo-week h-1 origin-left [transform:scaleX(0.3)] rounded-full bg-teal" />
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 px-5 pt-4">
        <h3 className="text-lg leading-tight">Remaining in the vine</h3>

        <blockquote className="rounded-ui bg-primary-tint px-3 py-2.5">
          <p className="font-heading text-sm leading-snug text-primary [font-variation-settings:'SOFT'_100,'WONK'_0]">
            “Abide in me, and I in you.”
          </p>
          <span className="mt-1 block text-2xs text-ink-muted">John 15:4, KJV</span>
        </blockquote>

        <div className="rounded-ui border border-border bg-canvas p-3">
          <div className="flex items-center gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-on-primary">
              <svg viewBox="0 0 12 12" width="12" height="12">
                <path d="M3.5 2.2v7.6L9.6 6z" fill="currentColor" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />
              </svg>
            </span>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-ink">Listen to this lesson</div>
              <div className="text-2xs text-ink-muted">Read aloud, 6&nbsp;min</div>
            </div>
          </div>
          <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-surface-sunk">
            <div className="demo-part demo-audio h-1 origin-left rounded-full bg-teal" />
          </div>
        </div>

        <p className="demo-part demo-text text-xs text-ink">
          Jesus calls His disciples to stay close to Him every day, not only when we gather.
          This week we look at what it means to remain.
        </p>

        <div className="demo-part demo-question rounded-ui border border-border bg-canvas p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-2xs text-ink-muted">Question 1 of 3</span>
            <span className="demo-part demo-check flex items-center gap-1 text-2xs font-semibold text-teal-text">
              <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="8" cy="8" r="6.5" />
                <path d="m5.2 8.2 1.9 1.9 3.8-4" />
              </svg>
              Done
            </span>
          </div>
          <div className="mt-1 text-xs font-semibold text-ink">
            Where is it hardest for you to stay close to Jesus during the week?
          </div>
          <div className="mt-2 rounded-ui border border-ink-muted/40 bg-surface px-2.5 py-2 text-2xs text-ink">
            At work, when the day gets busy and I forget to pray.
          </div>
        </div>

        <div className="mt-auto mb-5 rounded-ui bg-primary py-2.5 text-center text-xs font-semibold text-on-primary">
          Continue
        </div>
      </div>
    </PhoneFrame>
  )
}
