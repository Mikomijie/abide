import type { CSSProperties } from 'react'

/**
 * Scroll reveals are wired up in src/client.ts. A group carries
 * data-reveal-group; its items carry .reveal-item and a --i index for the stagger.
 */
export const revealIndex = (i: number) => ({ '--i': i }) as CSSProperties
