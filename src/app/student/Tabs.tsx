import { useId, type KeyboardEvent, type ReactNode } from 'react'

type Props<T extends string> = { label: string; tabs: { id: T; label: string; done?: boolean }[]; value: T; onChange: (id: T) => void; children: ReactNode }

/** Tabs with one panel. Arrow keys, Home and End move between them. */
export function Tabs<T extends string>({ label, tabs, value, onChange, children }: Props<T>) {
  const id = useId()
  function move(e: KeyboardEvent<HTMLDivElement>) {
    const i = tabs.findIndex((t) => t.id === value)
    const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key]
    if (to === undefined) return
    e.preventDefault()
    const next = tabs[(to + tabs.length) % tabs.length]!
    onChange(next.id)
    document.getElementById(`${id}-${next.id}`)?.focus()
  }
  return (
    <>
      <div role="tablist" aria-label={label} onKeyDown={move} className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`${id}-${t.id}`}
            aria-selected={t.id === value}
            aria-controls={`${id}-panel`}
            tabIndex={t.id === value ? 0 : -1}
            onClick={() => onChange(t.id)}
            className="min-h-11 rounded-ui border border-border-strong bg-surface px-3 text-sm font-semibold text-ink hover:border-primary aria-selected:border-primary aria-selected:bg-primary aria-selected:text-on-primary"
          >
            {t.label}
          </button>
        ))}
      </div>
      <div key={value} role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-${value}`} className="demo-panel is-entering min-w-0">
        {children}
      </div>
    </>
  )
}
