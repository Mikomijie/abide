import { useEffect, useEffectEvent, useMemo, useState } from 'react'
import { getSaved, setSaved } from './saved'

type Reply<T> = { data: T | null; error: unknown }

/**
 * Loads something once per key, and again on reload(). Nothing polls.
 * With `keep`, the last copy stays on the phone: it shows at once, and it is
 * what people see without network.
 */
export function useLoad<T>(key: string, load: () => PromiseLike<Reply<T>>, { keep = false } = {}) {
  const [state, setState] = useState<{ key: string; data: T | null; failed: boolean }>({ key: '', data: null, failed: false })
  const [turn, setTurn] = useState(0)
  const run = useEffectEvent(load)
  const kept = useMemo(() => (keep ? getSaved<T>(key) : null), [key, keep])

  useEffect(() => {
    let live = true
    Promise.resolve(run())
      .catch((error: unknown): Reply<T> => ({ data: null, error }))
      .then(({ data, error }) => {
        if (!live) return
        // A failed refresh keeps what is already on the screen.
        setState((old) => (error ? { key, data: old.key === key ? old.data : kept, failed: true } : { key, data, failed: false }))
      })
    return () => {
      live = false
    }
  }, [key, turn, kept])

  const current = state.key === key
  useEffect(() => {
    if (keep && current && state.data) setSaved(key, state.data)
  }, [keep, current, key, state.data])

  return {
    data: current ? state.data : kept,
    failed: current && state.failed,
    loading: !current,
    reload: () => setTurn((n) => n + 1),
    setData: (change: (old: T) => T) =>
      setState((old) => {
        const data = old.key === key ? old.data : kept
        return data === null ? old : { key, failed: old.key === key && old.failed, data: change(data) }
      }),
  }
}
