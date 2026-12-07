const root = new URL(self.registration.scope);
const prefix = 'mi-creami:' + root.pathname + ':';
const cacheName = prefix + 'e4b69bdd66d3e1f1';
const files = [
  "./index.html",
  "./styles.css",
  "./app.js",
  "./core.js",
  "./storage.js",
  "./guide.js",
  "./catalog.js",
  "./manifest.webmanifest",
  "./assets/icon-180.png",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./assets/icon-maskable.png"
];
const urls = new Set(files.map(path => new URL(path, root).href));
const index = new URL('./index.html', root).href;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll([...urls].map(url => new Request(url, { cache: 'reload' })))));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(prefix) && key !== cacheName).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data === 'activar') event.waitUntil(self.skipWaiting());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const isAppPage = request.mode === 'navigate' &&
    url.origin === root.origin && (url.pathname === root.pathname || url.pathname === new URL(index).pathname);
  if (!isAppPage && !urls.has(url.href)) return;
  event.respondWith(caches.open(cacheName).then(async cache =>
    (await cache.match(isAppPage ? index : request)) || fetch(request)));
});
