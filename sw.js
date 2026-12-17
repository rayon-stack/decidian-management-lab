/* Decidian Management Lab service worker: pages load fast and work on weak class Wi-Fi */
const CACHE = 'lscmsom-v28';
const CORE = ['./', 'assets/css/lab.css', 'assets/js/catalogue.js', 'assets/js/lab.js', 'assets/js/hub.js', 'assets/icons/icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return; // never touch score posts or Google
  // 'no-cache' asks GitHub whether the file changed (a quick check), so new releases show at once instead of after the browser's 10-minute cache
  e.respondWith(fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res; }).catch(() => caches.match(req)));
});
