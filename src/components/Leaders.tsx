import { PreviewNote, PrimaryLook, QuietLook, Screen } from './AppScreens'
import { container, serif } from './layout'

const others = [
  { name: 'Emeka', status: 'Drifting', reason: 'Last here 12 days ago. 1 of 3 lessons done.' },
  { name: 'Amina', status: 'On track', reason: 'Last here yesterday. 3 of 3 lessons done.' },
]

function Status({ children }: { children: string }) {
  const tone = children === 'On track' ? 'bg-teal/12 text-teal-text' : 'bg-primary-tint text-primary'
  return <span className={`shrink-0 rounded-ui px-2.5 py-0.5 text-sm font-semibold ${tone}`}>{children}</span>
}

export function Leaders() {
  return (
    <section aria-labelledby="leaders-title" className="section-pad">
      <div className={container}>
        <div className="max-w-[40rem]">
          <h2 id="leaders-title" className="text-3xl">
            For leaders, see who has gone quiet
          </h2>
          <p className="mt-5 text-ink-muted">
            One calm list for the week, with the reason beside every name. You see who may need you while there is still time to reach out.
          </p>
          <PreviewNote className="mt-3" />
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-start lg:gap-12">
          <Screen label="the check in list, with a reason beside each student" className="sm:p-8">
            <p className={`${serif} text-xl font-semibold text-primary`}>This week</p>
            <ul className="mt-4">
              {others.slice(0, 1).map((s) => (
                <Row key={s.name} {...s} />
              ))}
              <li className="border-t border-border py-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold">Tolu</p>
                  <Status>Quiet</Status>
                </div>
                <p className="mt-1 text-ink-muted">Last here 8 days ago. 2 of 3 lessons done.</p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <PrimaryLook>Send a warm nudge</PrimaryLook>
                  <QuietLook>Mark as checked in</QuietLook>
                </div>
              </li>
              {others.slice(1).map((s) => (
                <Row key={s.name} {...s} />
              ))}
            </ul>
          </Screen>

          <div className="lg:pt-16">
            <h3 className="text-xl">A warm nudge, from you</h3>
            <p className="mt-1 mb-5 text-ink-muted">Abide suggests the words. You read it, change it, and tap send in WhatsApp yourself.</p>
            <Screen label="a friendly message ready to send">
              <p className="text-sm text-ink-muted">To Tolu</p>
              <p className="mt-2 rounded-ui bg-teal/12 px-4 py-3">
                Good evening Tolu. We have missed you. How are you doing? No pressure at all, I just wanted to check on you.
              </p>
            </Screen>
          </div>
        </div>

        <p className={`${serif} mt-14 max-w-[40rem] border-l-2 border-primary pl-5 text-xl leading-snug text-primary lg:mt-20`}>
          Abide points the way. Care, doctrine and judging growth stay with you.
        </p>
      </div>
    </section>
  )
}

function Row({ name, status, reason }: (typeof others)[number]) {
  return (
    <li className="border-t border-border py-5 last:pb-0">
      <div className="flex items-center justify-between gap-3">
        <p className="font-semibold">{name}</p>
        <Status>{status}</Status>
      </div>
      <p className="mt-1 text-ink-muted">{reason}</p>
    </li>
  )
}
