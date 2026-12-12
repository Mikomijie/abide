import { useCallback, useEffect, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { db } from '../lib/supabase'
import { AuthContext, type AuthState } from './auth-context'
import { claimPhone, clearSaved, flush, getSaved, setSaved } from './saved'
import type { Profile } from './types'

type Loaded = { userId: string; profile: Profile | null; error: string | null }

export function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false)
  const [session, setSession] = useState<Session | null>(null)
  const [loaded, setLoaded] = useState<Loaded | null>(null)
  const [attempt, setAttempt] = useState(0)

  // Session: read once from storage, then follow sign in and sign out.
  useEffect(() => {
    const client = db()
    client.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setReady(true)
    })
    // Send what was kept on the phone, now and whenever the network returns.
    const online = () => void flush()
    window.addEventListener('online', online)
    const { data } = client.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => {
      data.subscription.unsubscribe()
      window.removeEventListener('online', online)
    }
  }, [])

  // Profile: one small request per signed-in person.
  const userId = session?.user.id
  useEffect(() => {
    if (!userId) return
    claimPhone(userId)
    void flush()
    let live = true
    db()
      .from('profiles')
      .select('id, role, full_name, phone, language')
      .eq('id', userId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!live) return
        const kept = error && getSaved<Profile>('profile')
        if (kept) setLoaded({ userId, profile: kept, error: null })
        else if (error) setLoaded({ userId, profile: null, error: 'We could not load your account. Check your connection and try again.' })
        else if (!data) setLoaded({ userId, profile: null, error: 'Your account has no profile yet. Ask whoever set up Abide to check the database setup.' })
        else {
          setSaved('profile', data)
          setLoaded({ userId, profile: data as Profile, error: null })
        }
      })
    return () => {
      live = false
    }
  }, [userId, attempt])

  // Without network an old session cannot be renewed. Saved lessons still open.
  const [away, setAway] = useState(() => (navigator.onLine ? null : getSaved<Profile>('profile')))
  const current = loaded && loaded.userId === userId ? loaded : away && !session ? { userId: away.id, profile: away, error: null } : null
  const status: AuthState['status'] = current?.profile ? 'signedIn' : !ready ? 'loading' : !session ? 'signedOut' : current ? 'signedIn' : 'loading'

  const retryProfile = useCallback(() => {
    setLoaded(null)
    setAttempt((n) => n + 1)
  }, [])
  const signOut = useCallback(async () => {
    await flush().catch(() => false)
    clearSaved()
    setAway(null)
    await db().auth.signOut()
  }, [])

  return (
    <AuthContext
      value={{
        status,
        session,
        profile: current?.profile ?? null,
        profileError: current?.error ?? null,
        retryProfile,
        signOut,
      }}
    >
      {children}
    </AuthContext>
  )
}
