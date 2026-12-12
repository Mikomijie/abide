import { PlayGlyph, SourceChip, Tick } from './AppScreens'
import { serif } from './layout'
import { PhoneFrame } from './PhoneFrame'
import { SproutMark } from './SproutMark'

/**
 * The sprout with the leaf this lesson earned. Each leaf is its own <svg> so
 * the browser can animate it on the GPU. They grow from the top of the stem.
 */
function GrowingSprout() {
  const leaf = 'M24 22 V14 C24 9.5 21 6 16 6 C16 10.5 19 14 24 14'
  const leafSvg = 'demo-part absolute inset-0 size-full origin-[50%_45.8%]'
  return (
    <div className="relative mt-4 size-24 text-primary">
      <SproutMark size={96} className="absolute inset-0" />
      {/* Final state: a sage leaf. In the demo it grows in gold first, then settles to sage. */}
      <svg viewBox="0 0 48 48" className={`${leafSvg} demo-leaf`}>
        <path d={leaf} className="fill-sage stroke-sage" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <svg viewBox="0 0 48 48" className={`${leafSvg} demo-leaf-gold opacity-0`}>
        <path d={leaf} className="fill-gold stroke-gold" strokeWidth={2.5} strokeLinejoin="round" />
      </svg>
    </div>
  )
}

/* Scenes share one grid cell. Each is opaque and fades in over the one before. */
const scene = 'relative isolate col-start-1 row-start-1 flex flex-col gap-3 bg-surface px-5 pt-4 pb-5 rounded-[inherit]'
const sceneTitle = `${serif} text-lg leading-tight font-semibold text-primary`

/** The leader's phone, standing in front of the student's. */
function LeaderPhone() {
  return (
    <div
      className="demo-part demo-leader absolute -bottom-3 -left-2 w-[15.5rem] rounded-[calc(var(--radius-ui)*1.6)] border border-border-strong bg-surface-sunk p-1.5 shadow-lift sm:-left-8"
      aria-hidden="true"
    >
      <div className="daylight rounded-[calc(var(--radius-ui)*1.25)] p-3">
        <div className="text-2xs font-semibold text-ink-muted">The class leader’s phone</div>
        <div className="mt-2 rounded-ui border border-border bg-surface p-3">
          <div className={`${serif} text-sm leading-snug font-semibold text-primary`}>Tolu has been quiet for 8&nbsp;days</div>
          <div className="mt-2.5 rounded-ui bg-gold py-2 text-center text-xs font-semibold text-on-gold">Send a warm nudge</div>
        </div>
      </div>
    </div>
  )
}

/**
 * The hero's story: lesson, question, quiz, a new leaf, then the leader's phone.
 * The static markup is the last frame, so it reads complete without JavaScript
 * and under reduced motion. See "Hero story demo" in index.css.
 */
export function StoryDemo({ className = '' }: { className?: string }) {
  return (
    <PhoneFrame
      className={`demo ${className}`}
      frameClassName="phone-tilt"
      front={<LeaderPhone />}
      caption="Everything here is a preview with example names."
      description="Preview of Abide. A student reads a lesson in plain words, asks a question and gets an answer that names its lesson, takes a quiz and grows a new leaf. On the class leader’s phone, a card says Tolu has been quiet for 8 days, with a button to send a warm nudge."
      captionAfter={
        <>
          {' '}
          {/* Wired up in src/client.ts: toggles .is-paused on the .demo figure. */}
          <button
            type="button"
            className="demo-toggle min-h-11 items-center px-1 align-middle font-medium text-link underline decoration-1 underline-offset-4 hover:text-primary hover:decoration-2"
          >
            <span className="demo-when-playing inline-flex items-center gap-1.5">
              <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" fill="currentColor">
                <path d="M2.5 1.5h2.5v9H2.5zM7 1.5h2.5v9H7z" />
              </svg>
              Pause preview
            </span>
            <span className="demo-when-paused items-center gap-1.5">
              <PlayGlyph />
              Play preview
            </span>
          </button>
        </>
      }
    >
      <div className="flex items-center gap-2 border-b border-border px-5 pt-3 pb-2.5 text-primary">
        <SproutMark size={22} />
        <span className="min-w-0 text-xs font-semibold">Remaining in the vine</span>
      </div>

      <div className="grid flex-1 rounded-b-[calc(var(--radius-phone)-0.5rem)]">
        {/* 1. The lesson in plain words */}
        <div className={scene}>
          <div className={sceneTitle}>In plain words</div>
          <p className="text-sm text-ink">
            Jesus says, stay in me, and I will stay in you. A branch does not struggle to make fruit. It stays on the vine, and the fruit comes.
          </p>
          <div className="rounded-ui bg-primary-tint px-3 py-2.5">
            <div className={`${serif} text-sm leading-snug text-primary`}>“Abide in me, and I in you.”</div>
            <div className="mt-1 text-2xs text-ink-muted">John 15:4, KJV</div>
          </div>
          <div className="rounded-ui border border-border bg-canvas p-3">
            <div className="flex items-center gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-on-primary">
                <PlayGlyph />
              </span>
              <span className="text-xs font-semibold text-ink">Listen to this part</span>
            </div>
            <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-surface-sunk">
              <div className="demo-part demo-audio h-1 origin-left rounded-full bg-sage" />
            </div>
          </div>
        </div>

        {/* 2. A question, answered from the lesson */}
        <div className={`demo-part demo-ask ${scene}`}>
          <div className={sceneTitle}>Ask a question</div>
          <div className="ml-6 rounded-ui bg-primary-tint px-3 py-2.5 text-xs text-primary">What does it mean to stay in Jesus?</div>
          <div className="demo-part demo-answer mr-3 rounded-ui border border-border bg-canvas p-3">
            <p className="text-xs text-ink">
              It means staying joined to Him. The lesson says a branch does not struggle to make fruit. It stays on the vine, and the fruit
              comes.
            </p>
            <div className="mt-2.5">
              <SourceChip small>Remaining in the vine</SourceChip>
            </div>
          </div>
        </div>

        {/* 3. The quiz */}
        <div className={`demo-part demo-quiz ${scene}`}>
          <div className="text-2xs text-ink-muted">Question 2 of 4</div>
          <div className={sceneTitle}>How does a branch bear fruit?</div>
          <div className="space-y-2 text-xs text-ink">
            <div className="rounded-ui border border-border-strong px-3 py-2.5">By trying harder</div>
            <div className="relative rounded-ui border border-border-strong px-3 py-2.5">
              By staying on the vine
              <span className="demo-part demo-pick absolute -inset-px flex items-center justify-between gap-2 rounded-ui border border-sage bg-surface px-3 font-semibold text-sage-text">
                By staying on the vine
                <Tick size={16} />
              </span>
            </div>
            <div className="rounded-ui border border-border-strong px-3 py-2.5">By growing alone</div>
            <div className="rounded-ui border border-border-strong px-3 py-2.5">By moving to another tree</div>
          </div>
          <p className="demo-part demo-pick text-xs text-ink-muted">Yes. The life of the vine does the work.</p>
        </div>

        {/* 4. The lesson is done, and the sprout grows a leaf */}
        <div className={`demo-part demo-done items-center text-center ${scene}`}>
          <GrowingSprout />
          <div className={sceneTitle}>You grew a new leaf</div>
          <p className="text-xs text-ink-muted">Lesson done. Well done for staying with it.</p>
        </div>
      </div>
    </PhoneFrame>
  )
}
