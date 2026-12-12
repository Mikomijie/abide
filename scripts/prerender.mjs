// Renders the landing page to static HTML so it reads without JavaScript,
// then inlines the stylesheet so first paint needs no extra request.
import { readFile, writeFile, rm } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const dist = resolve('dist')
const ssr = resolve('dist-ssr')
const { render } = await import(pathToFileURL(resolve(ssr, 'entry-server.js')).href)

let html = await readFile(resolve(dist, 'index.html'), 'utf8')
if (!html.includes('<!--app-html-->')) throw new Error('index.html is missing <!--app-html-->')
html = html.replace('<!--app-html-->', render())

// The whole stylesheet is about 7KB compressed: cheaper inline than as a
// render-blocking round trip on a weak connection.
const links = [...html.matchAll(/<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"[^>]*>/g)]
for (const [tag, href] of links) {
  const css = await readFile(resolve(dist, '.' + href), 'utf8')
  html = html.replace(tag, () => `<style>${css}</style>`)
}

// Social previews need a full address. Vercel gives the site's own at build time.
const site = process.env.VERCEL_PROJECT_PRODUCTION_URL
html = html.replace('%SITE%', site ? `https://${site}` : '')

await writeFile(resolve(dist, 'index.html'), html)
await rm(ssr, { recursive: true, force: true })
console.log(`Prerendered dist/index.html (${links.length} stylesheet inlined)`)
