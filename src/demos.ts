/**
 * Brings the landing page demos to life. Loaded by client.ts only when a demo
 * comes near the screen. Everything is prefilled: no network, nothing saved.
 */

const all = <T extends HTMLElement>(root: ParentNode, selector: string) => [...root.querySelectorAll<T>(selector)]
const one = <T extends HTMLElement>(root: ParentNode, selector: string) => root.querySelector<T>(selector)
const calm = matchMedia('(prefers-reduced-motion: reduce)')

/** Shows a panel with a soft fade and rise. Panels that share a space use data-off. */
function show(el: HTMLElement, on: boolean) {
  el.toggleAttribute('data-off', !on)
  el.classList.toggle('is-entering', on)
}

/* Tabs: click, arrow keys, Home and End. Only this level's own tabs. */
function tabs(root: HTMLElement) {
  const buttons = all(root, ':scope > [role=tablist] > [role=tab]')
  const pick = (next: HTMLElement) => {
    stopReading()
    all(document, '[data-listen-note]').forEach((n) => (n.textContent = ''))
    for (const b of buttons) {
      const on = b === next
      b.setAttribute('aria-selected', String(on))
      b.tabIndex = on ? 0 : -1
      show(document.getElementById(b.getAttribute('aria-controls')!)!, on)
    }
    const line = one(root, '[data-caption-line]')
    if (line) line.textContent = next.dataset.caption!
    // Keeps the chosen tab in view inside its own row, without scrolling the page.
    const row = next.parentElement!
    row.scrollTo({ left: next.offsetLeft - row.offsetLeft - (row.clientWidth - next.offsetWidth) / 2, behavior: calm.matches ? 'auto' : 'smooth' })
  }
  buttons.forEach((b, i) => {
    b.addEventListener('click', () => pick(b))
    b.addEventListener('keydown', (e) => {
      const to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: buttons.length - 1 }[e.key]
      if (to === undefined) return
      e.preventDefault()
      const next = buttons[(to + buttons.length) % buttons.length]!
      pick(next)
      next.focus()
    })
  })
  return { buttons, pick }
}

/* Moves to the next screen by itself until the visitor touches anything. */
function auto(section: HTMLElement, { buttons, pick }: ReturnType<typeof tabs>) {
  const button = one(section, '[data-auto]')!
  if (calm.matches) return
  button.hidden = false
  let timer = 0
  let seen = false
  let playing = true
  const tick = () => {
    const at = buttons.findIndex((b) => b.getAttribute('aria-selected') === 'true')
    pick(buttons[(at + 1) % buttons.length]!)
  }
  const sync = () => {
    clearInterval(timer)
    if (playing && seen) timer = window.setInterval(tick, 6000)
    button.textContent = playing ? 'Pause' : 'Play'
  }
  const stop = (e: Event) => {
    if (e.target === button || !playing) return
    playing = false
    sync()
  }
  for (const type of ['pointerdown', 'keydown', 'focusin']) section.addEventListener(type, stop)
  button.addEventListener('click', () => {
    playing = !playing
    sync()
  })
  new IntersectionObserver(
    ([entry]) => {
      seen = Boolean(entry?.isIntersecting)
      sync()
    },
    { threshold: 0.3 },
  ).observe(one(section, '[data-main-tabs]')!)
}

/* A card opens a small preview. The browser returns focus when it closes. */
function features(section: HTMLElement) {
  const sheet = one<HTMLDialogElement>(section, 'dialog')!
  const body = one(sheet, '[data-sheet-body]')!
  for (const card of all(section, '[data-feature]'))
    card.addEventListener('click', () => {
      const template = card.nextElementSibling as HTMLTemplateElement
      // Prerendered pages keep the preview in template.content, the dev render in the element itself.
      const from = template.content.childNodes.length ? template.content : template
      body.replaceChildren(...[...from.childNodes].map((n) => n.cloneNode(true)))
      one(sheet, '[data-sheet-title]')!.textContent = one(card, '[data-title]')!.textContent
      sheet.showModal()
    })
  sheet.addEventListener('click', (e) => e.target === sheet && sheet.close())
}

/* Read aloud, with the phone's own voices. */
const speech = 'speechSynthesis' in window ? window.speechSynthesis : null
let reading: HTMLElement | null = null

function stopReading() {
  if (!reading) return
  one(reading, '[data-listen-label]')!.textContent = 'Listen'
  reading = null
  speech?.cancel()
}

function listen(button: HTMLElement) {
  const area = button.closest<HTMLElement>('[data-listen-area]')!
  const note = one(area, '[data-listen-note]')!
  button.addEventListener('click', () => {
    const again = reading === button
    stopReading()
    note.textContent = ''
    if (again) return
    const text = all(area, '[data-read]').find((t) => !t.closest('[data-off]'))!
    const lang = text.closest<HTMLElement>('[lang]')!.lang
    const voices = speech?.getVoices() ?? []
    // Pidgin is read with an English voice. Nigerian English first, when the phone has it.
    const voice =
      lang === 'yo' ? voices.find((v) => v.lang.startsWith('yo')) : (voices.find((v) => v.lang.replace('_', '-') === 'en-NG') ?? voices.find((v) => v.lang.startsWith('en')))
    if (!speech || !voice) {
      note.textContent = lang === 'yo' ? 'This phone has no Yoruba voice yet, but you can still read it.' : 'This phone has no voice for reading aloud.'
      return
    }
    const words = new SpeechSynthesisUtterance(text.textContent)
    words.voice = voice
    words.lang = voice.lang
    words.rate = 0.95
    words.onend = words.onerror = () => reading === button && stopReading()
    reading = button
    one(button, '[data-listen-label]')!.textContent = 'Stop'
    speech.speak(words)
  })
}

/* A leaf grows, once. */
function grow(area: HTMLElement) {
  const leaf = one(area, '[data-leaf]')!
  leaf.classList.add('is-grown')
  const text = one(leaf, '[data-leaf-text]')!
  text.textContent = text.dataset.done!
}

/* The answer appears word by word. The words keep their place, so nothing moves. */
let typing = 0
function type(panel: HTMLElement) {
  const line = one(panel, '[data-type]')!
  const after = one(panel, '[data-after]')!
  clearInterval(typing)
  after.style.visibility = ''
  if (calm.matches) return
  const words = line.textContent.split(/\s+/)
  line.replaceChildren(
    ...words.flatMap((w) => {
      const span = document.createElement('span')
      span.textContent = w
      span.style.opacity = '0'
      return [span, ' ']
    }),
  )
  after.style.visibility = 'hidden'
  let i = 0
  typing = window.setInterval(() => {
    const span = line.children[i++] as HTMLElement | undefined
    if (span) return void (span.style.opacity = '1')
    clearInterval(typing)
    after.style.visibility = ''
    after.classList.add('demo-panel', 'is-entering')
  }, 45)
}

function ask(root: HTMLElement) {
  const chips = all(root, '[data-ask]')
  const panels = all(root, '[data-answer]')
  chips.forEach((chip, i) =>
    chip.addEventListener('click', () => {
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)))
      show(one(root, '[data-answer-hint]')!, false)
      panels.forEach((p, n) => show(p, n === i))
      type(panels[i]!)
    }),
  )
  const send = one(root, '[data-send]')!
  send.addEventListener('click', () => {
    send.textContent = 'Sent. They will reply here.'
    send.setAttribute('aria-disabled', 'true')
  })
}

function quiz(root: HTMLElement) {
  const options = all(root, '[data-option]')
  const reply = one(root, '[data-quiz-reply]')!
  let done = false
  for (const option of options)
    option.addEventListener('click', () => {
      if (done) return
      const right = option.dataset.option === 'right'
      options.forEach((o) => o.classList.toggle('is-picked', o === option))
      reply.textContent = option.dataset.reply!
      if (!right) return
      done = true
      options.forEach((o) => o.setAttribute('aria-disabled', 'true'))
      grow(root)
    })
}

function leader(root: HTMLElement) {
  const nudge = one(root, '[data-nudge]')!
  const card = one(root, '#nudge-card')!
  nudge.addEventListener('click', () => {
    card.hidden = !card.hidden
    card.classList.toggle('is-entering', !card.hidden)
    nudge.setAttribute('aria-expanded', String(!card.hidden))
  })
  for (const button of all(root, '[data-checked]'))
    button.addEventListener('click', () => {
      const person = button.closest<HTMLElement>('[data-person]')!
      const status = one(person, '[data-status]')!
      status.textContent = 'On track'
      status.className = one(root, '[data-on-track] [data-status]')!.className
      one(person, '[data-reason]')!.textContent = 'You checked in today.'
      one(person, '[data-actions]')!.remove()
      one(root, '[data-on-track]')!.prepend(person)
      person.classList.add('demo-panel', 'is-entering')
      person.focus({ preventScroll: true })
      one(root, '[data-leader-note]')!.textContent = `${person.dataset.person} is now on track.`
    })
}

function offline(root: HTMLElement) {
  const toggle = one(root, '[data-network]')!
  const note = one(root, '[data-network-note]')!
  const open = one(root, '[data-open-lesson]')!
  const lesson = one(root, '#saved-lesson')!
  const setLesson = (on: boolean) => {
    lesson.hidden = !on
    lesson.classList.toggle('is-entering', on)
    open.setAttribute('aria-expanded', String(on))
  }
  toggle.addEventListener('click', () => {
    const off = toggle.getAttribute('aria-checked') !== 'true'
    toggle.setAttribute('aria-checked', String(off))
    note.textContent = (off ? note.dataset.offline : note.dataset.on)!
    one(root, '[data-network-state]')!.classList.toggle('is-off', off)
    if (off) setLesson(true)
  })
  open.addEventListener('click', () => setLesson(Boolean(lesson.hidden)))
}

export function start() {
  speech?.getVoices() // Some phones load voices only after the first request.
  const see = one(document, '[data-demo=see]')!
  const main = one(see, '[data-main-tabs]')!
  all(document, '[data-tabs]')
    .filter((root) => root !== main)
    .forEach(tabs)
  auto(see, tabs(main))
  all(document, '[data-listen]').forEach(listen)
  for (const b of all(document, '[data-grow]'))
    b.addEventListener('click', () => {
      b.setAttribute('aria-disabled', 'true')
      grow(b.closest<HTMLElement>('[data-grow-area]')!)
    })
  const parts: Record<string, (root: HTMLElement) => void> = { ask, quiz, leader, offline }
  for (const [name, wire] of Object.entries(parts)) wire(one(see, `[data-part=${name}]`)!)
  features(one(document, '[data-demo=features]')!)
  document.documentElement.dataset.demos = 'ready'
}
