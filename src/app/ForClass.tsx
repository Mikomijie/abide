import type { ReactNode } from 'react'
import { BookIcon } from '../components/Icons'
import { Empty, PageTitle } from './cards'
import { ClassSwitcher } from './ClassSwitcher'
import { useClasses, type ClassInfo } from './classes-context'
import { CreateClass } from './CreateClass'
import { LoadError, Loading } from './ui'

type Props = { title: string; line?: ReactNode; children: (cls: ClassInfo) => ReactNode }

/** A leader page about one class: the title, the class picker and the states before there is a class. */
export function ForClass({ title, line, children }: Props) {
  const { classes, current, failed, reload } = useClasses()
  return (
    <div className="stagger space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PageTitle line={line}>{title}</PageTitle>
        <ClassSwitcher />
      </div>
      {!classes ? (
        failed ? <LoadError what="your classes" retry={reload} /> : <Loading label="Loading your classes" />
      ) : !current ? (
        <Empty Icon={BookIcon} title="Create your first class" action={<CreateClass />}>
          Give it a name your members will know. You get a code to share with them.
        </Empty>
      ) : (
        <div key={current.id} className="space-y-6">
          {children(current)}
        </div>
      )}
    </div>
  )
}
