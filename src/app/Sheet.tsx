import { useEffect, useId, useRef, type ReactNode } from 'react'
import { CloseIcon } from '../components/Icons'

/** Rises from the bottom on phones, slides from the right on wide screens. */
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const id = useId()
  useEffect(() => {
    if (open && !dialog.current?.open) dialog.current?.showModal()
    else if (!open) dialog.current?.close()
  }, [open])
  return (
    <dialog ref={dialog} aria-labelledby={id} className="sheet" onClose={onClose} onClick={(e) => e.target === dialog.current && onClose()}>
      <div className="flex max-h-[inherit] flex-col md:h-full">
        <div className="flex items-center justify-between gap-3 border-b border-border py-2 pr-2 pl-5">
          <h2 id={id} className="text-lg">
            {title}
          </h2>
          <button type="button" onClick={onClose} aria-label="Close" className="grid size-11 place-items-center rounded-control text-ink-muted hover:bg-surface-sunk">
            <CloseIcon size={20} />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-5">{open && children}</div>
      </div>
    </dialog>
  )
}
