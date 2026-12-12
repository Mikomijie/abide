// Fails if an emoji appears in the source, the seed or the documents. Icons come
// from src/components/Icons.tsx instead.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { extname, join } from 'node:path'

const roots = ['src', 'api', 'server', 'supabase', 'scripts', 'app', 'public', 'demo-files', 'index.html', 'DEMO.md', 'DEPLOY.md', 'DESIGN.md', 'CLAUDE.md']
const text = new Set(['.ts', '.tsx', '.js', '.mjs', '.css', '.html', '.sql', '.md', '.txt', '.json', '.svg'])
// Copyright, registered and trade mark signs count as pictographs in Unicode, but they are not emoji.
const emoji = /(?![©®™])[\p{Extended_Pictographic}\p{Emoji_Presentation}\u{FE0F}\u{20E3}]/u

let bad = 0
function walk(path) {
  let info
  try {
    info = statSync(path)
  } catch {
    return
  }
  if (info.isDirectory()) return readdirSync(path).forEach((name) => walk(join(path, name)))
  if (!text.has(extname(path))) return
  readFileSync(path, 'utf8')
    .split('\n')
    .forEach((line, i) => {
      const found = emoji.exec(line)
      if (!found) return
      bad++
      console.log(`${path}:${i + 1}  emoji U+${found[0].codePointAt(0).toString(16).toUpperCase()}`)
    })
}
roots.forEach(walk)
console.log(bad ? `check:emoji failed: ${bad} found` : 'check:emoji passed: no emoji')
process.exit(bad ? 1 : 0)
