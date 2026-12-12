import { UsersIcon } from '../components/Icons'
import { statusTone } from '../components/status'
import { byNeed, caredFor, type Cared } from './care'
import { loadCare } from './care-load'
import { Empty } from './cards'
import { formatDate } from './format'
import { AppLink } from './router'
import { secondary } from './styles'
import { LoadError, Loading } from './ui'
import { useLoad } from './useLoad'

const lastHere = (p: Cared) => (p.last_active_at ? formatDate(p.last_active_at) : 'Not yet')

function Status({ p }: { p: Cared }) {
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${statusTone[p.status]}`}>{p.status}</span>
}

/** Cards on phones, a table on wide screens. */
export function StudentList({ classId }: { classId: string }) {
  const { data, failed, reload } = useLoad(`care:${classId}`, () => loadCare(classId))
  if (!data) return failed ? <LoadError what="your students" retry={reload} /> : <Loading label="Loading your students" />
  const people = data.rows.map((r) => caredFor(r, data.now)).sort(byNeed)
  if (!people.length)
    return (
      <Empty
        Icon={UsersIcon}
        title="No students yet"
        action={
          <AppLink href="/app/classes" className={secondary}>
            Share your class code
          </AppLink>
        }
      >
        They join with your class code, and show here.
      </Empty>
    )
  return (
    <>
      <ul className="space-y-3 md:hidden">
        {people.map((p) => (
          <li key={p.student_id} className="rounded-control border border-border bg-surface p-4">
            <div className="flex items-start justify-between gap-3">
              <p className="min-w-0 font-semibold [overflow-wrap:anywhere]">{p.full_name}</p>
              <Status p={p} />
            </div>
            <p className="mt-1 text-sm text-ink-muted">
              Last here: {lastHere(p)}. {p.lessons_done} of {p.lessons_published} lessons done.
            </p>
          </li>
        ))}
      </ul>
      <div className="hidden overflow-hidden rounded-card border border-border bg-surface md:block">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-border text-xs text-ink-muted">
              {['Name', 'Last here', 'Lessons done', 'Status'].map((h) => (
                <th key={h} scope="col" className="px-5 py-3 font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {people.map((p) => (
              <tr key={p.student_id}>
                <th scope="row" className="px-5 py-3 font-semibold [overflow-wrap:anywhere]">
                  {p.full_name}
                </th>
                <td className="px-5 py-3 text-ink-muted">{lastHere(p)}</td>
                <td className="px-5 py-3 tabular-nums">
                  {p.lessons_done} of {p.lessons_published}
                </td>
                <td className="px-5 py-3">
                  <Status p={p} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
