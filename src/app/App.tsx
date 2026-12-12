import type { ReactNode } from 'react'
import { AlertIcon } from '../components/Icons'
import { supabaseConfigured } from '../lib/supabase'
import { AuthProvider } from './auth'
import { useAuth } from './auth-context'
import { LogIn, RolePicker, SignUp } from './AuthScreens'
import { card, CenteredLayout, StatusScreen } from './cards'
import { FacilitatorHome } from './FacilitatorHome'
import { usePath } from './navigation'
import { Redirect } from './router'
import { Shell } from './Shell'
import { StudentHome } from './StudentHome'
import { Loading, PrimaryButton, TextButton } from './ui'

export function App() {
  if (!supabaseConfigured) return <SetupNeeded />
  return (
    <AuthProvider>
      <Routes />
    </AuthProvider>
  )
}

const signedOutScreens: Record<string, () => ReactNode> = {
  '/app/login': () => <LogIn />,
  '/app/signup': () => <RolePicker />,
  '/app/signup/leader': () => <SignUp role="facilitator" />,
  '/app/signup/student': () => <SignUp role="student" />,
}

function Routes() {
  const path = usePath()
  const auth = useAuth()

  if (auth.status === 'loading') {
    return (
      <CenteredLayout>
        <div className="text-center">
          <Loading label="Opening Abide…" />
        </div>
      </CenteredLayout>
    )
  }

  if (auth.status === 'signedOut') {
    const screen = signedOutScreens[path]
    return screen ? screen() : <Redirect to="/app/login" />
  }

  if (path !== '/app') return <Redirect to="/app" />

  if (!auth.profile) {
    return (
      <CenteredLayout>
        <StatusScreen
          Icon={AlertIcon}
          tone="error"
          title="We couldn’t open your account"
          action={
            <PrimaryButton type="button" onClick={auth.retryProfile} className="w-full">
              Try again
            </PrimaryButton>
          }
          after={<TextButton onClick={auth.signOut}>Sign out</TextButton>}
        >
          {auth.profileError}
        </StatusScreen>
      </CenteredLayout>
    )
  }

  return (
    <Shell onSignOut={auth.signOut}>
      {auth.profile.role === 'facilitator' ? <FacilitatorHome profile={auth.profile} /> : <StudentHome profile={auth.profile} />}
    </Shell>
  )
}

/** Shown in development until .env.local has the real Supabase values. */
function SetupNeeded() {
  return (
    <CenteredLayout>
      <div className={card}>
      <h1 className="text-2xl">Connect Supabase</h1>
      <p className="mt-4 [overflow-wrap:anywhere]">
        Abide’s app needs your Supabase project. Open <code className="rounded-ui bg-surface-sunk px-1.5">.env.local</code>, paste your Project URL into{' '}
        <code className="rounded-ui bg-surface-sunk px-1.5">VITE_SUPABASE_URL</code> and your publishable key into{' '}
        <code className="rounded-ui bg-surface-sunk px-1.5">VITE_SUPABASE_KEY</code>, then restart the dev server.
      </p>
      </div>
    </CenteredLayout>
  )
}
