import type { ClassInfo } from './classes-context'

export const inviteLink = (code: string) => `${window.location.origin}/app/join?code=${code.replace(/[^a-z0-9]/gi, '')}`
export const inviteWords = (cls: ClassInfo) => `Join my class ${cls.name} on Abide. Your class code is ${cls.code}. Open ${inviteLink(cls.code)}`

/*
 * The code from an invite link, kept while someone signs up. It does not start
 * with "abide:", so it survives the clean up when a new person signs in.
 */
const KEY = 'abide-invite'
const tidy = (code: string | null) => {
  const clean = (code ?? '').replace(/[^a-z0-9]/gi, '').toUpperCase()
  return clean.length === 6 ? clean : null
}

export function pendingInvite(): string | null {
  try {
    if (window.location.pathname === '/app/join') {
      const code = tidy(new URLSearchParams(window.location.search).get('code'))
      if (code) localStorage.setItem(KEY, code)
    }
    return tidy(localStorage.getItem(KEY))
  } catch {
    return null
  }
}

export function clearInvite() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // Storage is blocked, so nothing was kept.
  }
}
