// Renders the landing page to static HTML so it reads without JavaScript.
import { readFile, writeFile, rm } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const dist = resolve('dist')
const ssr = resolve('dist-ssr')
const { render } = await import(pathToFileURL(resolve(ssr, 'entry-server.js')).href)

const template = await readFile(resolve(dist, 'index.html'), 'utf8')
if (!template.includes('<!--app-html-->')) throw new Error('index.html is missing <!--app-html-->')

await writeFile(resolve(dist, 'index.html'), template.replace('<!--app-html-->', render()))
await rm(ssr, { recursive: true, force: true })
console.log('Prerendered dist/index.html')
