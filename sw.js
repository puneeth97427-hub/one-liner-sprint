// One-Liner Sprint offline cache. Change the number in VERSION whenever index.html changes.
const VERSION = 'ols-4';
const FILES = ['./', './index.html', './manifest.webmanifest', './baloo2.woff2', './icon-180.png', './icon-192.png', './icon-512.png'];
const fill = () => caches.open(VERSION).then(c => c.addAll(FILES.map(u => new Request(u, { cache: 'reload' }))));
self.addEventListener('install', e => e.waitUntil(fill().then(() => self.skipWaiting())));
// Only this app's own old caches are removed: Vedic Sprint shares the same github.io address.
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('ols-') && n !== VERSION).map(n => caches.delete(n)))).then(() => self.clients.claim())));
// If another app on this address cleared the cache, fill it again.
self.addEventListener('message', e => { if (e.data === 'check') e.waitUntil(caches.open(VERSION).then(c => c.match('./index.html')).then(hit => hit || fill()).catch(() => {})); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async cache => {
    const hit = await cache.match(req, { ignoreSearch: true }) || (req.mode === 'navigate' ? await cache.match('./index.html') : undefined);
    const net = fetch(req.url, { cache: 'no-cache' }).then(res => { if (res.ok) cache.put(req, res.clone()); return res; }).catch(err => { if (hit) return hit; throw err; });
    if (hit) { e.waitUntil(net); return hit; }
    return net;
  }));
});
