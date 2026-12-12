/** Shown when the latest copy could not be loaded and a saved one is on screen. */
export function OfflineNote() {
  return (
    <p role="status" className="mb-4 rounded-control border border-border bg-surface px-4 py-3 text-sm text-ink-muted">
      No network right now. This is the copy saved on your phone.
    </p>
  )
}
