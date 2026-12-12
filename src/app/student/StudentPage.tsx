import { useEffect, type ReactNode } from 'react'
import { useClasses } from '../classes-context'
import { logActivity } from '../saved'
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
  useEffect(() => logActivity(classId, 'open'), [classId])
  if (!data) return failed ? <LoadError what="your class" retry={reload} /> : <Loading label="Opening your class" />
  return (
    <>
      {failed && <OfflineNote />}
      {render(data)}
    </>
  )
}
