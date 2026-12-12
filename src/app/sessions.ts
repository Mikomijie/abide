import { db } from '../lib/supabase'
import { useLoad } from './useLoad'

export type Session = {
  id: string
  class_id: string
  lesson_id: string | null
  title: string
  kind: 'live' | 'recording'
  video_url: string | null
  notes_text: string
  is_active: boolean
  starts_at: string | null
  created_at: string
}

export const sessionColumns = 'id, class_id, lesson_id, title, kind, video_url, notes_text, is_active, starts_at, created_at'

/** A class's sessions, newest first. Students are only ever given the active ones by the database. */
export function loadSessions(classId: string) {
  if (classId === 'sample') return Promise.resolve({ data: [] as Session[], error: null })
  return db()
    .from('sessions')
    .select(sessionColumns)
    .eq('class_id', classId)
    .order('created_at', { ascending: false })
    .limit(20)
    .then(({ data, error }) => ({ data: data as Session[] | null, error }))
}

/** The class's active session, if there is one. Silent when there is none, or before the update is run. */
export function useActiveSession(classId: string, lessonId?: string): Session | undefined {
  const { data } = useLoad<Session[]>(`sessions:${classId}`, () => loadSessions(classId), { keep: true })
  return data?.find((s) => s.is_active && (!lessonId || s.lesson_id === lessonId))
}
