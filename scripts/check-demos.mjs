/* global document, window, innerWidth, getComputedStyle */
// Usage: node scripts/check-demos.mjs [screenshotDir]   (needs npm run preview first)
// Uses every tab and button in the landing page demos, by touch at 360 and by
// mouse and by keyboard alone at 1280, with the
// network cut once the page has loaded, and checks keyboard use and tap targets.
import { chromium } from 'playwright-core'
import { contrastProblems } from './contrast.mjs'

const shots = process.argv[2]
const url = 'http://localhost:4173/'
const browser = await chromium.launch({ channel: 'chrome' })
let bad = 0
let count = 0
const ok = (name, pass) => {
  count++
  if (pass) return
  bad++
  console.log('  FAIL', name)
}

for (const [width, by] of [[360, 'touch'], [1280, 'mouse'], [1280, 'keyboard']]) {
  const context = await browser.newContext({ viewport: { width, height: 800 }, hasTouch: by === 'touch', isMobile: by === 'touch' })
  const use = (control) => (by === 'touch' ? control.tap() : by === 'mouse' ? control.click() : control.press('Enter'))
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  // A stand-in for the phone's voices: English only, so the Yoruba note shows.
  await page.addInitScript(() => {
    window.spoken = []
    const voice = { lang: 'en-NG', name: 'Test' }
    window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t } }
    Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [voice], speak: (u) => window.spoken.push(u.text), cancel() {} } })
  })
  await page.goto(url, { waitUntil: 'networkidle' })
  ok('demo script waits for scroll', !(await page.evaluate(() => document.documentElement.dataset.demos)) || width > 1000)
  const section = (id) => page.locator(`section[aria-labelledby=${id}-title]`)
  const demo = (id) => page.locator(`[data-demo=${id}]`)
  await demo('language').scrollIntoViewIfNeeded()
  await page.waitForFunction(() => document.documentElement.dataset.demos === 'ready')
  await page.evaluate(() => document.querySelectorAll('[data-reveal-group]').forEach((g) => (g.dataset.reveal = 'shown')))
  await context.setOffline(true)
  const shot = async (name, loc) => {
    if (!shots || by === 'keyboard') return
    await loc.scrollIntoViewIfNeeded()
    await page.waitForTimeout(800)
    await loc.screenshot({ path: `${shots}/d-${name}-${width}.png` })
  }
  await shot('1problem', section('problem'))

  // Language
  const lang = demo('language')
  for (const [tab, text] of [['Pidgin', 'make una dey with me'], ['Yoruba', 'ẹ máa gbé inú mi'], ['English', 'stay in me']]) {
    await use(lang.getByRole('tab', { name: tab }))
    ok(`language ${tab} shows alone`, (await lang.getByRole('tabpanel').count()) === 1 && (await lang.getByRole('tabpanel').innerText()).includes(text))
  }
  await use(lang.getByRole('button', { name: 'Listen' }))
  ok('listen speaks the line', (await page.evaluate(() => window.spoken.at(-1))).startsWith('Jesus says'))
  ok('listen becomes stop', await lang.getByRole('button', { name: 'Stop' }).isVisible())
  await lang.getByRole('tab', { name: 'English' }).press('ArrowLeft')
  ok('arrow keys move tabs', (await lang.getByRole('tab', { selected: true }).innerText()) === 'Yoruba')
  ok('changing tab stops reading', await lang.getByRole('button', { name: 'Listen' }).isVisible())
  await use(lang.getByRole('button', { name: 'Listen' }))
  ok('missing Yoruba voice is explained', (await lang.innerText()).includes('no Yoruba voice'))
  await use(lang.getByRole('tab', { name: 'Pidgin' }))
  ok('voice note clears', !(await lang.innerText()).includes('no Yoruba voice'))
  await shot('2language', section('language'))

  // Lesson
  const lesson = demo('lesson')
  for (const [tab, text] of [['Plain words', 'A branch does not'], ['Example', 'NEPA'], ['Picture', 'See it'], ['Try it', 'Private'], ['Live it', 'Tomorrow']]) {
    await use(lesson.getByRole('tab', { name: tab }))
    ok(`lesson ${tab}`, (await lesson.getByRole('tabpanel').innerText()).includes(text))
    if (tab === 'Try it') {
      await lesson.getByRole('textbox').fill('At night')
      ok('try it takes typing', (await lesson.getByRole('textbox').inputValue()) === 'At night')
    }
    if (tab === 'Example') {
      await use(lesson.getByRole('button', { name: 'Listen' }))
      ok('lesson listen reads the open part', (await page.evaluate(() => window.spoken.at(-1))).includes('NEPA'))
    }
  }
  await use(lesson.getByRole('button', { name: 'I did this' }))
  await page.waitForTimeout(800)
  ok('live it grows a leaf', (await lesson.locator('.leaf-new').evaluate((e) => getComputedStyle(e).opacity)) === '1' && (await lesson.innerText()).includes('A new leaf'))
  await shot('3lesson', section('lesson'))

  // Ask
  const ask = demo('ask')
  await use(ask.getByRole('button', { name: /stay in Jesus/ }))
  await page.waitForTimeout(2200)
  ok('covered question cites its lesson', await ask.getByText('Remaining in the vine').isVisible())
  ok('answer text is whole', (await ask.locator('[data-answer]').first().innerText()).replace(/\s+/g, ' ').includes('It means staying joined to Him every day.'))
  await shot('4ask', section('ask'))
  await use(ask.getByRole('button', { name: /leave my job/ }))
  await page.waitForTimeout(1800)
  ok('other question goes to facilitator', (await ask.getByText('Ask your facilitator.').isVisible()) && !(await ask.getByText('Remaining in the vine').isVisible()))
  await use(ask.getByRole('button', { name: 'Send this to my facilitator' }))
  ok('send confirms', (await ask.innerText()).includes('Sent.'))
  await shot('4ask2', section('ask'))

  // Quiz
  const quiz = demo('quiz')
  await use(quiz.getByRole('button', { name: 'By trying harder' }))
  ok('wrong answer is kind', (await quiz.innerText()).includes('Not quite'))
  await quiz.getByRole('button', { name: 'By staying on the vine' }).press('Enter')
  ok('right answer grows a leaf', (await quiz.innerText()).includes('You grew a new leaf'))
  await shot('5quiz', section('quiz'))

  // Leader
  const leader = demo('leader')
  await use(leader.getByRole('button', { name: 'Send a warm nudge' }))
  ok('nudge opens the message', await leader.getByText('Good evening Tolu. We have missed you').isVisible())
  await use(leader.getByRole('tab', { name: 'Yoruba' }))
  ok('message language changes', await leader.getByText('Ẹ káalẹ́ Tolu').isVisible())
  await use(leader.getByRole('tab', { name: 'Pidgin' }))
  ok('message in Pidgin', await leader.getByText('How you dey').isVisible())
  await shot('6leader', section('leader'))
  await use(leader.getByRole('button', { name: /checked in for Tolu/ }))
  ok('Tolu moves to on track', (await leader.locator('[data-on-track]').innerText()).includes('Tolu'))
  await use(leader.getByRole('button', { name: /checked in for Emeka/ }))
  ok('Emeka moves to on track', (await leader.locator('[data-waiting] li').count()) === 0)

  // Offline
  const off = demo('offline')
  await off.getByRole('switch').press('Space')
  ok('switch is on', (await off.getByRole('switch').getAttribute('aria-checked')) === 'true')
  ok('saved lesson still opens', (await off.locator('#saved-lesson').isVisible()) && (await off.innerText()).includes('No network.'))
  ok('network signal is crossed out', (await off.locator('.network-cut').evaluate((e) => getComputedStyle(e).opacity)) === '1')
  await use(off.getByRole('button', { name: /Remaining/ }))
  ok('lesson closes', !(await off.locator('#saved-lesson').isVisible()))
  await use(off.getByRole('button', { name: /Remaining/ }))
  await shot('7offline', section('offline'))
  await shot('8how', section('how'))
  await shot('9next', section('next'))

  // FAQ closed, tap targets, layout after every demo has been used
  ok('FAQ starts closed', (await page.locator('details[open]').count()) === 0)
  await use(page.locator('summary').first())
  ok('FAQ opens', (await page.locator('details[open]').count()) === 1)
  await use(page.locator('summary').first())
  await shot('a-faq', section('faq'))
  await shot('b-final', page.locator('section.midnight').last())
  const small = await page.evaluate(() =>
    [...document.querySelectorAll('[data-demo] button, [data-demo] input, [data-demo] a')]
      .map((e) => [e.textContent.trim().slice(0, 24), e.getBoundingClientRect()])
      .filter(([, r]) => r.width && (r.height < 43.5 || r.width < 43.5))
      .map(([t]) => t),
  )
  ok(`tap targets ${small}`, small.length === 0)
  ok('no sideways scroll', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  ok(`no errors ${errors}`, errors.length === 0)

  const { measured, problems: faint } = await contrastProblems(page)
  ok(`contrast, ${measured} measured: ${faint.join(' | ')}`, measured > 100 && faint.length === 0)
  const header = page.locator('[data-header]')
  for (const [id, tone] of [['hero', 'midnight'], ['problem', 'midnight'], ['quiz', 'daylight'], ...(width < 500 ? [['join', 'midnight']] : [])]) {
    await page.locator(`[aria-labelledby=${id}-title]`).evaluate((e) => window.scrollTo({ top: e.getBoundingClientRect().top + window.scrollY + 40, behavior: 'instant' }))
    await page.waitForTimeout(200)
    ok(`header is ${tone} over ${id}`, (await header.getAttribute('class')).includes(tone))
  }

  // Join goes to sign up
  await context.setOffline(false)
  await use(demo('join').getByRole('link', { name: 'Join a class' }))
  await page.waitForURL('**/app/signup')
  ok('join demo opens sign up', true)
  // A jump link past the first demo still wakes the demos.
  await page.goto(`${url}#how-it-works`)
  await page.waitForFunction(() => document.documentElement.dataset.demos === 'ready', null, { timeout: 5000 }).then(() => ok('demos wake after a jump', true), () => ok('demos wake after a jump', false))
  await context.close()
  console.log(`${width}px checked by ${by}`)
}
await browser.close()
console.log(bad ? `${bad} of ${count} failed` : `All ${count} demo checks passed`)
process.exit(bad ? 1 : 0)
