import { useEffect, useRef, useState } from 'react'
import { quietButton } from '../../components/layout'
import { card } from '../cards'
import { SecondaryButton } from '../ui'

const W = 1080
const H = 1350

/** Draws the verse as a picture on the phone. Nothing is uploaded. */
async function draw(canvas: HTMLCanvasElement, reference: string, text: string) {
  const css = getComputedStyle(document.documentElement)
  const color = (name: string) => css.getPropertyValue(`--night-${name}`).trim()
  await Promise.all([document.fonts.load('560 72px Fraunces'), document.fonts.load('600 40px "Hanken Grotesk"')]).catch(() => {})
  const c = canvas.getContext('2d')!
  c.fillStyle = color('canvas')
  c.fillRect(0, 0, W, H)

  // The sprout, from its 48 unit drawing.
  c.save()
  c.translate(84, 84)
  c.scale(3.4, 3.4)
  c.lineWidth = 2.5
  c.lineCap = c.lineJoin = 'round'
  c.strokeStyle = color('primary')
  c.stroke(new Path2D('M13 42 C19 42 24 40 24 34 V22'))
  for (const [path, name] of [['M24 27 C16 27 11 22 11 15 C19 15 24 20 24 27', 'sage'], ['M24 22 C24 14 30 8 38 8 C38 16 32 22 24 22', 'gold']] as const) {
    c.fillStyle = c.strokeStyle = color(name)
    c.fill(new Path2D(path))
    c.stroke(new Path2D(path))
  }
  c.restore()

  // The largest size at which the whole verse fits.
  const words = `“${text}”`.split(/\s+/)
  let size = 84
  let lines: string[]
  for (;;) {
    c.font = `560 ${size}px Fraunces, Georgia, serif`
    lines = ['']
    for (const word of words) {
      const longer = `${lines.at(-1)} ${word}`.trim()
      if (c.measureText(longer).width <= W - 208) lines[lines.length - 1] = longer
      else lines.push(word)
    }
    if (lines.length * size * 1.3 <= 800 || size <= 36) break
    size -= 4
  }
  c.fillStyle = color('ink')
  c.textBaseline = 'top'
  const start = 320 + Math.max(0, (800 - lines.length * size * 1.3) / 2)
  lines.forEach((line, i) => c.fillText(line, 104, start + i * size * 1.3))
  c.font = '600 44px "Hanken Grotesk", sans-serif'
  c.fillStyle = color('gold')
  c.fillText(`${reference}, KJV`, 104, H - 170)
  c.font = '400 34px "Hanken Grotesk", sans-serif'
  c.fillStyle = color('ink-muted')
  c.fillText('Abide', W - 104 - c.measureText('Abide').width, H - 162)
}

export function VerseCard({ reference, text }: { reference: string; text: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [note, setNote] = useState('')
  useEffect(() => {
    if (canvas.current) void draw(canvas.current, reference, text)
  }, [reference, text])

  const picture = () => new Promise<Blob | null>((done) => canvas.current!.toBlob(done, 'image/png'))
  const name = `${reference.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.png`
  const words = `“${text}” ${reference}, KJV`

  async function share() {
    setNote('')
    const blob = await picture()
    if (!blob) return setNote('We could not make the picture. You can still send the words.')
    const file = new File([blob], name, { type: 'image/png' })
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file] }).catch((e: Error) => e.name !== 'AbortError' && setNote('It did not share. You can download it instead.'))
      return
    }
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = name
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 10_000)
    setNote('Saved to your downloads.')
  }

  return (
    <section aria-labelledby="verse-card" className={`mt-5 ${card}`}>
      <h2 id="verse-card" className="text-lg">
        Share this verse
      </h2>
      <canvas ref={canvas} width={W} height={H} role="img" aria-label={words} className="mt-4 h-auto w-full max-w-72 rounded-ui" />
      <div className="mt-5 flex flex-wrap gap-3">
        <SecondaryButton onClick={() => void share()}>Share the card</SecondaryButton>
        <a href={`https://wa.me/?text=${encodeURIComponent(words)}`} target="_blank" rel="noopener noreferrer" className={`${quietButton} no-underline`}>
          Send the words on WhatsApp
        </a>
      </div>
      <p role="status" className="mt-3 text-sm text-ink-muted empty:hidden">
        {note}
      </p>
    </section>
  )
}
