/* Kabuk önce ağdan gelir, internet yoksa önbellekten açılır.
 * Şifreli veriye (veri.enc.json) dokunulmaz: her açılışta ağdan gelir; internet yoksa uygulama cihazdaki son kopyayı kullanır. */
const SURUM = 'umre1448-kabuk-19';
const KABUK = ['./', 'index.html', 'style.css', 'app.js', 'ibadet-veri.js', 'araclar.js', 'fonts/amiri-400.woff2', 'fonts/amiri-700.woff2', 'fonts/nunito-800.woff2', 'fonts/nunito-800-ext.woff2', 'fonts/nunito-700.woff2', 'fonts/nunito-700-ext.woff2', 'gorseller/deve.svg', 'gorseller/desen.svg', 'gorseller/balon.svg', 'gorseller/oy-yildiz.svg', 'gorseller/ad-ihram.svg', 'gorseller/ad-telbiye.svg', 'gorseller/ad-tavaf.svg', 'gorseller/ad-zemzem.svg', 'gorseller/ad-say.svg', 'gorseller/ad-tiras.svg', 'manifest.webmanifest', 'icon.svg', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png',
  'gorseller/kabe.svg', 'gorseller/nebevi.svg', 'gorseller/otel-medine.svg', 'gorseller/otel-mekke.svg', 'gorseller/kuba.svg', 'gorseller/uhud.svg', 'gorseller/kibleteyn.svg', 'gorseller/hira.svg', 'gorseller/sevr.svg', 'gorseller/arafat.svg', 'gorseller/muzdelife.svg', 'gorseller/mina.svg', 'gorseller/mescit.svg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(SURUM).then(c => c.addAll(KABUK.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== SURUM).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin || u.pathname.endsWith('veri.enc.json')) return;
  // Önce ağ (güncelleme hemen gelsin); 4 sn'de cevap yoksa ya da internet yoksa önbellek.
  e.respondWith(caches.open(SURUM).then(c => {
    const ag = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r && r.ok) c.put(e.request, r.clone()); return r; });
    const bekle = new Promise(res => setTimeout(res, 4000));
    const yedek = () => c.match(e.request, { ignoreSearch: true }).then(h => h || c.match('index.html'));
    return Promise.race([ag, bekle.then(() => yedek().then(h => h || ag))]).catch(() => yedek());
  }));
});
