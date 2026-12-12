import { useEffect, type ReactNode } from 'react'
import { useClasses } from '../classes-context'
import { logActivity } from '../saved'
import { secondary } from '../styles'
import { isSample } from './sample-id'
import { LoadError, Loading } from '../ui'
import { useLoad } from '../useLoad'
import { loadClass, type StudentClass } from './data'
import { NoClass } from './Join'
import { OfflineNote } from './OfflineNote'

/** A student page about the current class: loading, no class yet, or the class itself. */
export function StudentPage({ children }: { children: (cls: StudentClass) => ReactNode }) {
  const { classes, current, failed, reload } = useClasses()
  if (current) return <Loaded key={current.id} classId={current.id} render={children} />
  if (!classes) return failed ? <LoadError what="your classes" retry={reload} /> : <Loading label="Loading your classes" />
  return <NoClass />
}

function Loaded({ classId, render }: { classId: string; render: (cls: StudentClass) => ReactNode }) {
  const { data, failed, reload } = useLoad(`class:${classId}`, () => loadClass(classId), { keep: true })
  const { choose } = useClasses()
  useEffect(() => {
    if (!isSample(classId)) logActivity(classId, 'open')
  }, [classId])
  if (!data) return failed ? <LoadError what="your class" retry={reload} /> : <Loading label="Opening your class" />
  return (
    <>
      {failed && <OfflineNote />}
      {isSample(classId) && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-control border border-border px-4 py-2">
          <p className="text-sm text-ink-muted">A sample class to look around. Nothing here is saved to a class.</p>
          <button type="button" onClick={() => choose('')} className={secondary}>
            Leave the sample
          </button>
        </div>
      )}
      {render(data)}
    </>
  )
}
