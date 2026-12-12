import { useClasses } from '../classes-context'
import { AppLink } from '../router'
import { useLoad } from '../useLoad'
import { db } from '../../lib/supabase'
import { ArrowIcon, VideoIcon } from '../../components/Icons'
import { Chip, Empty, IconTile } from '../cards'
import { card, label, pageTitle, row } from '../styles'
import { Loading, LoadError } from '../ui'
import { sessionColumns, type Session } from '../sessions'
import { ClassSwitcher } from '../ClassSwitcher'
import { useEffect, useEffectEvent } from 'react'

export function Live({ classId }: { classId?: string }) {
  const { current, choose } = useClasses()
  const pick = useEffectEvent((id: string) => choose(id))
  useEffect(() => {
    if (classId) pick(classId)
  }, [classId])

  const cls = current
  const { data, failed, loading, reload } = useLoad<Session[]>(
    `sessions:${cls?.id ?? 'none'}`,
    () =>
      !cls
        ? Promise.resolve({ data: [], error: null })
        : db()
            .from('sessions')
            .select(sessionColumns)
            .eq('class_id', cls.id)
            .order('created_at', { ascending: false })
            .limit(20)
            .then(({ data, error }) => ({ data: (data ?? []) as Session[], error })),
  )

  if (!cls) return null

  const live = data?.find((s) => s.kind === 'live')
  const recordings = (data ?? []).filter((s) => s.kind === 'recording' && s.id !== live?.id)

  return (
    <div className="stagger space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-4">
          <IconTile Icon={VideoIcon} />
          <div className="min-w-0">
            <p className={label}>Live</p>
            <h1 className={pageTitle}>{cls.name}</h1>
          </div>
        </div>
        <ClassSwitcher />
      </div>

      {loading ? (
        <Loading label="Opening Live" />
      ) : failed ? (
        <LoadError what="this class's sessions" retry={reload} />
      ) : (
        <>
          {live ? (
            <section aria-label="Live now" className="relative overflow-hidden rounded-card bg-primary p-6 sm:p-8">
              <div className="relative flex items-center gap-2">
                <span className="relative flex size-2.5">
                  <span className="pulse-soft absolute inline-flex size-full rounded-full bg-gold" />
                  <span className="relative inline-flex size-2.5 rounded-full bg-gold" />
                </span>
                <span className="text-[0.6875rem] font-semibold tracking-[0.12em] text-gold uppercase">Live now</span>
              </div>
              <p className="mt-3 font-heading text-2xl leading-tight text-app-bg sm:text-3xl [overflow-wrap:anywhere]">{live.title}</p>
              <AppLink
                href={`/app/session/${live.id}`}
                className="mt-5 inline-flex min-h-12 items-center justify-center gap-2 rounded-control bg-gold px-6 text-[0.9375rem] font-semibold text-ink no-underline hover:brightness-95"
              >
                <VideoIcon size={18} />
                Watch now
              </AppLink>
            </section>
          ) : (
            <Empty Icon={VideoIcon} title="Nothing live right now">
              Check back for your next class, or watch something your leader shared before.
            </Empty>
          )}

          <section aria-labelledby="past-recordings">
            <h2 id="past-recordings" className={label}>
              Past recordings
            </h2>
            {recordings.length === 0 ? (
              <p className="mt-2 text-sm text-ink-muted">Nothing recorded yet.</p>
            ) : (
              <ol className="mt-3 space-y-3">
                {recordings.map((s) => (
                  <li key={s.id}>
                    <AppLink href={`/app/session/${s.id}`} className={row}>
                      <IconTile Icon={VideoIcon} small />
                      <span className="min-w-0 flex-1">
                        <span className="block font-heading text-base leading-tight [overflow-wrap:anywhere]">{s.title}</span>
                        <span className="block text-xs text-ink-muted">Recording</span>
                      </span>
                      <ArrowIcon size={18} className="shrink-0 text-ink-muted" />
                    </AppLink>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </>
      )}
    </div>
  )
}