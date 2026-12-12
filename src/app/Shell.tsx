import { useRef, type ComponentType, type ReactNode } from 'react'
import { BackIcon, BookIcon, CardsIcon, CheckIcon, CloseIcon, FocusIcon, HomeIcon, LogOutIcon, MenuIcon, NotesIcon, ProgressIcon, QuestionIcon, SettingsIcon, UsersIcon, VideoIcon } from '../components/Icons'
import { Brand } from './cards'
import { useClasses } from './classes-context'
import { setFocusMode, useFocusMode } from './focus'
import { AppLink } from './router'
import type { Profile } from './types'

type Item = { href: string; label: string; Icon: ComponentType<{ size?: number; className?: string }>; match: RegExp }

const studentNav: Item[] = [
  { href: '/app', label: 'Home', Icon: HomeIcon, match: /^\/app$/ },
  { href: '/app/class', label: 'My Class', Icon: BookIcon, match: /^\/app\/(class|lesson)/ },
  { href: '/app/live', label: 'Live', Icon: VideoIcon, match: /^\/app\/(live|session)/ },
  { href: '/app/cards', label: 'Cards', Icon: CardsIcon, match: /^\/app\/cards/ },
  { href: '/app/progress', label: 'Progress', Icon: ProgressIcon, match: /^\/app\/progress/ },
  { href: '/app/settings', label: 'Settings', Icon: SettingsIcon, match: /^\/app\/settings/ },
]
const leaderNav: Item[] = [
  { href: '/app', label: 'Home', Icon: HomeIcon, match: /^\/app$/ },
  { href: '/app/classes', label: 'My Classes', Icon: BookIcon, match: /^\/app\/class/ },
  { href: '/app/teaching', label: 'Teaching', Icon: NotesIcon, match: /^\/app\/(teaching|lesson)/ },
  { href: '/app/students', label: 'Students', Icon: UsersIcon, match: /^\/app\/students/ },
  { href: '/app/checkin', label: 'Check in', Icon: CheckIcon, match: /^\/app\/checkin/ },
  { href: '/app/questions', label: 'Questions', Icon: QuestionIcon, match: /^\/app\/questions/ },
  { href: '/app/settings', label: 'Settings', Icon: SettingsIcon, match: /^\/app\/settings/ },
]

type Props = { profile: Profile; path: string; onSignOut?: () => void; children: ReactNode }

/** The app's frame: a sidebar on wide screens, a drawer on phones, a thin header. */
export function Shell({ profile, path, onSignOut, children }: Props) {
  const drawer = useRef<HTMLDialogElement>(null)
  const focus = useFocusMode()
  const { current } = useClasses()
  const isStudent = profile.role !== 'facilitator'
  const items = isStudent ? studentNav : leaderNav
  const cream = isStudent ? 'cream-screen' : ''
  const close = () => drawer.current?.close()

  const menu = (
    <>
      <div className="flex h-15 shrink-0 items-center border-b border-border px-5">
        <Brand />
      </div>
      <nav aria-label="Main" className="flex-1 overflow-y-auto p-3">
        <ul className="space-y-1">
          {items.map(({ href, label, Icon, match }) => {
            const active = match.test(path)
            return (
              <li key={href}>
                <AppLink
                  href={href}
                  onClick={close}
                  aria-current={active ? 'page' : undefined}
                  className={`flex min-h-11 items-center gap-3 rounded-control px-3 py-2.5 text-[0.875rem] no-underline ${active ? 'bg-primary-tint font-semibold text-primary' : 'font-medium text-ink-muted hover:bg-surface-sunk'}`}
                >
                  <Icon size={20} />
                  {label}
                </AppLink>
              </li>
            )
          })}
        </ul>
      </nav>
      <div className="space-y-1 border-t border-border p-3">
        <button
          type="button"
          onClick={() => {
            close()
            setFocusMode(true)
          }}
          className="hidden min-h-11 w-full items-center gap-3 rounded-control px-3 text-[0.875rem] font-medium text-ink-muted hover:bg-surface-sunk md:flex"
        >
          <FocusIcon size={20} />
          Focus mode
        </button>
        {onSignOut && (
          <button type="button" onClick={onSignOut} className="flex min-h-11 w-full items-center gap-3 rounded-control px-3 text-[0.875rem] font-medium text-error hover:bg-error-tint">
            <LogOutIcon size={20} />
            Log out
          </button>
        )}
      </div>
    </>
  )

  return (
    <div className={cream}>
      <a href="#main" className="sr-only rounded-control bg-primary px-4 py-2 text-app-bg focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-30">
        Skip to content
      </a>
      {!focus && <aside className="fixed inset-y-0 left-0 z-10 hidden w-60 flex-col border-r border-border bg-surface md:flex">{menu}</aside>}

      <dialog ref={drawer} aria-label="Menu" className="drawer" onClick={(e) => e.target === drawer.current && close()}>
        <div className="relative flex h-full flex-col">
          <button type="button" onClick={close} aria-label="Close menu" className="absolute top-2 right-2 grid size-11 place-items-center rounded-control text-ink-muted hover:bg-surface-sunk">
            <CloseIcon size={20} />
          </button>
          {menu}
        </div>
      </dialog>

      <div className={focus ? '' : 'md:pl-60'}>
        <header className="sticky top-0 z-10 flex h-15 items-center gap-3 border-b border-border bg-surface px-3 md:px-8">
          <button type="button" onClick={() => drawer.current?.showModal()} aria-label="Open menu" className="grid size-11 place-items-center rounded-control text-primary hover:bg-surface-sunk md:hidden">
            <MenuIcon />
          </button>
          <p className="min-w-0 flex-1 truncate text-sm text-ink-muted">{current?.name ?? 'Abide'}</p>
          {focus && (
            <button type="button" onClick={() => setFocusMode(false)} className="hidden min-h-11 items-center gap-2 rounded-full bg-primary-tint px-3 text-xs font-semibold text-primary md:inline-flex">
              <FocusIcon size={16} />
              Exit focus
            </button>
          )}
          <AppLink href="/app/settings" aria-label={`${profile.full_name}, settings`} className="grid size-11 place-items-center no-underline">
            <span className="grid size-8 place-items-center rounded-full bg-primary text-sm font-semibold text-app-bg">{profile.full_name.trim().charAt(0).toUpperCase()}</span>
          </AppLink>
        </header>
        <main id="main" className="mx-auto w-full max-w-[68.75rem] px-5 pt-6 pb-24 md:px-8">
          {children}
        </main>
      </div>
    </div>
  )
}

type FocusedProps = { back: string; backLabel: string; pill?: string; children: ReactNode }

/** One thing on the screen: lessons, quizzes and cards. */
export function Focused({ back, backLabel, pill, children }: FocusedProps) {
  return (
    <div className="cream-screen">
      <header className="sticky top-0 z-10 border-b border-border bg-surface">
        <div className="mx-auto flex h-15 max-w-[45rem] items-center gap-3 px-3">
          <AppLink href={back} className="flex min-h-11 min-w-0 flex-1 items-center gap-2 px-1 font-semibold text-primary no-underline">
            <BackIcon size={20} className="shrink-0" />
            <span className="truncate">{backLabel}</span>
          </AppLink>
          {pill && <span className="shrink-0 rounded-full bg-primary-tint px-3 py-1 text-xs font-semibold text-primary">{pill}</span>}
        </div>
      </header>
      <main className="mx-auto w-full max-w-[45rem] px-5 pt-6 pb-28">{children}</main>
    </div>
  )
}