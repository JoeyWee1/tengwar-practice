// Network-first, always revalidating with the server, so an installed copy picks up new
// versions on the next launch while online. The cache keeps it working offline.
const CACHE = 'tengwar-v4';
const FILES = ['./', 'index.html', 'styles.css', 'app.js', 'tengwar.js', 'words.js', 'lessons.js', 'learn.js', 'texts.js', 'reader.js', 'manifest.webmanifest',
  'fonts/AlcarinTengwar-Regular.woff2', 'fonts/AlcarinTengwar-Bold.woff2', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE)
    .then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim())
));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' }).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
