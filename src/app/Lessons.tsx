import { useState } from 'react'
import { BookSproutIcon, ChevronIcon } from '../components/Icons'
import { db } from '../lib/supabase'
import { Chip, Empty } from './cards'
import { AppLink } from './router'
import { primary, secondary } from './styles'
import type { LessonRow } from './types'
import { FormAlert, LoadError, Loading, SecondaryButton } from './ui'
import { useLoad } from './useLoad'

const arrow = 'grid size-11 place-items-center rounded-control text-primary hover:bg-primary-tint disabled:opacity-30'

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

  async function publish(id: string) {
    if (busy) return
    setBusy(true)
    setProblem('')
    const { error } = await db().from('lessons').update({ status: 'published' }).eq('id', id)
    setBusy(false)
    if (error) setProblem('We could not publish it. Check your connection and try again.')
    else setData((old) => old.map((l) => (l.id === id ? { ...l, status: 'published' } : l)))
  }

  if (!lessons) return failed ? <LoadError what="the lessons" retry={reload} /> : <Loading label="Loading lessons…" />

  const addLesson = (
    <AppLink href="/app/teaching" className={primary}>
      Add teaching
    </AppLink>
  )

  if (!lessons.length)
    return (
      <Empty Icon={BookSproutIcon} title="No lessons yet" action={addLesson}>
        Add something you have taught, and Abide turns it into a lesson for you to check.
      </Empty>
    )

  return (
    <>
      {problem && (
        <div className="mb-3">
          <FormAlert>{problem}</FormAlert>
        </div>
      )}
      <ol className="space-y-3">
        {lessons.map((l, i) => (
          <li key={l.id} className="flex flex-wrap items-center gap-3 rounded-control border border-border bg-surface p-4">
            <div className="min-w-0 flex-1 basis-48">
              <p className="font-semibold [overflow-wrap:anywhere]">{l.title}</p>
              <Chip tone={l.status === 'published' ? 'sage' : 'navy'}>{l.status === 'published' ? 'Published' : 'Draft'}</Chip>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <AppLink href={`/app/lesson/${l.id}`} className={secondary}>
                Edit<span className="sr-only"> {l.title}</span>
              </AppLink>
              {l.status !== 'published' && (
                <SecondaryButton onClick={() => void publish(l.id)} disabled={busy}>
                  Publish<span className="sr-only"> {l.title}</span>
                </SecondaryButton>
              )}
              {lessons.length > 1 && (
                <span className="flex">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0 || busy} aria-label={`Move ${l.title} up`} className={arrow}>
                    <ChevronIcon size={20} className="rotate-180" />
                  </button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === lessons.length - 1 || busy} aria-label={`Move ${l.title} down`} className={arrow}>
                    <ChevronIcon size={20} />
                  </button>
                </span>
              )}
            </div>
          </li>
        ))}
      </ol>
    </>
  )
}
