import { useState } from 'react'
import { db } from '../lib/supabase'
import { getSaved, setSaved } from './saved'

export type Language = 'en' | 'pidgin' | 'yo'

export const languages: { id: Language; label: string; tag: string }[] = [
  { id: 'en', label: 'English', tag: 'en' },
  { id: 'pidgin', label: 'Pidgin', tag: 'pcm' },
  { id: 'yo', label: 'Yoruba', tag: 'yo' },
]

/** The reading language, remembered on the phone and on the profile, so a nudge can use it too. */
export function useLanguage(userId: string, fromProfile: Language) {
  const [language, set] = useState<Language>(() => getSaved<Language>('language') ?? fromProfile)
  function choose(next: Language) {
    set(next)
    setSaved('language', next)
    void db().from('profiles').update({ language: next }).eq('id', userId).then(() => {})
  }
  return [language, choose] as const
}
