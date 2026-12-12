/* global document, getComputedStyle, NodeFilter */
/**
 * Measures the contrast of every visible piece of text and every icon on a
 * page, against the color that is really behind it. Text needs 4.5:1, or 3:1
 * when it is large. Icons and field borders need 3:1. Returns what falls short.
 */
export function contrastProblems(page) {
  return page.evaluate(() => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 1
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    const known = new Map()
    // Any CSS color, including color-mix(), as red, green, blue and alpha.
    const rgba = (color) => {
      if (known.has(color)) return known.get(color)
      ctx.clearRect(0, 0, 1, 1)
      ctx.fillStyle = color
      ctx.fillRect(0, 0, 1, 1)
      const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data
      known.set(color, [r, g, b, a / 255])
      return known.get(color)
    }
    const over = ([r, g, b, a], [R, G, B]) => [r * a + R * (1 - a), g * a + G * (1 - a), b * a + B * (1 - a), 1]
    const behind = (el) => {
      const layers = []
      for (let e = el; e; e = e.parentElement) {
        const c = rgba(getComputedStyle(e).backgroundColor)
        if (c[3] > 0) layers.push(c)
        if (c[3] === 1) break
      }
      return layers.reduceRight((ground, layer) => over(layer, ground), [255, 255, 255, 1])
    }
    const light = ([r, g, b]) => {
      const f = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
      return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
    }
    const ratio = (a, b) => {
      const [x, y] = [light(a), light(b)].sort((p, q) => q - p)
      return (x + 0.05) / (y + 0.05)
    }
    const hidden = (el) => {
      if (el.closest('.sr-only, [hidden], [data-off], :disabled, .leaf-new')) return true
      const box = el.getBoundingClientRect()
      if (!box.width || !box.height || getComputedStyle(el).visibility === 'hidden') return true
      for (let e = el; e; e = e.parentElement) if (getComputedStyle(e).opacity === '0') return true
      return false
    }
    const out = new Map()
    let measured = 0
    const test = (el, color, need, label) => {
      if (hidden(el)) return
      measured++
      const ground = behind(el)
      const r = ratio(over(rgba(color), ground), ground)
      if (r < need) out.set(`${label} ${r.toFixed(2)} needs ${need}`, true)
    }
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    while (walk.nextNode()) {
      const words = walk.currentNode.textContent.trim()
      const el = walk.currentNode.parentElement
      if (!words || /^(script|style|noscript)$/i.test(el.tagName)) continue
      const s = getComputedStyle(el)
      const size = parseFloat(s.fontSize)
      test(el, s.color, size >= 24 || (size >= 18.66 && s.fontWeight >= 700) ? 3 : 4.5, `"${words.slice(0, 30)}"`)
    }
    for (const svg of document.querySelectorAll('svg')) {
      if ([svg, ...svg.querySelectorAll('*')].some((n) => ['stroke', 'fill'].some((a) => n.getAttribute(a) === 'currentColor')))
        test(svg, getComputedStyle(svg).color, 3, `icon in "${svg.parentElement.textContent.trim().slice(0, 24)}"`)
    }
    for (const field of document.querySelectorAll('input:not(.sr-only), textarea')) {
      const s = getComputedStyle(field)
      test(field, s.color, 4.5, `field text ${field.name || field.id}`)
      if (hidden(field) || field.type === 'radio') continue
      const r = ratio(over(rgba(s.borderTopColor), behind(field.parentElement)), behind(field.parentElement))
      if (r < 3) out.set(`field border ${r.toFixed(2)} needs 3`, true)
    }
    return { measured, problems: [...out.keys()] }
  })
}
