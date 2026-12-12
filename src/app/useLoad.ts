import { useEffect, useEffectEvent, useState } from 'react'

type Reply<T> = { data: T | null; error: unknown }

/** Loads something once per key, and again on reload(). Nothing polls. */
export function useLoad<T>(key: string, load: () => PromiseLike<Reply<T>>) {
  const [state, setState] = useState<{ key: string; data: T | null; failed: boolean }>({ key: '', data: null, failed: false })
  const [turn, setTurn] = useState(0)
  const run = useEffectEvent(load)

  useEffect(() => {
    let live = true
    Promise.resolve(run())
      .catch((error: unknown): Reply<T> => ({ data: null, error }))
      .then(({ data, error }) => {
        if (!live) return
        // A failed refresh keeps what is already on the screen.
        setState((old) => (error ? { key, data: old.key === key ? old.data : null, failed: true } : { key, data, failed: false }))
      })
    return () => {
      live = false
    }
  }, [key, turn])

  const current = state.key === key
  return {
    data: current ? state.data : null,
    failed: current && state.failed,
    loading: !current,
    reload: () => setTurn((n) => n + 1),
    setData: (change: (old: T) => T) => setState((old) => (old.data === null ? old : { ...old, data: change(old.data) })),
  }
}
