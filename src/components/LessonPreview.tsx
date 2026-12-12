import { PhoneFrame } from './PhoneFrame'
import { SproutMark } from './SproutMark'

/** The hero's lesson screen. */
export function LessonPreview({ className = '' }: { className?: string }) {
  return (
    <PhoneFrame
      className={className}
      description="Preview of an Abide lesson screen: week 3 of 12, “Remaining in the vine”, a verse from John 15:4, a button to listen to the lesson read aloud, and a guided question."
    >
      <div className="flex items-center gap-3 px-5 pt-4">
        <SproutMark size={18} className="text-primary" />
        <div className="flex-1">
          <div className="text-2xs text-ink-muted">Week 3 of 12</div>
          <div className="mt-1 h-1 rounded-full bg-surface-sunk">
            <div className="h-1 w-1/4 rounded-full bg-teal" />
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 px-5 pt-4">
        <h3 className="text-lg leading-tight">Remaining in the vine</h3>

        <blockquote className="rounded-ui bg-primary-tint px-3 py-2.5">
          <p className="font-heading text-sm leading-snug text-primary [font-variation-settings:'SOFT'_100,'WONK'_0]">
            “Abide in me, and I in you.”
          </p>
          <cite className="mt-1 block text-2xs not-italic text-ink-muted">John 15:4, KJV</cite>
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
              <div className="text-2xs text-ink-muted">Read aloud, 6 min</div>
            </div>
          </div>
          <div className="mt-2.5 h-1 rounded-full bg-surface-sunk">
            <div className="h-1 w-1/3 rounded-full bg-teal" />
          </div>
        </div>

        <p className="text-xs text-ink">
          Jesus calls His disciples to stay close to Him every day, not only when we gather.
          This week we look at what it means to remain.
        </p>

        <div className="rounded-ui border border-border bg-canvas p-3">
          <div className="text-2xs text-ink-muted">Question 1 of 3</div>
          <div className="mt-1 text-xs font-semibold text-ink">
            Where is it hardest for you to stay close to Jesus during the week?
          </div>
          <div className="mt-2 rounded-ui border border-ink-muted/40 bg-surface px-2.5 py-2 text-2xs text-ink-muted">
            Write your answer
          </div>
        </div>

        <div className="mt-auto mb-5 rounded-ui bg-primary py-2.5 text-center text-xs font-semibold text-on-primary">
          Continue
        </div>
      </div>
    </PhoneFrame>
  )
}
