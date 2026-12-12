import { createContext, use } from 'react'

export type ClassInfo = { id: string; name: string; code: string; created_at?: string; joined_at?: string }

export type Classes = {
  classes: ClassInfo[] | null
  failed: boolean
  reload: () => void
  /** The class the person is looking at. */
  current: ClassInfo | undefined
  choose: (id: string) => void
  add: (added: ClassInfo) => void
}

export const ClassesContext = createContext<Classes | null>(null)

export function useClasses() {
  const value = use(ClassesContext)
  if (!value) throw new Error('useClasses must be used inside ClassesProvider')
  return value
}
