import { useState } from 'react'
import { ArrowIcon, BookIcon } from '../components/Icons'
import { db } from '../lib/supabase'
import { Empty, PageTitle } from './cards'
import { useClasses } from './classes-context'
import { CodeCard } from './CodeCard'
import { CreateClass } from './CreateClass'
import { AppLink } from './router'
import { card, secondary } from './styles'
import { LoadError, Loading, SecondaryButton } from './ui'
import { useLoad } from './useLoad'

export function Classes() {
  const { classes, failed, reload, choose } = useClasses()
  const [adding, setAdding] = useState(false)
  // One small request for all the classes: who is in which.
  const members = useLoad<{ class_id: string }[]>('members', () => db().from('class_members').select('class_id'))

  return (
    <div className="stagger space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PageTitle>My Classes</PageTitle>
        {!!classes?.length && (
          <SecondaryButton onClick={() => setAdding(!adding)} aria-expanded={adding}>
            Create class
          </SecondaryButton>
        )}
      </div>
      {!classes ? (
        failed ? <LoadError what="your classes" retry={reload} /> : <Loading label="Loading your classes" />
      ) : classes.length === 0 ? (
        <Empty Icon={BookIcon} title="Create your first class" action={<CreateClass />}>
          Give it a name your members will know. You get a code to share with them.
        </Empty>
      ) : (
        <>
          {adding && (
            <div className={card}>
              <CreateClass />
            </div>
          )}
          <ul className="grid items-start gap-4 lg:grid-cols-2">
            {classes.map((c) => {
              const count = members.data?.filter((m) => m.class_id === c.id).length
              return (
                <li key={c.id} className={card}>
                  <h2 className="text-lg [overflow-wrap:anywhere]">{c.name}</h2>
                  <p className="text-sm text-ink-muted">{count === undefined ? 'Counting students' : count === 1 ? '1 student' : `${count} students`}</p>
                  <div className="my-4">
                    <CodeCard cls={c} />
                  </div>
                  <AppLink href={`/app/class/${c.id}`} onClick={() => choose(c.id)} className={secondary}>
                    Open class
                    <ArrowIcon size={18} />
                  </AppLink>
                </li>
              )
            })}
          </ul>
        </>
      )}
    </div>
  )
}
