/* global document, innerWidth, getComputedStyle, scrollTo */
// Usage: node scripts/check-responsive.mjs [url]  (run npm run preview first)
// For each width: page-level horizontal overflow, elements poking past the
// viewport, and text clipped inside its box.
import { chromium } from 'playwright-core'

const url = process.argv[2] ?? 'http://localhost:4173/'
const widths = [320, 360, 414, 768, 1024, 1280, 1440, 1920]
const browser = await chromium.launch({ channel: 'chrome' })
let problems = 0

for (const width of widths) {
  const page = await browser.newPage({ viewport: { width, height: 800 } })
  await page.goto(url, { waitUntil: 'networkidle' })
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) {
      scrollTo({ top: y, behavior: 'instant' })
      await new Promise((r) => setTimeout(r, 40))
    }
  })
  await page.waitForTimeout(1200)
  const report = await page.evaluate(() => {
    const out = { overflow: document.documentElement.scrollWidth - innerWidth, past: [], clipped: [] }
    for (const el of document.querySelectorAll('body *')) {
      if (el.closest('.sr-only')) continue
      // Rows that are meant to swipe sideways: their contents may sit past the edge.
      const swipes = (n) => n && /auto|scroll/.test(getComputedStyle(n).overflowX)
      let inRow = false
      for (let n = el.parentElement; n && !inRow; n = n.parentElement) inRow = swipes(n)
      if (inRow) continue
      const r = el.getBoundingClientRect()
      if (r.width === 0) continue
      if (r.right > innerWidth + 0.5 || r.left < -0.5) out.past.push(`${el.tagName.toLowerCase()}.${el.className}`.slice(0, 90))
      const cs = getComputedStyle(el)
      if (cs.overflow !== 'visible' && !/auto|scroll/.test(cs.overflow) && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1))
        out.clipped.push(`${el.tagName.toLowerCase()} "${el.textContent.trim().slice(0, 40)}"`)
    }
    return out
  })
  const bad = report.overflow > 0 || report.past.length || report.clipped.length
  problems += bad ? 1 : 0
  console.log(`${String(width).padStart(4)}px  overflow ${report.overflow}px  past edge ${report.past.length}  clipped ${report.clipped.length}${bad ? '  <-- check' : ''}`)
  for (const line of [...report.past, ...report.clipped].slice(0, 6)) console.log('        ', line)
  await page.close()
}
await browser.close()
if (problems) process.exit(1)
