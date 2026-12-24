// Keeps the app working with no signal. Uses the newest files when online.
const PRE = 'ledger-', CACHE = PRE + 'd308bf1fe5', FONTS = 'ledger-fonts';
const FILES = ['./', 'app.css', 'data.js', 'app.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith(PRE) && x !== CACHE && x !== FONTS).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET') return;
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.open(FONTS).then(async c => await c.match(r) || fetch(r).then(x => { if (x.ok || x.type === 'opaque') c.put(r, x.clone()); return x; })));
  } else if (u.origin === location.origin) {
    // One cached set of files, so a page never mixes two versions. A new version installs in the background and shows next time.
    e.respondWith(caches.open(CACHE).then(async c => await c.match(r, { ignoreSearch: true }) || fetch(r)));
  }
});
