import { useState } from 'react'
import { BookSproutIcon, ChevronIcon } from '../components/Icons'
import { primaryButton } from '../components/layout'
import { db } from '../lib/supabase'
import { card, IconTile } from './cards'
import { AppLink } from './router'
import type { LessonRow } from './types'
import { FormAlert, LoadError, Loading } from './ui'
import { useLoad } from './useLoad'

const arrow = 'grid size-11 place-items-center rounded-ui text-primary hover:bg-primary-tint disabled:opacity-30'

export function Lessons({ classId }: { classId: string }) {
  const { data: lessons, failed, reload, setData } = useLoad<LessonRow[]>(`lessons ${classId}`, () =>
    db().from('lessons').select('id, material_id, title, position, status').eq('class_id', classId).order('position').order('created_at'),
  )
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')

  async function move(index: number, by: 1 | -1) {
    if (!lessons || busy) return
    const next = [...lessons]
    const [moved] = next.splice(index, 1)
    next.splice(index + by, 0, moved!)
    const ordered = next.map((l, i) => ({ ...l, position: i + 1 }))
    const changed = ordered.filter((l) => lessons.find((o) => o.id === l.id)!.position !== l.position)
    setData(() => ordered)
    setBusy(true)
    setProblem('')
    const replies = await Promise.all(changed.map((l) => db().from('lessons').update({ position: l.position }).eq('id', l.id)))
    setBusy(false)
    if (replies.some((r) => r.error)) {
      setProblem('We could not save the new order. Check your connection and try again.')
      reload()
    }
  }

  if (!lessons) return failed ? <LoadError what="the lessons" retry={reload} /> : <Loading label="Loading lessons…" />

  const addLesson = (
    <AppLink href={`/app/class/${classId}/teaching`} className={`${primaryButton} no-underline`}>
      Add lesson
    </AppLink>
  )

  if (!lessons.length)
    return (
      <section className={`max-w-[40rem] ${card}`}>
        <IconTile Icon={BookSproutIcon} />
        <h2 className="mt-5 text-xl">No lessons yet</h2>
        <p className="mt-2 mb-6 text-ink-muted">Add something you have taught, and Abide will turn it into a lesson for you to check.</p>
        {addLesson}
      </section>
    )

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl">Lessons</h2>
        {addLesson}
      </div>
      {problem && (
        <div className="mt-4">
          <FormAlert>{problem}</FormAlert>
        </div>
      )}
      <ol className="mt-5 border-t border-border">
        {lessons.map((l, i) => (
          <li key={l.id} className="flex items-center gap-2 border-b border-border py-2 sm:gap-4">
            <AppLink href={`/app/lesson/${l.id}`} className="group flex min-h-14 min-w-0 flex-1 items-center gap-4 text-ink no-underline">
              <span className="w-6 shrink-0 text-center font-heading text-xl font-semibold text-primary" aria-hidden="true">
                {i + 1}
              </span>
              <span className="min-w-0 flex-1 sm:flex sm:items-center sm:justify-between sm:gap-4">
                <span className="block font-semibold [overflow-wrap:anywhere] group-hover:underline">{l.title}</span>
                <span
                  className={`mt-1 inline-block shrink-0 rounded-ui px-2.5 py-0.5 text-sm font-semibold sm:mt-0 ${l.status === 'published' ? 'bg-sage/12 text-sage-text' : 'bg-primary-tint text-primary'}`}
                >
                  {l.status === 'published' ? 'Published' : 'Draft'}
                </span>
              </span>
            </AppLink>
            {lessons.length > 1 && (
              <span className="flex shrink-0">
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0 || busy} aria-label={`Move ${l.title} up`} className={arrow}>
                  <ChevronIcon size={20} className="rotate-180" />
                </button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === lessons.length - 1 || busy} aria-label={`Move ${l.title} down`} className={arrow}>
                  <ChevronIcon size={20} />
                </button>
              </span>
            )}
          </li>
        ))}
      </ol>
    </>
  )
}
