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
  facilitator: { id: 'f-1', email: 'adaeze@example.com', profile: { id: 'f-1', role: 'facilitator', full_name: 'Adaeze Okonkwo', phone: null, language: 'en' } },
  empty: { id: 'f-2', email: 'tunde@example.com', profile: { id: 'f-2', role: 'facilitator', full_name: 'Tunde Bakare' } },
  newbie: { id: 's-9', email: 'new@example.com', profile: { id: 's-9', role: 'student', full_name: 'Ada Obi', phone: null, language: 'en' } },
  student: { id: 's-1', email: 'chidi@example.com', profile: { id: 's-1', role: 'student', full_name: 'Chidinma Eze', phone: null, language: 'en' } },
}
const classes = [
  { id: 'c-1', name: 'Sunday discipleship, Ikeja', code: 'ABZ-4KD', created_at: '2026-11-02T09:00:00Z' },
  { id: 'c-2', name: 'Thursday evening foundations class for new members', code: 'QH7-MRT', created_at: '2026-11-20T18:00:00Z' },
]
const ago = (days) => new Date(Date.now() - days * 86_400_000 - 60_000).toISOString()
const person = (n, full_name, values) => ({ student_id: `s-${n}`, full_name, phone: null, language: 'en', joined_at: ago(30), last_active_at: ago(1), lessons_done: 2, lessons_published: 3, needs_care_at: null, last_nudge_at: null, last_check_in_at: null, ...values })
const care = [
  person(1, 'Chidinma Eze', {}),
  person(2, 'Oluwaseun Adeyemi-Williamson', { last_active_at: ago(8), phone: '+2348000000002', language: 'yo' }),
  person(3, 'Grace Nwachukwu', { last_active_at: ago(12), lessons_done: 1, last_nudge_at: ago(4) }),
  person(4, 'Zainab Yusuf', { last_active_at: ago(0), needs_care_at: ago(0) }),
  person(5, 'Bola Ade', { last_active_at: null, joined_at: ago(6), lessons_done: 0 }),
]
const weeks = [3, 8, 6, 12, 9, 14, 10, 4].map((total, i) => ({ week_start: ago(49 - i * 7).slice(0, 10), total }))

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

const john = 'Abide in me, and I in you. As the branch cannot bear fruit of itself, except it abide in the vine; no more can ye, except ye abide in me.'
const studentLesson = { id: 'l-1', class_id: 'c-1', title: 'Remaining in the vine', position: 1, summary: 'Jesus asks you to stay close to Him.', verses: ['John 15:4', 'John 15:5'],
  layers: { plain: 'Jesus says, stay in me.\n\nA branch does not struggle to make fruit.', example: 'NEPA takes the light. The freezer melts.', picture_prompt: 'A strong green vine', picture_keywords: ['vine', 'branch'], try_it: 'What loosens you most?', try_prompt: 'Think of one real day.', live_it: 'Read John 15:4 tomorrow.', live_reflection: 'What felt different?', remember: 'The branch stays on the vine.', verse_texts: { 'John 15:4': john } },
  translations: { pidgin: { plain: 'Jesus talk say, make una dey with me.', example: 'NEPA take light.', try_it: 'Wetin dey loose you?', live_it: 'Read John 15:4 tomorrow.' }, yoruba: { plain: 'Jésù sọ pé, ẹ máa gbé inú mi.' } },
  quiz_questions: quizRows, lesson_progress: [], lesson_answers: [] }
const studentLessons = [studentLesson, { id: 'l-3', title: 'Grace', summary: 'A gift.', position: 2 }, { id: 'l-4', title: 'Prayer, and what to say when you do not have words', summary: 'Talk with God.', position: 3 }].map(({ id, title, summary, position }) => ({ id, title, summary, position, quiz_questions: [{ count: 2 }] }))
const progressRows = [{ lesson_id: 'l-1', tried_at: day, lived_at: null, quiz_score: 2, completed_at: day }, { lesson_id: 'l-3', tried_at: null, lived_at: null, quiz_score: 1, completed_at: null }]
const askedRows = [
  { id: 'a-1', question: 'What does it mean to remain in Jesus?', answer: 'It means to stay with Him every day.', refused: false, sent_at: null, reply: null, created_at: day, cited_lesson_ids: ['l-1'] },
  { id: 'a-2', question: 'Should I leave my job?', answer: 'That is a big decision. Ask your facilitator.', refused: true, sent_at: day, reply: 'Let us talk after class on Sunday.', created_at: day, cited_lesson_ids: [] },
  { id: 'a-3', question: 'What about tithes?', answer: 'Your lessons do not cover this yet. Ask your facilitator.', refused: true, sent_at: null, reply: null, created_at: day, cited_lesson_ids: [] },
]
const classCards = cardRows.map((c, i) => ({ ...c, lesson_id: 'l-1', lessons: { class_id: 'c-1' }, card_reviews: i ? [{ box: 2, due_at: ago(1) }] : [] }))
const inbox = [
  { id: 'a-2', question: 'Should I leave my job and move to Abuja?', answer: 'That is a big decision. Ask your facilitator.', needs_care: false, reply: null, created_at: day, profiles: { full_name: 'Oluwaseun Adeyemi-Williamson' } },
  { id: 'a-9', question: 'I feel very low this week.', answer: 'I am so glad you said this.', needs_care: true, reply: null, created_at: day, profiles: { full_name: 'Zainab Yusuf' } },
]

function session(u) {
  const now = Math.floor(Date.now() / 1000)
  return { access_token: 'mock-token', token_type: 'bearer', expires_in: 3600, expires_at: now + 3600, refresh_token: 'mock-refresh',
    user: { id: u.id, aud: 'authenticated', role: 'authenticated', email: u.email, app_metadata: {}, user_metadata: {}, created_at: '2026-11-01T00:00:00Z' } }
}

async function mock(page, who) {
  page.writes = []
  await page.route(`${SB}/**`, async (route) => {
    const req = route.request(); const url = new URL(req.url()); const p = url.pathname
    const single = (req.headers()['accept'] ?? '').includes('vnd.pgrst.object')
    const json = (body, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) })
    const u = users[who]
    const student = who === 'student' || who === 'newbie' || who === null
    const rpc = p.startsWith('/rest/v1/rpc/')
    if ((req.method() === 'POST' && (!rpc || p.endsWith('join_class'))) || req.method() === 'PATCH') {
      if (!p.startsWith('/auth/')) page.writes.push([p.split('/').pop(), req.postData() ? JSON.parse(req.postData()) : null])
    }
    if (req.method() === 'HEAD') return route.fulfill({ status: 200, headers: { 'content-range': '0-1/2', 'access-control-allow-origin': '*', 'access-control-expose-headers': 'content-range' } })
    if (p === '/auth/v1/recover') return json({})
    if (p === '/rest/v1/sessions') {
      if (req.method() === 'POST') return route.fulfill({ status: 201 })
      const rows = page.sessions ?? []
      return json(single ? (rows[0] ?? null) : rows)
    }
    if (p === '/rest/v1/rpc/class_care') return json(care)
    if (p === '/rest/v1/rpc/class_weeks') return json(weeks)
    if (p === '/rest/v1/rpc/class_links') return json(materials.slice(2))
    if (p === '/rest/v1/rpc/send_question' || p === '/rest/v1/rpc/reply_to_question') return route.fulfill({ status: 204 })
    if (/\/(lesson_progress|lesson_answers|card_reviews|activity|nudges|check_ins)$/.test(p)) return req.method() === 'POST' ? route.fulfill({ status: 201 }) : json(page.progress ?? progressRows)
    if (p === '/rest/v1/profiles' && req.method() === 'PATCH') return route.fulfill({ status: 204 })
    if (p === '/rest/v1/question_log') return json(student ? askedRows : inbox)
    if (student && p === '/rest/v1/lessons') return json(single ? { ...studentLesson, lesson_progress: page.writes.filter(([t]) => t === 'lesson_progress').map(([, v]) => v).reduce((a, v) => [{ ...a[0], ...v }], []) } : studentLessons)
    if (student && p === '/rest/v1/flashcards') return json(classCards)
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
      if (who === 'newbie') return json([])
      if (!student) return json([{ class_id: 'c-1' }, { class_id: 'c-1' }])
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

const must = (ok, what) => {
  if (!ok) throw new Error(`expected ${what}`)
}
const wrote = (p, table, key) => p.writes.some(([t, v]) => t === table && (!key || key in v))
const answerQuiz = async (p, pick) => {
  for (const last of [false, true]) {
    await p.getByRole('button', { name: pick }).click()
    await p.getByRole('button', { name: last ? 'Finish' : 'Next', exact: true }).click()
  }
}

const only = process.env.ONLY?.split(',')
const at = (p, path) => p.goto(`http://localhost:4174${path}`)
const see = (p, text) => p.getByText(text).filter({ visible: true }).first().waitFor()
const wide = (p) => p.viewportSize().width >= 768
const button = (p, name) => p.getByRole('button', { name, exact: true })

/** Opens the menu on phones; on wide screens the sidebar is already there. */
async function openMenu(p) {
  if (wide(p)) return p.locator('aside')
  await button(p, 'Open menu').click()
  return p.locator('dialog.drawer')
}
async function everyNav(p, pages) {
  for (const [name, heading] of pages) {
    const menu = await openMenu(p)
    await menu.getByRole('link', { name, exact: true }).click()
    await p.getByRole('heading', { level: 1, name: heading }).first().waitFor()
    await p.locator('dialog.drawer').waitFor({ state: 'hidden' })
  }
}
const done = (ids) => ids.map((lesson_id) => ({ lesson_id, tried_at: day, lived_at: null, quiz_score: 2, completed_at: day }))
const sessionRow = (values) => ({ id: 'v-1', class_id: 'c-1', lesson_id: 'l-1', title: 'Remaining in the vine', kind: 'recording', video_url: 'https://www.youtube.com/watch?v=abcdefghijk', notes_text: 'The branch stays on the vine.', is_active: true, starts_at: day, created_at: day, ...values })

const screens = [
  ['login', null, async (p) => { await at(p, '/app/login'); await see(p, 'Forgot your password?') }],
  ['role-picker', null, async (p) => { await at(p, '/app/signup'); await see(p, 'Who are you joining as?') }],
  ['signup', null, async (p) => { await at(p, '/app/signup'); await p.click('text=I lead a class'); await p.waitForSelector('[name=full_name]') }],
  ['signup-errors', null, async (p) => { await at(p, '/app/signup/student'); await p.click('button[type=submit]'); await see(p, 'Enter your full name.') }],
  ['check-email', null, async (p) => {
    await at(p, '/app/signup/leader')
    await p.fill('[name=full_name]', 'Ngozi Obi'); await p.fill('[name=email]', 'ngozi.obi.a.very.long.address@example.com'); await p.fill('[name=password]', 'longenough')
    const sent = p.waitForRequest('**/auth/v1/signup**')
    await p.click('button[type=submit]'); await see(p, 'Check your email')
    must(JSON.parse((await sent).postData()).data.role === 'facilitator', 'leader role sent')
  }],
  ['login-error', null, async (p) => {
    await p.unroute(`${SB}/**`)
    await p.route(`${SB}/**`, (r) => r.fulfill({ status: 400, contentType: 'application/json', body: JSON.stringify({ code: 'invalid_credentials', error_code: 'invalid_credentials', msg: 'Invalid login credentials' }) }))
    await at(p, '/app/login'); await p.fill('[name=email]', 'a@b.co'); await p.fill('[name=password]', 'wrongpass'); await p.click('button[type=submit]')
    await p.waitForSelector('[role=alert]')
  }],
  ['forgot', null, async (p) => { await at(p, '/app/forgot'); await p.fill('[name=email]', 'a@b.co'); await p.click('button[type=submit]'); await see(p, 'Check your email') }],
  ['reset-expired', null, async (p) => { await at(p, '/app/reset'); await see(p, 'This link has expired') }],
  ['reset', 'student', async (p) => { await at(p, '/app/reset'); await see(p, 'Set a new password') }],
  ['invite-signed-out', null, async (p) => { await at(p, '/app/join?code=syc2hn'); await see(p, 'You are joining with the class code'); await see(p, 'SYC2HN') }],
  ['invite-signed-in', 'student', async (p) => { await at(p, '/app/join?code=syc2hn'); await see(p, 'You joined Saturday youth class') }],

  // Leader
  ['l-home', 'facilitator', async (p) => { await at(p, '/app'); await see(p, 'may need a hello'); await see(p, 'Average completion'); await see(p, 'Questions waiting') }],
  ['l-drawer', 'facilitator', async (p) => {
    await at(p, '/app'); await see(p, 'This week')
    if (wide(p)) {
      await button(p, 'Focus mode').click(); await p.locator('aside').waitFor({ state: 'detached' })
      await button(p, 'Exit focus').click(); await p.locator('aside').waitFor()
      return
    }
    await openMenu(p); await button(p, 'Close menu').click(); await p.locator('dialog.drawer').waitFor({ state: 'hidden' })
    await openMenu(p); await p.mouse.click(p.viewportSize().width - 10, 400); await p.locator('dialog.drawer').waitFor({ state: 'hidden' })
    await openMenu(p); await p.waitForTimeout(400)
  }],
  ['l-nav', 'facilitator', async (p) => {
    await at(p, '/app'); await see(p, 'This week')
    await everyNav(p, [['My Classes', 'My Classes'], ['Teaching', 'Add teaching'], ['Students', 'Students'], ['Check in', 'Check in'], ['Questions', 'Questions'], ['Settings', 'Settings'], ['Home', /Welcome/]])
  }],
  ['l-classes', 'facilitator', async (p) => { await at(p, '/app/classes'); await see(p, 'ABZ-4KD'); await see(p, 'Share invite link'); await button(p, 'Create class').click() }],
  ['l-class', 'facilitator', async (p) => { await at(p, '/app/class/c-1'); await see(p, 'Class code'); await see(p, 'Grace Nwachukwu'); await see(p, 'Published') }],
  ['l-students', 'facilitator', async (p) => { await at(p, '/app/students'); await see(p, 'Grace Nwachukwu') }],
  ['l-checkin', 'facilitator', async (p) => {
    await at(p, '/app/checkin'); await see(p, 'Grace Nwachukwu')
    const order = await p.locator('[data-student]').evaluateAll((l) => l.map((e) => e.dataset.student.split(' ')[0]).join())
    must(order === 'Zainab,Grace,Oluwaseun,Bola,Chidinma', `check in order ${order}`)
    await see(p, 'Last here 8 days ago. 2 of 3 lessons done.')
    const tolu = p.locator('[data-student^=Oluwaseun]')
    await tolu.getByRole('button', { name: 'Send a warm nudge' }).click()
    must((await tolu.getByLabel('Your message').inputValue()).includes('Àárò yín'), 'nudge in their language')
    const link = await tolu.getByRole('link', { name: 'Open WhatsApp' }).getAttribute('href')
    must(link.startsWith('https://wa.me/2348000000002?text='), link)
    const grace = p.locator('[data-student^=Grace]')
    await grace.getByRole('button', { name: /checked in/ }).click()
    await grace.getByLabel(/note for yourself/).fill('Called')
    await grace.getByRole('button', { name: 'I have checked in' }).click()
    await grace.getByText('On track').waitFor()
    must(p.writes.some(([t, v]) => t === 'check_ins' && v.student_id === 's-3'), 'check in saved')
  }],
  ['l-questions', 'facilitator', async (p) => {
    await at(p, '/app/questions'); await see(p, 'Needs a personal check in')
    await p.getByLabel('Your reply').nth(1).fill('Let us talk on Sunday.'); await button(p, 'Send reply').nth(1).click()
    await see(p, 'You replied')
  }],
  ['l-teaching', 'facilitator', async (p) => { await at(p, '/app/teaching'); await see(p, 'How do you want to add it?'); await see(p, 'AI requests used today'); await see(p, 'Coming soon'); await see(p, 'Your lessons') }],
  ['l-teaching-errors', 'facilitator', async (p) => { await at(p, '/app/teaching'); await see(p, 'How do you want'); await button(p, 'Turn this into a lesson').click(); await see(p, 'Add the words of your teaching first.') }],
  ['l-build', 'facilitator', async (p) => {
    await p.route('**/api/generate-lesson', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"lesson_id":"l-2"}' }))
    await at(p, '/app/teaching'); await see(p, 'How do you want')
    await p.getByLabel('Teaching text').fill('Prayer is talking with our Father. '.repeat(10)); await p.getByLabel('Title').fill('Prayer')
    await button(p, 'Turn this into a lesson').click(); await see(p, 'You are the final word')
    must(wrote(p, 'materials'), 'teaching saved')
    await button(p, 'Publish').click(); await see(p, 'Your students can open this lesson now')
  }],
  ['l-publish', 'facilitator', async (p) => {
    await at(p, '/app/teaching'); await see(p, 'Grace that trains us')
    await p.getByRole('button', { name: 'Publish Grace that trains us' }).click()
    await p.getByRole('button', { name: 'Publish Grace that trains us' }).waitFor({ state: 'detached' })
  }],
  ['l-slow', 'facilitator', async (p) => {
    await p.route('**/api/generate-lesson', (r) => r.fulfill({ status: 503, contentType: 'application/json', body: '{"error":"slow"}' }))
    await at(p, '/app/teaching'); await see(p, 'How do you want')
    await p.getByLabel('Teaching text').fill('Prayer is talking with our Father. '.repeat(10)); await p.getByLabel('Title').fill('Prayer'); await button(p, 'Turn this into a lesson').click()
    await see(p, 'Abide is thinking slowly, try again')
  }],
  ['l-session-form', 'facilitator', async (p) => {
    p.sessions = [sessionRow({ video_url: null })]
    await at(p, '/app/teaching'); await p.getByText('Add a video session', { exact: true }).click()
    await p.getByLabel('Video link').fill('https://vimeo.com/1'); await p.getByLabel('Title').fill('Sunday'); await button(p, 'Save session').click()
    await see(p, 'Use a YouTube, Facebook or Zoom link.')
    await p.getByLabel('Video link').fill('youtu.be/abcdefghijk'); await p.getByLabel('Notes or transcript').fill('Stay on the vine.'); await button(p, 'Save session').click()
    await see(p, 'Your students can see it now')
    must(p.writes.some(([t, v]) => t === 'sessions' && v.video_url === 'https://youtu.be/abcdefghijk' && v.is_active), 'session saved')
  }],
  ['l-review', 'facilitator', async (p) => { await at(p, '/app/lesson/l-2'); await see(p, 'You are the final word'); await see(p, 'Regenerate this layer') }],
  ['l-settings', 'facilitator', async (p) => { await at(p, '/app/settings'); await see(p, 'Voice speed') }],
  ['l-empty', 'empty', async (p) => { await at(p, '/app'); await see(p, 'Create your first class') }],
  ['profile-error', 'student', async (p) => {
    await p.route(`${SB}/rest/v1/profiles**`, (r) => r.fulfill({ status: 400, contentType: 'application/json', body: '{"message":"x"}' }))
    await at(p, '/app'); await see(p, 'Try again')
  }],

  // Student
  ['s-home', 'student', async (p) => { p.sessions = [sessionRow()]; await at(p, '/app'); await see(p, 'Watch the class'); await see(p, 'Today’s review'); await see(p, 'Your path'); await see(p, 'Have a question?'); must(wrote(p, 'activity'), 'opening tells the leader') }],
  ['s-nav', 'student', async (p) => {
    await at(p, '/app'); await see(p, 'Your path')
    await everyNav(p, [['My Class', /Sunday discipleship/], ['Cards', 'Cards'], ['Progress', 'Progress'], ['Settings', 'Settings'], ['Home', /Hello/]])
  }],
  ['s-class-none', 'student', async (p) => { p.progress = []; await at(p, '/app/class'); await see(p, 'You are just getting started'); await see(p, 'Start here') }],
  ['s-class-one', 'student', async (p) => { p.progress = done(['l-1']); await at(p, '/app/class'); await see(p, '2 lessons left. You are doing great.'); await see(p, 'Completed, score 100%') }],
  ['s-class-all', 'student', async (p) => { p.progress = done(['l-1', 'l-3', 'l-4']); await at(p, '/app/class'); await see(p, 'You have finished every lesson. Well done.') }],
  ['s-lesson', 'student', async (p) => {
    await at(p, '/app/lesson/l-1'); await see(p, 'In plain words'); await see(p, '1 of 5 layers')
    await button(p, 'Yoruba').click(); await see(p, 'ẹ máa gbé inú mi')
    await button(p, 'Next').click(); await see(p, 'not in Yoruba yet')
    await button(p, 'Pidgin').click(); await see(p, 'NEPA take light')
    await p.getByRole('button', { name: 'Listen' }).click()
    await p.reload(); await see(p, 'NEPA take light') // the place and the language are remembered
    await button(p, 'English').click(); await p.getByRole('button', { name: /Layer 1:/ }).click(); await p.locator('summary', { hasText: 'John 15:4' }).click()
  }],
  ['s-picture', 'student', async (p) => { await at(p, '/app/lesson/l-1'); await p.getByRole('button', { name: /Layer 3:/ }).click(); await see(p, 'The branch stays on the vine') }],
  ['s-try', 'student', async (p) => {
    await at(p, '/app/lesson/l-1'); await p.getByRole('button', { name: /Layer 4:/ }).click()
    await p.getByLabel('Your answer').fill('Busyness'); await p.click('text=Save my answer'); await see(p, 'Saved. Only you can see it.')
    must(wrote(p, 'lesson_answers', 'try_answer') && wrote(p, 'lesson_progress', 'tried_at'), 'answer and progress saved')
  }],
  ['s-live', 'student', async (p) => {
    await at(p, '/app/lesson/l-1'); await p.getByRole('button', { name: /Layer 5:/ }).click()
    await p.click('text=I did this'); await see(p, 'You did this. Well done.'); must(wrote(p, 'lesson_progress', 'lived_at'), 'live it saved')
  }],
  ['s-ask', 'student', async (p) => {
    await p.route('**/api/ask', (r) => {
      const { question } = JSON.parse(r.request().postData())
      const covered = question.includes('remain')
      return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(covered ? { id: 'n-1', answer: 'It means to stay with Him every day.', refused: false, needs_care: false, sources: [{ id: 'l-1', title: 'Remaining in the vine' }] } : { id: 'n-2', answer: 'Your lessons do not cover it. Ask your facilitator.', refused: true, needs_care: false, sources: [] }) })
    })
    await at(p, '/app/lesson/l-1'); await see(p, 'In plain words')
    must((await p.locator('dialog.sheet').isVisible()) === false, 'nothing about Ask before it is tapped')
    await button(p, 'Ask').click(); await see(p, 'You asked this earlier')
    const sheet = p.locator('dialog.sheet')
    const ask = async (q) => { await sheet.getByLabel('Your question').fill(q); await sheet.getByRole('button', { name: 'Ask', exact: true }).click() }
    await ask('What does it mean to remain in Jesus?'); await sheet.getByRole('link', { name: 'Remaining in the vine' }).first().waitFor()
    await ask('Should I move to Abuja?'); await p.click('text=Send this to my facilitator'); await see(p, 'Sent. Their reply')
    await p.waitForTimeout(350)
  }],
  ['s-session', 'student', async (p) => {
    p.sessions = [sessionRow()]
    await at(p, '/app/session/v-1'); await see(p, 'This week’s class')
    must((await p.locator('iframe').count()) === 0, 'no video before a tap')
    await button(p, 'Watch the class').click()
    const frame = p.locator('iframe')
    must((await frame.getAttribute('src')).startsWith('https://www.youtube-nocookie.com/embed/abcdefghijk'), 'safe embed address')
    must((await frame.getAttribute('sandbox')).includes('allow-scripts'), 'sandboxed')
    await p.route('**/api/ask', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ id: 'n-3', answer: 'Stay close to Him.', refused: false, needs_care: false, sources: [{ id: 'v-1', title: 'Remaining in the vine', session: true }] }) }))
    await button(p, 'Ask').click()
    const sheet = p.locator('dialog.sheet')
    await sheet.getByLabel('Your question').fill('How do I stay?'); await sheet.getByRole('button', { name: 'Ask', exact: true }).click()
    await sheet.getByText('From the session').waitFor()
    await p.waitForTimeout(350)
  }],
  ['s-session-soon', 'student', async (p) => { p.sessions = [sessionRow({ video_url: null, notes_text: '' })]; await at(p, '/app/session/v-1'); await see(p, 'Video link coming'); await see(p, 'Your leader has not shared notes for this session yet.') }],
  ['s-quiz', 'student', async (p) => { await at(p, '/app/lesson/l-1/quiz'); await button(p, 'A wage').click(); await see(p, 'Not quite, and that is how we learn') }],
  ['s-quiz-left', 'student', async (p) => {
    p.progress = []
    await at(p, '/app/lesson/l-1/quiz'); await answerQuiz(p, 'A loan')
    await see(p, 'One thing is left for your leaf'); await see(p, 'Try again whenever you like')
    // Saving is queued, so give it a moment to be sent.
    for (let i = 0; i < 50 && !(wrote(p, 'lesson_progress', 'quiz_score') && wrote(p, 'activity')); i++) await p.waitForTimeout(100)
    must(wrote(p, 'lesson_progress', 'quiz_score') && wrote(p, 'activity'), 'quiz saved')
  }],
  ['s-leaf', 'student', async (p) => {
    await at(p, '/app/lesson/l-1'); await p.getByRole('button', { name: /Layer 4:/ }).click()
    await p.getByLabel('Your answer').fill('Busyness'); await p.click('text=Save my answer'); await see(p, 'Saved. Only you')
    await p.getByRole('button', { name: /Layer 5:/ }).click(); await p.click('text=Take the quiz'); await answerQuiz(p, 'A gift')
    await see(p, 'Well done'); await see(p, 'Go to flashcards'); await p.waitForTimeout(900)
  }],
  ['s-cards', 'student', async (p) => { await at(p, '/app/cards'); await see(p, 'due') }],
  ['s-review', 'student', async (p) => {
    await at(p, '/app/cards/review'); await button(p, 'Turn the card').click(); await button(p, 'I remember').click()
    await button(p, 'Turn the card').click(); await button(p, 'Show me again').click(); await see(p, 'Well done')
    await button(p, 'Share verse card').click(); await p.waitForTimeout(700)
    must((await p.locator('canvas').evaluate((c) => c.toDataURL('image/png').length)) > 30_000, 'a drawn verse card')
    const boxes = p.writes.filter(([t]) => t === 'card_reviews').map(([, v]) => v.box).join()
    must(boxes === '1,1' || boxes === '3,1' || boxes === '1,3', `boxes ${boxes}`)
  }],
  ['s-progress', 'student', async (p) => { await at(p, '/app/progress'); await see(p, 'Questions asked'); await see(p, 'Remember this?') }],
  ['s-settings', 'student', async (p) => {
    await at(p, '/app/settings'); await p.getByText('Your WhatsApp number (optional)').click(); await p.getByLabel('WhatsApp number').fill('0803 123 4567'); await p.click('text=Save number')
    await see(p, 'Your class leader can now reach you')
    must(p.writes.some(([t, v]) => t === 'profiles' && v.phone === '+2348031234567'), 'tidy number')
  }],
  ['s-noclass', 'newbie', async (p) => {
    await at(p, '/app'); await see(p, 'Ask your class leader for your code')
    await p.fill('[name=code]', 'wrong1'); await p.click('button[type=submit]'); await see(p, 'No class has that code')
    await p.fill('[name=code]', ' syc 2hn '); await p.click('button[type=submit]')
    await p.waitForFunction(() => !document.body.textContent.includes('No class has that code'))
    must(p.writes.some(([t, v]) => t === 'join_class' && v.p_code === 'SYC2HN'), 'spaces and small letters accepted')
  }],
  ['s-sample', 'newbie', async (p) => {
    await at(p, '/app'); await button(p, 'Try a sample class').click(); await see(p, 'Nothing here is saved to a class')
    await p.locator('a[href="/app/lesson/sample-vine"]').first().click(); await see(p, 'In plain words')
    await button(p, 'Ask').click()
    const sheet = p.locator('dialog.sheet')
    await sheet.getByRole('button', { name: /remain in Jesus/ }).click()
    await sheet.getByText('From the lesson').waitFor()
    await button(sheet, 'Close').click()
    await p.getByRole('button', { name: /Layer 5:/ }).click(); await p.click('text=Take the quiz')
    await p.getByRole('button', { name: 'To stay' }).click(); await see(p, 'Yes.')
    must(!p.writes.some(([t]) => t !== 'join_class'), `the sample writes nothing: ${p.writes.map(([t]) => t)}`)
  }],
  ['s-reduced', 'student', async (p) => {
    await p.emulateMedia({ reducedMotion: 'reduce' }); await at(p, '/app/class'); await see(p, 'All lessons')
    must(await p.evaluate(() => getComputedStyle(document.querySelector('.stagger > *')).animationName === 'none'), 'no motion')
  }],
  ['s-offline', 'student', async (p) => {
    await at(p, '/app/lesson/l-1'); await see(p, 'In plain words')
    await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(800)
    await p.reload(); await see(p, 'In plain words')
    await p.unroute(`${SB}/**`); await p.route(`${SB}/**`, (r) => r.abort('internetdisconnected')); await p.context().setOffline(true)
    await p.reload(); await see(p, 'No network right now'); await see(p, 'A branch does not struggle')
    await p.getByRole('button', { name: /Layer 4:/ }).click(); await p.getByLabel('Your answer').fill('At night'); await p.click('text=Save my answer')
    await see(p, 'Kept on this phone')
    await p.unroute(`${SB}/**`); await mock(p, 'student'); await p.context().setOffline(false)
    for (let i = 0; i < 20 && !wrote(p, 'lesson_answers', 'try_answer'); i++) await p.waitForTimeout(200)
    must(wrote(p, 'lesson_answers', 'try_answer'), 'the kept answer to be sent')
  }],
]

const browser = await chromium.launch({ channel: 'chrome' })
let failures = 0
for (const width of only ? [360, 1280] : [360, 414, 768, 1024, 1280]) {
  for (const [name, who, run] of screens.filter(([n]) => !only || only.includes(n))) {
    const page = await browser.newPage({ viewport: { width, height: 800 } })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => m.type() === 'error' && !/400|503|ERR_INTERNET_DISCONNECTED|ERR_FAILED|Failed to fetch/.test(m.text()) && errors.push(m.text()))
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
        if (cs.overflow !== 'visible' && !/auto|scroll/.test(cs.overflow) && cs.textOverflow !== 'ellipsis' && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)) out.bad.push(`clipped: ${el.tagName.toLowerCase()} "${el.textContent.trim().slice(0, 30)}"`)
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
