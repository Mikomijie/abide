import { createContext, use } from 'react'
import type { Session } from '@supabase/supabase-js'
import type { Profile } from './types'

export type AuthState = {
  status: 'loading' | 'signedOut' | 'signedIn'
  session: Session | null
  profile: Profile | null
  profileError: string | null
  retryProfile: () => void
  signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthState | null>(null)

export function useAuth() {
  const value = use(AuthContext)
  if (!value) throw new Error('useAuth must be used inside AuthProvider')
  return value
}

/** Plain language for the errors people actually hit. */
export function authMessage(error: { code?: string; message?: string; status?: number } | null): string {
  if (!error) return ''
  const code = error.code ?? ''
  const message = (error.message ?? '').toLowerCase()
  if (code === 'invalid_credentials' || message.includes('invalid login'))
    return 'That email and password don’t match. Check them and try again.'
  if (code === 'email_not_confirmed') return 'Please confirm your email first. Look for the link we sent you.'
  if (code === 'user_already_exists' || message.includes('already registered'))
    return 'An account with this email already exists. Log in instead.'
  if (code === 'weak_password') return 'Choose a longer password, at least 8 characters.'
  if (code === 'over_email_send_rate_limit' || code === 'over_request_rate_limit')
    return 'Too many tries in a short time. Wait a minute, then try again.'
  if (error.status === 0 || message.includes('fetch')) return 'We couldn’t reach Abide. Check your connection and try again.'
  if (code === 'email_address_invalid' || code === 'validation_failed')
    return 'That email address doesn’t look right. Check it and try again.'
  if (code === 'signup_disabled') return 'New accounts are closed for now. Ask your class leader for help.'
  // Keep the raw error for developers; people get plain words.
  console.error('Supabase auth error:', error)
  return 'Something went wrong on our side. Please try again in a moment.'
}
