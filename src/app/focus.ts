import { useSyncExternalStore } from 'react'
import { getSaved, setSaved } from './saved'

/* Focus mode hides the sidebar, so reading is free of distraction. */
const listeners = new Set<() => void>()
const read = () => getSaved<boolean>('focus') ?? false

export function setFocusMode(on: boolean) {
  setSaved('focus', on)
  for (const tell of listeners) tell()
}

export function useFocusMode() {
  return useSyncExternalStore((tell) => {
    listeners.add(tell)
    return () => listeners.delete(tell)
  }, read)
}
