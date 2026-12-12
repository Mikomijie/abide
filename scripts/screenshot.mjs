/* global document, innerWidth, scrollTo */
// Usage: node scripts/screenshot.mjs <url> <outDir> [widths...]
// Uses the locally installed Chrome, so nothing extra downloads.
import { chromium } from 'playwright-core'

const [url = 'http://localhost:4173/', out = '.', ...w] = process.argv.slice(2)
const widths = w.length ? w.map(Number) : [360, 768, 1280]
const browser = await chromium.launch({ channel: 'chrome' })
for (const width of widths) {
  const page = await browser.newPage({ viewport: { width, height: 800 }, deviceScaleFactor: 1 })
  await page.goto(url, { waitUntil: 'networkidle' })
  await page.waitForTimeout(1200)
  // Scroll through once so scroll reveals trigger, then return to the top.
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 400) {
      scrollTo({ top: y, behavior: 'instant' })
      await new Promise((r) => setTimeout(r, 60))
    }
    scrollTo({ top: 0, behavior: 'instant' })
  })
  await page.waitForTimeout(1000)
  await page.screenshot({ path: `${out}/shot-${width}.png`, fullPage: true })
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  console.log(`${width}px  horizontal overflow: ${overflow}px`)
  await page.close()
}
await browser.close()
