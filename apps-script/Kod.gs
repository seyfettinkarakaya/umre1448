/**
 * Umre 1448 — veri servisi (Google Apps Script web uygulaması).
 *
 * Drive'da "Umre 1448" klasöründe iki dosya:
 *   umre1448-bilgi.json  uçuş, otel, program ve belge klasörleri (Claude ya da Seyfettin günceller)
 *   umre1448-veri.json   yapılacaklar, harcamalar, duyurular (uygulamadaki Düzenle yazar)
 * Belgeler: bilgi dosyasındaki belgeKlasorleri. Servis yalnız dosya adı ve Drive linki döner, içeriği asla;
 * dosyayı kimin açabileceğini Drive paylaşımı belirler.
 * Aynı adda birden çok dosya varsa çöpte olmayan en yenisi kullanılır.
 *
 * Anahtarlar koda ya da depoya yazılmaz: kurulum() rastgele üretir, Komut Dosyası Özellikleri'nde durur.
 *   OKUMA: aile kodu (aile linkinde, herkes okur)
 *   YAZMA: düzenleme anahtarı (yalnız Seyfettin'in linkinde)
 *
 * Kurulum: 1) kurulum() çalıştır, izin ver.  2) Dağıt > Yeni dağıtım > Web uygulaması:
 * "Şu kullanıcı olarak çalıştır: Ben", "Erişimi olanlar: Herkes".  3) Web uygulaması URL'sini aşağıdaki
 * WEB_URL'ye yapıştır, kaydet, linkler() çalıştır; Yürütme günlüğündeki iki linki al.
 */
const WEB_URL = '';   // Dağıtımdan sonra buraya: https://script.google.com/macros/s/…/exec
const SITE = 'https://seyfettinkarakaya.github.io/umre1448/';
const KLASOR = 'Umre 1448', BILGI = 'umre1448-bilgi.json', VERI = 'umre1448-veri.json';

function kurulum() {
  const p = PropertiesService.getScriptProperties();
  if (!p.getProperty('OKUMA')) p.setProperty('OKUMA', anahtar_(12));
  if (!p.getProperty('YAZMA')) p.setProperty('YAZMA', anahtar_(32));
  const k = DriveApp.getFoldersByName(KLASOR);
  if (!k.hasNext()) throw new Error('Drive\'da "' + KLASOR + '" klasörü bulunamadı.');
  p.setProperty('KLASOR_ID', k.next().getId());
  dosya_(p, BILGI); dosya_(p, VERI);
  Logger.log('Kurulum tamam. Şimdi Dağıt > Yeni dağıtım > Web uygulaması; sonra WEB_URL\'yi doldurup linkler() çalıştır.');
}

function linkler() {
  const p = PropertiesService.getScriptProperties();
  const url = WEB_URL || ScriptApp.getService().getUrl() || '';
  if (!/\/exec$/.test(url)) throw new Error('WEB_URL boş: dağıtımdaki Web uygulaması URL\'sini (…/exec) koddaki WEB_URL\'ye yapıştır.');
  const bas = SITE + '#u=' + encodeURIComponent(url) + '&k=' + p.getProperty('OKUMA');
  Logger.log('AİLE LİNKİ (WhatsApp grubuna):\n' + bas);
  Logger.log('SENİN LİNKİN (kimseyle paylaşma, düzenlemeyi açar):\n' + bas + '&w=' + p.getProperty('YAZMA'));
}

/** Aile linki başkasına geçerse: yeni aile kodu üretir, eski link çalışmaz. Sonra linkler() çalıştır. */
function aileKodunuYenile() { PropertiesService.getScriptProperties().setProperty('OKUMA', anahtar_(12)); Logger.log('Yeni aile kodu üretildi; linkler() çalıştır.'); }

function doGet(e) {
  const p = PropertiesService.getScriptProperties();
  if (!esit_((e && e.parameter && e.parameter.k) || '', p.getProperty('OKUMA'))) return json_({ ok: false, hata: 'kod' });
  return json_({ ok: true, veri: paket_(p, oku_(dosya_(p, VERI))) });
}

function doPost(e) {
  const p = PropertiesService.getScriptProperties();
  let g;
  try { g = JSON.parse(e.postData.contents); } catch (x) { return json_({ ok: false, hata: 'govde' }); }
  if (!esit_(g.w || '', p.getProperty('YAZMA'))) return json_({ ok: false, hata: 'yetki' });
  const kilit = LockService.getScriptLock();
  if (!kilit.tryLock(15000)) return json_({ ok: false, hata: 'mesgul' });
  try {
    const f = dosya_(p, VERI), veri = oku_(f);
    if (g.rev !== veri.rev) return json_({ ok: false, hata: 'cakisma', veri: paket_(p, veri) });
    const d = g.d || {};
    for (const k of ['todos', 'exp', 'notes']) {
      if (!Array.isArray(d[k]) || d[k].length > 500 || !d[k].every(x => x && typeof x === 'object' && typeof x.id === 'string')) return json_({ ok: false, hata: 'bicim' });
      veri[k] = d[k];
    }
    veri.rev = (veri.rev || 0) + 1;
    veri.up = new Date().toISOString();
    const metin = JSON.stringify(veri, null, 1);
    if (metin.length > 1000000) return json_({ ok: false, hata: 'boyut' });
    f.setContent(metin);
    return json_({ ok: true, veri: paket_(p, veri) });
  } finally {
    kilit.releaseLock();
  }
}

/** Uygulamaya giden paket: listeler + bilgi + belge linkleri. */
function paket_(p, veri) {
  veri.info = oku_(dosya_(p, BILGI));
  veri.belgeler = belgeler_(veri.info.belgeKlasorleri || []);
  return veri;
}

function dosya_(p, ad) {
  const it = DriveApp.getFolderById(p.getProperty('KLASOR_ID')).searchFiles('title = "' + ad + '" and trashed = false');
  let en = null;
  while (it.hasNext()) { const f = it.next(); if (!en || f.getLastUpdated() > en.getLastUpdated()) en = f; }
  if (!en) throw new Error('"' + KLASOR + '" içinde "' + ad + '" bulunamadı.');
  return en;
}

function oku_(f) { return JSON.parse(f.getBlob().getDataAsString('UTF-8')); }

function belgeler_(klasorler) {
  return klasorler.map(k => {
    try {
      const kl = DriveApp.getFolderById(k.id), it = kl.searchFiles('trashed = false'), d = [];
      while (it.hasNext()) { const f = it.next(); d.push({ ad: f.getName(), url: f.getUrl() }); }
      d.sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
      return { ad: k.ad, klasor: kl.getUrl(), dosyalar: d };
    } catch (x) { return { ad: k.ad, dosyalar: [] }; }
  });
}

function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function anahtar_(n) {
  const h = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  const b = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Utilities.getUuid() + Date.now());
  let s = '';
  for (let i = 0; i < n; i++) s += h[(b[i % b.length] + 256 + i * 7) % h.length];
  return s;
}

function esit_(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  let f = 0;
  for (let i = 0; i < a.length; i++) f |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return f === 0;
}
