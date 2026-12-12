import { useEffect, useEffectEvent } from 'react'
import { BookIcon } from '../components/Icons'
import { Empty, PageTitle } from './cards'
import { useClasses } from './classes-context'
import { CodeCard } from './CodeCard'
import { Lessons } from './Lessons'
import { AppLink } from './router'
import { StudentList } from './Students'
import { label, secondary, textLink } from './styles'
import { LoadError, Loading } from './ui'

export function ClassPage({ classId }: { classId: string }) {
  const { classes, failed, reload, choose } = useClasses()
  const cls = classes?.find((c) => c.id === classId)
  const found = Boolean(cls)
  // The class that is open is the one the other pages talk about.
  const remember = useEffectEvent(() => choose(classId))
  useEffect(() => {
    if (found) remember()
  }, [classId, found])

  if (!classes) return failed ? <LoadError what="this class" retry={reload} /> : <Loading label="Opening your class" />
  if (!cls)
    return (
      <Empty Icon={BookIcon} title="We could not find that class" action={<AppLink href="/app/classes" className={secondary}>My Classes</AppLink>}>
        It may have been removed.
      </Empty>
    )
  return (
    <div className="stagger space-y-6">
      <div>
        <AppLink href="/app/classes" className={`inline-flex min-h-11 items-center ${textLink}`}>
          All classes
        </AppLink>
        <PageTitle>{cls.name}</PageTitle>
      </div>
      <div className="max-w-md">
        <CodeCard cls={cls} />
      </div>
      <section aria-labelledby="class-students">
        <h2 id="class-students" className={label}>
          Students
        </h2>
        <div className="mt-3">
          <StudentList classId={cls.id} />
        </div>
      </section>
      <section aria-labelledby="class-lessons">
        <h2 id="class-lessons" className={label}>
          Lessons
        </h2>
        <div className="mt-3">
          <Lessons classId={cls.id} />
        </div>
      </section>
    </div>
  )
}
