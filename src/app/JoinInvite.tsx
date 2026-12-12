import { useEffect, useState } from 'react'
import { AlertIcon, CheckIcon } from '../components/Icons'
import { db } from '../lib/supabase'
import { StatusScreen } from './cards'
import { useClasses, type ClassInfo } from './classes-context'
import { clearInvite } from './invite'
import { AppLink } from './router'
import { primary } from './styles'
import { Loading } from './ui'

type State = { name: string } | { problem: string } | null

/** A signed in person opened an invite link: join, then say so. */
export function JoinInvite({ code, leader }: { code: string; leader: boolean }) {
  const { add, choose } = useClasses()
  const [state, setState] = useState<State>(leader ? { problem: 'You are signed in as a class leader. Only students can join with a code.' } : null)

  useEffect(() => {
    if (leader) return clearInvite()
    let live = true
    db()
      .rpc('join_class', { p_code: code })
      .then(({ data, error }) => {
        const row = (Array.isArray(data) ? data[0] : data) as ClassInfo | undefined
        // A lost connection keeps the code, so the next visit tries again.
        if (!error || error.code === 'P0002' || error.code === '42501') clearInvite()
        if (!live) return
        if (error || !row)
          return setState({ problem: error?.code === 'P0002' ? 'No class has that code. Ask your class leader for a new link.' : 'We could not join the class. Check your connection and open the link again.' })
        add({ ...row, joined_at: new Date().toISOString() })
        choose(row.id)
        setState({ name: row.name })
      })
    return () => {
      live = false
    }
    // One try for one link: add and choose are new on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, leader])

  if (!state) return <Loading label="Joining your class" />
  const joined = 'name' in state
  return (
    <div className="py-10">
      <StatusScreen
        Icon={joined ? CheckIcon : AlertIcon}
        tone={joined ? 'sage' : 'error'}
        title={joined ? `You joined ${state.name}` : 'We could not use that link'}
        action={
          <AppLink href={joined ? '/app/class' : '/app'} className={`${primary} w-full`}>
            {joined ? 'Open the class' : 'Back to Home'}
          </AppLink>
        }
      >
        {joined ? 'Your lessons are ready when you are.' : state.problem}
      </StatusScreen>
    </div>
  )
}
