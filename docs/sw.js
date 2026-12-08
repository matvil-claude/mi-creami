const root = new URL(self.registration.scope);
const prefix = 'mi-creami:' + root.pathname + ':';
const cacheName = prefix + 'a03bf228e0ce0635';
const files = [
  "./",
  "./styles.css",
  "./app.js",
  "./core.js",
  "./storage.js",
  "./guide.js",
  "./visual-guide.js",
  "./catalog.js",
  "./cookbook.js",
  "./portions.js",
  "./ninja-metric.js",
  "./recipe-illustrations.js",
  "./manifest.webmanifest",
  "./assets/blueberry.jpg",
  "./assets/chocolate.jpg",
  "./assets/cookies.jpg",
  "./assets/icon-180.png",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./assets/icon-maskable.png",
  "./assets/mango.jpg",
  "./assets/rec17309-serving.jpg",
  "./assets/rec17317-serving.jpg",
  "./assets/rec17322-serving.jpg",
  "./assets/rec17327-serving.jpg",
  "./assets/rec17359-serving.jpg",
  "./assets/rec17381-serving.jpg",
  "./assets/rec17392-serving.jpg",
  "./assets/rec17400-serving.jpg",
  "./assets/rec17426-serving.jpg",
  "./assets/rec17435-serving.jpg",
  "./assets/rec17443-serving.jpg",
  "./assets/rec17453-serving.jpg",
  "./assets/rec17459-serving.jpg",
  "./assets/rec17467-serving.jpg",
  "./assets/rec17474-serving.jpg",
  "./assets/rec17484-serving.jpg",
  "./assets/rec17494-serving.jpg",
  "./assets/rec17502-serving.jpg",
  "./assets/rec17513-serving.jpg",
  "./assets/rec17522-serving.jpg",
  "./assets/rec17525-serving.jpg",
  "./assets/rec17528-serving.jpg",
  "./assets/rec17552-serving.jpg",
  "./assets/rec17561-serving.jpg",
  "./assets/rec17566-serving.jpg",
  "./assets/rec17574-serving.jpg",
  "./assets/rec17583-serving.jpg",
  "./assets/rec17587-serving.jpg",
  "./assets/rec17591-serving.jpg",
  "./assets/rec17595-serving.jpg",
  "./assets/rec17599-serving.jpg",
  "./assets/rec17603-serving.jpg",
  "./assets/rec17613-serving.jpg",
  "./assets/rec17618-serving.jpg",
  "./assets/rec17622-serving.jpg",
  "./assets/rec17628-serving.jpg",
  "./assets/rec17633-serving.jpg",
  "./assets/rec17637-serving.jpg",
  "./assets/rec17646-serving.jpg",
  "./assets/rec17651-serving.jpg",
  "./assets/rec17655-serving.jpg",
  "./assets/rec17659-serving.jpg",
  "./assets/rec17663-serving.jpg",
  "./assets/rec17670-serving.jpg",
  "./assets/rec17674-serving.jpg",
  "./assets/rec17690-serving.jpg",
  "./assets/rec17694-serving.jpg",
  "./assets/rec17707-serving.jpg",
  "./assets/rec17712-serving.jpg",
  "./assets/rec17719-serving.jpg",
  "./assets/rec17738-serving.jpg",
  "./assets/rec17743-serving.jpg",
  "./assets/rec17747-serving.jpg",
  "./assets/rec17755-serving.jpg",
  "./assets/rec17761-serving.jpg",
  "./assets/rec17765-serving.jpg",
  "./assets/rec17773-serving.jpg",
  "./assets/rec17777-serving.jpg",
  "./assets/rec17778-serving.jpg",
  "./assets/rec17784-serving.jpg",
  "./assets/rec17788-serving.jpg",
  "./assets/rec17794-serving.jpg",
  "./assets/rec17797-serving.jpg",
  "./assets/rec17805-serving.jpg",
  "./assets/rec17822-serving.jpg",
  "./assets/rec3160-serving.jpg",
  "./assets/rec3168-serving.jpg",
  "./assets/rec3175-serving.jpg",
  "./assets/rec3182-serving.jpg",
  "./assets/rec3421-serving.jpg",
  "./assets/rec3436-serving.jpg",
  "./assets/rec3453-serving.jpg",
  "./assets/rec3479-serving.jpg",
  "./assets/rec3543-serving.jpg",
  "./assets/rec3553-serving.jpg",
  "./assets/rec3603-serving.jpg",
  "./assets/rec3667-serving.jpg",
  "./assets/rec3744-serving.jpg",
  "./assets/rec3781-serving.jpg",
  "./assets/rec3808-serving.jpg",
  "./assets/rec3813-serving.jpg",
  "./assets/rec3817-serving.jpg",
  "./assets/rec3962-serving.jpg",
  "./assets/rec4108-serving.jpg",
  "./assets/rec4141-serving.jpg",
  "./assets/rec4728-serving.jpg",
  "./assets/rec4810-serving.jpg",
  "./assets/rec4997-serving.jpg",
  "./assets/rec6233-serving.jpg",
  "./assets/rec6402-serving.jpg",
  "./assets/rec6586-serving.jpg",
  "./assets/rec900001-serving.jpg",
  "./assets/rec900002-serving.jpg",
  "./assets/rec900003-serving.jpg",
  "./assets/rec900004-serving.jpg",
  "./assets/rec900005-serving.jpg",
  "./assets/rec900006-serving.jpg",
  "./assets/rec900007-serving.jpg",
  "./assets/rec900008-serving.jpg",
  "./assets/rec900009-serving.jpg",
  "./assets/rec900010-serving.jpg",
  "./assets/rec900011-serving.jpg",
  "./assets/rec900012-serving.jpg",
  "./assets/rec900013-serving.jpg",
  "./assets/rec900014-serving.jpg",
  "./assets/rec900015-serving.jpg",
  "./assets/rec900016-serving.jpg",
  "./assets/rec900017-serving.jpg",
  "./assets/rec900018-serving.jpg",
  "./assets/rec900019-serving.jpg",
  "./assets/rec900020-serving.jpg",
  "./assets/rec900021-serving.jpg",
  "./assets/rec900022-serving.jpg",
  "./assets/rec900023-serving.jpg",
  "./assets/rec900024-serving.jpg",
  "./assets/rec900025-serving.jpg",
  "./assets/shake.jpg",
  "./assets/strawberry.jpg",
  "./assets/vanilla.jpg",
  "./assets/yogurt.jpg"
];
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
