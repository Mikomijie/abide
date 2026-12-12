import { container } from './layout'

const next = [
  { title: 'Live board', body: 'Follow what your leader is sharing while the class is going on.' },
  { title: 'Recordings', body: 'Go back to a past class when you missed it, or want to hear it again.' },
]

export function ComingNext() {
  return (
    <section aria-labelledby="next-title" className="pt-18 lg:pt-28">
      <div className={`${container} grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20`}>
        <div>
          <h2 id="next-title" className="text-2xl">
            What is coming next
          </h2>
          <p className="mt-4 text-ink-muted">We would rather tell you plainly. These two are not ready yet.</p>
        </div>
        <dl className="border-b border-border">
          {next.map(({ title, body }) => (
            <div key={title} className="border-t border-border py-5">
              <dt className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 font-semibold">
                {title}
                <span className="rounded-ui border border-border-strong px-2.5 py-0.5 text-sm text-ink-muted">Coming soon</span>
              </dt>
              <dd className="mt-1 text-ink-muted">{body}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
