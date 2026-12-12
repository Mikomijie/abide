// Fails if a raw color value appears in src/ outside src/styles/theme.css.
// Components must use DESIGN.md tokens (bg-canvas, text-ink, var(--color-primary), ...).
import { readdir, readFile } from 'node:fs/promises'
import { join, relative, sep } from 'node:path'

const ROOT = 'src'
const ALLOWED = new Set([join('src', 'styles', 'theme.css')])
const EXT = /\.(tsx?|jsx?|css)$/
const RAW = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb)\(/g

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) yield* walk(path)
    else if (EXT.test(entry.name)) yield path
  }
}

let failures = 0
for await (const file of walk(ROOT)) {
  if (ALLOWED.has(relative('.', file).split('/').join(sep))) continue
  const lines = (await readFile(file, 'utf8')).split('\n')
  lines.forEach((line, i) => {
    for (const match of line.matchAll(RAW)) {
      failures++
      console.error(`${file}:${i + 1}  raw color "${match[0]}"  use a DESIGN.md token`)
    }
  })
}

if (failures) {
  console.error(`\ncheck:tokens failed: ${failures} raw color value(s).`)
  process.exit(1)
}
console.log('check:tokens passed: no raw colors outside theme.css')
