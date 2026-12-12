/** The student's plant: one leaf for each finished lesson, and an outline for each one still to come. */
export function Plant({ done, total, className = '' }: { done: number; total: number; className?: string }) {
  const places = Math.min(Math.max(total, 1), 12)
  const grown = total > 12 ? Math.round((done / total) * 12) : done
  const top = 104 - places * 11
  return (
    <svg
      viewBox={`22 ${top - 22} 76 ${142 - top}`}
      width="76"
      height={142 - top}
      className={`text-primary ${className}`}
      role="img"
      aria-label={`Your plant has ${done} of ${total} leaves`}
    >
      <path d={`M60 112 V${top}`} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <path d="M28 114 C44 108 76 108 92 114" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      {Array.from({ length: places }, (_, i) => {
        const y = 98 - i * 11
        const s = i % 2 ? 1 : -1
        const last = i === grown - 1
        return (
          <path
            key={i}
            d={`M60 ${y} C${60 + s * 2} ${y - 13} ${60 + s * 14} ${y - 20} ${60 + s * 30} ${y - 18} C${60 + s * 27} ${y - 6} ${60 + s * 16} ${y + 2} 60 ${y} Z`}
            className={i >= grown ? 'fill-none stroke-border-strong' : last ? 'fill-gold stroke-gold' : 'fill-sage stroke-sage'}
            strokeWidth="2"
            strokeLinejoin="round"
            strokeDasharray={i >= grown ? '3 4' : undefined}
          />
        )
      })}
    </svg>
  )
}
