import type { ReactNode } from 'react'
import { container } from '../components/layout'
import { Brand } from './cards'
import { TextButton } from './ui'

type Props = { children: ReactNode; onSignOut?: () => void }

/** The app's frame: the same thin header as the landing page, cream canvas below. */
export function Shell({ children, onSignOut }: Props) {
  return (
    <>
      <a
        href="#main"
        className="sr-only rounded-ui bg-primary px-4 py-2 text-on-primary focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-10"
      >
        Skip to content
      </a>
      <header className="border-b border-border">
        <div className={`${container} flex h-16 items-center justify-between gap-4`}>
          <Brand />
          {onSignOut && <TextButton onClick={onSignOut}>Sign out</TextButton>}
        </div>
      </header>
      <main id="main" className={`${container} pt-8 pb-20 lg:pt-12`}>
        {children}
      </main>
    </>
  )
}
