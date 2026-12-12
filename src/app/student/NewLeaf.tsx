import { useEffect, useState } from 'react'
import { SproutMark } from '../../components/SproutMark'

/** The one celebration: a leaf grows, once. */
export function NewLeaf() {
  const [grown, setGrown] = useState(false)
  useEffect(() => {
    const id = setTimeout(() => setGrown(true), 60)
    return () => clearTimeout(id)
  }, [])
  return (
    <span className={`leaf-spot relative mx-auto block size-24 text-primary ${grown ? 'is-grown' : ''}`} aria-hidden="true">
      <SproutMark size={96} className="absolute inset-0" />
      <svg viewBox="0 0 48 48" className="leaf-new absolute inset-0 size-full origin-[50%_45.8%]">
        <path d="M24 22 V14 C24 9.5 21 6 16 6 C16 10.5 19 14 24 14" className="fill-sage stroke-sage" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  )
}
