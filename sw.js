/* Kabuk önbellekten anında açılır, yenisi arkada iner (sonraki açılışta devreye girer).
 * Apps Script yanıtlarına (veri) hiç dokunulmaz; son veri uygulamanın kendisinde (localStorage) durur. */
const SURUM = 'umre1448-kabuk-2';
const KABUK = ['./', 'index.html', 'style.css', 'app.js', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(SURUM).then(c => c.addAll(KABUK.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== SURUM).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return;
  e.respondWith(caches.open(SURUM).then(c => c.match(e.request, { ignoreSearch: true }).then(hit => {
    const ag = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r && r.ok) c.put(e.request, r.clone()); return r; });
    if (hit) { e.waitUntil(ag.catch(() => null)); return hit; }
    return ag.catch(() => caches.match('index.html'));
  })));
});
