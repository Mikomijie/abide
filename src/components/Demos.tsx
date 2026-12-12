import type { ReactNode } from 'react'
import { PlayGlyph, SourceChip, Tick, VinePicture } from './AppScreens'
import { container, primaryButton, serif } from './layout'
import { SproutMark } from './SproutMark'
import { statusTone } from './status'

/*
 * "See it work": one phone, six tabs. Static markup with real buttons and
 * prefilled words. src/demos.ts brings it to life, and loads only when it
 * comes near the screen. No network, no account, nothing is saved. The screens
 * copy the white screens in src/app: change them together.
 */

const box = 'rounded-card border border-border bg-surface p-3.5'
const label = 'text-[0.6875rem] font-semibold tracking-[0.12em] text-ink-muted uppercase'
const note = 'text-sm text-ink-muted'
const primary = 'press inline-flex min-h-11 items-center justify-center gap-2 rounded-control bg-primary px-4 text-sm font-semibold text-surface'
const secondary = 'press inline-flex min-h-11 items-center justify-center gap-2 rounded-control border border-border-strong bg-surface px-3 text-sm font-semibold text-ink-muted hover:border-primary hover:text-primary'
const pill = 'min-h-11 rounded-full border border-border-strong bg-surface px-3.5 text-sm font-semibold text-ink-muted hover:border-primary aria-selected:border-primary aria-selected:bg-primary-tint aria-selected:text-primary'

type Tab = { label: string; lang?: string; panel: ReactNode }

/** Small tabs inside a screen. Panels share one space, so nothing jumps. */
function Tabs({ id, label, tabs }: { id: string; label: string; tabs: Tab[] }) {
  return (
    <div data-tabs>
      <div role="tablist" aria-label={label} className="flex flex-wrap gap-1.5">
        {tabs.map((t, i) => (
          <button key={t.label} type="button" role="tab" id={`${id}-tab-${i}`} aria-controls={`${id}-panel-${i}`} aria-selected={i === 0} tabIndex={i === 0 ? 0 : -1} className={pill}>
            {t.label}
          </button>
        ))}
      </div>
      <div className="mt-3 grid">
        {tabs.map((t, i) => (
          <div key={t.label} role="tabpanel" id={`${id}-panel-${i}`} aria-labelledby={`${id}-tab-${i}`} lang={t.lang} data-off={i === 0 ? undefined : ''} className="demo-panel min-w-0">
            {t.panel}
          </div>
        ))}
      </div>
    </div>
  )
}

/** Reads the nearest [data-read] words aloud with the phone's own voice. */
function Listen() {
  return (
    <button type="button" data-listen className={`${secondary} shrink-0`}>
      <PlayGlyph />
      <span data-listen-label>Listen</span>
    </button>
  )
}

/** The sprout, with a leaf waiting. The demo script adds .is-grown. */
function Leaf({ children }: { children: string }) {
  return (
    <div data-leaf className="leaf-spot mt-2 flex items-center gap-2">
      <span className="relative size-11 shrink-0 text-primary" aria-hidden="true">
        <SproutMark size={44} className="absolute inset-0" />
        <svg viewBox="0 0 48 48" className="leaf-new absolute inset-0 size-full origin-[50%_45.8%]">
          <path d="M24 22 V14 C24 9.5 21 6 16 6 C16 10.5 19 14 24 14" className="fill-sage stroke-sage" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <p role="status" data-leaf-text data-done={children} className="text-sm font-semibold text-sage-text" />
    </div>
  )
}

/* ---------------------------------------------------------------- Language */

const lines = [
  { label: 'English', lang: 'en', text: 'Jesus says, stay in me, and I will stay in you.' },
  { label: 'Pidgin', lang: 'pcm', text: 'Jesus talk say, make una dey with me, and I go dey with una.' },
  { label: 'Yoruba', lang: 'yo', text: 'Jésù sọ pé, ẹ máa gbé inú mi, èmi yóò sì máa gbé inú yín.' },
]

function Language() {
  return (
    <div data-listen-area className={box}>
      <p className={label}>In plain words</p>
      <div className="mt-3">
        <Tabs
          id="lang"
          label="Lesson language"
          tabs={lines.map((l) => ({
            label: l.label,
            lang: l.lang,
            panel: (
              <p data-read className="text-lg leading-relaxed font-semibold text-primary">
                {l.text}
              </p>
            ),
          }))}
        />
      </div>
      <div className="mt-3">
        <Listen />
        <p role="status" data-listen-note className={`mt-2 empty:hidden ${note}`} />
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ Lesson */

function Part({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <li data-listen-area className={`flex w-[88%] shrink-0 snap-center flex-col ${box}`}>
      <h3 className={label}>{heading}</h3>
      <div className="mt-2 flex-1">{children}</div>
      <p role="status" data-listen-note className={`mt-2 empty:hidden ${note}`} />
    </li>
  )
}

function Lesson() {
  return (
    <>
      <p className="font-semibold">Remaining in the vine</p>
      <p className={note}>Swipe for all five parts.</p>
      <ul tabIndex={0} aria-label="The five parts of the lesson" className="-mx-3 mt-3 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-3 pb-2">
        <Part heading="In plain words">
          <p data-read>A branch does not struggle to make fruit. It stays on the vine, and the fruit comes.</p>
          <div className="mt-3">
            <Listen />
          </div>
        </Part>
        <Part heading="A Nigerian example">
          <p data-read>When NEPA takes light, the shop freezer stays cold for a while. The cold was never its own.</p>
        </Part>
        <Part heading="See it">
          <VinePicture />
          <p className={`mt-2 ${note}`}>Joined to the vine, it bears fruit.</p>
        </Part>
        <Part heading="Try it">
          <label htmlFor="try-demo" className="block">
            When is it hardest to stay close?
          </label>
          <textarea id="try-demo" rows={2} maxLength={300} autoComplete="off" defaultValue="In traffic after work." className="mt-2 block w-full resize-none rounded-control border border-border-strong bg-surface px-3 py-2 text-ink" />
          <p className={`mt-1 ${note}`}>Private. Only you can see this.</p>
        </Part>
        <Part heading="Live it">
          <p data-read>Tomorrow, read John 15:4 before any other app.</p>
          <div data-grow-area className="mt-3">
            <button type="button" data-grow className={primary}>
              I did this
            </button>
            <Leaf>A new leaf. Well done.</Leaf>
          </div>
        </Part>
      </ul>
    </>
  )
}

/* --------------------------------------------------------------------- Ask */

const chip = 'min-h-11 rounded-full border border-border-strong bg-surface px-3.5 py-1.5 text-left text-sm font-semibold text-primary hover:border-primary aria-pressed:border-primary aria-pressed:bg-primary-tint'

function Ask() {
  return (
    <div className={box}>
      <p className={label}>Ask a question</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" data-ask="0" aria-pressed="false" className={chip}>
          What does it mean to stay in Jesus?
        </button>
        <button type="button" data-ask="1" aria-pressed="false" className={chip}>
          Should I leave my job?
        </button>
      </div>
      <div className="mt-4 grid border-t border-border pt-4" aria-live="polite">
        <p data-answer-hint className={`demo-panel ${note}`}>
          Tap a question. The answer shows here.
        </p>
        <div data-answer data-off="" className="demo-panel">
          <p data-type>It means staying joined to Him every day. A branch stays on the vine, and the fruit comes.</p>
          <div data-after className="mt-3 flex flex-wrap items-center gap-2">
            <span className={note}>From the lesson</span>
            <SourceChip>Remaining in the vine</SourceChip>
          </div>
        </div>
        <div data-answer data-off="" className="demo-panel">
          <p data-type>Your lessons do not cover this. Someone who knows you can talk it through.</p>
          <div data-after>
            <p className="mt-2 font-semibold text-primary">Ask your facilitator.</p>
            <button type="button" data-send className={`mt-3 ${secondary}`}>
              Send this to my facilitator
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------- Quiz */

const options: [string, string][] = [
  ['By trying harder', 'Not quite. Does a branch struggle?'],
  ['By staying on the vine', 'Yes. The life of the vine does the work.'],
  ['By growing alone', 'Good try. A branch cut off dries up.'],
]

function Quiz() {
  return (
    <div data-grow-area>
      <div className="h-2 overflow-hidden rounded-full bg-surface-sunk" aria-hidden="true">
        <div className="h-2 w-2/5 rounded-full bg-primary" />
      </div>
      <h3 id="quiz-demo-q" className="mt-4 font-body text-lg font-semibold text-ink">
        How does a branch bear fruit?
      </h3>
      <div role="group" aria-labelledby="quiz-demo-q" className="mt-3 grid gap-2">
        {options.map(([text, reply], i) => (
          <button
            key={text}
            type="button"
            data-option={i === 1 ? 'right' : 'wrong'}
            data-reply={reply}
            className="quiz-option flex min-h-12 items-center justify-between gap-2 rounded-control border border-border bg-surface px-3.5 py-2 text-left font-medium text-ink hover:border-primary"
          >
            {text}
            <span className="quiz-tick text-sage-text">
              <Tick />
            </span>
          </button>
        ))}
      </div>
      <p role="status" data-quiz-reply className="mt-3 min-h-[3.2em] text-sm">
        <span className="text-ink-muted">Tap the one you think is right.</span>
      </p>
      <Leaf>You grew a new leaf.</Leaf>
    </div>
  )
}

/* ---------------------------------------------------------------- Check in */

const messages = [
  { label: 'English', lang: 'en', text: 'Hello Tolu. We have missed you. How are you doing?' },
  { label: 'Pidgin', lang: 'pcm', text: 'Hello Tolu. We don miss you. How you dey?' },
  { label: 'Yoruba', lang: 'yo', text: 'Ẹ ǹlẹ́ o Tolu. Àárò yín ń sọ wá. Ṣé dáadáa ni ẹ wà?' },
]

function Person({ name, status, reason, children }: { name: string; status: string; reason: string; children?: ReactNode }) {
  return (
    <li data-person={name} tabIndex={-1} className={box}>
      <div className="flex items-center justify-between gap-2">
        <p className="font-semibold">{name}</p>
        <span data-status className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusTone[status]}`}>
          {status}
        </span>
      </div>
      <p data-reason className={note}>
        {reason}
      </p>
      {children}
    </li>
  )
}

const checked = (name: string) => (
  <button type="button" data-checked className={secondary}>
    Mark as checked in<span className="sr-only"> for {name}</span>
  </button>
)

function CheckIn() {
  return (
    <>
      <p className={label}>Who needs care first</p>
      <ul data-waiting className="mt-2 space-y-2">
        <Person name="Emeka" status="Drifting" reason="Last here 12 days ago. 1 of 3 lessons done.">
          <div data-actions className="mt-2">
            {checked('Emeka')}
          </div>
        </Person>
        <Person name="Tolu" status="Quiet" reason="Last here 8 days ago. 2 of 3 lessons done.">
          <div data-actions className="mt-2">
            <div className="flex flex-wrap gap-2">
              <button type="button" data-nudge aria-expanded="false" aria-controls="nudge-card" className={primary}>
                Send a warm nudge
              </button>
              {checked('Tolu')}
            </div>
            <div id="nudge-card" hidden className="demo-panel mt-3 border-t border-border pt-3">
              <Tabs id="nudge" label="Message language" tabs={messages.map((m) => ({ label: m.label, lang: m.lang, panel: <p className="rounded-control bg-sage/12 px-3 py-2 text-sm">{m.text}</p> }))} />
              <p className={`mt-2 ${note}`}>Opens WhatsApp. You tap send yourself.</p>
            </div>
          </div>
        </Person>
      </ul>
      <ul data-on-track className="mt-2 space-y-2">
        <Person name="Amina" status="On track" reason="Last here yesterday. 3 of 3 lessons done." />
      </ul>
      <p role="status" data-leader-note className="sr-only" />
    </>
  )
}

/* ----------------------------------------------------------------- Offline */

function Offline() {
  return (
    <div className={box}>
      <div className="flex items-center justify-between gap-3">
        <span id="network-label" className="font-semibold">
          Turn off network
        </span>
        <button type="button" role="switch" aria-checked="false" aria-labelledby="network-label" data-network className="network-switch">
          <span />
        </button>
      </div>
      <div data-network-state className="network-state mt-2 flex items-center gap-2 text-sm text-ink-muted">
        <svg viewBox="0 0 24 24" width="22" height="22" className="shrink-0" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
          <path className="network-bars" d="M4 19v-3M9.3 19v-6.5M14.6 19V9M20 19V5" />
          <path className="network-cut" d="M4 4l16 16" />
        </svg>
        <p role="status" data-network-note data-on="You are online." data-offline="No network. Your saved lesson still opens.">
          You are online.
        </p>
      </div>
      <div className="mt-3 border-t border-border pt-3">
        <button type="button" data-open-lesson aria-expanded="false" aria-controls="saved-lesson" className="group flex min-h-12 w-full items-center gap-3 rounded-control text-left">
          <span className="grid size-10 shrink-0 place-items-center rounded-control bg-sage/12 text-sage-text">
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
        <p id="saved-lesson" hidden className="demo-panel mt-3">
          A branch does not struggle to make fruit. It stays on the vine, and the fruit comes.
        </p>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------- See it work */

const screens = [
  { name: 'Language', caption: 'English, Pidgin or Yoruba, read aloud.', part: 'language', Screen: Language },
  { name: 'Lesson', caption: 'Five small parts, and one private answer.', part: 'lesson', Screen: Lesson },
  { name: 'Ask', caption: 'Answers name the lesson they came from.', part: 'ask', Screen: Ask },
  { name: 'Quiz', caption: 'Kind feedback, then a leaf grows.', part: 'quiz', Screen: Quiz },
  { name: 'Check in', caption: 'Leaders see who has gone quiet.', part: 'leader', Screen: CheckIn },
  { name: 'Offline', caption: 'A lesson opened once stays open.', part: 'offline', Screen: Offline },
]

export function SeeItWork() {
  return (
    <section aria-labelledby="see-title" data-demo="see" className="py-10 lg:py-16">
      <div className={container}>
        <h2 id="see-title" className="text-3xl">
          See it work
        </h2>
        <p className="mt-2 text-ink-muted">Everything here is a preview with example names.</p>

        <div data-tabs data-main-tabs className="mt-6 grid gap-4 lg:grid-cols-[13rem_minmax(0,23rem)] lg:items-start lg:justify-center lg:gap-10">
          <div role="tablist" aria-label="Parts of Abide" className="flex min-w-0 gap-2 overflow-x-auto p-1 lg:flex-col">
            {screens.map((s, i) => (
              <button
                key={s.name}
                type="button"
                role="tab"
                id={`see-tab-${i}`}
                aria-controls={`see-panel-${i}`}
                aria-selected={i === 0}
                tabIndex={i === 0 ? 0 : -1}
                data-caption={s.caption}
                className="min-h-11 shrink-0 rounded-control border border-border bg-surface px-4 text-left font-semibold whitespace-nowrap text-ink-muted hover:border-primary aria-selected:border-primary aria-selected:bg-primary-tint aria-selected:text-primary"
              >
                {s.name}
              </button>
            ))}
          </div>

          <div className="mx-auto w-full max-w-[23rem] min-w-0">
            <div className="rounded-phone border border-border-strong bg-surface-sunk p-2 shadow-lift">
              <div className="daylight overflow-hidden rounded-[calc(var(--radius-phone)-0.5rem)] bg-surface text-[0.9375rem]">
                <div className="flex items-center gap-3 border-b border-border px-3 py-2.5" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="20" height="20" className="text-primary" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
                    <path d="M4 7h16M4 12h16M4 17h16" />
                  </svg>
                  <span className="min-w-0 flex-1 truncate text-sm text-ink-muted">Foundations</span>
                  <span className="grid size-7 place-items-center rounded-full bg-primary text-xs font-semibold text-surface">A</span>
                </div>
                <div className="grid">
                  {screens.map(({ name, part, Screen }, i) => (
                    <div key={name} role="tabpanel" id={`see-panel-${i}`} aria-labelledby={`see-tab-${i}`} data-part={part} data-off={i === 0 ? undefined : ''} className="demo-panel min-w-0 p-3">
                      <Screen />
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between gap-3">
              <p data-caption-line className={note}>
                {screens[0]!.caption}
              </p>
              <button type="button" data-auto hidden className={`${secondary} shrink-0`}>
                Pause
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* -------------------------------------------------------------------- Join */

export function JoinDemo() {
  return (
    <div data-demo="join" className="rounded-card border border-border bg-surface p-5 shadow-lift sm:p-6">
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
        className={`${serif} mt-2 block min-h-13 w-full rounded-control border border-ink-muted/70 bg-canvas px-4 text-xl tracking-[0.06em] text-gold-text uppercase`}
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
