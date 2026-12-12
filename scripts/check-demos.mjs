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
  const see = page.locator('[data-demo=see]')
  const screen = (part) => see.locator(`[data-part=${part}]`)
  const tabRow = see.getByRole('tablist', { name: 'Parts of Abide' })
  const chosen = () => tabRow.getByRole('tab', { selected: true }).innerText()
  await see.locator('[data-main-tabs]').scrollIntoViewIfNeeded()
  await page.waitForFunction(() => document.documentElement.dataset.demos === 'ready')
  await page.evaluate(() => document.querySelectorAll('[data-reveal-group]').forEach((g) => (g.dataset.reveal = 'shown')))
  await context.setOffline(true)
  const shot = async (name, loc) => {
    if (!shots || by === 'keyboard') return
    await loc.scrollIntoViewIfNeeded()
    await page.waitForTimeout(500)
    await loc.screenshot({ path: `${shots}/d-${name}-${width}.png` })
  }
  await shot('1problem', section('problem'))

  // It moves by itself, then stops for good once touched
  await see.locator('[data-main-tabs]').scrollIntoViewIfNeeded()
  await page.waitForTimeout(6600)
  ok('tabs move on by themselves', (await chosen()) !== 'Language')
  const open = async (name) => {
    await use(tabRow.getByRole('tab', { name, exact: true }))
    await page.waitForTimeout(320)
  }
  await open('Language')
  ok('touching stops it', (await see.locator('[data-auto]').innerText()) === 'Play')
  await see.locator('[data-main-tabs]').scrollIntoViewIfNeeded()
  await page.waitForTimeout(6600)
  ok('it stays where it was left', (await chosen()) === 'Language')
  await use(see.locator('[data-auto]'))
  ok('play and pause work', (await see.locator('[data-auto]').innerText()) === 'Pause')
  await use(see.locator('[data-auto]'))
  await tabRow.getByRole('tab', { name: 'Language' }).press('ArrowRight')
  ok('arrow keys move tabs', (await chosen()) === 'Lesson')
  await tabRow.getByRole('tab', { name: 'Lesson' }).press('End')
  ok('end goes to the last tab', (await chosen()) === 'Offline')
  ok('caption follows', (await see.locator('[data-caption-line]').innerText()).includes('stays open'))

  // Language
  await open('Language')
  const lang = screen('language')
  const words = () => lang.getByRole('tabpanel').innerText()
  for (const [tab, text] of [['Pidgin', 'make una dey with me'], ['Yoruba', 'ẹ máa gbé inú mi'], ['English', 'stay in me']]) {
    await use(lang.getByRole('tab', { name: tab }))
    ok(`language ${tab} shows alone`, (await lang.getByRole('tabpanel').count()) === 1 && (await words()).includes(text))
  }
  await use(lang.getByRole('button', { name: 'Listen' }))
  ok('listen speaks the line', (await page.evaluate(() => window.spoken.at(-1))).startsWith('Jesus says'))
  ok('listen becomes stop', await lang.getByRole('button', { name: 'Stop' }).isVisible())
  await lang.getByRole('tab', { name: 'English' }).press('ArrowLeft')
  ok('changing language stops reading', await lang.getByRole('button', { name: 'Listen' }).isVisible())
  ok('inner tabs leave the outer one', (await chosen()) === 'Language')
  await use(lang.getByRole('button', { name: 'Listen' }))
  ok('missing Yoruba voice is explained', (await lang.innerText()).includes('no Yoruba voice'))
  await use(lang.getByRole('tab', { name: 'Pidgin' }))
  ok('voice note clears', !(await lang.innerText()).includes('no Yoruba voice'))
  await shot('2language', section('see'))

  // Lesson
  await open('Lesson')
  const lesson = screen('lesson')
  ok('five parts in a row', (await lesson.locator('ul > li').count()) === 5)
  await use(lesson.getByRole('button', { name: 'Listen' }))
  ok('lesson listen reads the first part', (await page.evaluate(() => window.spoken.at(-1))).includes('A branch'))
  await lesson.getByRole('textbox').fill('At night')
  ok('try it is private', (await lesson.innerText()).includes('Only you can see this.') && (await lesson.getByRole('textbox').inputValue()) === 'At night')
  await use(lesson.getByRole('button', { name: 'I did this' }))
  await page.waitForTimeout(800)
  ok('live it grows a leaf', (await lesson.locator('.leaf-new').evaluate((e) => getComputedStyle(e).opacity)) === '1' && (await lesson.innerText()).includes('A new leaf'))
  await shot('3lesson', section('see'))

  // Ask
  await open('Ask')
  const ask = screen('ask')
  await use(ask.getByRole('button', { name: /stay in Jesus/ }))
  await page.waitForTimeout(2000)
  ok('covered question cites its lesson', await ask.getByText('Remaining in the vine').isVisible())
  await shot('4ask', section('see'))
  await use(ask.getByRole('button', { name: /leave my job/ }))
  await page.waitForTimeout(1600)
  ok('other question goes to facilitator', (await ask.getByText('Ask your facilitator.').isVisible()) && !(await ask.getByText('Remaining in the vine').isVisible()))
  await use(ask.getByRole('button', { name: 'Send this to my facilitator' }))
  ok('send confirms', (await ask.innerText()).includes('Sent.'))

  // Quiz
  await open('Quiz')
  const quiz = screen('quiz')
  await use(quiz.getByRole('button', { name: 'By trying harder' }))
  ok('wrong answer is kind', (await quiz.innerText()).includes('Not quite'))
  await quiz.getByRole('button', { name: 'By staying on the vine' }).press('Enter')
  ok('right answer grows a leaf', (await quiz.innerText()).includes('You grew a new leaf'))
  await shot('5quiz', section('see'))

  // Check in
  await open('Check in')
  const leader = screen('leader')
  await use(leader.getByRole('button', { name: 'Send a warm nudge' }))
  ok('nudge opens the message', await leader.getByText('Hello Tolu. We have missed you').isVisible())
  await use(leader.getByRole('tab', { name: 'Yoruba' }))
  ok('message language changes', await leader.getByText('Ẹ ǹlẹ́ o Tolu').isVisible())
  await shot('6leader', section('see'))
  await use(leader.getByRole('button', { name: /checked in for Tolu/ }))
  ok('Tolu moves to on track', (await leader.locator('[data-on-track]').innerText()).includes('Tolu'))
  await use(leader.getByRole('button', { name: /checked in for Emeka/ }))
  ok('Emeka moves to on track', (await leader.locator('[data-waiting] li').count()) === 0)

  // Offline
  await open('Offline')
  const off = screen('offline')
  await off.getByRole('switch').press('Space')
  ok('switch is on', (await off.getByRole('switch').getAttribute('aria-checked')) === 'true')
  ok('saved lesson still opens', (await off.locator('#saved-lesson').isVisible()) && (await off.innerText()).includes('No network.'))
  await use(off.getByRole('button', { name: /Remaining/ }))
  ok('lesson closes', !(await off.locator('#saved-lesson').isVisible()))
  await use(off.getByRole('button', { name: /Remaining/ }))
  await shot('7offline', section('see'))

  // Every card opens its preview, and focus comes back
  const cards = page.locator('[data-feature]')
  const sheet = page.locator('[data-demo=features] dialog')
  const total = await cards.count()
  ok(`sixteen cards, got ${total}`, total === 16)
  for (let i = 0; i < total; i++) {
    const card = cards.nth(i)
    const name = await card.locator('[data-title]').innerText()
    await use(card)
    ok(`card ${name} opens`, (await sheet.isVisible()) && (await sheet.locator('[data-sheet-title]').innerText()) === name && (await sheet.locator('li').count()) > 0)
    if (i === 0) await page.waitForTimeout(400)
    if (i === 0) await shot('8sheet', sheet)
    if (i % 2) await page.keyboard.press('Escape')
    else await use(sheet.getByRole('button', { name: 'Close' }))
    await sheet.waitFor({ state: 'hidden' })
    ok(`focus returns to ${name}`, by !== 'keyboard' || (await card.evaluate((e) => e === document.activeElement)))
  }
  ok('two coming soon tags on cards', (await cards.filter({ hasText: 'Coming soon' }).count()) === 2)
  await shot('9features', section('features'))
  await shot('9how', section('how'))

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
  ok(`contrast, ${measured} measured: ${faint.join(' | ')}`, measured > 80 && faint.length === 0)
  const header = page.locator('[data-header]')
  for (const [id, tone] of [['hero', 'midnight'], ['problem', 'midnight'], ['see', 'daylight'], ...(width < 500 ? [['join', 'midnight']] : [])]) {
    await page.locator(`[aria-labelledby=${id}-title]`).evaluate((e) => window.scrollTo({ top: e.getBoundingClientRect().top + window.scrollY + 40, behavior: 'instant' }))
    await page.waitForTimeout(200)
    ok(`header is ${tone} over ${id}`, (await header.getAttribute('class')).includes(tone))
  }

  // Join goes to sign up
  await context.setOffline(false)
  await use(page.locator('[data-demo=join]').getByRole('link', { name: 'Join a class' }))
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
