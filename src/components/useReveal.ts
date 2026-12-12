import { useEffect, useRef } from 'react'

/**
 * Scroll reveal, once only, about 100px into view. Elements start visible in the
 * prerendered HTML; the hidden state is applied here only if the element is
 * still below the fold, so nothing ever flashes or stays hidden without JS.
 */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) return
    if (el.getBoundingClientRect().top < window.innerHeight - 100) return

    el.dataset.reveal = 'pending'
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        el.dataset.reveal = 'shown'
        io.disconnect()
      },
      { rootMargin: '0px 0px -100px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return ref
}
