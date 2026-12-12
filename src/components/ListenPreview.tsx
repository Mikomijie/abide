import { PhoneFrame } from './PhoneFrame'

/** The features section's read aloud screen. */
export function ListenPreview({ className = '' }: { className?: string }) {
  return (
    <PhoneFrame
      className={className}
      caption="Preview of the read aloud screen. The app is still being built."
      description="Preview of the Abide read aloud screen: the lesson “Remaining in the vine” being read aloud, two minutes in, with play controls and a reading speed setting."
    >
      <div className="flex items-center gap-2 px-5 pt-4 text-2xs text-ink-muted">
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m14.5 6.5-5.5 5.5 5.5 5.5" />
        </svg>
        Week 3 of 12
      </div>

      <div className="flex flex-1 flex-col px-5 pt-4">
        <div className="text-2xs text-teal-text">Reading aloud</div>
        <h3 className="mt-1 text-lg leading-tight">Remaining in the vine</h3>

        <div className="mt-3 space-y-2.5 text-xs text-ink">
          <p>
            Jesus spoke these words on the night before the cross. He knew His friends were
            about to be scattered.
          </p>
          <p>
            “I am the vine, ye are the branches.” A branch does not strain to bear fruit. It
            stays joined to the vine, and the life of the vine flows through it.
          </p>
          <p className="text-ink-muted">
            In the same way, we grow by staying close to Him through the ordinary days: at
            work, at home, in traffic, in the quiet before sleep.
          </p>
          <p className="text-ink-muted">
            This week, notice the moments you drift, and turn back to Him in them.
          </p>
        </div>

        <div className="mt-auto mb-5 rounded-ui border border-border bg-canvas p-3">
          <div className="h-1 rounded-full bg-surface-sunk">
            <div className="h-1 w-2/5 rounded-full bg-teal" />
          </div>
          <div className="mt-1.5 flex justify-between text-2xs text-ink-muted tabular-nums">
            <span>2:24</span>
            <span>6:00</span>
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span className="w-8 text-2xs font-semibold text-ink">1x</span>
            <div className="flex items-center gap-4 text-ink">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 12a8 8 0 1 0 2.3-5.6" />
                <path d="M4 4v4.5h4.5" />
              </svg>
              <span className="grid size-10 place-items-center rounded-full bg-primary text-on-primary">
                <svg viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M4 2.5v7M8 2.5v7" />
                </svg>
              </span>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 12a8 8 0 1 1-2.3-5.6" />
                <path d="M20 4v4.5h-4.5" />
              </svg>
            </div>
            <span className="w-8" />
          </div>
        </div>
      </div>
    </PhoneFrame>
  )
}
