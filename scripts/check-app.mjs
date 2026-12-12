/* global document, innerWidth, getComputedStyle */
// Usage: node scripts/check-app.mjs [screenshotDir]
// Builds /app against a fake Supabase (mock.supabase.co), answers its requests
// with sample data in the browser, and checks every screen at 360 to 1280:
// no sideways scroll, nothing past the edge, no clipped text, no console errors,
// and enough contrast in both the light and the dark setting.
import { execSync, spawn } from 'node:child_process'
import { chromium } from 'playwright-core'
import { contrastProblems } from './contrast.mjs'

const shots = process.argv[2]
const SB = 'https://mock.supabase.co'
const env = { ...process.env, VITE_SUPABASE_URL: SB, VITE_SUPABASE_KEY: 'sb_publishable_mock' }
execSync('npx vite build --outDir dist-mock --emptyOutDir', { env, stdio: 'ignore' })
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--outDir', 'dist-mock', '--port', '4174', '--strictPort'], { stdio: ['ignore', 'ignore', 'inherit'] })
let up = false
for (let i = 0; i < 100 && !up && server.exitCode === null; i++) {
  up = await fetch('http://localhost:4174/app').then((r) => r.ok, () => false)
  if (!up) await new Promise((r) => setTimeout(r, 300))
}
if (!up) {
  console.error('The preview server on port 4174 did not start.')
  server.kill()
  process.exit(1)
}

const users = {
  facilitator: { id: 'f-1', email: 'adaeze@example.com', profile: { id: 'f-1', role: 'facilitator', full_name: 'Adaeze Okonkwo' } },
  empty: { id: 'f-2', email: 'tunde@example.com', profile: { id: 'f-2', role: 'facilitator', full_name: 'Tunde Bakare' } },
  student: { id: 's-1', email: 'chidi@example.com', profile: { id: 's-1', role: 'student', full_name: 'Chidinma Eze' } },
}
const classes = [
  { id: 'c-1', name: 'Sunday discipleship, Ikeja', code: 'ABZ-4KD', created_at: '2026-11-02T09:00:00Z' },
  { id: 'c-2', name: 'Thursday evening foundations class for new members', code: 'QH7-MRT', created_at: '2026-11-20T18:00:00Z' },
]
const roster = [
  { student_id: 's-1', joined_at: '2026-11-03T10:00:00Z', profiles: { full_name: 'Chidinma Eze' } },
  { student_id: 's-2', joined_at: '2026-11-05T10:00:00Z', profiles: { full_name: 'Oluwaseun Adeyemi-Williamson' } },
  { student_id: 's-3', joined_at: '2026-11-09T10:00:00Z', profiles: { full_name: 'Grace Nwachukwu' } },
]

const day = '2026-11-21T09:00:00Z'
const materials = [
  { id: 'm-1', kind: 'text', title: 'Remaining in the vine', url: null, created_at: day },
  { id: 'm-2', kind: 'pdf', title: 'Grace that trains us, notes from the Thursday foundations class', url: null, created_at: day },
  { id: 'm-3', kind: 'video_link', title: 'Prayer, part one', url: 'https://www.youtube.com/watch?v=abcdefghijk', created_at: day },
  { id: 'm-4', kind: 'live_link', title: 'Sunday class', url: 'https://example.com/live', created_at: day },
]
const lessonRows = [
  { id: 'l-1', class_id: 'c-1', material_id: 'm-1', title: 'Remaining in the vine', position: 1, status: 'published' },
  { id: 'l-2', class_id: 'c-1', material_id: 'm-2', title: 'Grace that trains us', position: 2, status: 'draft' },
]
const lessonFull = { ...lessonRows[1], summary: 'Grace is a gift, and it teaches us how to live.', verses: ['Ephesians 2:8'], translations: { pidgin: { plain: 'Grace na gift.', example: 'E be like light wey come.', try_it: 'Wetin you go thank God for?', live_it: 'Tell God thank you.' } },
  layers: { plain: 'Grace is a gift. You do not earn it.', example: 'It is like a neighbour who shares light from the generator.', picture_prompt: 'A gift in open hands', try_it: 'What are you trying to earn?', live_it: 'Thank God for one gift tonight.', live_reflection: 'What changed?' } }
const quizRows = [1, 2].map((n) => ({ id: `q-${n}`, position: n, prompt: 'What is grace?', options: ['A wage', 'A gift', 'A prize', 'A loan'], correct_index: 1, explanation: 'Grace is a gift.' }))
const cardRows = [{ id: 'k-1', position: 1, front: 'Ephesians 2:8', back: 'For by grace are ye saved through faith.', kind: 'verse' }, { id: 'k-2', position: 2, front: 'What is grace?', back: 'A gift.', kind: 'idea' }]

function session(u) {
  const now = Math.floor(Date.now() / 1000)
  return { access_token: 'mock-token', token_type: 'bearer', expires_in: 3600, expires_at: now + 3600, refresh_token: 'mock-refresh',
    user: { id: u.id, aud: 'authenticated', role: 'authenticated', email: u.email, app_metadata: {}, user_metadata: {}, created_at: '2026-11-01T00:00:00Z' } }
}

async function mock(page, who) {
  await page.route(`${SB}/**`, async (route) => {
    const req = route.request(); const url = new URL(req.url()); const p = url.pathname
    const single = (req.headers()['accept'] ?? '').includes('vnd.pgrst.object')
    const json = (body, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) })
    const u = users[who]
    if (p === '/auth/v1/token') return json(session(users.facilitator))
    if (p === '/auth/v1/signup') return json({ id: 'new-1', aud: 'authenticated', email: JSON.parse(req.postData()).email, created_at: new Date().toISOString(), user_metadata: {}, app_metadata: {} })
    if (p === '/auth/v1/logout') return route.fulfill({ status: 204 })
    if (p === '/auth/v1/user') return json(session(u).user)
    if (p === '/rest/v1/profiles') return json(single ? u.profile : [u.profile])
    if (p === '/rest/v1/classes' && req.method() === 'POST') return json({ id: 'c-new', name: JSON.parse(req.postData()).name, code: 'NEW-7PX', created_at: new Date().toISOString() }, 201)
    if (p === '/rest/v1/classes' && single) return json(classes[0])
    if (p === '/rest/v1/classes') return json(who === 'empty' ? [] : classes)
    if (p === '/rest/v1/rpc/ai_used_today') return json(4)
    if (p === '/rest/v1/materials' && req.method() === 'POST') return json({ id: 'm-9' }, 201)
    if (p === '/rest/v1/materials') return json(url.searchParams.has('body_text') ? materials.slice(0, 2) : url.searchParams.get('class_id') === 'eq.c-2' ? [] : materials)
    if (p === '/rest/v1/lessons' && req.method() === 'PATCH') return route.fulfill({ status: 204 })
    if (p === '/rest/v1/lessons') return json(single ? lessonFull : url.searchParams.get('class_id') === 'eq.c-2' ? [] : lessonRows)
    if (p === '/rest/v1/quiz_questions') return req.method() === 'POST' ? route.fulfill({ status: 201 }) : json(quizRows)
    if (p === '/rest/v1/flashcards') return req.method() === 'POST' ? route.fulfill({ status: 201 }) : json(cardRows)
    if (p === '/rest/v1/class_members') {
      if (url.searchParams.get('select')?.includes('profiles')) return json(roster)
      return json(classes.map((c, i) => ({ joined_at: `2026-11-0${i + 3}T10:00:00Z`, classes: { id: c.id, name: c.name, code: c.code } })))
    }
    if (p === '/rest/v1/rpc/join_class') {
      const code = JSON.parse(req.postData()).p_code
      if (code === 'WRONG1') return json({ code: 'P0002', message: 'No class has that code', details: null, hint: null }, 400)
      return json([{ id: 'c-9', name: 'Saturday youth class', code: 'SYC-2HN' }])
    }
    return json({ message: `unmocked ${p}` }, 404)
  })
  if (who) await page.addInitScript((s) => localStorage.setItem('sb-mock-auth-token', JSON.stringify(s)), session(users[who]))
}

const screens = [
  ['login', null, async (p) => p.goto('http://localhost:4174/app/login')],
  ['role-picker', null, async (p) => { await p.goto('http://localhost:4174/app/signup'); await p.waitForSelector('text=Who are you joining as?') }],
  ['signup', null, async (p) => { await p.goto('http://localhost:4174/app/signup'); await p.click('text=I lead a class'); await p.waitForSelector('[name=full_name]') }],
  ['signup-errors', null, async (p) => { await p.goto('http://localhost:4174/app/signup/student'); await p.click('button[type=submit]'); await p.waitForSelector('text=Enter your full name.') }],
  ['check-email', null, async (p) => {
    await p.goto('http://localhost:4174/app/signup/leader')
    await p.fill('[name=full_name]', 'Ngozi Obi'); await p.fill('[name=email]', 'ngozi.obi.a.very.long.address@example.com'); await p.fill('[name=password]', 'longenough')
    const sent = p.waitForRequest('**/auth/v1/signup**')
    await p.click('button[type=submit]'); await p.waitForSelector('text=Check your email')
    const role = JSON.parse((await sent).postData()).data.role
    if (role !== 'facilitator') throw new Error(`leader sign up sent role ${role}`)
  }],
  ['login-error', null, async (p) => {
    await p.unroute(`${SB}/**`)
    await p.route(`${SB}/**`, (r) => r.fulfill({ status: 400, contentType: 'application/json', body: JSON.stringify({ code: 'invalid_credentials', error_code: 'invalid_credentials', msg: 'Invalid login credentials' }) }))
    await p.goto('http://localhost:4174/app/login'); await p.fill('[name=email]', 'a@b.co'); await p.fill('[name=password]', 'wrongpass'); await p.click('button[type=submit]')
    await p.waitForSelector('[role=alert]')
  }],
  ['facilitator', 'facilitator', async (p) => { await p.goto('http://localhost:4174/app'); await p.waitForSelector('text=Your classes') }],
  ['class', 'facilitator', async (p) => { await p.goto('http://localhost:4174/app'); await p.click('text=Sunday discipleship, Ikeja'); await p.waitForSelector('text=Grace Nwachukwu') }],
  ['teaching', 'facilitator', async (p) => { await p.goto('http://localhost:4174/app/class/c-1/teaching'); await p.waitForSelector('text=Past recordings'); await p.waitForSelector('text=AI requests used today') }],
  ['teaching-errors', 'facilitator', async (p) => { await p.goto('http://localhost:4174/app/class/c-2/teaching'); await p.waitForSelector('text=Nothing here yet'); await p.click('text=Recording link'); await p.click('button[type=submit]'); await p.waitForSelector('text=Paste the full link') }],
  ['teaching-slow', 'facilitator', async (p) => {
    await p.route('**/api/generate-lesson', (r) => r.fulfill({ status: 503, contentType: 'application/json', body: '{"error":"slow"}' }))
    await p.goto('http://localhost:4174/app/class/c-1/teaching'); await p.waitForSelector('text=Past recordings')
    await p.fill('textarea', 'Prayer is talking with our Father. '.repeat(10)); await p.getByLabel('Title').fill('Prayer'); await p.click('button[type=submit]')
    await p.waitForSelector('text=Abide is thinking slowly, try again')
  }],
  ['lessons', 'facilitator', async (p) => { await p.goto('http://localhost:4174/app/class/c-1/lessons'); await p.waitForSelector('text=Published'); await p.click('[aria-label="Move Grace that trains us up"]') }],
  ['lessons-empty', 'facilitator', async (p) => { await p.goto('http://localhost:4174/app/class/c-2/lessons'); await p.waitForSelector('text=No lessons yet') }],
  ['lesson-review', 'facilitator', async (p) => {
    await p.route('**/api/generate-lesson', (r) => r.fulfill({ status: 503, contentType: 'application/json', body: '{"error":"slow"}' }))
    await p.goto('http://localhost:4174/app/lesson/l-2'); await p.waitForSelector('text=You are the final word')
    await p.click('text=Add Yoruba'); await p.waitForSelector('text=Translate by hand. Parts')
    if (await p.locator('[role=alert]').count()) throw new Error('translation failure shown')
    await p.getByLabel('Summary').fill('Grace is a gift.'); await p.getByRole('button', { name: 'Publish', exact: true }).click(); await p.waitForSelector('text=Your students can open this lesson now')
  }],
  ['facilitator-empty', 'empty', async (p) => { await p.goto('http://localhost:4174/app'); await p.waitForSelector('text=Create your first class') }],
  ['profile-error', 'student', async (p) => {
    await p.route(`${SB}/rest/v1/profiles**`, (r) => r.fulfill({ status: 400, contentType: 'application/json', body: '{"message":"x"}' }))
    await p.goto('http://localhost:4174/app'); await p.waitForSelector('text=Try again')
  }],
  ['student', 'student', async (p) => {
    await p.goto('http://localhost:4174/app'); await p.waitForSelector('text=Your classes')
    await p.fill('[name=code]', 'wrong1'); await p.click('button[type=submit]'); await p.waitForSelector('text=No class has that code')
  }],
  ['student-joined', 'student', async (p) => {
    await p.goto('http://localhost:4174/app'); await p.waitForSelector('text=Your classes')
    await p.fill('[name=code]', 'syc2hn'); await p.click('button[type=submit]'); await p.waitForSelector('text=You joined Saturday youth class')
  }],
]

const browser = await chromium.launch({ channel: 'chrome' })
let failures = 0
for (const width of [360, 414, 768, 1024, 1280]) {
  for (const [name, who, run] of screens) {
    const page = await browser.newPage({ viewport: { width, height: 800 } })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => m.type() === 'error' && !/400|503/.test(m.text()) && errors.push(m.text()))
    await mock(page, who)
    try { await run(page) } catch (e) { errors.push(`step failed: ${e.message.split('\n')[0]}`) }
    await page.waitForTimeout(250)
    const r = await page.evaluate(() => {
      const out = { overflow: document.documentElement.scrollWidth - innerWidth, bad: [] }
      for (const el of document.querySelectorAll('body *')) {
        if (el.closest('.sr-only')) continue
        const b = el.getBoundingClientRect(); if (!b.width) continue
        if (b.right > innerWidth + 0.5 || b.left < -0.5) out.bad.push(`past edge: ${el.tagName.toLowerCase()} "${el.textContent.trim().slice(0, 30)}"`)
        const cs = getComputedStyle(el)
        if (cs.overflow !== 'visible' && cs.textOverflow !== 'ellipsis' && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)) out.bad.push(`clipped: ${el.tagName.toLowerCase()} "${el.textContent.trim().slice(0, 30)}"`)
      }
      return out
    })
    for (const colorScheme of ['dark', 'light']) {
      await page.emulateMedia({ colorScheme })
      if (shots && colorScheme === 'dark' && width === 360) await page.screenshot({ path: `${shots}/app-${name}-dark.png`, fullPage: true })
      const { measured, problems: faint } = await contrastProblems(page)
      if (!measured) r.bad.push('contrast check measured nothing')
      r.bad.push(...faint.map((f) => `${colorScheme}: ${f}`))
    }
    const problems = [...(r.overflow > 0 ? [`overflow ${r.overflow}px`] : []), ...r.bad, ...errors]
    if (problems.length) { failures++; console.log(`${width} ${name}:`, problems.slice(0, 8).join(' | ')) }
    if (shots && (width === 360 || width === 1280)) await page.screenshot({ path: `${shots}/app-${name}-${width}.png`, fullPage: true })
    await page.close()
  }
  console.log(`${width}px checked`)
}
await browser.close()
server.kill()
console.log(failures ? `\n${failures} screen(s) need attention` : '\nAll app screens clean at every width')
process.exit(failures ? 1 : 0)
