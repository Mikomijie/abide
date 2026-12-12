import { db } from '../lib/supabase'
import { ClassPanel } from './ClassPanel'
import { textLink } from './cards'
import { Lessons } from './Lessons'
import { Questions } from './Questions'
import { AppLink } from './router'
import { Teaching } from './Teaching'
import type { ClassRow, ClassTab } from './types'
import { LoadError, Loading } from './ui'
import { useLoad } from './useLoad'

const tabs: { tab: ClassTab; label: string }[] = [
  { tab: '', label: 'Class' },
  { tab: 'teaching', label: 'Teaching' },
  { tab: 'lessons', label: 'Lessons' },
  { tab: 'questions', label: 'Questions' },
]

export function ClassPage({ classId, tab }: { classId: string; tab: ClassTab }) {
  const { data: cls, failed, reload } = useLoad<ClassRow>(classId, () =>
    db().from('classes').select('id, name, code, created_at').eq('id', classId).single(),
  )

  return (
    <>
      <AppLink href="/app" className={`inline-flex min-h-11 items-center ${textLink}`}>
        All classes
      </AppLink>
      {!cls ? (
        failed ? <LoadError what="this class" retry={reload} /> : <Loading label="Opening your class…" />
      ) : (
        <>
          <h1 className="mt-1 text-2xl [overflow-wrap:anywhere]">{cls.name}</h1>
          <nav aria-label="Class sections" className="mt-5 flex flex-wrap border-b border-border">
            {tabs.map((t) => (
              <AppLink
                key={t.tab}
                href={`/app/class/${classId}${t.tab && `/${t.tab}`}`}
                aria-current={t.tab === tab ? 'page' : undefined}
                className="-mb-px flex min-h-12 items-center border-b-2 border-transparent px-2 text-sm font-semibold sm:px-4 text-ink-muted no-underline hover:text-primary aria-[current=page]:border-primary aria-[current=page]:text-primary"
              >
                {t.label}
              </AppLink>
            ))}
          </nav>
          <div className="mt-7">
            {tab === 'teaching' ? <Teaching classId={classId} /> : tab === 'lessons' ? <Lessons classId={classId} /> : tab === 'questions' ? <Questions classId={classId} /> : <ClassPanel cls={cls} />}
          </div>
        </>
      )}
    </>
  )
}
