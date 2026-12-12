import type { ReactNode } from 'react'
import { LayerHead, PlayGlyph, PreviewNote, PrimaryLook, Screen, Tick, VinePicture } from './AppScreens'
import { container, serif } from './layout'

type Layer = { title: string; body: string; label: string; screen: ReactNode }

const layers: Layer[] = [
  {
    title: 'Plain words',
    body: 'The heart of the teaching, said simply.',
    label: 'the plain words part of a lesson',
    screen: (
      <>
        <LayerHead title="In plain words" />
        <p className="mt-3">
          Jesus says, stay joined to me. A branch does not struggle to make fruit. It stays on the vine, and the fruit comes.
        </p>
      </>
    ),
  },
  {
    title: 'A Nigerian example',
    body: 'Something from the life you already know.',
    label: 'the example part of a lesson',
    screen: (
      <>
        <LayerHead title="For example" />
        <p className="mt-3">
          When NEPA takes light, the freezer in the shop stays cold for a while. Then everything starts to melt. The cold was never its own. It
          came from the connection.
        </p>
      </>
    ),
  },
  {
    title: 'A picture',
    body: 'Something to see, so it stays in your mind.',
    label: 'the picture part of a lesson',
    screen: (
      <>
        <LayerHead title="See it" />
        <VinePicture />
      </>
    ),
  },
  {
    title: 'Try it',
    body: 'One question to answer in your own words.',
    label: 'the try it part of a lesson, with an answer typed in',
    screen: (
      <>
        <LayerHead title="Try it" />
        <p className="mt-3">Where in your week is it hardest to stay close to Jesus?</p>
        <p className="mt-3 rounded-ui border border-ink-muted/70 bg-surface px-4 py-3">In traffic after work, when I am tired.</p>
        <p className="mt-2 text-sm text-ink-muted">Private. Only you can see this.</p>
      </>
    ),
  },
  {
    title: 'Live it',
    body: 'One small step to take before the next class.',
    label: 'the live it part of a lesson',
    screen: (
      <>
        <LayerHead title="Live it" />
        <p className="mt-3 mb-4">Tomorrow morning, read John 15:4 before you open any other app.</p>
        <PrimaryLook>I did this</PrimaryLook>
      </>
    ),
  },
]

export function Students() {
  return (
    <section aria-labelledby="students-title" className="section-pad">
      <div className={container}>
        <div className="max-w-[40rem]">
          <h2 id="students-title" className="text-3xl">
            A lesson you can carry through the week
          </h2>
          <p className="mt-5 text-ink-muted">
            Your leader’s teaching becomes one short lesson in five parts. Take it all at once, or a little each day.
          </p>
          <PreviewNote className="mt-3" />
        </div>

        {/* One lesson page, unrolled. On desktop the five pieces join into a single screen. */}
        <ol className="mt-12 space-y-10 lg:space-y-0">
          {layers.map(({ title, body, label, screen }) => (
            <li key={title} className="group grid gap-4 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
              <div className="lg:border-t lg:border-border lg:py-7">
                <h3 className="text-xl">{title}</h3>
                <p className="mt-1 text-ink-muted">{body}</p>
              </div>
              <Screen
                label={label}
                className="lg:rounded-none lg:border-b-0 lg:px-8 lg:py-7 lg:shadow-none lg:group-first:rounded-t-ui lg:group-last:rounded-b-ui lg:group-last:border-b"
              >
                {screen}
              </Screen>
            </li>
          ))}
        </ol>

        <div className="mt-16 grid gap-12 lg:mt-24 lg:grid-cols-[1.15fr_0.85fr] lg:gap-x-16">
          <div className="lg:row-span-2">
            <h3 className="text-xl">English, Pidgin and Yoruba</h3>
            <p className="mt-1 mb-5 text-ink-muted">Change the language any time. Abide remembers your choice.</p>
            <Screen label="one lesson line in English, Pidgin and Yoruba">
              <div className="grid grid-cols-3 gap-1 rounded-ui bg-surface-sunk p-1 text-center text-sm font-semibold text-ink-muted">
                <span className="rounded-ui px-1 py-2">English</span>
                <span className="rounded-ui border border-primary bg-surface px-1 py-2 text-primary">Pidgin</span>
                <span className="rounded-ui px-1 py-2">Yoruba</span>
              </div>
              <p className={`${serif} mt-5 text-lg leading-snug text-primary`}>
                Jesus talk say, make una dey inside me, and I go dey inside una.
              </p>
              <dl className="mt-5 text-sm">
                <div className="border-t border-border py-3">
                  <dt className="font-semibold">In English</dt>
                  <dd className="text-ink-muted">Jesus says, stay in me, and I will stay in you.</dd>
                </div>
                <div className="border-t border-border pt-3">
                  <dt className="font-semibold">In Yoruba</dt>
                  <dd className="text-ink-muted" lang="yo">
                    Jésù sọ pé, ẹ máa gbé inú mi, èmi yóò sì máa gbé inú yín.
                  </dd>
                </div>
              </dl>
            </Screen>
          </div>

          <div>
            <h3 className="text-xl">Read aloud</h3>
            <p className="mt-1 mb-5 text-ink-muted">Listen on the bus, or while you cook.</p>
            <Screen label="the read aloud player, with pause and speed">
              <div className="flex items-center gap-4">
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-primary text-on-primary">
                  <svg viewBox="0 0 12 12" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                    <path d="M4 2.5v7M8 2.5v7" />
                  </svg>
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">Reading to you</p>
                  <div className="mt-2 h-1.5 rounded-full bg-surface-sunk">
                    <div className="h-1.5 w-2/5 rounded-full bg-teal" />
                  </div>
                </div>
                <span className="text-sm font-semibold text-primary">Slower</span>
              </div>
            </Screen>
          </div>

          <div>
            <h3 className="text-xl">Kind to a small phone and weak data</h3>
            <p className="mt-1 mb-5 text-ink-muted">Open a lesson once and it stays with you.</p>
            <Screen label="a saved lesson opening with no network">
              <p className="flex gap-3 text-sm text-ink-muted">
                <span className="mt-1.5 size-2.5 shrink-0 rounded-full border-2 border-ink-muted" aria-hidden="true" />
                No network now. Your saved lessons still open.
              </p>
              <div className="mt-4 flex items-center gap-3 border-t border-border pt-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-ui bg-teal/12 text-teal-text">
                  <PlayGlyph size={16} />
                </span>
                <div className="min-w-0">
                  <p className="font-semibold">Remaining in the vine</p>
                  <p className="flex items-center gap-1.5 text-sm text-teal-text">
                    <Tick size={16} />
                    Saved on this phone
                  </p>
                </div>
              </div>
            </Screen>
          </div>
        </div>
      </div>
    </section>
  )
}
