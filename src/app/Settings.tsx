import { useState, type ReactNode } from 'react'
import { LogOutIcon } from '../components/Icons'
import { PageTitle } from './cards'
import { setFocusMode, useFocusMode } from './focus'
import { languages, useLanguage } from './language'
import { PhoneNumber } from './PhoneNumber'
import { getSaved, setSaved } from './saved'
import { card, label } from './styles'
import type { Profile } from './types'

const speeds = [
  { rate: 0.8, name: 'Slow' },
  { rate: 1, name: 'Normal' },
  { rate: 1.25, name: 'Fast' },
]
const chip =
  'min-h-11 rounded-full border border-border-strong px-4 text-sm font-semibold text-ink-muted hover:border-primary aria-pressed:border-primary aria-pressed:bg-primary-tint aria-pressed:text-primary'

export function Settings({ profile, onSignOut }: { profile: Profile; onSignOut?: () => void }) {
  const [speed, setSpeed] = useState(() => getSaved<number>('speed') ?? 1)
  const [language, chooseLanguage] = useLanguage(profile.id, profile.language)
  const focus = useFocusMode()

  return (
    <div className="stagger mx-auto max-w-[45rem] space-y-6">
      <PageTitle line={profile.full_name}>Settings</PageTitle>
      <Group title="Voice speed">
        {speeds.map((s) => (
          <button
            key={s.rate}
            type="button"
            aria-pressed={s.rate === speed}
            onClick={() => {
              setSpeed(s.rate)
              setSaved('speed', s.rate)
            }}
            className={chip}
          >
            {s.name}
          </button>
        ))}
      </Group>
      <Group title="Language">
        {languages.map((l) => (
          <button key={l.id} type="button" aria-pressed={l.id === language} onClick={() => chooseLanguage(l.id)} className={chip}>
            {l.label}
          </button>
        ))}
      </Group>
      <div className="hidden md:block">
        <Group title="Focus mode">
          <button type="button" aria-pressed={focus} onClick={() => setFocusMode(!focus)} className={chip}>
            {focus ? 'On, the side menu is hidden' : 'Off'}
          </button>
        </Group>
      </div>
      {profile.role === 'student' && <PhoneNumber profile={profile} />}
      {onSignOut && (
        <button type="button" onClick={onSignOut} className="inline-flex min-h-12 items-center gap-2 rounded-control border border-error/40 px-5 font-semibold text-error hover:bg-error-tint">
          <LogOutIcon size={20} />
          Log out
        </button>
      )}
    </div>
  )
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className={card}>
      <h2 className={label}>{title}</h2>
      <div className="mt-3 flex flex-wrap gap-2">{children}</div>
    </section>
  )
}
