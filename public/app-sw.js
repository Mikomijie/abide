/* Lets /app open without network. It keeps the app's own files only: no
   answers, no account data and nothing from Supabase ever goes in here. */
const CACHE = 'abide-app-1'
const SHELL = '/app/index.html'
const MOST = 80
// File names change with their content, so headers such as Vary do not matter.
const SAME = { ignoreVary: true }

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.add(SHELL)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((name) => name !== CACHE).map((name) => caches.delete(name))))
      .then(() => self.clients.claim()),
  )
})

const isFile = (url) => url.origin === self.location.origin && /^\/(assets|fonts)\//.test(url.pathname)

// Files that were fetched before this worker was ready.
self.addEventListener('message', (event) => {
  if (!Array.isArray(event.data)) return
  const files = event.data.filter((address) => typeof address === 'string' && isFile(new URL(address, self.location.origin)))
  event.waitUntil(
    caches.open(CACHE).then(async (cache) => {
      for (const file of files) if (!(await cache.match(file, SAME))) await cache.add(file).catch(() => {})
    }),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)

  if (request.mode === 'navigate' && url.origin === self.location.origin && /^\/app(\/|$)/.test(url.pathname)) {
    event.respondWith(
      fetch(request)
        .then((reply) => {
          if (reply.ok) {
            const copy = reply.clone()
            event.waitUntil(caches.open(CACHE).then((cache) => cache.put(SHELL, copy)))
          }
          return reply
        })
        .catch(() => caches.match(SHELL, SAME)),
    )
  } else if (isFile(url)) {
    // These names change with their content, so a saved copy is always right.
    event.respondWith(
      caches.match(request, SAME).then(
        (kept) =>
          kept ??
          fetch(request).then((reply) => {
            if (reply.ok) {
              const copy = reply.clone()
              event.waitUntil(
                caches.open(CACHE).then(async (cache) => {
                  await cache.put(request, copy)
                  const old = (await cache.keys()).filter((r) => !r.url.endsWith(SHELL))
                  await Promise.all(old.slice(0, Math.max(0, old.length - MOST)).map((r) => cache.delete(r)))
                }),
              )
            }
            return reply
          }),
      ),
    )
  }
})
