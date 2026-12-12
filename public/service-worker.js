const assets = 'abide-shell-v29';
const lessonAssets = 'abide-lessons-v1';
const shell = [
  './', './index.html', './app.js?v=29', './learn.js?v=29', './board.js?v=29', './companion.js?v=29', './join.js?v=29', './style.css?v=29',
  './favicon.svg?v=27', './vendor/css/all.min.css', './vendor/webfonts/fa-solid-900.woff2',
  './fonts/dm-sans-latin.woff2', './fonts/instrument-serif-latin-normal.woff2', './fonts/instrument-serif-latin-italic.woff2',
  './art/photo-chapel.jpg', './art/photo-study.jpg', './art/photo-fellowship.jpg',
  './art/bible-sticker.png', './art/church-sticker.webp', './art/fellowship-sticker.png', './art/faith-sticker.png', './art/prayer-sticker.png', './art/lamp-sticker.png'
];
const urls = new Set(shell.map(path => new URL(path, self.registration.scope).href));

self.addEventListener('install', event => {
  event.waitUntil(caches.open(assets).then(cache => cache.addAll(shell)));
});

self.addEventListener('activate', event => {
  event.waitUntil(Promise.all([
    self.clients.claim(),
    caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('abide-shell-') && key !== assets).map(key => caches.delete(key))))
  ]));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !urls.has(request.url)) return;
  event.respondWith(fetch(request).then(response => {
    if (response.ok && response.type === 'basic') {
      const copy = response.clone();
      event.waitUntil(caches.open(assets).then(cache => cache.put(request, copy)).catch(() => {}));
    }
    return response;
  }).catch(async () => {
    const cache = await caches.open(assets);
    const lessons = await caches.open(lessonAssets);
    return await cache.match(request) || await lessons.match(request) || Response.error();
  }));
});
