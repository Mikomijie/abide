import { useState, type ReactNode } from 'react'
import { db } from '../lib/supabase'
import { ClassesContext, type ClassInfo } from './classes-context'
import { getSaved, setSaved } from './saved'
import { SAMPLE, sampleClass } from './student/sample-id'
import type { Profile } from './types'
import { useLoad } from './useLoad'

async function load(profile: Profile): Promise<{ data: ClassInfo[] | null; error: unknown }> {
  if (profile.role === 'facilitator') {
    const { data, error } = await db().from('classes').select('id, name, code, created_at').order('created_at')
    return { data: data as ClassInfo[] | null, error }
  }
  const { data, error } = await db()
    .from('class_members')
    .select('joined_at, classes(id, name, code)')
    .eq('student_id', profile.id)
    .order('joined_at', { ascending: false })
  type Raw = { joined_at: string; classes: ClassInfo | ClassInfo[] | null }
  const rows = ((data ?? []) as Raw[]).flatMap((r) => {
    const c = Array.isArray(r.classes) ? r.classes[0] : r.classes
    return c ? [{ ...c, joined_at: r.joined_at }] : []
  })
  return { data: error ? null : rows, error }
}

/** The person's classes, loaded once and shared by the shell and the screens. */
export function ClassesProvider({ profile, children }: { profile: Profile; children: ReactNode }) {
  const { data: classes, failed, reload, setData } = useLoad<ClassInfo[]>('classes', () => load(profile), { keep: true })
  const [chosen, setChosen] = useState(() => getSaved<string>('class') ?? '')
  const sample = profile.role === 'student' && chosen === SAMPLE

  return (
    <ClassesContext
      value={{
        classes,
        failed,
        reload,
        // The sample is not one of their classes. It is only looked at.
        current: sample ? sampleClass : (classes?.find((c) => c.id === chosen) ?? classes?.[0]),
        choose: (id) => {
          setChosen(id)
          setSaved('class', id)
        },
        add: (added) => setData((list) => [added, ...list.filter((c) => c.id !== added.id)]),
      }}
    >
      {children}
    </ClassesContext>
  )
}
