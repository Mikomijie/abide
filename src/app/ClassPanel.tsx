import { useState } from 'react'
import { CareList } from './CareList'
import type { ClassRow } from './types'
import { SecondaryButton } from './ui'

const canShare = typeof navigator !== 'undefined' && 'share' in navigator

/** The class tab that opens first: who may need a hello, then the join code. */
export function ClassPanel({ cls }: { cls: ClassRow }) {
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)] lg:gap-6">
      <CareList classId={cls.id} />
      <JoinCode cls={cls} />
    </div>
  )
}

function JoinCode({ cls }: { cls: ClassRow }) {
  const [copied, setCopied] = useState('')

  async function copy() {
    try {
      await navigator.clipboard.writeText(cls.code)
      setCopied(`Code ${cls.code} copied.`)
    } catch {
      setCopied('Could not copy. Press and hold the code to copy it.')
    }
  }

  function share() {
    navigator
      .share({
        title: `Join ${cls.name} on Abide`,
        text: `Join my class “${cls.name}” on Abide. Open ${window.location.origin}/app, create an account, choose “I’m joining a class”, and enter the code ${cls.code}.`,
      })
      .catch(() => {})
  }

  return (
    <section aria-labelledby="join-code" className="midnight rounded-ui border border-border p-6 shadow-lift sm:p-8">
      <h2 id="join-code" className="text-lg">
        Join code
      </h2>
      <p
        translate="no"
        className="mt-1 font-heading text-3xl whitespace-nowrap text-gold-text select-all [font-variation-settings:'SOFT'_100,'WONK'_0] tracking-[0.04em]"
        aria-label={`Join code ${cls.code.split('').join(' ')}`}
      >
        {cls.code}
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <SecondaryButton onClick={copy}>Copy code</SecondaryButton>
        {canShare && <SecondaryButton onClick={share}>Share</SecondaryButton>}
      </div>
      <p className="mt-5 text-sm text-ink-muted" aria-live="polite">
        {copied || 'Members create an account, choose “I’m joining a class”, and enter this code.'}
      </p>
    </section>
  )
}
