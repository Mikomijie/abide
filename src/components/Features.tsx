import type { ComponentType, ReactNode } from 'react'
import { BookIcon, CameraIcon, CardsIcon, ChatIcon, CheckIcon, GlobeIcon, ListenIcon, LowDataIcon, NotesIcon, PenIcon, QuestionIcon, ShareIcon, UsersIcon, VideoIcon, WifiOffIcon, HeartHandIcon } from './Icons'
import { container } from './layout'

/* "Everything inside Abide": a card grid. Each card opens a small preview. */

type Icon = ComponentType<{ size?: number; className?: string }>
type Feature = { title: string; line: string; Icon: Icon; preview: string[]; soon?: boolean }

const groups: { name: string; tone: string; items: Feature[] }[] = [
  {
    name: 'Bring in the teaching',
    tone: 'bg-primary-tint text-primary',
    items: [
      { title: 'Notes and PDFs', line: 'Paste it or upload it.', Icon: NotesIcon, preview: ['Remaining in the vine.pdf', 'Turn this into a lesson', 'Draft ready for you to check'] },
      { title: 'Photo of a page', line: 'Snap a printed handout.', Icon: CameraIcon, preview: ['Photo taken', 'Words read from the page', 'Correct anything, then continue'] },
      { title: 'Past recordings', line: 'Watch the class again.', Icon: VideoIcon, soon: true, preview: ['Sunday class, Remaining in the vine', 'Watch and ask while on it'] },
      { title: 'Live board', line: 'See what is on now.', Icon: BookIcon, soon: true, preview: ['Live now: Wednesday study', 'Join the class'] },
    ],
  },
  {
    name: 'Learn your way',
    tone: 'bg-sage/14 text-sage-text',
    items: [
      { title: 'Three languages', line: 'English, Pidgin, Yoruba.', Icon: GlobeIcon, preview: ['Stay in me.', 'Make una dey with me.', 'Ẹ máa gbé inú mi.'] },
      { title: 'Listen aloud', line: 'Hear it on the road.', Icon: ListenIcon, preview: ['Listen, pause, continue', 'Slow, normal or fast'] },
      { title: 'Light on data', line: 'Built for small bundles.', Icon: LowDataIcon, preview: ['Lessons are mostly text', 'Video loads only when you tap'] },
      { title: 'Works offline', line: 'Opened once, kept.', Icon: WifiOffIcon, preview: ['No network', 'Remaining in the vine still opens', 'Your answers save later'] },
    ],
  },
  {
    name: 'Understand and remember',
    tone: 'bg-gold/20 text-gold-text',
    items: [
      { title: 'Ask your lessons', line: 'Answers with their source.', Icon: ChatIcon, preview: ['How can I stay close?', 'Start with one verse each morning.', 'From Remaining in the vine'] },
      { title: 'Short quizzes', line: 'Kind, never a grade.', Icon: QuestionIcon, preview: ['How does a branch bear fruit?', 'By staying on the vine', 'Yes. Well done.'] },
      { title: 'Memory cards', line: 'Back before you forget.', Icon: CardsIcon, preview: ['Front: John 15:5', 'I remember', 'Show me again'] },
      { title: 'Private notes', line: 'Only you read them.', Icon: PenIcon, preview: ['Try it: when is it hardest?', 'Only you can see this'] },
    ],
  },
  {
    name: 'Nobody drifts unseen',
    tone: 'bg-primary-tint text-primary',
    items: [
      { title: 'This week', line: 'Who needs care first.', Icon: UsersIcon, preview: ['Emeka: drifting', 'Tolu: quiet', 'Amina: on track'] },
      { title: 'Warm nudge', line: 'You read it, then send.', Icon: ShareIcon, preview: ['Hello Tolu. We have missed you.', 'Open WhatsApp'] },
      { title: 'Check ins', line: 'A private note for you.', Icon: CheckIcon, preview: ['Mark as checked in', 'Tolu is now on track'] },
      { title: 'Questions to you', line: 'Reply when it matters.', Icon: HeartHandIcon, preview: ['A student sent a question', 'Your reply goes only to them'] },
    ],
  },
]

const Soon = () => <span className="rounded-full bg-gold/20 px-2 py-0.5 text-xs font-semibold text-gold-text">Coming soon</span>

function Card({ feature, tone }: { feature: Feature; tone: string }): ReactNode {
  const { title, line, Icon, preview, soon } = feature
  return (
    <li>
      <button type="button" data-feature aria-haspopup="dialog" className="feature-card flex size-full flex-col items-start rounded-card border border-border bg-surface p-3 text-left sm:p-4">
        <span className={`grid size-8 place-items-center rounded-control ${tone}`}>
          <Icon size={18} />
        </span>
        <span data-title className="mt-1.5 text-sm leading-snug font-semibold text-ink">
          {title}
        </span>
        <span className="text-xs leading-snug text-ink-muted">{line}</span>
        {soon && (
          <span className="mt-1.5">
            <Soon />
          </span>
        )}
      </button>
      <template>
        {soon && <Soon />}
        <p className="mt-2 text-ink-muted">{line}</p>
        <ul className="mt-4 space-y-2">
          {preview.map((row) => (
            <li key={row} className="rounded-control border border-border px-4 py-3">
              {row}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-ink-muted">A preview with example names.</p>
      </template>
    </li>
  )
}

export function Features() {
  return (
    <section aria-labelledby="features-title" data-demo="features" className="border-t border-border py-10 lg:py-16">
      <div className={container}>
        <h2 id="features-title" className="text-3xl">
          Everything inside Abide
        </h2>
        <p className="mt-2 text-ink-muted">Tap a card to peek inside.</p>
        {groups.map((group) => (
          <div key={group.name} className="mt-4">
            <h3 className="font-body text-lg font-semibold text-primary">{group.name}</h3>
            <ul className="mt-2 grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
              {group.items.map((feature) => (
                <Card key={feature.title} feature={feature} tone={group.tone} />
              ))}
            </ul>
          </div>
        ))}
      </div>
      <dialog className="sheet daylight" aria-labelledby="feature-sheet-title">
        <div className="flex items-center justify-between gap-3 border-b border-border py-2 pr-2 pl-5">
          <h3 id="feature-sheet-title" data-sheet-title className="font-body text-lg font-semibold text-ink" />
          <form method="dialog">
            <button aria-label="Close" className="grid size-11 place-items-center rounded-control text-ink-muted hover:bg-surface-sunk">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            </button>
          </form>
        </div>
        <div data-sheet-body className="overflow-y-auto p-5" />
      </dialog>
    </section>
  )
}
