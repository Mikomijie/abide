import { useState } from 'react'
import { SeedIcon } from '../components/Icons'
import { db } from '../lib/supabase'
import { AddTeaching } from './AddTeaching'
import { callApi, errorWords } from './api'
import { IconTile } from './cards'
import { ClassLinks } from './ClassLinks'
import { Lessons } from './Lessons'
import { formatDate } from './format'
import { navigate } from './navigation'
import { AppLink } from './router'
import { ComingSoonCards, SessionList } from './SessionForm'
import { card, label, textLink } from './styles'
import type { Material, MaterialKind } from './types'
import { FormAlert, LoadError, Loading, SecondaryButton, TextButton } from './ui'
import { useLoad } from './useLoad'

type Item = Material & { lesson: string | null; hasText: boolean }

const names: Record<MaterialKind, string> = {
  text: 'Text',
  pdf: 'PDF',
  image: 'Photo of a handout',
  video_link: 'Past recording',
  live_link: 'Live session',
}
/** OpenRouter's free models: about 50 requests a day. The same number is in supabase/schema_v3.sql. */
const DAILY_FREE = 50

export function Teaching({ classId }: { classId: string }) {
  const items = useLoad<Item[]>(`teaching ${classId}`, async () => {
    const [materials, lessons, notes] = await Promise.all([
      db().from('materials').select('id, kind, title, url, created_at').eq('class_id', classId).order('created_at', { ascending: false }),
      db().from('lessons').select('id, material_id').eq('class_id', classId).order('created_at', { ascending: false }),
      // Only the ids, so long teachings are not downloaded just to list them.
      db().from('materials').select('id').eq('class_id', classId).not('body_text', 'is', null),
    ])
    if (materials.error || lessons.error || notes.error) return { data: null, error: true }
    const withText = new Set(notes.data.map((n) => n.id as string))
    const data = (materials.data as Material[]).map((m) => ({
      ...m,
      hasText: withText.has(m.id),
      lesson: (lessons.data.find((l) => l.material_id === m.id)?.id as string | undefined) ?? null,
    }))
    return { data, error: null }
  })
  const used = useLoad<number>('ai used', () => db().rpc('ai_used_today'))

  const [making, setMaking] = useState<string | null>(null)
  const [problem, setProblem] = useState('')
  const [sessions, setSessions] = useState(0)

  async function makeLesson(materialId: string, again = false) {
    if (making) return
    setMaking(materialId)
    setProblem('')
    window.scrollTo(0, 0)
    try {
      const { lesson_id } = await callApi<{ lesson_id: string }>('generate-lesson', { action: 'lesson', material_id: materialId, again })
      // Only move on if the leader is still on this screen.
      if (window.location.pathname === '/app/teaching') navigate(`/app/lesson/${lesson_id}`)
    } catch (error) {
      setProblem(errorWords(error))
      used.reload()
    } finally {
      setMaking(null)
    }
  }

  const readable = items.data?.filter((m) => m.hasText) ?? []

  return (
    <div className="cream-screen">
      {used.data !== null && (
        <p className="mb-4 text-sm text-ink-muted">
          AI requests used today: <span className="font-semibold text-ink tabular-nums">{used.data}</span> of {DAILY_FREE}
        </p>
      )}
      <div role="status">{making && <Making />}</div>
      {problem && (
        <div className="mb-6">
          <FormAlert>{problem} Your teaching is saved below.</FormAlert>
        </div>
      )}

      {/* Hidden while a lesson is being made, not removed, so nothing typed is lost. */}
      <div hidden={making !== null}>
        <AddTeaching
          classId={classId}
          usedAi={used.reload}
          onSession={() => setSessions((n) => n + 1)}
          onSaved={(id, make) => {
            items.reload()
            if (make) void makeLesson(id)
          }}
        />

        <section aria-labelledby="class-lessons" className="mt-6">
          <h2 id="class-lessons" className={label}>
            Your lessons
          </h2>
          <div className="mt-3">
            <Lessons key={items.data?.filter((m) => m.lesson).length} classId={classId} />
          </div>
        </section>

        <section aria-labelledby="saved-teaching" className="mt-6">
          <h2 id="saved-teaching" className={label}>
            Your teaching
          </h2>
          {!items.data ? (
            items.failed ? <LoadError what="your teaching" retry={items.reload} /> : <Loading label="Loading your teaching…" />
          ) : readable.length === 0 ? (
            <p className="mt-3 text-ink-muted">Nothing here yet. Add your first teaching above and Abide will help you make a lesson from it.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {readable.map((m) => (
                <li key={m.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-control border border-border bg-surface p-4">
                  <div className="min-w-0">
                    <p className="font-semibold [overflow-wrap:anywhere]">{m.title}</p>
                    <p className="text-sm text-ink-muted">
                      {names[m.kind]}, {formatDate(m.created_at)}
                    </p>
                  </div>
                  {m.lesson ? (
                    <div className="flex flex-wrap items-center gap-x-5">
                      <AppLink href={`/app/lesson/${m.lesson}`} className={`inline-flex min-h-11 items-center ${textLink}`}>
                        Open lesson<span className="sr-only"> from {m.title}</span>
                      </AppLink>
                      <TextButton onClick={() => makeLesson(m.id, true)}>
                        Make a new one<span className="sr-only"> from {m.title}</span>
                      </TextButton>
                    </div>
                  ) : (
                    <SecondaryButton onClick={() => makeLesson(m.id)}>
                      Turn this into a lesson<span className="sr-only">: {m.title}</span>
                    </SecondaryButton>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
        <div className="mt-6 space-y-6">
          <SessionList key={sessions} classId={classId} />
          {items.data && <ClassLinks links={items.data} />}
          <ComingSoonCards />
         </div>
      </div>
    </div>
  )
}

function Making() {
  return (
    <div className={`mb-6 max-w-[40rem] ${card}`}>
      <IconTile Icon={SeedIcon} tone="sage" />
      <p className="mt-4 text-lg font-semibold">Writing your lesson</p>
      <p className="mt-2 text-ink-muted">
        Abide is reading your teaching and using only what is in it. This can take up to a minute. Please keep this page open.
      </p>
    </div>
  )
}
