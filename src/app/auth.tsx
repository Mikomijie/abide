import { useCallback, useEffect, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { db } from '../lib/supabase'
import { AuthContext, type AuthState } from './auth-context'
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
    const { data } = client.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => data.subscription.unsubscribe()
  }, [])

  // Profile: one small request per signed-in person.
  const userId = session?.user.id
  useEffect(() => {
    if (!userId) return
    let live = true
    db()
      .from('profiles')
      .select('id, role, full_name')
      .eq('id', userId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!live) return
        if (error) setLoaded({ userId, profile: null, error: 'We could not load your account. Check your connection and try again.' })
        else if (!data) setLoaded({ userId, profile: null, error: 'Your account has no profile yet. Ask whoever set up Abide to check the database setup.' })
        else setLoaded({ userId, profile: data as Profile, error: null })
      })
    return () => {
      live = false
    }
  }, [userId, attempt])

  const current = loaded && loaded.userId === userId ? loaded : null
  const status: AuthState['status'] = !ready ? 'loading' : !session ? 'signedOut' : current ? 'signedIn' : 'loading'

  const retryProfile = useCallback(() => {
    setLoaded(null)
    setAttempt((n) => n + 1)
  }, [])
  const signOut = useCallback(async () => {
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
