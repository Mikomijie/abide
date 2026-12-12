import { lazy, Suspense, type ReactNode } from 'react'
import { AlertIcon } from '../components/Icons'
import { supabaseConfigured } from '../lib/supabase'
import { AuthProvider } from './auth'
import { useAuth } from './auth-context'
import { LogIn, RolePicker, SignUp } from './AuthScreens'
import { card, CenteredLayout, StatusScreen } from './cards'
import { usePath } from './navigation'
import { Redirect } from './router'
import { Shell } from './Shell'
import type { ClassTab, Profile } from './types'
import { Loading, PrimaryButton, TextButton } from './ui'

// Each screen is its own small download, fetched when it is first opened.
const FacilitatorHome = lazy(() => import('./FacilitatorHome').then((m) => ({ default: m.FacilitatorHome })))
const ClassPage = lazy(() => import('./ClassPage').then((m) => ({ default: m.ClassPage })))
const LessonReview = lazy(() => import('./LessonReview').then((m) => ({ default: m.LessonReview })))
const ClassHome = lazy(() => import('./student/ClassHome').then((m) => ({ default: m.ClassHome })))
const LessonView = lazy(() => import('./student/LessonView').then((m) => ({ default: m.LessonView })))
const Quiz = lazy(() => import('./student/Quiz').then((m) => ({ default: m.Quiz })))
const Review = lazy(() => import('./student/Review').then((m) => ({ default: m.Review })))
const StudentHome = lazy(() => import('./StudentHome').then((m) => ({ default: m.StudentHome })))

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
      <Suspense fallback={<Loading label="Opening…" />}>{screenFor(path, auth.profile)}</Suspense>
    </Shell>
  )
}

function screenFor(path: string, profile: Profile): ReactNode {
  if (profile.role === 'facilitator') {
    const [, classId, tab = ''] = /^\/app\/class\/([\w-]+)(?:\/(teaching|lessons|questions))?$/.exec(path) ?? []
    if (classId) return <ClassPage key={classId} classId={classId} tab={tab as ClassTab} />
    const lessonId = /^\/app\/lesson\/([\w-]+)$/.exec(path)?.[1]
    if (lessonId) return <LessonReview key={lessonId} lessonId={lessonId} />
    if (path === '/app') return <FacilitatorHome profile={profile} />
  } else {
    const [, classId, review] = /^\/app\/class\/([\w-]+)(\/review)?$/.exec(path) ?? []
    if (classId) return review ? <Review key={classId} classId={classId} /> : <ClassHome key={classId} classId={classId} />
    const [, lessonId, quiz] = /^\/app\/lesson\/([\w-]+)(\/quiz)?$/.exec(path) ?? []
    if (lessonId) return quiz ? <Quiz key={lessonId} lessonId={lessonId} /> : <LessonView key={lessonId} lessonId={lessonId} profile={profile} />
    if (path === '/app') return <StudentHome profile={profile} />
  }
  return <Redirect to="/app" />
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
