import { useSyncExternalStore } from 'react'

/* A very small router for the few /app screens: the URL is the source of truth. */

const subscribe = (onChange: () => void) => {
  window.addEventListener('popstate', onChange)
  return () => window.removeEventListener('popstate', onChange)
}
const currentPath = () => window.location.pathname.replace(/\/+$/, '') || '/'

export function usePath() {
  return useSyncExternalStore(subscribe, currentPath)
}

export function navigate(to: string, { replace = false } = {}) {
  if (to === currentPath()) return
  window.history[replace ? 'replaceState' : 'pushState'](null, '', to)
  window.dispatchEvent(new PopStateEvent('popstate'))
  window.scrollTo(0, 0)
}
