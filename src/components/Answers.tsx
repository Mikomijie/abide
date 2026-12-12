import { PreviewNote, QuietLook, Screen, SourceChip } from './AppScreens'
import { container } from './layout'

const bubble = 'ml-auto w-fit max-w-[90%] rounded-ui bg-primary-tint px-4 py-3 text-primary'

export function Answers() {
  return (
    <section aria-labelledby="answers-title" className="border-y border-border bg-surface-sunk section-pad">
      <div className={`${container} grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20`}>
        <div className="lg:sticky lg:top-12 lg:self-start">
          <h2 id="answers-title" className="text-3xl">
            Answers you can trust
          </h2>
          <p className="mt-5 text-lg text-primary">Abide answers only from your own church’s teaching.</p>
          <p className="mt-4 text-ink-muted">
            Every answer names the lesson it came from, so you can go and read it yourself. When the teaching does not cover your question,
            Abide says so and points you to a person.
          </p>
          <PreviewNote className="mt-4">A preview. We are finishing this screen now.</PreviewNote>
        </div>

        <div className="space-y-5">
          <Screen label="a question answered from a lesson, with the lesson named">
            <p className={bubble}>What does it mean to remain in Jesus?</p>
            <p className="mt-4">
              It means staying joined to Him. The lesson says a branch does not struggle to make fruit. It stays on the vine, and the fruit
              comes.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="text-sm text-ink-muted">From the lesson</span>
              <SourceChip>Remaining in the vine</SourceChip>
            </div>
          </Screen>

          <Screen label="a question the teaching does not cover, passed to the facilitator" className="lg:ml-16">
            <p className={bubble}>Should I leave my job and move to Abuja?</p>
            <div className="mt-4 border-l-2 border-primary pl-4">
              <p>That is a big decision, and your lessons do not cover it. Someone who knows you can talk it through with you.</p>
              <p className="mt-2 font-semibold text-primary">Ask your facilitator.</p>
            </div>
            <div className="mt-4">
              <QuietLook>Send this to my facilitator</QuietLook>
            </div>
          </Screen>
        </div>
      </div>
    </section>
  )
}
