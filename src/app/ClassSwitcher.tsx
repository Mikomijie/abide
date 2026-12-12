import { useClasses } from './classes-context'

/** Only for people with more than one class. */
export function ClassSwitcher() {
  const { classes, current, choose } = useClasses()
  if (!classes || classes.length < 2) return null
  return (
    <label className="flex items-center gap-2 text-sm font-semibold text-ink-muted">
      Class
      <select value={current?.id} onChange={(e) => choose(e.target.value)} className="min-h-11 max-w-[14rem] rounded-control border border-border-strong bg-surface px-3 text-ink">
        {classes.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>
    </label>
  )
}
