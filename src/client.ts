/**
 * The only JavaScript the landing page ships. The page itself arrives as
 * prerendered HTML and is complete without this; it adds:
 *   1. the scroll reveals, once each,
 *   2. pausing the hero demo while it is off screen,
 *   3. the Pause preview button,
 *   4. loading src/demos.ts when the first interactive demo comes near.
 */
import './styles/index.css'

function enhance() {
  const io = 'IntersectionObserver' in window

  // 1. Scroll reveals: once, at ~12% visible. The observer's first report
  // says where each group starts, so no layout is read here: a group already
  // in or above view stays as it is; one below the fold is hidden until reached.
  if (io) {
    const reveal = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const group = entry.target as HTMLElement
          if (!group.dataset.reveal) {
            const viewBottom = entry.rootBounds?.bottom ?? window.innerHeight
            if (entry.isIntersecting || entry.boundingClientRect.top < viewBottom) {
              reveal.unobserve(group)
            } else {
              group.dataset.reveal = 'pending'
            }
          } else if (entry.isIntersecting) {
            group.dataset.reveal = 'shown'
            reveal.unobserve(group)
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    )
    for (const group of document.querySelectorAll<HTMLElement>('[data-reveal-group]')) reveal.observe(group)
  }

  // 4. The demos' script waits until someone scrolls towards them.
  const first = document.querySelector('[data-demo]')
  const wake = () => void import('./demos').then((m) => m.start())
  if (io && first) {
    const near = new IntersectionObserver(
      ([entry]) => {
        // Also when a jump (such as See how it works) lands past the first demo.
        if (!entry || (!entry.isIntersecting && entry.boundingClientRect.top > 0)) return
        near.disconnect()
        wake()
      },
      { rootMargin: '0px 0px 500px 0px' },
    )
    near.observe(first)
  } else wake()

  for (const demo of document.querySelectorAll<HTMLElement>('.demo')) {
    // 2. No work for a phone nobody can see.
    if (io) {
      new IntersectionObserver(([entry]) => {
        demo.classList.toggle('is-offscreen', !entry?.isIntersecting)
      }).observe(demo)
    }
    // 3. Pause and play for touch and keyboard users.
    demo.querySelector('.demo-toggle')?.addEventListener('click', () => {
      demo.classList.toggle('is-paused')
    })
  }
}

if (import.meta.env.DEV) {
  // Dev has no prerender step, so render the page with React first.
  import('./dev-render').then(({ render }) => {
    render()
    enhance()
  })
} else {
  enhance()
}
