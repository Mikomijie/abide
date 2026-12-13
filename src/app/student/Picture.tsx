import type { ReactNode } from 'react'
import { VinePicture } from '../../components/AppScreens'

/*
 * The picture part of a lesson, drawn from its own words with simple shapes.
 * No image is downloaded. Each shape stands on the ground line at y 130 and is
 * about 90 wide, centered on 0.
 */
const line = 'stroke-primary'
const shapes: [RegExp, ReactNode][] = [
  [/\b(gift|present)s?\b/i, <g key="gift" className={line}><rect x="-30" y="82" width="60" height="48" rx="4" className="fill-gold/25" /><path d="M-36 82H36V68H-36ZM0 68V130M0 68C-8 48 -28 50 -24 62 -20 68 -8 68 0 68 8 48 28 50 24 62 20 68 8 68 0 68" className="fill-surface" /></g>],
  [/\bhands?\b/i, <path key="hands" d="M-44 92C-34 116 -18 124 0 124S34 116 44 92M-44 92C-50 82 -40 78 -36 86L-26 102M44 92C50 82 40 78 36 86L26 102" className={line} />],
  [/\b(plant|seed|sprout|grow\w*|leaf|leaves)\b/i, <g key="plant"><path d="M0 130V78" className={line} /><path d="M0 108C-24 108 -36 96 -36 78 -14 78 0 90 0 108Z" className="fill-sage/25 stroke-sage" /><path d="M0 92C0 70 14 58 36 58 36 80 22 92 0 92Z" className="fill-sage/25 stroke-sage" /></g>],
  [/\b(lamp|lantern|candle)\b/i, <g key="lamp" className={line}><path d="M-16 130H16M0 130V96M-24 96H24L14 60H-14Z" className="fill-gold/30" /><path d="M-36 110L-46 116M36 110L46 116" className="stroke-gold" /></g>],
  [/\bwindow\b/i, <path key="window" d="M-30 40H30V104H-30ZM0 40V104M-30 72H30M-38 110H38" className={`${line} fill-gold/15`} />],
  [/\b(chair|stool)\b/i, <path key="chair" d="M-18 130V56M-18 98H22V130M-18 62H-10M-18 78H-10" className={line} />],
  [/\b(room|house|home|door)\b/i, <path key="house" d="M-42 130V76L0 44L42 76V130ZM-10 130V100H12V130" className={`${line} fill-surface`} />],
  [/\b(book|bible|scripture|word)\b/i, <path key="book" d="M0 122C-14 112 -30 110 -44 112V72C-30 70 -14 72 0 82 14 72 30 70 44 72V112C30 110 14 112 0 122ZM0 82V122" className={`${line} fill-surface`} />],
  [/\b(water|river|stream|rain|well)\b/i, <path key="water" d="M-44 92C-34 82 -24 82 -14 92S6 102 16 92 36 82 44 92M-44 112C-34 102 -24 102 -14 112S6 122 16 112 36 102 44 112" className="stroke-link" />],
  [/\b(road|path|way|walk\w*)\b/i, <path key="road" d="M-38 130C-20 104 10 108 4 86 0 72 -12 72 -6 54M38 130C40 108 34 98 28 86 22 74 10 70 12 54" className={line} />],
  [/\b(bread|food|meal|pot|cook\w*)\b/i, <path key="pot" d="M-34 84H34M-30 84C-32 118 -20 130 0 130S32 118 30 84M-12 72C-16 64 -8 60 -12 52M10 72C6 64 14 60 10 52" className={line} />],
  [/\b(tree|shade|root\w*)\b/i, <g key="tree"><path d="M0 130V88M0 110L14 98" className={line} /><path d="M-36 76C-40 56 -22 44 -8 48 0 34 30 38 30 56 46 64 38 88 20 88H-20C-30 90 -36 84 -36 76Z" className="fill-sage/25 stroke-sage" /></g>],
  [/\b(people|family|friends?|brother\w*|sister\w*|neighbou?rs?|together)\b/i, <path key="people" d="M-22 130C-40 130 -42 98 -22 98S-4 130 -22 130ZM22 130C4 130 2 98 22 98S40 130 22 130ZM-22 90A11 11 0 1 0 -22 68 11 11 0 0 0 -22 90ZM22 90A11 11 0 1 0 22 68 11 11 0 0 0 22 90Z" className={`${line} fill-surface`} />],
  [/\b(heart|love)\b/i, <path key="heart" d="M0 122C-44 96 -40 64 -18 64 -8 64 -2 70 0 78 2 70 8 64 18 64 40 64 44 96 0 122Z" className={`${line} fill-warm/20`} />],
]
const fallback = shapes[2]![1]

export function Picture({ words, label }: { words: string; label: string }) {
  if (/\b(vine|branch)\b/i.test(words)) return <VinePicture />
  const found = shapes.filter(([match]) => match.test(words)).map(([, shape]) => shape).slice(0, 3)
  const parts = found.length ? found : [fallback]
return (
    <svg viewBox="0 0 320 150" width="320" height="150" role="img" aria-label={label} className="picture-frame mt-5 h-auto w-full rounded-card border border-gold/30 bg-gradient-to-b from-primary-tint to-surface p-2">
      <g fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        {/\b(light|sun|morning|warm|day)\b/i.test(words) && <circle cx="288" cy="30" r="15" className="fill-gold stroke-gold" />}
        <path d="M24 130H296" className="stroke-primary" />
        {parts.map((shape, i) => (
          <g key={i} transform={`translate(${(320 / parts.length) * (i + 0.5)} 0)`}>
            {shape}
          </g>
        ))}
      </g>
    </svg>
  )
}
