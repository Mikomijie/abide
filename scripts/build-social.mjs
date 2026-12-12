// Usage: node scripts/build-social.mjs
// Draws public/social.png (1200 by 630), the picture shown when someone shares the site.
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright-core'

const font = (file) => readFileSync(`public/fonts/${file}.woff2`).toString('base64')
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
await page.setContent(`<style>
  @font-face { font-family: Fraunces; src: url(data:font/woff2;base64,${font('fraunces-latin')}); font-weight: 100 900 }
  @font-face { font-family: Hanken; src: url(data:font/woff2;base64,${font('hanken-latin')}); font-weight: 100 900 }
  body { margin: 0; box-sizing: border-box; width: 1200px; height: 630px; padding: 84px 90px; display: flex; align-items: center; justify-content: space-between; background: #0b1426; color: #f4efe3 }
  .name { font: 600 40px Fraunces } h1 { font: 560 84px/1.08 Fraunces; letter-spacing: -0.02em; margin: 26px 0 28px; max-width: 690px }
  p { font: 30px/1.4 Hanken; color: #a9b4cc; margin: 0; max-width: 640px }
</style>
<div><div class="name">Abide</div><h1>No one drifts away unseen.</h1><p>For the discipleship classes at The Waterbrook Church</p></div>
<svg viewBox="8 5 33 40" width="270" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M13 42 C19 42 24 40 24 34 V22" fill="none" stroke="#f4efe3"/>
  <path d="M24 27 C16 27 11 22 11 15 C19 15 24 20 24 27" fill="#6cc1a5" stroke="#6cc1a5"/>
  <path d="M24 22 C24 14 30 8 38 8 C38 16 32 22 24 22" fill="#e3ae3e" stroke="#e3ae3e"/>
</svg>`)
await page.evaluate('document.fonts.ready')
await page.screenshot({ path: 'public/social.png' })
await browser.close()
console.log('public/social.png')
