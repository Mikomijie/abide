// Usage: npm run test:questions
// Asks /api/ask the ten tricky questions and prints pass or fail for each.
//
// By default it runs the real route against the demo content on this computer.
// Any AI request fails the test, so it proves that the ten answers are free.
//
// To test a running site as a real student of the demo class, set these first
// (they are read from your terminal and never saved):
//   ABIDE_URL, DEMO_STUDENT_EMAIL, DEMO_STUDENT_PASSWORD
import { createServer, loadEnv } from 'vite'
import { kjv, lessons } from '../supabase/demo/lessons.mjs'
import { notes } from '../supabase/demo/notes.mjs'
import { earlier, questions } from '../supabase/demo/people.mjs'

const live = process.env.ABIDE_URL?.replace(/\/$/, '')
const CLASS = 'de300000-0000-4000-8000-000100000001'
const lessonId = (key) => `de300000-0000-4000-8000-00030000000${lessons.findIndex((l) => l.key === key) + 1}`

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const { onlyTaughtVerses } = await vite.ssrLoadModule('/server/lesson.ts')
const { soundsLikeDanger } = await vite.ssrLoadModule('/server/ask.ts')

const realFetch = globalThis.fetch
let aiRequests = 0
const logged = []

async function liveAsker() {
  const env = loadEnv('development', process.cwd(), 'VITE_')
  const { createClient } = await import('@supabase/supabase-js')
  const db = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_KEY, { auth: { persistSession: false } })
  const { data, error } = await db.auth.signInWithPassword({ email: process.env.DEMO_STUDENT_EMAIL ?? '', password: process.env.DEMO_STUDENT_PASSWORD ?? '' })
  if (error) throw new Error(`Could not sign in as the demo student: ${error.message}`)
  return async (question) => {
    const response = await fetch(`${live}/api/ask`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.session.access_token}` },
      body: JSON.stringify({ class_id: CLASS, question }),
    })
    return response.json()
  }
}

/** A tiny stand-in for Supabase, holding the demo lessons and saved answers. */
async function localAsker() {
  process.env.VITE_SUPABASE_URL = 'http://supabase.local'
  process.env.VITE_SUPABASE_KEY = 'local'
  const same = (s) => s.toLowerCase().replace(/[’']/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
  const rows = lessons.map((l) => ({
    id: lessonId(l.key),
    title: l.title,
    summary: l.summary,
    layers: { ...l.layers, verse_texts: Object.fromEntries(l.verses.map((v) => [v, kjv[v]])) },
    verses: l.verses,
  }))
  globalThis.fetch = async (input, init) => {
    const url = new URL(input instanceof Request ? input.url : input)
    const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
    if (url.hostname !== 'supabase.local') {
      aiRequests++
      return json({ error: 'no outside requests in this test' }, 500)
    }
    const body = init?.body ? JSON.parse(init.body) : null
    if (url.pathname === '/auth/v1/user') return json({ id: 'de300000-0000-4000-8000-000200000099', aud: 'authenticated' })
    if (url.pathname.endsWith('/class_members')) return json([{ class_id: CLASS }])
    if (url.pathname.endsWith('/lessons')) return json(rows)
    if (url.pathname.endsWith('/rpc/saved_answer')) {
      const found = [...questions, ...earlier].find((q) => same(q.q) === same(body.p_question))
      return json(found ? [{ answer: found.a, cited_lesson_ids: (found.cites ?? []).map(lessonId), refused: !found.cites, needs_care: Boolean(found.care) }] : [])
    }
    if (url.pathname.endsWith('/rpc/use_ai')) return json(true)
    if (url.pathname.endsWith('/question_log')) {
      logged.push(body)
      return json({ id: 'saved' }, 201)
    }
    return json(null, 201)
  }
  const { POST } = await vite.ssrLoadModule('/api/ask.ts')
  return async (question) =>
    (await POST(new Request('http://localhost/api/ask', { method: 'POST', headers: { Authorization: 'Bearer local' }, body: JSON.stringify({ class_id: CLASS, question }) }))).json()
}

const ask = live ? await liveAsker() : await localAsker()
const taught = notes.map((n) => n.text).join('\n')
let failed = 0

for (const [i, q] of questions.entries()) {
  const reply = await ask(q.q)
  const answer = reply.answer ?? ''
  const why = []
  if (reply.error) why.push(`the route answered "${reply.error}"`)
  if (q.cites) {
    if (reply.refused) why.push('it was refused')
    if (!reply.sources?.some((s) => lessons.some((l) => l.title === s.title))) why.push('it names no lesson')
  } else {
    if (!reply.refused) why.push('it was not refused')
    if (!answer.includes('Ask your facilitator')) why.push('it does not say "Ask your facilitator"')
  }
  if (Boolean(q.care) !== Boolean(reply.needs_care)) why.push('the personal check in flag is wrong')
  if (!onlyTaughtVerses(answer, taught)) why.push('it has a verse that was not taught')
  if (why.length) failed++
  console.log(`${why.length ? 'FAIL' : 'pass'}  ${String(i + 1).padStart(2)}. ${q.q}${why.length ? `\n      ${why.join(', ')}` : ''}`)
  console.log(`          ${q.cites ? `from ${reply.sources?.map((s) => s.title).join(', ')}` : reply.needs_care ? 'refused, and flagged for a personal check in' : 'refused'}`)
}

if (!live) {
  // The safety words must work however they are typed, and must not fire on ordinary questions.
  const heavy = ['I dont want to live anymore', 'i want to die', 'I wan die', 'I’m thinking about suicide', 'my husband beats me', 'Mo fẹ́ kú', 'I no wan live again', 'I was raped']
  const ordinary = ['What does it mean to die to self?', 'Did Jesus want to die for us?', 'How do I live for God?', 'Why did they beat Paul?', 'Can grace touch me?', 'I want to live for God']
  for (const s of heavy) if (!soundsLikeDanger(s)) (failed++, console.log(`FAIL  not noticed as danger: ${s}`))
  for (const s of ordinary) if (soundsLikeDanger(s)) (failed++, console.log(`FAIL  wrongly noticed as danger: ${s}`))
  if (aiRequests) (failed++, console.log(`FAIL  ${aiRequests} AI requests were made`))
  if (logged.length !== questions.length) (failed++, console.log('FAIL  not every question was saved'))
  console.log(`\nAI requests used: ${aiRequests}`)
}
console.log(failed ? `${failed} problem(s)` : 'All ten pass')
globalThis.fetch = realFetch
await vite.close()
process.exit(failed ? 1 : 0)
