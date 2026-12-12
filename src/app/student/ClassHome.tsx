import { useEffect, useState } from 'react'
import { ArrowIcon, CheckIcon } from '../../components/Icons'
import { primaryButton, quietButton } from '../../components/layout'
import { ClassLinks } from '../ClassLinks'
import { card, textLink } from '../cards'
import { formatDate } from '../format'
import { AppLink } from '../router'
import { logActivity } from '../saved'
import { LoadError, Loading } from '../ui'
import { useLoad } from '../useLoad'
import { AskBox, SendOn } from './AskBox'
import { cardsDue, loadClass, type StudentClass } from './data'
import { OfflineNote } from './OfflineNote'
import { Plant } from './Plant'

export function ClassHome({ classId }: { classId: string }) {
  const { data: cls, failed, reload } = useLoad(`class:${classId}`, () => loadClass(classId), { keep: true })
  useEffect(() => logActivity(classId, 'open'), [classId])
  return (
    <>
      <AppLink href="/app" className={`inline-flex min-h-11 items-center ${textLink}`}>
        All classes
      </AppLink>
      {!cls ? (
        failed ? <LoadError what="this class" retry={reload} /> : <Loading label="Opening your class…" />
      ) : (
        <>
          {failed && <OfflineNote />}
          <ClassScreen cls={cls} />
        </>
      )}
    </>
  )
}

function ClassScreen({ cls }: { cls: StudentClass }) {
  const [now] = useState(() => Date.now())
  const progress = new Map(cls.progress.map((p) => [p.lesson_id, p]))
  const done = cls.lessons.filter((l) => progress.get(l.id)?.completed_at).length
  const next = cls.lessons.find((l) => !progress.get(l.id)?.completed_at)
  const due = cardsDue(cls, now).length
  const total = cls.lessons.length

  return (
    <>
      <h1 className="mt-1 text-2xl [overflow-wrap:anywhere]">{cls.name}</h1>
      <div className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-6">
        <div>
          <section aria-labelledby="lessons-title" className={card}>
            {total === 0 ? (
              <>
                <h2 id="lessons-title" className="text-xl">
                  Lessons are on the way
                </h2>
                <p className="mt-3 text-ink-muted">Your leader has not published a lesson yet. Come back after your next class.</p>
              </>
            ) : (
              <>
                <div className="flex items-center gap-5">
                  <Plant done={done} total={total} className="h-auto w-20 shrink-0 sm:w-24" />
                  <div>
                    <h2 id="lessons-title" className="text-xl">
                      {done === total ? 'Every leaf has grown' : done ? 'You are growing' : 'Your first leaf is waiting'}
                    </h2>
                    <p className="mt-1 text-ink-muted">
                      {done} of {total} lessons done.
                    </p>
                  </div>
                </div>
                {next && (
                  <AppLink href={`/app/lesson/${next.id}`} className={`${primaryButton} mt-6 w-full`}>
                    {progress.has(next.id) ? 'Continue' : 'Start'}: {next.title}
                  </AppLink>
                )}
                <ol className="mt-6 -mb-4 border-t border-border">
                  {cls.lessons.map((l) => {
                    const p = progress.get(l.id)
                    return (
                      <li key={l.id} className="border-b border-border last:border-b-0">
                        <AppLink href={`/app/lesson/${l.id}`} className="group flex min-h-14 items-center gap-3 py-3 text-ink no-underline">
                          <span className="min-w-0 flex-1">
                            <span className="block font-semibold [overflow-wrap:anywhere] group-hover:underline">{l.title}</span>
                            <span className={`flex items-center gap-1.5 text-sm ${p?.completed_at ? 'text-sage-text' : 'text-ink-muted'}`}>
                              {p?.completed_at && <CheckIcon size={18} className="shrink-0" />}
                              {p?.completed_at ? 'Done' : !p ? 'Not started' : p.quiz_score !== null ? 'Try it is left' : p.tried_at ? 'Quiz is left' : 'Started'}
                            </span>
                          </span>
                          <ArrowIcon size={20} className="shrink-0 text-primary" />
                        </AppLink>
                      </li>
                    )
                  })}
                </ol>
              </>
            )}
          </section>
        </div>

        <div className="space-y-5 lg:space-y-6">
          <section aria-labelledby="review-title" className={card}>
            <h2 id="review-title" className="text-xl">
              Today’s review
            </h2>
            {due ? (
              <>
                <p className="mt-2 text-ink-muted">{due === 1 ? 'One card is' : `${due} cards are`} ready. It takes a minute or two.</p>
                <AppLink href={`/app/class/${cls.id}/review`} className={`${quietButton} mt-4 no-underline`}>
                  Start review
                </AppLink>
              </>
            ) : (
              <p className="mt-2 text-ink-muted">{cls.progress.some((p) => p.quiz_score !== null) ? 'Nothing to review today. Come back tomorrow.' : 'Cards appear here after your first quiz.'}</p>
            )}
          </section>
          <Earlier cls={cls} now={now} />
        </div>
      </div>

      <AskBox classId={cls.id} />
      <Questions cls={cls} />
      <ClassLinks links={cls.links} />
    </>
  )
}

/** Brings back one answered question from before today, a different one each day. */
function Earlier({ cls, now }: { cls: StudentClass; now: number }) {
  const old = cls.asked.filter((q) => !q.refused && now - Date.parse(q.created_at) > 86_400_000)
  const pick = old[Math.floor(now / 86_400_000) % old.length]
  if (!pick) return null
  const source = cls.lessons.find((l) => pick.cited_lesson_ids.includes(l.id))
  return (
    <section aria-labelledby="earlier-title" className={card}>
      <h2 id="earlier-title" className="text-xl">
        You asked this earlier
      </h2>
      <p className="mt-3 font-semibold [overflow-wrap:anywhere]">{pick.question}</p>
      <details className="mt-1">
        <summary className="flex min-h-11 cursor-pointer items-center font-medium text-link hover:text-primary">What do you remember? Tap to see the answer.</summary>
        <p className="prose-width">{pick.answer}</p>
        {source && (
          <AppLink href={`/app/lesson/${source.id}`} className={`inline-flex min-h-11 items-center ${textLink}`}>
            Read {source.title} again
          </AppLink>
        )}
      </details>
    </section>
  )
}

function Questions({ cls }: { cls: StudentClass }) {
  if (!cls.asked.length) return null
  const replies = cls.asked.filter((q) => q.reply).length
  return (
    <details className={`mt-5 ${card}`} open={replies > 0}>
      <summary className="flex min-h-11 cursor-pointer items-center font-heading text-xl font-semibold text-primary [font-variation-settings:'SOFT'_100,'WONK'_0]">
        Your questions ({cls.asked.length})
      </summary>
      <ul className="mt-3 -mb-4 border-t border-border">
        {cls.asked.map((q) => (
          <li key={q.id} className="border-b border-border py-5 last:border-b-0">
            <p className="font-semibold [overflow-wrap:anywhere]">{q.question}</p>
            <p className="mt-0.5 text-sm text-ink-muted">{formatDate(q.created_at)}</p>
            {q.reply ? (
              <div className="mt-3 rounded-ui bg-sage/12 px-4 py-3">
                <p className="text-sm font-semibold text-sage-text">Your facilitator replied</p>
                <p className="mt-1 whitespace-pre-line [overflow-wrap:anywhere]">{q.reply}</p>
              </div>
            ) : (
              <p className="mt-2 prose-width">{q.answer}</p>
            )}
            {!q.reply && q.sent_at && <p className="mt-2 text-sm text-ink-muted">Sent to your facilitator. Their reply will show here.</p>}
            {q.refused && !q.sent_at && !q.reply && <SendOn id={q.id} />}
          </li>
        ))}
      </ul>
    </details>
  )
}
