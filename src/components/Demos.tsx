import type { ReactNode } from 'react'
import { PlayGlyph, SourceChip, Tick, VinePicture } from './AppScreens'
import { container, primaryButton, quietButton, serif } from './layout'
import { revealIndex } from './reveal'
import { SproutMark } from './SproutMark'
import { statusTone } from './status'

/*
 * The landing page's interactive demos. This file is static markup with real
 * buttons and prefilled content. src/demos.ts brings it to life, and loads only
 * when a demo comes near the screen. No network, no account, nothing is saved.
 */

const card = 'rounded-ui border border-border bg-surface p-5 shadow-lift sm:p-6'
const title = `${serif} text-lg font-semibold text-primary`
const note = 'text-sm text-ink-muted'

type SectionProps = { id: string; heading: string; line: string; children: ReactNode; flip?: boolean; band?: boolean }

/** One heading, one line, one demo. The demo stands on a calm ground. */
export function DemoSection({ id, heading, line, children, flip = false, band = false }: SectionProps) {
  return (
    <section aria-labelledby={`${id}-title`} className={`py-14 lg:py-22 ${band ? 'border-y border-border bg-surface' : ''}`}>
      <div
        data-reveal-group
        className={`${container} grid gap-7 lg:items-center lg:gap-20 ${flip ? 'lg:grid-cols-[1.15fr_0.85fr]' : 'lg:grid-cols-[0.85fr_1.15fr]'}`}
      >
        <div style={revealIndex(0)} className={`reveal-item ${flip ? 'lg:order-2' : ''}`}>
          <h2 id={`${id}-title`} className="text-3xl">
            {heading}
          </h2>
          <p className="mt-4 text-lg text-ink-muted">{line}</p>
        </div>
        <div style={revealIndex(1)} data-demo={id} className="reveal-item -mx-2 rounded-ui bg-surface-sunk p-2.5 sm:mx-0 sm:p-8 lg:px-10">
          {children}
        </div>
      </div>
    </section>
  )
}

type Tab = { label: string; lang?: string; panel: ReactNode }

/** Tabs with the first one open. Panels share one space, so nothing jumps. */
function Tabs({ id, label, tabs, className = '' }: { id: string; label: string; tabs: Tab[]; className?: string }) {
  return (
    <div data-tabs>
      <div role="tablist" aria-label={label} className={`flex flex-wrap gap-2 lg:gap-1.5 ${className}`}>
        {tabs.map((t, i) => (
          <button
            key={t.label}
            type="button"
            role="tab"
            id={`${id}-tab-${i}`}
            aria-controls={`${id}-panel-${i}`}
            aria-selected={i === 0}
            tabIndex={i === 0 ? 0 : -1}
            className="min-h-11 rounded-ui border border-border-strong bg-surface px-3 text-sm font-semibold text-ink hover:border-primary aria-selected:border-primary aria-selected:bg-primary aria-selected:text-on-primary"
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="mt-4 grid">
        {tabs.map((t, i) => (
          <div
            key={t.label}
            role="tabpanel"
            id={`${id}-panel-${i}`}
            aria-labelledby={`${id}-tab-${i}`}
            lang={t.lang}
            data-off={i === 0 ? undefined : ''}
            className="demo-panel min-w-0"
          >
            {t.panel}
          </div>
        ))}
      </div>
    </div>
  )
}

/** Reads the nearest [data-read] text aloud with the phone's own voice. */
function Listen() {
  return (
    <button type="button" data-listen className={`${quietButton} shrink-0 gap-2`}>
      <PlayGlyph />
      <span data-listen-label>Listen</span>
    </button>
  )
}

/** The sprout, with a leaf waiting. The demo script adds .is-grown. */
function Leaf({ children }: { children: ReactNode }) {
  return (
    <div data-leaf className="leaf-spot flex items-center gap-3">
      <span className="relative size-12 shrink-0 text-primary" aria-hidden="true">
        <SproutMark size={48} className="absolute inset-0" />
        <svg viewBox="0 0 48 48" className="leaf-new absolute inset-0 size-full origin-[50%_45.8%]">
          <path d="M24 22 V14 C24 9.5 21 6 16 6 C16 10.5 19 14 24 14" className="fill-sage stroke-sage" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <p role="status" data-leaf-text data-done={children} className="font-semibold text-sage-text" />
    </div>
  )
}

/* ---------------------------------------------------------------- Language */

const lines: { label: string; lang: string; text: string }[] = [
  { label: 'English', lang: 'en', text: 'Jesus says, stay in me, and I will stay in you.' },
  { label: 'Pidgin', lang: 'pcm', text: 'Jesus talk say, make una dey with me, and I go dey with una.' },
  { label: 'Yoruba', lang: 'yo', text: 'Jésù sọ pé, ẹ máa gbé inú mi, èmi yóò sì máa gbé inú yín.' },
]

export function LanguageDemo() {
  return (
    <DemoSection id="language" heading="Learn in the language you think in" line="Tap one, then tap Listen.">
      <div className={card} data-listen-area>
        <Tabs
          id="language"
          label="Lesson language"
          tabs={lines.map(({ label, lang, text }) => ({
            label,
            lang,
            panel: (
              <p data-read className={`${serif} py-3 text-xl leading-snug text-primary`}>
                {text}
              </p>
            ),
          }))}
        />
        <div className="mt-3 flex min-h-11 flex-wrap items-center gap-x-4 gap-y-2">
          <Listen />
          <p role="status" data-listen-note className={`${note} empty:hidden`} />
        </div>
      </div>
    </DemoSection>
  )
}

/* ------------------------------------------------------------------ Lesson */

function Part({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <div data-listen-area>
      <div className="flex items-center justify-between gap-3">
        <h3 className={title}>{heading}</h3>
        <Listen />
      </div>
      <div className="mt-3">{children}</div>
      <p role="status" data-listen-note className={`${note} mt-2 empty:hidden`} />
    </div>
  )
}

export function LessonDemo() {
  return (
    <DemoSection id="lesson" heading="One lesson, five small parts" line="Your leader’s teaching, made simple for a busy week." flip band>
      <div className={card}>
        <Tabs
          id="lesson"
          label="Parts of the lesson"
          tabs={[
            {
              label: 'Plain words',
              panel: (
                <Part heading="In plain words">
                  <p data-read>
                    Jesus says, stay in me, and I will stay in you. A branch does not struggle to make fruit. It stays on the vine, and the
                    fruit comes.
                  </p>
                </Part>
              ),
            },
            {
              label: 'Example',
              panel: (
                <Part heading="For example">
                  <p data-read>
                    When NEPA takes light, the freezer in the shop stays cold for a while. Then everything starts to melt. The cold was never
                    its own.
                  </p>
                </Part>
              ),
            },
            {
              label: 'Picture',
              panel: (
                <Part heading="See it">
                  <VinePicture />
                  <p data-read className={`mt-2 ${note}`}>
                    The branch is joined to the vine, so it bears fruit.
                  </p>
                </Part>
              ),
            },
            {
              label: 'Try it',
              panel: (
                <Part heading="Try it">
                  <label htmlFor="try-demo" data-read className="block">
                    Where in your week is it hardest to stay close to Jesus?
                  </label>
                  <textarea
                    id="try-demo"
                    rows={2}
                    maxLength={300}
                    autoComplete="off"
                    defaultValue="In traffic after work, when I am tired."
                    className="mt-3 block w-full resize-none rounded-ui border border-ink-muted/70 bg-surface px-4 py-3 text-ink"
                  />
                  <p className={`mt-2 ${note}`}>Private. Only you can see this.</p>
                </Part>
              ),
            },
            {
              label: 'Live it',
              panel: (
                <Part heading="Live it">
                  <p data-read>Tomorrow morning, read John 15:4 before you open any other app.</p>
                  <div className="mt-4 flex flex-wrap items-center gap-4" data-grow-area>
                    <button type="button" data-grow className={primaryButton}>
                      I did this
                    </button>
                    <Leaf>A new leaf. Well done.</Leaf>
                  </div>
                </Part>
              ),
            },
          ]}
        />
      </div>
    </DemoSection>
  )
}

/* --------------------------------------------------------------------- Ask */

const chip =
  'min-h-11 rounded-ui border border-border-strong bg-surface px-4 py-2 text-left text-sm font-semibold text-primary hover:border-primary aria-pressed:border-primary aria-pressed:bg-primary-tint'

export function AskDemo() {
  return (
    <DemoSection id="ask" heading="Ask, and see where it came from" line="Abide answers only from your own church’s teaching.">
      <div className={card}>
        <p className="text-sm font-semibold text-ink">Tap a question</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" data-ask="0" aria-pressed="false" className={chip}>
            What does it mean to stay in Jesus?
          </button>
          <button type="button" data-ask="1" aria-pressed="false" className={chip}>
            Should I leave my job?
          </button>
        </div>

        <div className="mt-5 grid border-t border-border pt-5" aria-live="polite">
          <p data-answer-hint className={`demo-panel ${note}`}>
            The answer will show here.
          </p>
          <div data-answer data-off="" className="demo-panel">
            <p data-type>
              It means staying joined to Him every day. The lesson says a branch does not struggle to make fruit. It stays on the vine, and the
              fruit comes.
            </p>
            <div data-after className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className={note}>From the lesson</span>
              <SourceChip>Remaining in the vine</SourceChip>
            </div>
          </div>
          <div data-answer data-off="" className="demo-panel border-l-2 border-primary pl-4">
            <p data-type>That is a big decision, and your lessons do not cover it. Someone who knows you can talk it through.</p>
            <div data-after>
              <p className="mt-2 font-semibold text-primary">Ask your facilitator.</p>
              <button type="button" data-send className={`${quietButton} mt-4`}>
                Send this to my facilitator
              </button>
            </div>
          </div>
        </div>
      </div>
    </DemoSection>
  )
}

/* -------------------------------------------------------------------- Quiz */

const options: [string, string][] = [
  ['By trying harder', 'Not quite. Look at the branch again. Does it struggle?'],
  ['By staying on the vine', 'Yes. The life of the vine does the work.'],
  ['By growing alone', 'Good try. A branch cut off from the vine dries up.'],
  ['By moving to another tree', 'Not this time. It already has a vine. Try once more.'],
]

export function QuizDemo() {
  return (
    <DemoSection id="quiz" heading="Practise, and grow a leaf" line="A short quiz that never makes you feel small." flip band>
      <div className={card} data-grow-area>
        <h3 id="quiz-demo-q" className={title}>
          How does a branch bear fruit?
        </h3>
        <div role="group" aria-labelledby="quiz-demo-q" className="mt-4 grid gap-2.5">
          {options.map(([text, reply], i) => (
            <button
              key={text}
              type="button"
              data-option={i === 1 ? 'right' : 'wrong'}
              data-reply={reply}
              className="quiz-option flex min-h-12 items-center justify-between gap-3 rounded-ui border border-border-strong bg-surface px-4 py-2.5 text-left font-medium text-ink hover:border-primary"
            >
              {text}
              <span className="quiz-tick text-sage-text">
                <Tick />
              </span>
            </button>
          ))}
        </div>
        <p role="status" data-quiz-reply className="mt-4 min-h-[3.2em] text-ink">
          <span className="text-ink-muted">Tap the one you think is right.</span>
        </p>
        <Leaf>You grew a new leaf.</Leaf>
      </div>
    </DemoSection>
  )
}

/* ------------------------------------------------------------------ Leader */

const messages: { label: string; lang: string; text: string }[] = [
  { label: 'English', lang: 'en', text: 'Good evening Tolu. We have missed you. How are you doing? I just wanted to check on you.' },
  { label: 'Pidgin', lang: 'pcm', text: 'Good evening Tolu. We don miss you. How you dey? I just wan check on you.' },
  { label: 'Yoruba', lang: 'yo', text: 'Ẹ káalẹ́ Tolu. Àárò yín ń sọ wá. Ṣé dáadáa ni ẹ wà? Mo kàn fẹ́ béèrè àlàáfíà yín ni.' },
]

function Status({ children }: { children: string }) {
  return (
    <span data-status className={`shrink-0 rounded-ui px-2.5 py-0.5 text-sm font-semibold ${statusTone[children]}`}>
      {children}
    </span>
  )
}

function Person({ name, status, reason, children }: { name: string; status: string; reason: string; children?: ReactNode }) {
  return (
    <li data-person={name} tabIndex={-1} className="border-t border-border py-4 outline-none">
      <div className="flex items-center justify-between gap-3">
        <p className="font-semibold">{name}</p>
        <Status>{status}</Status>
      </div>
      <p data-reason className={`mt-0.5 ${note}`}>
        {reason}
      </p>
      {children}
    </li>
  )
}

export function LeaderDemo() {
  return (
    <DemoSection
      id="leader"
      heading="For leaders, see who has gone quiet"
      line="Abide points the way. Care, doctrine and judging growth stay with you."
    >
      <div className={card}>
        <h3 className={title}>This week</h3>
        <ul data-waiting className="mt-3">
          <Person name="Emeka" status="Drifting" reason="Last here 12 days ago. 1 of 3 lessons done.">
            <div data-actions className="mt-3">
              <button type="button" data-checked className={quietButton}>
                Mark as checked in<span className="sr-only"> for Emeka</span>
              </button>
            </div>
          </Person>
          <Person name="Tolu" status="Quiet" reason="Last here 8 days ago. 2 of 3 lessons done.">
            <div data-actions className="mt-3">
              <div className="flex flex-wrap gap-2.5">
                <button type="button" data-nudge aria-expanded="false" aria-controls="nudge-card" className={primaryButton}>
                  Send a warm nudge
                </button>
                <button type="button" data-checked className={quietButton}>
                  Mark as checked in<span className="sr-only"> for Tolu</span>
                </button>
              </div>
              <div id="nudge-card" hidden className="demo-panel mt-4 rounded-ui border border-border bg-canvas p-4">
                <Tabs
                  id="nudge"
                  label="Message language"
                  tabs={messages.map(({ label, lang, text }) => ({
                    label,
                    lang,
                    panel: <p className="rounded-ui bg-sage/12 px-4 py-3">{text}</p>,
                  }))}
                />
                <p className={`mt-3 ${note}`}>In Abide this opens WhatsApp. You read it, then tap send yourself.</p>
              </div>
            </div>
          </Person>
        </ul>
        <ul data-on-track className="border-b border-border">
          <Person name="Amina" status="On track" reason="Last here yesterday. 3 of 3 lessons done." />
        </ul>
        <p role="status" data-leader-note className="sr-only" />
      </div>
    </DemoSection>
  )
}

/* ----------------------------------------------------------------- Offline */

export function OfflineDemo() {
  return (
    <DemoSection id="offline" heading="No network? The lesson still opens" line="Open a lesson once and it stays on your phone." flip band>
      <div className={card}>
        <div className="flex items-center justify-between gap-4">
          <span id="network-label" className="font-semibold">
            Turn off network
          </span>
          <button type="button" role="switch" aria-checked="false" aria-labelledby="network-label" data-network className="network-switch">
            <span />
          </button>
        </div>
        <div data-network-state className="network-state mt-3 flex items-center gap-2.5 text-sm text-ink-muted">
          <svg viewBox="0 0 24 24" width="22" height="22" className="shrink-0" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
            <path className="network-bars" d="M4 19v-3M9.3 19v-6.5M14.6 19V9M20 19V5" />
            <path className="network-cut" d="M4 4l16 16" />
          </svg>
          <p role="status" data-network-note data-on="You are online." data-offline="No network. Your saved lesson still opens.">
            You are online.
          </p>
        </div>
        <div className="mt-4 border-t border-border pt-4">
          <button type="button" data-open-lesson aria-expanded="false" aria-controls="saved-lesson" className="group flex min-h-12 w-full items-center gap-3 rounded-ui text-left">
            <span className="grid size-11 shrink-0 place-items-center rounded-ui bg-sage/12 text-sage-text">
              <PlayGlyph size={16} />
            </span>
            <span className="min-w-0">
              <span className="block font-semibold group-hover:underline">Remaining in the vine</span>
              <span className="flex items-center gap-1.5 text-sm text-sage-text">
                <Tick size={16} />
                Saved on this phone
              </span>
            </span>
          </button>
          <p id="saved-lesson" hidden className="demo-panel mt-4">
            Jesus says, stay in me, and I will stay in you. A branch does not struggle to make fruit. It stays on the vine, and the fruit comes.
          </p>
        </div>
      </div>
    </DemoSection>
  )
}

/* -------------------------------------------------------------------- Join */

export function JoinDemo() {
  return (
    <div data-demo="join" className={card}>
      <label htmlFor="join-demo" className="font-semibold">
        Class code
      </label>
      <input
        id="join-demo"
        defaultValue="ABZ 4KD"
        maxLength={8}
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        aria-describedby="join-demo-note"
        className={`${serif} mt-2 block min-h-13 w-full rounded-ui border border-ink-muted/70 bg-canvas px-4 text-xl tracking-[0.06em] text-gold-text uppercase`}
      />
      <p id="join-demo-note" className={`mt-2 mb-5 ${note}`}>
        An example. Your leader shares the real one.
      </p>
      <a href="/app/signup" className={`${primaryButton} w-full`}>
        Join a class
      </a>
    </div>
  )
}
