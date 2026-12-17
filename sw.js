// Network-first for app files so updates show up on the next launch; cache keeps it working offline.
const CACHE = 'tengwar-v1';
const FILES = ['./', 'index.html', 'styles.css', 'app.js', 'tengwar.js', 'words.js', 'manifest.webmanifest',
  'fonts/AlcarinTengwar-Regular.woff2', 'fonts/AlcarinTengwar-Bold.woff2', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
