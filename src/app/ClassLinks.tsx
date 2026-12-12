import { useState } from 'react'
import { formatDate } from './format'
import { playerFor } from './links'
import { card, label } from './styles'
import type { Material } from './types'
import { SecondaryButton } from './ui'

const groups = [
  { kind: 'live_link', heading: 'Live board', open: 'Open live session' },
  { kind: 'video_link', heading: 'Past recordings', open: 'Open recording' },
]

/** Recordings and live sessions. A player loads only after a tap, to save data. */
export function ClassLinks({ links }: { links: Material[] }) {
  return groups.map(({ kind, heading, open }) => {
    const items = links.filter((l) => l.kind === kind && l.url)
    if (!items.length) return null
    return (
      <section key={kind} aria-label={heading}>
        <h2 className={label}>{heading}</h2>
        <ul className="mt-3 grid items-start gap-4 md:grid-cols-2">
          {items.map((item) => (
            <LinkCard key={item.id} item={item} url={item.url!} open={open} />
          ))}
        </ul>
      </section>
    )
  })
}

function LinkCard({ item, url, open }: { item: Material; url: string; open: string }) {
  const [playing, setPlaying] = useState(false)
  const player = playerFor(url)
  return (
    <li className={card}>
      <h3 className="text-lg [overflow-wrap:anywhere]">{item.title}</h3>
      <p className="mt-1 text-sm text-ink-muted [overflow-wrap:anywhere]">
        {new URL(url).hostname.replace(/^www\./, '')}, added {formatDate(item.created_at)}
      </p>
      {playing && player && (
        <iframe
          src={player}
          sandbox="allow-scripts allow-same-origin allow-presentation"
          title={item.title}
          loading="lazy"
          allow="fullscreen; encrypted-media; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          className="mt-4 aspect-video w-full rounded-control border border-border bg-surface-sunk"
        />
      )}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {player && !playing && <SecondaryButton onClick={() => setPlaying(true)}>Watch here</SecondaryButton>}
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center font-medium text-link underline decoration-1 underline-offset-4 hover:text-primary"
        >
          {open}
          <span className="sr-only"> {item.title} (opens a new tab)</span>
        </a>
      </div>
    </li>
  )
}
