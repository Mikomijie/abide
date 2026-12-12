import { lazy, Suspense, useState, type ReactNode } from 'react'
import { AlertIcon } from '../components/Icons'
import { supabaseConfigured } from '../lib/supabase'
import { AuthProvider } from './auth'
import { useAuth } from './auth-context'
import { LogIn, RolePicker, SignUp } from './AuthScreens'
import { pendingInvite } from './invite'
import { CenteredLayout, StatusScreen } from './cards'
import { ClassesProvider } from './ClassesProvider'
import { ForClass } from './ForClass'
import { usePath } from './navigation'
import { Redirect } from './router'
import { Shell } from './Shell'
import { card, pageTitle } from './styles'
import type { Profile } from './types'
import { Loading, PrimaryButton, TextButton } from './ui'

// Each screen is its own small download, fetched when it is first opened.
const FacilitatorHome = lazy(() => import('./FacilitatorHome').then((m) => ({ default: m.FacilitatorHome })))
const Classes = lazy(() => import('./Classes').then((m) => ({ default: m.Classes })))
const ClassPage = lazy(() => import('./ClassPage').then((m) => ({ default: m.ClassPage })))
const Teaching = lazy(() => import('./Teaching').then((m) => ({ default: m.Teaching })))
const StudentList = lazy(() => import('./Students').then((m) => ({ default: m.StudentList })))
const CareList = lazy(() => import('./CareList').then((m) => ({ default: m.CareList })))
const Questions = lazy(() => import('./Questions').then((m) => ({ default: m.Questions })))
const LessonReview = lazy(() => import('./LessonReview').then((m) => ({ default: m.LessonReview })))
const JoinInvite = lazy(() => import('./JoinInvite').then((m) => ({ default: m.JoinInvite })))
const Settings = lazy(() => import('./Settings').then((m) => ({ default: m.Settings })))
const StudentHome = lazy(() => import('./StudentHome').then((m) => ({ default: m.StudentHome })))
const ClassHome = lazy(() => import('./student/ClassHome').then((m) => ({ default: m.ClassHome })))
const Cards = lazy(() => import('./student/Cards').then((m) => ({ default: m.Cards })))
const Live = lazy(() => import('./student/Live').then((m) => ({ default: m.Live })))
const ProgressPage = lazy(() => import('./student/Progress').then((m) => ({ default: m.ProgressPage })))
const LessonView = lazy(() => import('./student/LessonView').then((m) => ({ default: m.LessonView })))
const Quiz = lazy(() => import('./student/Quiz').then((m) => ({ default: m.Quiz })))
const Review = lazy(() => import('./student/Review').then((m) => ({ default: m.Review })))
const SessionView = lazy(() => import('./student/SessionView').then((m) => ({ default: m.SessionView })))
const Forgot = lazy(() => import('./AuthRecover').then((m) => ({ default: m.Forgot })))
const Reset = lazy(() => import('./AuthRecover').then((m) => ({ default: m.Reset })))

export function App() {
  if (!supabaseConfigured) return <SetupNeeded />
  return (
    <AuthProvider>
      <Suspense fallback={<Waiting />}>
        <Routes />
      </Suspense>
    </AuthProvider>
  )
}

const signedOutScreens: Record<string, () => ReactNode> = {
  '/app/login': () => <LogIn />,
  '/app/signup': () => <RolePicker />,
  '/app/signup/leader': () => <SignUp role="facilitator" />,
  '/app/signup/student': () => <SignUp role="student" />,
  '/app/forgot': () => <Forgot />,
  '/app/reset': () => <Reset signedIn={false} />,
}

function Waiting() {
  return (
    <CenteredLayout>
      <Loading label="Opening Abide" />
    </CenteredLayout>
  )
}

function Routes() {
  const path = usePath()
  const auth = useAuth()

  if (auth.status === 'loading') return <Waiting />

  // An invite link is remembered through sign up and log in.
  const invite = pendingInvite()

  if (auth.status === 'signedOut') {
    if (path === '/app/join') return <Redirect to={invite ? '/app/signup/student' : '/app/signup'} />
    const screen = signedOutScreens[path]
    return screen ? screen() : <Redirect to="/app/login" />
  }

  if (!auth.profile) {
    return (
      <CenteredLayout>
        <StatusScreen
          Icon={AlertIcon}
          tone="error"
          title="We could not open your account"
          action={
            <PrimaryButton type="button" onClick={auth.retryProfile} className="w-full">
              Try again
            </PrimaryButton>
          }
          after={<TextButton onClick={auth.signOut}>Log out</TextButton>}
        >
          {auth.profileError}
        </StatusScreen>
      </CenteredLayout>
    )
  }

  if (path === '/app/reset') return <Reset signedIn />

  return (
    <ClassesProvider key={auth.profile.id} profile={auth.profile}>
      <SignedIn path={path} profile={auth.profile} onSignOut={auth.signOut} invite={invite} />
    </ClassesProvider>
  )
}

function SignedIn({ path, profile, onSignOut, invite }: { path: string; profile: Profile; onSignOut: () => void; invite: string | null }) {
  // After signing up or logging in, a waiting invite is used first.
  const [joining] = useState(invite)
  const sessionId = /^\/app\/session\/([\w-]+)$/.exec(path)?.[1]
  const focused = sessionId ? <SessionView key={sessionId} sessionId={sessionId} canAsk={profile.role === 'student'} /> : profile.role === 'student' ? focusedScreen(path, profile) : null
  if (focused) return <Suspense fallback={<Waiting />}>{focused}</Suspense>
  return (
    <Shell profile={profile} path={path} onSignOut={onSignOut}>
      <Suspense fallback={<Loading label="Opening" />}>
        {joining && ['/app', '/app/join', '/app/login', '/app/signup', '/app/signup/student'].includes(path) ? (
          <JoinInvite code={joining} leader={profile.role === 'facilitator'} />
        ) : profile.role === 'facilitator' ? (
          leaderScreen(path, profile, onSignOut)
        ) : (
          studentScreen(path, profile, onSignOut)
        )}
      </Suspense>
    </Shell>
  )
}

/** Lessons, quizzes and cards take the whole screen. */
function focusedScreen(path: string, profile: Profile): ReactNode {
  const [, lessonId, quiz] = /^\/app\/lesson\/([\w-]+)(\/quiz)?$/.exec(path) ?? []
  if (lessonId) return quiz ? <Quiz key={lessonId} lessonId={lessonId} /> : <LessonView key={lessonId} lessonId={lessonId} profile={profile} />
  const [review, only] = /^\/app\/cards\/review(?:\/([\w-]+))?$/.exec(path) ?? []
  if (review) return <Review key={path} lessonId={only} />
  return null
}

function studentScreen(path: string, profile: Profile, onSignOut: () => void): ReactNode {
  if (path === '/app') return <StudentHome profile={profile} />
  if (path === '/app/class') return <ClassHome />
  if (path === '/app/cards') return <Cards />
  if (path === '/app/live') return <Live />
  if (path === '/app/progress') return <ProgressPage />
  if (path === '/app/settings') return <Settings profile={profile} onSignOut={onSignOut} />
  const [, classId, review] = /^\/app\/class\/([\w-]+)(\/review)?$/.exec(path) ?? []
  if (classId) return review ? <Redirect to="/app/cards" /> : <ClassHome classId={classId} />
  return <Redirect to="/app" />
}

function leaderScreen(path: string, profile: Profile, onSignOut: () => void): ReactNode {
  if (path === '/app') return <FacilitatorHome profile={profile} />
  if (path === '/app/classes') return <Classes />
  if (path === '/app/teaching')
    return (
      <ForClass title="Add teaching" line="Bring in what you taught. Abide drafts it, you check it.">
        {(c) => <Teaching classId={c.id} />}
      </ForClass>
    )
  if (path === '/app/students') return <ForClass title="Students">{(c) => <StudentList classId={c.id} />}</ForClass>
  if (path === '/app/checkin')
    return (
      <ForClass title="Check in" line="Who needs care comes first.">
        {(c) => <CareList classId={c.id} />}
      </ForClass>
    )
  if (path === '/app/questions')
    return (
      <ForClass title="Questions" line="What students chose to send you.">
        {(c) => <Questions classId={c.id} />}
      </ForClass>
    )
  if (path === '/app/settings') return <Settings profile={profile} onSignOut={onSignOut} />
  const classId = /^\/app\/class\/([\w-]+)/.exec(path)?.[1]
  if (classId) return <ClassPage key={classId} classId={classId} />
  const lessonId = /^\/app\/lesson\/([\w-]+)$/.exec(path)?.[1]
  if (lessonId) return <LessonReview key={lessonId} lessonId={lessonId} />
  return <Redirect to="/app" />
}

/** Shown in development until .env.local has the real Supabase values. */
function SetupNeeded() {
  return (
    <CenteredLayout>
      <div className={card}>
        <h1 className={pageTitle}>Connect Supabase</h1>
        <p className="mt-3 [overflow-wrap:anywhere]">
          Abide needs your Supabase project. Open <code className="rounded-control bg-surface-sunk px-1.5">.env.local</code>, paste your Project URL into{' '}
          <code className="rounded-control bg-surface-sunk px-1.5">VITE_SUPABASE_URL</code> and your publishable key into{' '}
          <code className="rounded-control bg-surface-sunk px-1.5">VITE_SUPABASE_KEY</code>, then restart the dev server.
        </p>
      </div>
    </CenteredLayout>
  )
}
