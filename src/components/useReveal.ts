import { useEffect, useRef, type CSSProperties } from 'react'

/**
 * Scroll reveal, once only: fires when about 12% of the group is visible, a
 * little above the bottom edge. Elements start visible in the prerendered
 * HTML; the hidden state is applied here only if the group is still below the
 * fold, so nothing flashes or stays hidden without JS. Items inside the group
 * carry .reveal-item and a --i index for their stagger.
 */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) return
    if (el.getBoundingClientRect().top < window.innerHeight - 40) return

    el.dataset.reveal = 'pending'
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        el.dataset.reveal = 'shown'
        io.disconnect()
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return ref
}

/** Inline style for a reveal item's place in its group. */
export const revealIndex = (i: number) => ({ '--i': i }) as CSSProperties
