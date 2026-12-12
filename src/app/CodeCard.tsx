import { useState } from 'react'
import { CopyIcon, ShareIcon } from '../components/Icons'
import type { ClassInfo } from './classes-context'
import { inviteWords } from './invite'

const button = 'inline-flex min-h-11 items-center gap-2 rounded-control border border-border-strong px-4 text-sm font-semibold text-ink hover:border-gold'
const canShare = typeof navigator !== 'undefined' && 'share' in navigator

/** The one dark card in the app: the class code, ready to hand out. */
export function CodeCard({ cls }: { cls: ClassInfo }) {
  const [note, setNote] = useState('')

  async function copy(words: string, done: string) {
    try {
      await navigator.clipboard.writeText(words)
      setNote(done)
    } catch {
      setNote('Could not copy. Press and hold the code to copy it.')
    }
  }
  const share = (text: string) => void navigator.share({ title: `Join ${cls.name} on Abide`, text }).catch(() => {})

  return (
    <div className="midnight rounded-card border border-border p-5">
      <p className="text-[0.6875rem] font-semibold tracking-[0.12em] text-ink-muted uppercase">Class code</p>
      <p translate="no" aria-label={`Class code ${cls.code.split('').join(' ')}`} className="mt-1 font-heading text-[2rem] leading-tight font-semibold tracking-[0.04em] whitespace-nowrap text-gold-text select-all">
        {cls.code}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className={button} onClick={() => void copy(cls.code, `Code ${cls.code} copied.`)}>
          <CopyIcon size={18} />
          Copy
        </button>
        {canShare && (
          <button type="button" className={button} onClick={() => share(inviteWords(cls))}>
            <ShareIcon size={18} />
            Share
          </button>
        )}
        <button type="button" className={button} onClick={() => (canShare ? share(inviteWords(cls)) : void copy(inviteWords(cls), 'Invite link copied.'))}>
          Share invite link
        </button>
      </div>
      <p role="status" className="mt-3 text-sm text-ink-muted empty:hidden">
        {note}
      </p>
    </div>
  )
}
