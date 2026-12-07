const root = new URL(self.registration.scope);
const prefix = 'mi-creami:' + root.pathname + ':';
const cacheName = prefix + '__VERSION__';
const files = __ASSETS__;
const urls = new Set(files.map(path => new URL(path, root).href));
const index = new URL('./index.html', root).href;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    const requests = [...urls].map(url => new Request(url, { cache: 'reload' }));
    for (let start = 0; start < requests.length; start += 12) {
      await cache.addAll(requests.slice(start, start + 12));
    }
  })());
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
    (await cache.match(isAppPage ? root.href : request)) || fetch(request)));
});
