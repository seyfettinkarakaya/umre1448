/* Umre 1448 — aile yolculuk uygulaması (yalnız okuma).
 * Kabuk ve veri GitHub Pages'te durur. Veri (veri.enc.json) aile koduyla şifrelidir: PBKDF2-SHA256 ile
 * AES-GCM anahtarı türetilir; kod depoda yoktur, aile linkinin #k=… kısmıyla gelir ve sunucuya hiç gitmez.
 * Pasaport ve belgeler uygulamadan geçmez: yalnız Drive linkleri gösterilir, erişimi Drive paylaşımı belirler.
 * Sayfalar yana kaydırılır; alttaki sekmeler aynı sayfalara götürür. Görseller gorseller/ altındaki çizimlerdir.
 * Veriyi Claude günceller (araclar/sifrele.mjs ile şifreleyip yükler). */
(function () {
  'use strict';
  const KOD = 'umre1448.kod', ONB = 'umre1448.sifreli';
  const $ = id => document.getElementById(id);
  const app = $('app'), toast = $('toast');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const link = u => /^https:\/\//.test(u || '') ? esc(u) : '#';
  const resim = n => /^[a-z-]+$/.test(n || '') ? `<img class="img" src="gorseller/${n}.svg" alt="" loading="lazy">` : '';
  const tl = n => Math.round(n || 0).toLocaleString('tr-TR') + ' TL';
  const pad = n => String(n).padStart(2, '0');
  const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  const GUN = { Pazar: 'Paz', Pazartesi: 'Pzt', 'Salı': 'Sal', 'Çarşamba': 'Çar', 'Perşembe': 'Per', Cuma: 'Cum', Cumartesi: 'Cmt' };
  const fd = s => { if (!s) return ''; const p = s.split('-').map(Number); return p[2] + ' ' + AY[p[1] - 1] + (p[0] !== 2027 ? ' ' + p[0] : ''); };
  const bugun = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  const saat = t => t ? new Date(t).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) : '';
  const WHO = { S: 'Seyfettin', M: 'Mehmet abi', H: 'Herkes' };
  const FAM = { S: 'Seyfettin ailesi', M: 'Mehmet abi ailesi' };
  const SPL = { kisi: 'Kişi başı (4/2)', yari: 'Yarı yarıya', S: 'Sadece Seyfettin ailesi', M: 'Sadece Mehmet abi ailesi' };
  const PAY = { kisi: [4 / 6, 2 / 6], yari: [0.5, 0.5], S: [1, 0], M: [0, 1] };
  const SEHIR = { med: 'Medine', mek: 'Mekke', yol: 'Yolda' };
  const IK = {
    ozet: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
    plan: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    yol: '<path d="M10.2 20.5 12 14l-5.3-1.6-1.9 1.9L3 13.6l2.3-2.6L3.6 8l1.8-.7 2.4 2.4L13.6 8l2.5-6 1.7-.3-.9 6.7 4.7 1.6c.9.3.9 1.6 0 1.9l-4.9 1.4-1.3 6.8-1.6.4z"/>',
    ziyaret: '<path d="M4 21v-8a8 8 0 0 1 16 0v8M2 21h20M12 5V2M9.5 21v-4a2.5 2.5 0 0 1 5 0v4"/>',
    is: '<path d="M10 6h11M10 12h11M10 18h11M3.5 6l1.2 1.2L7 5M3.5 12l1.2 1.2L7 11M3.5 18l1.2 1.2L7 17"/>',
    belge: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
    vize: '<rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M8 17h8"/>',
    pasaport: '<rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="10" r="3.2"/><path d="M12 6.8v6.4M8.8 10h6.4M9 17h6"/>',
    otel: '<path d="M3 21V8l9-5 9 5v13M3 21h18M9 21v-5h6v5M8 10h2M14 10h2"/>',
    hesap: '<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M3 10h18M16 15h2"/>',
    kopya: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/>',
    ok: '<path d="M9 6l6 6-6 6"/>',
    taksi: '<path d="M5 13l1.6-4.8A2 2 0 0 1 8.5 7h7a2 2 0 0 1 1.9 1.2L19 13M4 13h16v5H4zM7 18v2M17 18v2M9 4h6"/><circle cx="7.5" cy="15.5" r=".8"/><circle cx="16.5" cy="15.5" r=".8"/>',
    tel: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    harita: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    indir: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    bulut: '<path d="M3 3l18 18M8 8a5 5 0 0 0-1 9.8h10M15.5 7.4A5 5 0 0 1 19 12a4 4 0 0 1-.6 5.4"/>',
    tik: '<path d="M5 12.5l4.5 4.5L19 7"/>',
    kilit: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    ibadet: '<path d="M5 8l7-4 7 4v11H5z"/><path d="M5 11h14"/><path d="M10 19v-4h4v4"/>',
    ses: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/>',
    kitap: '<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z"/><path d="M12 6.5v13"/>',
    adim: '<path d="M7.5 3c1.9 0 3 2.2 3 4.7S9.4 12 7.6 12 4.5 10.2 4.5 7.7 5.6 3 7.5 3z"/><path d="M5.4 14.5h4.3l-.4 3.2a2 2 0 0 1-3.5 0z"/><path d="M16.5 7c1.9 0 3 2.2 3 4.7S18.4 16 16.6 16s-3.1-1.8-3.1-4.3S14.6 7 16.5 7z"/><path d="M14.4 18.5h4.3l-.4 2a2 2 0 0 1-3.5 0z"/>',
    yasak: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',
    bilgi: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    yildiz: '<path d="M12 3l2.6 5.5 6 .8-4.4 4.2 1.1 6L12 16.6 6.7 19.5l1.1-6L3.4 9.3l6-.8z"/>',
    geri: '<path d="M15 6l-6 6 6 6"/>',
    gomlek: '<path d="M8 4l4 2 4-2 4 4-3 3v9H7v-9L4 8z"/>',
    koku: '<rect x="7" y="9" width="10" height="12" rx="3"/><path d="M10 9V6h4v3M9 3h6"/>',
    makas: '<circle cx="6" cy="18" r="3"/><circle cx="18" cy="18" r="3"/><path d="M8 16L19 4M16 16L5 4"/>',
    tirnak: '<path d="M8 21v-9a4 4 0 0 1 8 0v9"/><path d="M9.5 12.5a2.5 2.5 0 0 1 5 0V15h-5z"/>',
    kalp: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    av: '<path d="M7 4l2 4M17 4l-2 4M9 8h6l2 4-2 2v5h-2v-3h-2v3H9v-5l-2-2z"/>',
    yaprak: '<path d="M5 19c0-8 6-14 15-14 0 9-6 15-14 15"/><path d="M5 19l8-8"/>',
    konus: '<path d="M4 5h16v11H9l-5 4z"/><path d="M9 9l6 4M15 9l-6 4"/>',
    cocuk: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.2c1.8 2 5.2 2 7 0"/><path d="M9 9.5v.5M15 9.5v.5"/><path d="M9.5 3.4C10 5 11 6 12.5 6"/>',
    yenile: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>'
  };
  const ikon = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IK[k]}</svg>`;
  const SEKME = [['ozet', 'Özet'], ['ibadet', 'İbadet'], ['cocuk', 'Çocuk'], ['belge', 'Belgeler'], ['plan', 'Program'], ['yol', 'Yolculuk'], ['hesap', 'Hesap']];
  const SY = Object.fromEntries(SEKME.map((x, i) => [x[0], i]));

  let kod = kodOku(), V = null, sonMetin = '', canli = false, ft = null, son = 0, aktif = 0;

  function flash(m) { toast.textContent = m; toast.hidden = !m; clearTimeout(ft); if (m) ft = setTimeout(() => { toast.hidden = true; }, 3500); }

  /* ---------- aile kodu: linkten (#k=…) ya da cihazdan ---------- */
  function linktenKod(metin) {
    const i = String(metin || '').indexOf('#'); if (i < 0) return '';
    const k = new URLSearchParams(String(metin).slice(i + 1)).get('k') || '';
    return /^[A-Za-z0-9]{12,64}$/.test(k) ? k : '';
  }
  function kodOku() {
    const k = linktenKod(location.href);
    if (k) { try { localStorage.setItem(KOD, k); } catch (e) { /* özel sekme */ } return k; }
    try { return localStorage.getItem(KOD) || ''; } catch (e) { return ''; }
  }

  /* ---------- şifre çözme (WebCrypto) ---------- */
  const unb64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
  async function coz(k, kayit) {
    const ham = await crypto.subtle.importKey('raw', new TextEncoder().encode(k), 'PBKDF2', false, ['deriveKey']);
    const anahtar = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: unb64(kayit.tuz), iterations: kayit.i, hash: 'SHA-256' }, ham, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    const acik = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(kayit.iv) }, anahtar, unb64(kayit.ct));
    return JSON.parse(new TextDecoder().decode(acik));
  }

  async function yukle(elle) {
    son = Date.now();
    let metin = null;
    try {
      const r = await fetch('veri.enc.json?t=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) throw new Error(r.status);
      metin = await r.text(); canli = true;
    } catch (e) {
      canli = false;
      try { metin = localStorage.getItem(ONB); } catch (x) { metin = null; }
      if (!metin) { app.innerHTML = `<div class="kur"><h1>Umre 1448</h1><p>Veri alınamadı. İnternet bağlantını kontrol edip tekrar dene.</p><p><button class="btn" data-act="yenile">Tekrar dene</button></p></div>`; return; }
    }
    if (V && metin === sonMetin) { if (elle) flash(canli ? 'Güncel' : 'İnternet yok; son kayıt gösteriliyor.'); return; }
    try { V = await coz(kod, JSON.parse(metin)); }
    catch (e) { kod = ''; try { localStorage.removeItem(KOD); } catch (x) { /* yok */ } return kurulum('Aile kodu çalışmadı. WhatsApp grubundaki güncel linki aç.'); }
    sonMetin = metin;
    if (canli) { try { localStorage.setItem(ONB, metin); } catch (e) { /* dolu */ } }
    await yerelOku();
    ciz();
    if (!canli) flash('İnternet yok; cihazdaki son kayıt gösteriliyor.');
  }

  /* ---------- parçalar ---------- */
  const sayfa = (id, baslik, govde, ek) => `<section class="pane" id="p-${id}" aria-label="${baslik}"><div class="in">${cevrim()}<header class="ph"><h2>${baslik}</h2>${ek ? `<span>${ek}</span>` : ''}</header>${govde}</div></section>`;
  const cevrim = () => canli ? '' : `<p class="off">${ikon('bulut')}<span><b>İnternet yok.</b> ${esc(saat(V.up))} tarihli kayıt gösteriliyor.</span></p>`;
  const cip = st => st === 'ok' ? '<span class="chip ok">Alındı</span>' : st === 'kismen' ? '<span class="chip kis">Kısmen</span>' : '<span class="chip todo">Alınmadı</span>';
  const kopya = (v, l) => `<button class="code" data-copy="${esc(v)}" aria-label="${esc(l)} ${esc(v)}, kopyala"><span>${esc(v)}</span>${ikon('kopya')}</button>`;
  const lis = a => (a || []).map(x => `<li>${esc(x)}</li>`).join('');
  const sehirBugun = () => { const g = V.info.days.find(x => x.d === bugun()); return g ? g.c : (bugun() > V.info.days[V.info.days.length - 1].d ? 'mek' : 'med'); };
  const kisiler = () => V.info.people.S.concat(V.info.people.M);
  const ailesi = k => V.info.people.S.includes(k) ? 'S' : V.info.people.M.includes(k) ? 'M' : '';
  const trk = s => String(s || '').toLocaleLowerCase('tr');
  const saatAyir = s => { const m = String(s).match(/^(~?\d{1,2}:\d{2}(?:[–-]\d{1,2}:\d{2})?)\s+(.*)$/); return m ? [m[1], m[2]] : ['', s]; };
  const geceSay = x => parseInt((String(x.span).match(/(\d+)\s*gece/) || [])[1], 10) || 0;
  let kisiSec = (() => { try { return localStorage.getItem('umre1448.kisi') || ''; } catch (e) { return ''; } })();
  let progSek = 'gun';

  /* ---------- belgeler yalnız bu telefonda (IndexedDB) ----------
   * Dosya kullanıcının kendi telefonundan seçilir ve yalnız bu cihazın tarayıcı hafızasına yazılır.
   * Hiçbir yere gönderilmez; depoda, sunucuda ya da şifreli veride belge yoktur. */
  const did = u => (String(u || '').match(/\/d\/([\w-]{10,})/) || [])[1] || String(u || '');
  let yerel = new Set();
  const idb = () => new Promise((ok, no) => { const r = indexedDB.open('umre1448-belgeler', 1); r.onupgradeneeded = () => r.result.createObjectStore('b'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const islem = (kip, f) => idb().then(d => new Promise((ok, no) => { const t = d.transaction('b', kip), q = f(t.objectStore('b')); t.oncomplete = () => ok(q && q.result); t.onerror = () => no(t.error); }));
  const bAl = k => islem('readonly', st => st.get(k));
  const bKoy = (k, v) => islem('readwrite', st => st.put(v, k));
  const bSil = k => islem('readwrite', st => st.delete(k));
  const bTemizle = () => islem('readwrite', st => st.clear());
  const yerelOku = () => islem('readonly', st => st.getAllKeys()).then(k => { yerel = new Set(k || []); }, () => { yerel = new Set(); });
  let secilecek = '';

  function hesapla() {
    const od = { S: 0, M: 0 }, pay = { S: 0, M: 0 }; let top = 0;
    V.exp.forEach(e => { od[e.by] = (od[e.by] || 0) + e.a; const p = PAY[e.sp] || PAY.kisi; pay.S += e.a * p[0]; pay.M += e.a * p[1]; top += e.a; });
    return { od, pay, top, f: od.S - pay.S };
  }

  /* ---------- belgeler: türe göre sınıflama ---------- */
  function belgeListe() {
    const out = { vize: [], ucak: [], otel: [], pasaport: [], diger: [] };
    (Array.isArray(V.belgeler) ? V.belgeler : []).forEach(g => (g.dosyalar || []).forEach(x => {
      const ad = String(x.ad || ''), p = ad.split(/\s+-\s+/);
      const tur = /pasaport/i.test(g.ad) ? 'pasaport' : /^vize/i.test(ad) ? 'vize' : /^(uçak|bilet)/i.test(ad) ? 'ucak' : /^otel/i.test(ad) ? 'otel' : 'diger';
      let bas = tur === 'pasaport' ? ad : p.length > 1 ? p.slice(1).join(' - ') : ad, alt = '', kod = '', aile = '';
      if (tur === 'otel') {
        const c = p[0].replace(/^otel\s*/i, ''), h = V.info.hotels.find(o => o.city === c);
        bas = bas.charAt(0).toLocaleUpperCase('tr') + bas.slice(1); alt = h ? `${h.name} · ${c}` : c;
        aile = /seyfettin/i.test(bas) ? 'S' : /mehmet/i.test(bas) ? 'M' : 'H';
        if (h) { const r = h.rooms.find(r => aile === 'H' ? /herkes/i.test(r.who) : (aile === 'S' ? /seyfettin/i : /mehmet/i).test(r.who) && bas.includes(String(r.dates).split(' ')[0].split('–')[0])); if (r && r.rez) kod = r.rez; }
      }
      if (tur === 'ucak') { const m = ad.match(/\(([A-Z0-9]{5,8})\)/); kod = m ? m[1] : ''; bas = bas.replace(/\s*\([A-Z0-9]{5,8}\)/, ''); alt = 'Uçak bileti · 6 yolcu'; aile = 'H'; }
      out[tur].push({ bas, alt, url: x.url, kod, aile, tur, dosya: x.dosya || '', boyut: Number(x.boyut) || 0 });
    }));
    return out;
  }
  const belgeSay = () => Object.values(belgeListe()).reduce((a, x) => a + x.length, 0);

  function hazirlik() {
    const B = belgeListe(), K = kisiler(), I = V.info;
    const var_ = (l, k) => l.some(y => trk(y.bas) === trk(k));
    const oda = I.hotels.reduce((a, h) => a + h.rooms.length, 0), odaOk = I.hotels.reduce((a, h) => a + h.rooms.filter(r => r.rez || h.status === 'ok').length, 0);
    return [
      ['vize', 'Vize', K.filter(k => var_(B.vize, k)).length, K.length],
      ['pasaport', 'Pasaport', K.filter(k => var_(B.pasaport, k)).length, K.length],
      ['yol', 'Uçak', I.flights.filter(f => f.status === 'ok').length, I.flights.length],
      ['otel', 'Otel', odaOk, oda]
    ];
  }

  /* ---------- Özet / Bugün ---------- */
  function ozet() {
    const I = V.info, t = bugun(), ilk = I.days[0].d, sonGun = I.days[I.days.length - 1].d, gun = I.days.find(x => x.d === t);
    const c = sehirBugun(), yolda = !!gun;
    let buyuk, alt;
    if (gun) { buyuk = gun.t; alt = `${fd(gun.d)} · ${SEHIR[gun.c]}`; }
    else if (t > sonGun) { buyuk = 'Allah kabul etsin'; alt = 'Hayırlı yolculuklar'; }
    else { buyuk = Math.max(0, Math.ceil((new Date(I.dep) - new Date()) / 864e5)) + ' gün'; alt = 'yola çıkışa · ' + I.depText; }
    const ucus = I.flights.find(f => f.status === 'ok' && (!yolda || t < '2027-01-27')) || I.flights[0];
    const sonraki = yolda && t >= '2027-01-18' ? I.flights[I.flights.length - 1] : ucus;
    const otel = I.hotels.find(h => h.city === (c === 'mek' ? 'Mekke' : 'Medine')) || I.hotels[0], oi = I.hotels.indexOf(otel);
    const H = hazirlik();
    const hz = H.map(x => `<button class="hz${x[2] >= x[3] ? ' tam' : ''}" data-git="${SY.belge}"><span>${ikon(x[0])}</span><b>${x[2]}/${x[3]}</b><small>${x[1]}</small></button>`).join('');
    const acik = V.todos.filter(x => !x.done);
    const eks = acik.slice(0, 5).map(x => `<li><span class="kim k${esc(x.w)}">${esc(WHO[x.w] || '')}</span><p>${esc(x.t)}${x.due ? ` <small>son gün ${esc(fd(x.due))}</small>` : ''}</p></li>`).join('');
    const notlar = V.notes.slice(0, 3).map(n => `<li><time>${esc(fd(n.d))}</time><p>${esc(n.t)}</p></li>`).join('');
    const bugunKart = gun ? `<section class="card pad bugun"><div class="row"><h3>Bugünün programı</h3><span class="chip ${gun.c}">${SEHIR[gun.c]}</span></div><ol class="tl">${gun.i.map(s => { const [h, m] = saatAyir(s); return h ? `<li><time>${esc(h)}</time><p>${esc(m)}</p></li>` : `<li class="nt"><p>${esc(m)}</p></li>`; }).join('')}</ol><button class="lnk" data-git="${SY.plan}">Tüm program ›</button></section>` : '';
    const ucusK = `<button class="bp mini" data-git="${SY.yol}"><div class="bp-u"><small>${esc(sonraki.dir)} uçuşu · ${esc(sonraki.date)}</small>${cip(sonraki.status)}</div>
<div class="bp-l"><div><b>${esc(sonraki.fc)}</b><span>${esc(sonraki.ft)}</span></div><i>${ikon('yol')}</i><div class="r"><b>${esc(sonraki.tc)}</b><span>${esc(sonraki.tt)}</span></div></div>
<div class="bp-a"><span>${esc(sonraki.no)}</span>${sonraki.pnr ? `<span class="pnr">PNR <b>${esc(sonraki.pnr)}</b></span>` : ''}</div></button>`;
    const otelK = `<section class="card otk ${otel.city === 'Mekke' ? 'mek' : 'med'}"><div class="pad"><small class="eb">${yolda ? 'Bu gece' : 'İlk otel'} · ${esc(otel.city)}</small><h3>${esc(otel.name)}</h3><p class="mut">${esc(otel.span)}</p>
<div class="acts"><button class="act birincil" data-act="taksi" data-i="${oi}">${ikon('taksi')}<span>Taksiciye göster</span></button>${otel.tel ? `<a class="act" href="tel:${esc(otel.tel.replace(/\s/g, ''))}">${ikon('tel')}<span>Ara</span></a>` : ''}${otel.map ? `<a class="act" href="${link(otel.map)}" target="_blank" rel="noopener">${ikon('harita')}<span>Harita</span></a>` : ''}</div></div></section>`;
    return `<section class="pane" id="p-ozet" aria-label="Özet"><div class="in">${cevrim()}
<div class="hero ${c}${gun ? ' gun' : ''}"><img src="gorseller/${c === 'mek' ? 'kabe' : 'nebevi'}.svg" alt=""><div class="scr"></div>
<div class="ov"><div class="top"><div><p class="ttl">Umre 1448</p><p class="dt">${esc(I.dates.split(' · ').slice(0, 2).join(' · '))}</p></div><button class="yen" data-act="yenile" aria-label="Yenile">${ikon('yenile')}</button></div>
<div><p class="big">${esc(buyuk)}</p><p class="sub">${esc(alt)}</p></div></div></div>
${bugunKart}
${window.ARAC ? window.ARAC.ozet(I, c) : ''}
${!yolda && t < ilk ? `<section class="card pad"><div class="row"><h3>Hazırlık</h3><button class="lnk" data-git="${SY.belge}">Belgeler ›</button></div><div class="hzs">${hz}</div></section>` : ''}
${yolda ? otelK + ucusK : ucusK + otelK}
${acik.length ? `<section class="card pad"><div class="row"><h3>Eksikler</h3><span class="say">${acik.length}</span></div><ul class="eks">${eks}</ul>${acik.length > 5 ? `<p class="mut sm">+${acik.length - 5} iş daha</p>` : ''}</section>` : ''}
<section class="card pad"><h3>Duyurular</h3><ul class="notes">${notlar || '<li class="mut">Henüz duyuru yok.</li>'}</ul></section>
<p class="durum">${canli ? 'Güncel' : 'Çevrimdışı kayıt'} · son güncelleme ${esc(saat(V.up))}</p>
</div></section>`;
  }

  /* ---------- Belgeler ---------- */
  function belgeler() {
    const B = belgeListe(), I = V.info, K = kisiler(), sec = K.includes(kisiSec) ? kisiSec : '';
    const RENK = { vize: 'vz', pasaport: 'ps', ucak: 'uc', otel: 'ot', diger: 'dg' }, IKON = { vize: 'vize', pasaport: 'pasaport', ucak: 'yol', otel: 'otel', diger: 'belge' };
    const satir = x => { const k = did(x.url), v = yerel.has(k); return `<li><div class="doc ${RENK[x.tur]}">${v ? `<button class="da" data-act="ac" data-k="${esc(k)}" data-ad="${esc(x.bas)}">` : `<a class="da" href="${link(x.url)}" target="_blank" rel="noopener">`}<span class="di">${ikon(IKON[x.tur])}</span><span class="dt"><b>${esc(x.bas)}</b><small>${x.alt ? esc(x.alt) + ' · ' : ''}${v ? '<em class="tel">Telefonda</em>' : 'Drive'}</small></span>${v ? '</button>' : '</a>'}${v ? `<span class="dok" aria-hidden="true">${ikon('tik')}</span>` : `<button class="kay" data-act="kaydet" data-k="${esc(k)}" aria-label="${esc(x.bas)} belgesini telefona kaydet">${ikon('indir')}<span>Kaydet</span></button>`}</div>${x.kod ? `<div class="dkod"><small>${x.tur === 'ucak' ? 'PNR' : 'Rez. no'}</small>${kopya(x.kod, x.tur === 'ucak' ? 'PNR' : 'Rezervasyon numarası')}</div>` : ''}</li>`; };
    const yok = (bas, alt, tur) => `<li><div class="doc yok"><span class="di">${ikon(IKON[tur])}</span><span class="dt"><b>${esc(bas)}</b><small>${esc(alt)}</small></span><span class="chip todo">Henüz yok</span></div></li>`;
    const kisiBol = (liste, tur, eks, kim) => (kim || K).map(k => { const x = liste.find(y => trk(y.bas) === trk(k)); return x ? satir(kim ? Object.assign({}, x, { alt: tur === 'vize' ? 'Vize' : 'Pasaport' }) : x) : yok(k, eks, tur); }).join('') + (kim ? '' : liste.filter(y => !K.some(k => trk(k) === trk(y.bas))).map(satir).join(''));
    const otelEks = []; I.hotels.filter(h => h.status !== 'ok').forEach(h => h.rooms.filter(r => !r.rez).forEach(r => otelEks.push([r.who, `${h.name} · ${r.dates}`])));
    const bolum = (bas, say, top, ic) => `<section class="dsec"><div class="dsh"><h3>${bas}</h3><span class="${say >= top ? 'tam' : ''}">${say}/${top}</span></div><ul class="dlist card">${ic}</ul></section>`;
    const cipler = `<div class="kcip" role="group" aria-label="Kimin belgeleri">${['', ...K].map(k => `<button data-act="kisi" data-k="${esc(k)}"${k === sec ? ' aria-pressed="true"' : ''}>${k ? esc(k.split(' ')[0]) : 'Herkes'}</button>`).join('')}</div>`;
    const tum = Object.values(B).flat(), say = tum.filter(x => yerel.has(did(x.url))).length;
    const indir = `<section class="card pad indir"><div class="row"><h3>İnternetsiz kullanım</h3><span class="say${say >= tum.length && tum.length ? ' tam' : ''}">${say}/${tum.length}</span></div>
<p class="sm">Belgeleri Drive'dan telefonuna indir. Sonra aşağıdaki düğmeye basıp indirdiklerinin hepsini birden seç; uygulama hangisinin hangi belge olduğunu kendisi bulur.</p>${say < tum.length ? `<button class="btn genis" data-act="toplu">${ikon('indir')}<span>İndirdiğim belgeleri seç</span></button>` : ''}
<p class="kilit">${ikon('kilit')}<span>Belge yalnız bu telefonda durur, hiçbir yere gönderilmez. Her telefon kendi belgelerini ayrı kaydeder.</span></p>${say ? '<button class="lnk" data-act="temizle">Bu telefondaki kayıtları sil</button>' : ''}</section>`;
    let govde;
    if (sec) {
      const a = ailesi(sec), fil = l => l.filter(x => x.aile === 'H' || x.aile === a);
      const ot = fil(B.otel), ue = I.flights.filter(f => f.status !== 'ok');
      govde = `${cipler}<p class="kbas">${esc(sec)} için gereken her şey</p>
<ul class="dlist card">${kisiBol(B.vize, 'vize', 'Vize henüz çıkmadı', [sec])}${kisiBol(B.pasaport, 'pasaport', 'Pasaport görseli henüz eklenmedi', [sec])}${B.ucak.map(satir).join('')}${ue.map(f => yok(`${f.dir} uçuşu`, `${f.date} · bilet henüz alınmadı`, 'ucak')).join('')}${ot.map(satir).join('')}${otelEks.filter(o => (a === 'S' ? /seyfettin/i : /mehmet/i).test(o[0])).map(o => yok(o[0], o[1], 'otel')).join('')}</ul>${indir}`;
    } else {
      govde = `${cipler}${indir}
${bolum('Vizeler', B.vize.length, K.length, kisiBol(B.vize, 'vize', 'Vize henüz çıkmadı'))}
${bolum('Uçak biletleri', B.ucak.length, B.ucak.length + I.flights.filter(f => f.status !== 'ok').length, B.ucak.map(satir).join('') + I.flights.filter(f => f.status !== 'ok').map(f => yok(`${f.dir} · ${f.fc} → ${f.tc}`, `${f.date} · bilet henüz alınmadı`, 'ucak')).join(''))}
${bolum('Otel rezervasyonları', B.otel.length, B.otel.length + otelEks.length, B.otel.map(satir).join('') + otelEks.map(o => yok(o[0], o[1], 'otel')).join(''))}
${bolum('Pasaportlar', B.pasaport.length, K.length, kisiBol(B.pasaport, 'pasaport', 'Görsel henüz eklenmedi'))}
${B.diger.length ? bolum('Diğer', B.diger.length, B.diger.length, B.diger.map(satir).join('')) : ''}`;
    }
    return sayfa('belge', 'Belgeler', govde, `${belgeSay()} belge`);
  }

  /* ---------- İbadet rehberi ---------- */
  // Sesli okuma: telefondaki en doğal sesi seç, cümle cümle oku, ikinci dokunuşta dur
  // Arapça yazı boyutu: cihazda saklanır, CSS değişkeniyle uygulanır
  const AR_MIN = 28, AR_MAX = 64, AR_ILK = 40;
  let arBoy = Number(localStorage.getItem('umre1448.arb')) || AR_ILK;
  const arUygula = () => document.documentElement.style.setProperty('--arb', arBoy + 'px');
  arUygula();
  let okuyan = '', sesIpucu = false;
  const SES_PUAN = v => (/premium/i.test(v.name) ? 40 : 0) + (/enhanced|geli[sş]mi[sş]|geli[sş]tirilmi[sş]|neural|natural|do[gğ]al/i.test(v.name) ? 25 : 0) + (/siri/i.test(v.name) ? 20 : 0) + (/yelda|cem|maged|tarik|laila|majed/i.test(v.name) ? 8 : 0) + (/google/i.test(v.name) ? 6 : 0) + (v.localService ? 2 : 0) + (/compact|kompakt|espeak/i.test(v.name) ? -30 : 0);
  function enIyiSes(dil) {
    const sesler = (speechSynthesis.getVoices() || []).filter(v => (v.lang || '').toLowerCase().replace('_', '-').startsWith(dil));
    return sesler.sort((x, y) => SES_PUAN(y) - SES_PUAN(x))[0] || null;
  }
  if ('speechSynthesis' in window) { speechSynthesis.getVoices(); speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', () => speechSynthesis.getVoices()); }
  window.UMRE_OKU = (m, d, k) => oku(m, d, k);
  function oku(metin, dil, anahtar) {
    if (!('speechSynthesis' in window)) { flash('Bu telefonda sesli okuma yok.'); return; }
    const calisiyor = speechSynthesis.speaking || speechSynthesis.pending;
    speechSynthesis.cancel();
    if (calisiyor && okuyan === anahtar) { okuyan = ''; return; }
    okuyan = anahtar;
    const ses = enIyiSes(dil);
    if (dil === 'tr') metin = metin.replace(/\bHz\.\s*/g, 'Hazreti ').replace(/\(s\.a\.v\.\)|\(sav\)/gi, '');
    const parcalar = dil === 'tr' ? (metin.match(/[^.!?…]+[.!?…]*\s*/g) || [metin]) : [metin];
    parcalar.map(p => p.trim()).filter(Boolean).forEach((p, i, hepsi) => {
      const u = new SpeechSynthesisUtterance(p);
      u.lang = ses ? ses.lang : (dil === 'tr' ? 'tr-TR' : 'ar-SA');
      if (ses) u.voice = ses;
      u.rate = dil === 'tr' ? 0.95 : 0.85; u.pitch = 1;
      if (i === hepsi.length - 1) u.onend = () => { if (okuyan === anahtar) okuyan = ''; };
      speechSynthesis.speak(u);
    });
    if ((!ses || SES_PUAN(ses) < 20) && !sesIpucu && (sesIpucu = true)) flash(dil === 'tr' ? 'Daha doğal ses için: Ayarlar › Erişilebilirlik › Sesli İçerik › Sesler › Türkçe' : 'Daha doğal ses için Ayarlar › Erişilebilirlik › Sesli İçerik › Sesler › Arapça');
  }
  let ibSek = 'rehber', cSek = '', tavafSay = 0, sayTur = 0, quizI = 0, quizP = 0, quizCevap = -1, telI = 0, kutla = '';
  const yukleJ = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || d); } catch (e) { return JSON.parse(d); } };
  const rozet = yukleJ('umre1448.rozet', '[]'), yildiz = yukleJ('umre1448.yildiz', '{}');
  const yildizTop = () => Object.values(yildiz).reduce((a, b) => a + b, 0);
  const yildizVer = (k, n) => { yildiz[k] = Math.max(yildiz[k] || 0, n); try { localStorage.setItem('umre1448.yildiz', JSON.stringify(yildiz)); } catch (e) { /* yok */ } };
  const ADIM_IMG = ['ad-ihram', 'ad-telbiye', 'ad-tavaf', 'ad-zemzem', 'ad-say', 'ad-tiras'];
  const YASAK_IK = { giyim: 'gomlek', koku: 'koku', sac: 'makas', tirnak: 'tirnak', esler: 'kalp', av: 'av', bitki: 'yaprak', soz: 'konus' };
  const TELBIYE = ['Lebbeyk', 'Allâhümme', 'lebbeyk.', 'Lebbeyke', 'lâ şerîke', 'leke', 'lebbeyk.', 'İnne\'l-hamde', 've\'n-ni\'mete', 'leke', 've\'l-mülk.', 'Lâ şerîke', 'lek.'];
  const CIZIM = {
    tavaf: n => `<svg class="cz" viewBox="0 0 360 300" role="img" aria-label="Tavaf: Kâbe solda kalacak şekilde 7 tur">
<defs><marker id="ok1" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#e9c46a"/></marker><radialGradient id="zm" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#f7f2e6"/><stop offset="1" stop-color="#e6dcc6"/></radialGradient></defs>
<rect width="360" height="300" rx="22" fill="#10273d"/>
<ellipse cx="180" cy="155" rx="160" ry="130" fill="url(#zm)"/>
<path d="M290 57 A130 105 0 1 0 312 125" fill="none" stroke="#0b5a41" stroke-width="4" stroke-dasharray="8 7" marker-end="url(#ok1)"/>
<path d="M118 117 Q72 155 118 193" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path d="M118 117 Q72 155 118 193" fill="none" stroke="#cdbf9f" stroke-width="2"/>
<rect x="128" y="107" width="96" height="96" rx="3" fill="#141414"/><rect x="128" y="129" width="96" height="9" fill="#d9b25f"/>
<rect x="186" y="107" width="16" height="5" fill="#d9b25f"/>
<circle cx="224" cy="107" r="9" fill="#1f9d62" stroke="#fff" stroke-width="2.5"/><circle cx="224" cy="203" r="7" fill="#c8961f" stroke="#fff" stroke-width="2"/>
<path d="M203 66 q9 -12 18 0 v13 h-18z" fill="#d9b25f"/>
<line x1="233" y1="102" x2="350" y2="40" stroke="#1f9d62" stroke-width="2.5"/>
<rect x="208" y="16" width="146" height="24" rx="12" fill="#1f9d62"/><text x="281" y="32" text-anchor="middle" class="czw">Başla: Hacerü'l-Esved</text>
<text x="212" y="60" text-anchor="middle" class="czt">Makam-ı İbrahim</text>
<text x="194" y="100" text-anchor="middle" class="czt">Kapı</text>
<text x="112" y="122" text-anchor="middle" class="czt">Hicr</text>
<text x="226" y="234" text-anchor="middle" class="czt">Rükn-i Yemânî</text>
<text x="176" y="166" text-anchor="middle" class="czw">KÂBE</text>
<text x="180" y="292" text-anchor="middle" class="czy">Kâbe solunda · saat yönünün tersine · 7 şavt</text>
${n !== undefined ? `<g class="hac" transform="translate(${(180 + Math.cos(-0.7 - n * 0.8976) * 140).toFixed(1)} ${(155 + Math.sin(-0.7 - n * 0.8976) * 112).toFixed(1)})"><circle r="15" fill="#f7c33a" stroke="#fff" stroke-width="3"/><text y="5" text-anchor="middle" class="czn">${n}</text></g>` : ''}
</svg>`,
    say: () => `<svg class="cz" viewBox="0 0 360 190" role="img" aria-label="Sa'y: Safa'dan Merve'ye 7 şavt">
<defs><marker id="ok2" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#0b5a41"/></marker><marker id="ok3" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#c8961f"/></marker></defs>
<rect width="360" height="190" rx="22" fill="#fdf1e4"/>
<path d="M6 140 Q36 70 70 140Z" fill="#c9a06b"/><path d="M290 140 Q324 78 356 140Z" fill="#c9a06b"/>
<rect x="60" y="86" width="240" height="50" rx="8" fill="#fff"/>
<rect x="140" y="86" width="80" height="50" fill="#d8efe3"/><rect x="137" y="74" width="6" height="70" rx="3" fill="#1f9d62"/><rect x="217" y="74" width="6" height="70" rx="3" fill="#1f9d62"/>
<path d="M78 102 H284" stroke="#0b5a41" stroke-width="3" marker-end="url(#ok2)"/><path d="M284 120 H78" stroke="#c8961f" stroke-width="3" marker-end="url(#ok3)"/>
<text x="38" y="162" text-anchor="middle" class="czb">SAFA</text><text x="322" y="162" text-anchor="middle" class="czb">MERVE</text>
<text x="38" y="178" text-anchor="middle" class="czt">başla</text><text x="322" y="178" text-anchor="middle" class="czt">7. şavt burada biter</text>
<rect x="104" y="28" width="152" height="26" rx="13" fill="#1f9d62"/><text x="180" y="45" text-anchor="middle" class="czw">Yeşil ışıklar arası: hervele</text>
<text x="180" y="72" text-anchor="middle" class="czt">Safa → Merve 1 · Merve → Safa 2</text>
</svg>`
  };

  function duaKart(k, kucuk) {
    const d = (window.IBADET.dualar || {})[k]; if (!d) return '';
    return `<article class="dua${kucuk ? ' kc' : ''}"><div class="dua-u"><div><small>${esc(d.ne)}</small><h3>${esc(d.ad)}</h3></div><div class="dua-b"><button class="yb-ar" data-act="arboy" data-d="-1" aria-label="Arapça yazıyı küçült">A−</button><button class="yb-ar" data-act="arboy" data-d="1" aria-label="Arapça yazıyı büyüt">A+</button><button class="dinle" data-act="seslen" data-k="${esc(k)}" aria-label="Arapçasını sesli dinle">${ikon('ses')}</button></div></div>
<p class="ar" lang="ar" dir="rtl">${esc(d.ar)}</p><div class="dua-a"><p class="etk">Okunuşu</p><p class="okn">${esc(d.ok)}</p><p class="etk">Anlamı</p><p class="mea">${esc(d.tr)}</p><p class="kyn">${ikon('kitap')}${esc(d.kay)}</p></div></article>`;
  }

  function ibadet() {
    const IB = window.IBADET || { adimlar: [], dualar: {}, kurallar: {}, hikayeler: [] };
    const SEK = [['rehber', 'Adım adım', 'adim'], ['dua', 'Dualar', 'ses'], ['kural', 'Kurallar', 'kitap'], ['hikaye', 'Hikâyeler', 'yildiz']];
    const seg = `<div class="ibs" role="tablist">${SEK.map(s => `<button data-act="isek" data-s="${s[0]}" role="tab" aria-selected="${ibSek === s[0]}">${ikon(s[2])}<span>${s[1]}</span></button>`).join('')}</div>`;
    let g = '';
    if (ibSek === 'rehber') {
      g = `<ol class="yolh">${IB.adimlar.map((a, i) => `<li><img class="yb" src="gorseller/${ADIM_IMG[i]}.svg" alt=""><details${a.no === 3 ? ' open' : ''}><summary><span class="at2"><em>${a.no}. adım</em><b>${esc(a.ad)}</b><small>${esc(a.yer)}</small></span></summary>
<div class="ai"><p class="ao">${esc(a.ozet)}</p>${a.cizim ? CIZIM[a.cizim]() : ''}<ul class="tik">${(a.madde || []).map(m => `<li>${ikon('tik')}<span>${esc(m)}</span></li>`).join('')}</ul>${(a.dua || []).map(k => duaKart(k, true)).join('')}</div></details></li>`).join('')}</ol>`;
    } else if (ibSek === 'dua') {
      g = Object.keys(IB.dualar).map(k => duaKart(k)).join('') + '<p class="mut sm">Okunuş, Türkçe harflerle yaklaşık telaffuzdur. Arapçasını bir hocadan dinleyerek öğrenmek en sağlıklısıdır.</p>';
    } else if (ibSek === 'kural') {
      const K = IB.kurallar, blok = (b, alt, l, c, ik) => `<section class="kb ${c}"><div class="kb-u"><span>${ikon(ik)}</span><div><h3>${b}</h3><small>${alt}</small></div></div><ul>${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>`;
      g = `<div class="kbs">${blok('Farzlar', 'Yapılmazsa umre olmaz', K.farz, 'fz', 'yildiz')}${blok('Vacipler', 'Terk edilirse ceza gerekir', K.vacip, 'vc', 'tik')}${blok('Sünnetler', 'Sevabı artırır', K.sunnet, 'sn', 'kalp')}</div>
<section class="card pad"><h3>İhram yasakları</h3><p class="mut sm">İhrama girdiğin andan tıraş olana kadar</p><div class="yasg">${(K.yasak || []).map(y => `<div class="yt3"><span class="yi">${ikon(YASAK_IK[y[1]] || 'yasak')}<i></i></span><p>${esc(y[0])}</p></div>`).join('')}</div>
<p class="kilit uyari">${ikon('bilgi')}<span>${esc(K.not)}</span></p></section><p class="kyn">${ikon('kitap')}Hanefî mezhebine göre; Diyanet İşleri Başkanlığı, Hac İlmihali</p>`;
    } else {
      g = IB.hikayeler.map(h => `<article class="hk"><div class="hk-g"><img src="gorseller/${esc(h.img)}.svg" alt="" loading="lazy"><div><small>${esc(h.yer)}</small><h3>${esc(h.ad)}</h3></div></div><div class="hk-i"><p class="hk-c"><img src="gorseller/deve.svg" alt=""><span>${esc(h.cocuk)}</span></p><p>${esc(h.metin)}</p><p class="kyn">${ikon('kitap')}${esc(h.kay)}</p></div></article>`).join('');
    }
    return `<section class="pane ibp" id="p-ibadet" aria-label="İbadet"><div class="in">${cevrim()}
<header class="ibhero"><img src="gorseller/kabe.svg" alt=""><div><p class="eb2">Umre rehberi</p><h2>Adım adım umre</h2><p>Dualar, kurallar ve mübarek yerlerin hikâyeleri</p></div></header>${seg}${g}</div></section>`;
  }

  /* ---------- Çocuklar ---------- */
  function cocuk() {
    const IB = window.IBADET, top = yildizTop();
    const OY = [['tavaf', 'Tavaf oyunu', 'Kâbe\'nin etrafında 7 tur', 'c-gece', 'ad-tavaf', tavafSay >= 7], ['say', 'Sa\'y yarışı', 'Safa\'dan Merve\'ye koş', 'c-mercan', 'ad-say', sayTur >= 7], ['telbiye', 'Telbiyeyi öğren', 'Kelimeleri sırayla bul', 'c-yesil', 'ad-telbiye', telI >= TELBIYE.length],
      ['quiz', 'Bil bakalım', IB.quiz.length + ' soru', 'c-mor', 'oy-yildiz', quizI >= IB.quiz.length], ['rozet', 'Rozet defterim', rozet.length + '/' + IB.rozetler.length + ' rozet', 'c-sari', 'kuba', rozet.length >= IB.rozetler.length], ['hikaye', 'Hikâye saati', IB.hikayeler.length + ' hikâye', 'c-mavi', 'deve', false]];
    const geri = `<button class="cgeri" data-act="csek" data-s="">${ikon('geri')}<span>Oyunlar</span></button>`;
    let g;
    if (!cSek) {
      g = `<div class="cgrid">${OY.map(o => `<button class="ckart ${o[3]}" data-act="csek" data-s="${o[0]}"><img src="gorseller/${o[4]}.svg" alt=""><b>${o[1]}</b><small>${o[2]}</small>${o[5] ? '<em>✓ Bitti</em>' : ''}</button>`).join('')}</div>`;
    } else if (cSek === 'tavaf') {
      g = `${geri}<section class="coy c-gece"><h3>Tavaf oyunu</h3><p>Kâbe'ye dokun, bir tur at. Kâbe hep solunda!</p><button class="tvf" data-act="tavaf" aria-label="Bir tur at">${CIZIM.tavaf(tavafSay)}</button><div class="tur">${[1, 2, 3, 4, 5, 6, 7].map(i => `<i class="${i <= tavafSay ? 'v' : ''}">${i}</i>`).join('')}</div>${tavafSay >= 7 ? '<p class="ctb">Maşallah! Tavafı tamamladın. ⭐⭐⭐</p><button class="cbtn" data-act="tsifir">Yeniden oyna</button>' : ''}</section>`;
    } else if (cSek === 'say') {
      g = `${geri}<section class="coy c-mercan"><h3>Sa'y yarışı</h3><p>Deveye dokun, tepeler arasında yürüsün. Yedi kez!</p><div class="syol"><b>Safa</b><button class="sy-b" data-act="say" aria-label="Bir şavt yürü"><img src="gorseller/deve.svg" alt="" class="${sayTur % 2 ? 'sag' : ''}"><span class="isik"></span><span class="isik s2"></span></button><b>Merve</b></div><div class="tur">${[1, 2, 3, 4, 5, 6, 7].map(i => `<i class="${i <= sayTur ? 'v' : ''}">${i}</i>`).join('')}</div>${sayTur >= 7 ? '<p class="ctb">Aferin! Tıpkı Hz. Hacer gibi yedi kez yürüdün. ⭐⭐⭐</p><button class="cbtn" data-act="ssifir">Yeniden oyna</button>' : ''}</section>`;
    } else if (cSek === 'telbiye') {
      const bitti = telI >= TELBIYE.length, sira = TELBIYE.map((w, i) => [w, i]).sort((a, b) => (a[0].length * 7 + a[1] * 13) % 11 - (b[0].length * 7 + b[1] * 13) % 11);
      g = `${geri}<section class="coy c-yesil"><h3>Telbiyeyi öğren</h3><p>Telbiyenin kelimelerine sırayla dokun.</p><p class="tcumle">${TELBIYE.map((w, i) => `<span class="${i < telI ? 'v' : ''}">${i < telI ? esc(w) : '•••'}</span>`).join(' ')}</p>${bitti ? `<p class="ctb">Harika! Telbiyeyi tamamladın. ⭐⭐</p><p class="ar" lang="ar" dir="rtl">${esc(IB.dualar.telbiye.ar)}</p><button class="cbtn" data-act="telsifir">Yeniden oyna</button>` : `<div class="tkel">${sira.map(([w, i]) => `<button data-act="tel" data-i="${i}"${i < telI ? ' disabled class="v"' : ''}>${esc(w)}</button>`).join('')}</div>`}</section>`;
    } else if (cSek === 'quiz') {
      const q = IB.quiz[quizI];
      g = `${geri}<section class="coy c-mor"><div class="row"><h3>Bil bakalım</h3><span class="cpuan">⭐ ${quizP}</span></div>${q ? `<p class="qno">Soru ${quizI + 1}/${IB.quiz.length}</p><p class="qs">${esc(q.s)}</p><div class="qc">${q.c.map((c, i) => `<button data-act="quiz" data-i="${i}" class="${quizCevap < 0 ? '' : i === q.d ? 'dogru' : i === quizCevap ? 'yanlis' : 'sonuk'}"${quizCevap >= 0 ? ' disabled' : ''}><i>${'ABC'[i]}</i>${esc(c)}</button>`).join('')}</div>${quizCevap >= 0 ? `<p class="ctb">${quizCevap === q.d ? 'Doğru! 🎉' : 'Olsun, doğrusu yeşil olan.'}</p><button class="cbtn" data-act="qsonraki">${quizI + 1 < IB.quiz.length ? 'Sonraki soru ›' : 'Sonucu gör'}</button>` : ''}` : `<p class="ctb">${quizP}/${IB.quiz.length} doğru! ${quizP >= IB.quiz.length - 1 ? 'Süpersin! 🏆' : 'Aferin!'}</p><button class="cbtn" data-act="qsifir">Yeniden oyna</button>`}</section>`;
    } else if (cSek === 'rozet') {
      g = `${geri}<section class="coy c-sari"><h3>Rozet defterim</h3><p>Bir yeri gezince rozetine dokun, defterine yapıştır!</p><div class="rz">${IB.rozetler.map(r => `<button data-act="rozet" data-k="${r[0]}" class="${rozet.includes(r[0]) ? 'var' : ''}"><img src="gorseller/${r[0] === 'tavaf' ? 'ad-tavaf' : r[0] === 'say' ? 'ad-say' : r[0]}.svg" alt=""><span>${esc(r[1])}</span>${rozet.includes(r[0]) ? '<em>★</em>' : ''}</button>`).join('')}</div></section>`;
    } else {
      g = `${geri}${IB.hikayeler.map((h, i) => `<article class="chk"><img src="gorseller/${esc(h.img)}.svg" alt="" loading="lazy"><div><h3>${esc(h.ad)}</h3><p>${esc(h.cocuk)}</p><button class="cbtn kucuk" data-act="hdinle" data-i="${i}">${ikon('ses')}<span>Dinle</span></button></div></article>`).join('')}`;
    }
    return `<section class="pane cocuk" id="p-cocuk" aria-label="Çocuklar"><div class="in">
<header class="chero"><img class="cbg" src="gorseller/balon.svg" alt=""><img class="cdeve" src="gorseller/deve.svg" alt=""><div class="cbal"><b>Merhaba küçük yolcu!</b><span>Ben Hamdi. Haydi umreyi oynayarak öğrenelim!</span></div><span class="cyil"><img src="gorseller/oy-yildiz.svg" alt="">${top}</span></header>
${g}${kutla ? `<div class="konfeti" aria-hidden="true">${Array.from('🎉⭐✨🌙⭐🎉✨⭐').map((e, i) => `<i class="k${i}">${e}</i>`).join('')}</div>` : ''}</div></section>`;
  }

  /* ---------- Program (günler + ziyaret yerleri) ---------- */
  function program() {
    const t = bugun(), z = Array.isArray(V.info.ziyaret) ? V.info.ziyaret : [];
    const seg = `<div class="seg" role="tablist"><button data-act="psek" data-s="gun" role="tab" aria-selected="${progSek === 'gun'}">Günler</button><button data-act="psek" data-s="yer" role="tab" aria-selected="${progSek === 'yer'}">Ziyaret yerleri</button></div>`;
    const gunler = V.info.days.map(x => {
      const p = x.d.split('-').map(Number), b = x.d === t, gecti = x.d < t;
      const yer = z.filter(y => y.gun === `${p[2]} Ocak`);
      return `<li class="day ${esc(x.c)}${b ? ' now' : ''}${gecti ? ' gec' : ''}"${b ? ' id="bugun"' : ''}><div class="dh"><div class="dd"><b>${p[2]}</b><span>${AY[p[1] - 1].slice(0, 3)}</span></div><div><p class="city"><i></i>${esc(GUN[x.n] ? x.n : x.n)} · ${esc(SEHIR[x.c] || '')}${b ? ' <em>BUGÜN</em>' : ''}</p><h3>${esc(x.t)}</h3></div></div>
<ol class="tl">${(x.i || []).map(s => { const [h, m] = saatAyir(s); return h ? `<li><time>${esc(h)}</time><p>${esc(m)}</p></li>` : `<li class="nt"><p>${esc(m)}</p></li>`; }).join('')}</ol>${yer.length ? `<div class="yerc">${yer.map(y => `<button data-act="yer" data-ad="${esc(y.ad)}">${esc(y.ad)}</button>`).join('')}</div>` : ''}</li>`;
    }).join('');
    let onceki = '', yerler = '';
    z.forEach((y, i) => {
      if (y.sehir !== onceki) { yerler += `${onceki ? '</ul>' : ''}<p class="sec-t">${esc(y.sehir)}</p><ul class="yl card">`; onceki = y.sehir; }
      yerler += `<li id="yer-${i}"><details${i < 1 ? '' : ''}><summary><span class="th ${y.sehir === 'Mekke' ? 'mek' : 'med'}">${y.img && /^[a-z-]+$/.test(y.img) ? `<img src="gorseller/${y.img}.svg" alt="" loading="lazy">` : ikon('ziyaret')}</span><span class="yt"><b>${esc(y.ad)}</b><small>${esc(y.gun)}${y.mesafe ? ' · ' + esc(y.mesafe) : ''}</small></span></summary><p>${esc(y.not)}</p></details></li>`;
    });
    if (onceki) yerler += '</ul>';
    return sayfa('plan', 'Program', `${seg}<div class="psek ${progSek}"><ol class="days">${gunler}</ol><div class="yerler">${yerler || '<p class="mut">Henüz eklenmedi.</p>'}</div></div>`, V.info.dates.split(' · ')[0]);
  }

  /* ---------- Yolculuk (uçuşlar + oteller) ---------- */
  function yolculuk() {
    const I = V.info;
    const ucus = I.flights.map(f => `<article class="bp ${f.status === 'ok' ? '' : 'plan'}"><div class="bp-u"><small>${esc(f.dir)} · ${esc(f.date)}</small>${cip(f.status)}</div>
<div class="bp-l"><div><b>${esc(f.fc)}</b><span>${esc(f.from)}</span><em>${esc(f.ft)}</em></div><i>${ikon('yol')}<small>${esc(f.dur)}</small></i><div class="r"><b>${esc(f.tc)}</b><span>${esc(f.to)}</span><em>${esc(f.tt)}</em></div></div>
${f.plus ? `<p class="bp-n">${esc(f.plus)}</p>` : ''}<div class="bp-p"></div>
<div class="bp-a"><div><small>Uçuş</small><b>${esc(f.no)}</b></div>${f.cls ? `<div><small>Sınıf</small><b>${esc(f.cls)}</b></div>` : ''}${f.pnr ? `<div class="pk"><small>PNR</small>${kopya(f.pnr, 'PNR')}</div>` : ''}</div>
${(f.notes || []).length ? `<details class="dt2"><summary>Bagaj ve notlar</summary><ul class="bul">${lis(f.notes)}</ul></details>` : ''}</article>`).join('');
    const otel = I.hotels.map((h, i) => `<article class="card otel ${h.city === 'Mekke' ? 'mek' : 'med'}">${/^[a-z-]+$/.test(h.img || '') ? `<img class="ban" src="gorseller/${h.img}.svg" alt="" loading="lazy">` : ''}<div class="pad"><div class="row"><div><small class="eb">${esc(h.city)}</small><h3>${esc(h.name)}</h3><p class="mut">${esc(h.span)}</p></div>${cip(h.status)}</div>
<div class="acts"><button class="act birincil" data-act="taksi" data-i="${i}">${ikon('taksi')}<span>Taksiciye göster</span></button>${h.tel ? `<a class="act" href="tel:${esc(h.tel.replace(/\s/g, ''))}">${ikon('tel')}<span>Ara</span></a>` : ''}${h.map ? `<a class="act" href="${link(h.map)}" target="_blank" rel="noopener">${ikon('harita')}<span>Harita</span></a>` : ''}</div>
<div class="rooms">${h.rooms.map(r => `<details class="room"><summary><span><b>${esc(r.who)}</b><small>${esc(r.dates)}</small></span>${r.rez || h.status === 'ok' ? '<span class="chip ok">Ödendi</span>' : '<span class="chip todo">Plan</span>'}</summary>
<p>${esc(r.room)}</p><p class="mut">${esc(r.bf)}${r.cancel ? ' · ' + esc(r.cancel) : ''}</p>${r.rez ? `<div class="dkod"><small>Rez. no</small>${kopya(r.rez, 'Rezervasyon numarası')}</div>` : ''}<p class="pr">${tl(r.price)}</p></details>`).join('')}</div>
<ul class="bul">${lis(h.facts)}</ul></div></article>`).join('');
    return sayfa('yol', 'Yolculuk', `<p class="sec-t">Uçuşlar</p>${ucus}<p class="sec-t">Oteller</p>${otel}`);
  }

  /* ---------- Hesap ---------- */
  const KAT = { ucak: 'Uçak', otel: 'Otel', vize: 'Vize', ulasim: 'Ulaşım', yemek: 'Yemek', diger: 'Diğer' };
  const katBul = e => e.k && KAT[e.k] ? e.k : (/vize|sigorta/i.test(e.t) ? 'vize' : /bilet|uçu[sş]|ajet|thy|pegasus/i.test(e.t) ? 'ucak' : /oda|otel|gece/i.test(e.t) ? 'otel' : /taksi|tren|otobüs|transfer|araç/i.test(e.t) ? 'ulasim' : /yemek|kahvaltı|market|restoran/i.test(e.t) ? 'yemek' : 'diger');

  function butce() {
    const P = Array.isArray(V.plan) ? V.plan : [], ger = {}, kat = {}, serbest = [];
    let gerTop = 0, tahTop = 0;
    const ek = (k, g, t) => { kat[k] = kat[k] || { g: 0, t: 0 }; kat[k].g += g; kat[k].t += t; gerTop += g; tahTop += t; };
    V.exp.forEach(e => { if (e.p && P.some(x => x.id === e.p)) ger[e.p] = (ger[e.p] || 0) + e.a; else { ek(katBul(e), e.a, e.a); serbest.push({ t: e.t, k: katBul(e), a: e.a, g: e.a, tah: e.a, sp: e.sp, dr: 'ok' }); } });
    const kal = P.map(x => { const g = ger[x.id] || 0, t = x.bitti ? g : Math.max(x.a, g); ek(x.k && KAT[x.k] ? x.k : 'diger', g, t); return Object.assign({}, x, { g, tah: t, dr: x.bitti || (g && g >= x.a) ? 'ok' : g ? 'kis' : 'plan' }); });
    return { kal: kal.concat(serbest), kat, gerTop, tahTop };
  }

  function hesap() {
    const B = butce();
    const kisi = kisiler().length, oran = B.tahTop ? Math.min(100, B.gerTop / B.tahTop * 100) : 0;
    const sira = Object.keys(B.kat).sort((a, b) => B.kat[b].t - B.kat[a].t);
    const seg = sira.map(k => `<i class="k-${k}" data-w="${B.tahTop ? (B.kat[k].t / B.tahTop * 100).toFixed(1) : 0}"></i>`).join('');
    const DR = { ok: ['ok', 'Ödendi'], kis: ['kis', 'Kısmen'], plan: ['todo', 'Plan'] };
    const grup = sira.map(k => { const c = B.kat[k], l = B.kal.filter(x => (x.k && KAT[x.k] ? x.k : 'diger') === k);
      return `<details class="kg"><summary><span class="dot k-${k}"></span><span class="kn"><b>${KAT[k]}</b><small>${tl(c.g)} ödendi</small></span><span class="n">${tl(c.t)}</span></summary><div class="pb"><i class="k-${k}" data-w="${c.t ? Math.min(100, c.g / c.t * 100).toFixed(1) : 0}"></i></div>
<ul class="kl">${l.map(x => `<li><span>${esc(x.t)}</span><span class="n">${tl(x.dr === 'ok' ? x.g : x.a)}</span><span class="m"><span class="chip ${DR[x.dr][0]}">${DR[x.dr][1]}</span>${esc(SPL[x.sp] || '')}${x.dr === 'kis' ? ` · kalan ${tl(x.a - x.g)}` : ''}</span></li>`).join('')}</ul></details>`; }).join('');
    return sayfa('hesap', 'Hesap', `<section class="bal"><p>Tahmini seyahat bütçesi</p><b>${tl(B.tahTop)}</b>
<div class="gb"><i data-w="${oran.toFixed(1)}"></i></div><p class="gbn"><span>Ödenen <strong>${tl(B.gerTop)}</strong></span><span>%${Math.round(oran)}</span></p>
<div class="st"><div><small>Kişi başı plan</small><b>${tl(B.tahTop / kisi)}</b></div><div><small>Kişi başı ödenen</small><b>${tl(B.gerTop / kisi)}</b></div><div class="gn"><small>Kalan ödeme · ${kisi} kişi</small><b>${tl(B.tahTop - B.gerTop)}</b></div></div></section>
<section class="card pad"><h3>Kategoriler</h3><div class="stk">${seg}</div><div class="kgs">${grup}</div>${V.planNot ? `<p class="mut sm">${esc(V.planNot)}</p>` : ''}</section>
`);
  }

  /* ---------- taksi kartı ---------- */
  function taksi(i) {
    const h = V.info.hotels[i]; if (!h) return;
    const d = document.createElement('div'); d.className = 'tk'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Taksiciye göster');
    d.innerHTML = `<div class="tk-in"><p class="tk-ar" lang="ar" dir="rtl">${esc(h.ar || h.name)}</p>${h.arAdres ? `<p class="tk-ad" lang="ar" dir="rtl">${esc(h.arAdres)}</p>` : ''}<p class="tk-la">${esc(h.name)}</p><p class="tk-c">${esc(h.city)}</p>${h.tel ? `<p class="tk-t">${esc(h.tel)}</p>` : ''}<button class="btn" data-act="kapat">Kapat</button></div>`;
    document.body.appendChild(d);
  }

  function ciz() {
    app.innerHTML = `<main class="pager" id="pager">${ozet()}${ibadet()}${cocuk()}${belgeler()}${program()}${yolculuk()}${hesap()}</main>
<nav class="tabbar" aria-label="Sayfalar"><div>${SEKME.map((s, i) => `<button data-git="${i}"${i === aktif ? ' aria-current="page"' : ''}>${ikon(s[0])}<span>${s[1]}</span></button>`).join('')}</div></nav>`;
    app.querySelectorAll('[data-w]').forEach(el => { el.style.width = el.dataset.w + '%'; });
    const pg = $('pager');
    pg.scrollLeft = aktif * pg.clientWidth;
    const b = $('bugun'); if (b) { const pn = b.closest('.pane'); pn.scrollTop = b.getBoundingClientRect().top - pn.getBoundingClientRect().top + pn.scrollTop - 90; }
    pg.addEventListener('scroll', () => {
      const i = Math.round(pg.scrollLeft / Math.max(1, pg.clientWidth));
      if (i !== aktif) { aktif = i; app.querySelectorAll('.tabbar button').forEach((x, j) => { if (j === i) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); }); }
    }, { passive: true });
  }
  function git(i) { const pg = $('pager'); if (!pg) return; if (i === aktif) pg.children[i].scrollTo({ top: 0, behavior: 'smooth' }); else pg.scrollTo({ left: i * pg.clientWidth, behavior: 'smooth' }); }

  function kurulum(not) {
    app.innerHTML = `<div class="kur"><h1>Umre 1448</h1><p class="mut">17–27 Ocak 2027 · aile yolculuk uygulaması</p>${not ? `<p><b>${esc(not)}</b></p>` : ''}
<p>Bu uygulama WhatsApp grubunda paylaşılan aile linkiyle açılır. Linke dokunman yeter.</p>
<p><button class="btn" data-act="pano">Kopyaladığım linki kullan</button></p>
<form data-form="kur" class="kur-f"><p class="mut sm">ya da linki buraya yapıştır</p><input id="k-l" name="l" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Aile linki" required><p class="mt"><button class="btn">Aç</button></p></form>
<p class="mut sm">iPhone'da ana ekrana eklenen uygulama Safari'den ayrı çalışır; ilk açılışta WhatsApp'taki linki uzun basıp kopyala ve yukarıdaki düğmeye bas.</p></div>`;
  }

  /* ---------- olaylar ---------- */
  app.addEventListener('click', e => {
    const c = e.target.closest('[data-copy]');
    if (c) { const v = c.dataset.copy; Promise.resolve().then(() => navigator.clipboard.writeText(v)).then(() => flash('Kopyalandı: ' + v), () => flash('Kopyalanamadı')); return; }
    const g = e.target.closest('[data-git]');
    if (g) { git(Number(g.dataset.git)); return; }
    const a = e.target.closest('[data-act]');
    if (a && a.dataset.act === 'yenile') yukle(true);
    if (a && a.dataset.act === 'kisi') { kisiSec = a.dataset.k || ''; try { localStorage.setItem('umre1448.kisi', kisiSec); } catch (x) { /* yok */ } yeniden(SY.belge); }
    if (a && a.dataset.act === 'isek') { ibSek = a.dataset.s; yeniden(SY.ibadet); $('p-ibadet').scrollTop = 0; }
    if (a && a.dataset.act === 'csek') { cSek = a.dataset.s; kutla = ''; yeniden(SY.cocuk); $('p-cocuk').scrollTop = 0; }
    const yay = k => { kutla = k; if (navigator.vibrate) navigator.vibrate([60, 40, 120]); setTimeout(() => { kutla = ''; }, 2500); };
    if (a && a.dataset.act === 'tavaf') { if (tavafSay < 7) { tavafSay++; if (tavafSay === 7) { yildizVer('tavaf', 3); yay('tavaf'); } else if (navigator.vibrate) navigator.vibrate(20); } yeniden(SY.cocuk); }
    if (a && a.dataset.act === 'tsifir') { tavafSay = 0; yeniden(SY.cocuk); }
    if (a && a.dataset.act === 'say') { if (sayTur < 7) { sayTur++; if (sayTur === 7) { yildizVer('say', 3); yay('say'); } } yeniden(SY.cocuk); }
    if (a && a.dataset.act === 'ssifir') { sayTur = 0; yeniden(SY.cocuk); }
    if (a && a.dataset.act === 'tel') { if (Number(a.dataset.i) === telI || TELBIYE[Number(a.dataset.i)] === TELBIYE[telI]) { telI++; if (telI >= TELBIYE.length) { yildizVer('telbiye', 2); yay('tel'); } } else { flash('Bir daha dene!'); if (navigator.vibrate) navigator.vibrate([30, 30, 30]); } yeniden(SY.cocuk); }
    if (a && a.dataset.act === 'telsifir') { telI = 0; yeniden(SY.cocuk); }
    if (a && a.dataset.act === 'quiz' && quizCevap < 0) { quizCevap = Number(a.dataset.i); if (quizCevap === window.IBADET.quiz[quizI].d) { quizP++; yildizVer('quiz', quizP); yay('q'); } yeniden(SY.cocuk); }
    if (a && a.dataset.act === 'qsonraki') { quizI++; quizCevap = -1; kutla = ''; yeniden(SY.cocuk); }
    if (a && a.dataset.act === 'qsifir') { quizI = 0; quizP = 0; quizCevap = -1; yeniden(SY.cocuk); }
    if (a && a.dataset.act === 'rozet') { const k = a.dataset.k, i = rozet.indexOf(k); if (i < 0) { rozet.push(k); yay('r'); } else rozet.splice(i, 1); try { localStorage.setItem('umre1448.rozet', JSON.stringify(rozet)); } catch (x) { /* yok */ } yildizVer('rozet', rozet.length); yeniden(SY.cocuk); }
    if (a && a.dataset.act === 'hdinle') { const h = window.IBADET.hikayeler[Number(a.dataset.i)]; if (h) oku(h.ad + '. ' + h.cocuk, 'tr', 'h' + a.dataset.i); }
    if (a && a.dataset.act === 'arboy') { const y = Math.min(AR_MAX, Math.max(AR_MIN, arBoy + Number(a.dataset.d) * 4)); if (y === arBoy) flash(y === AR_MAX ? 'En büyük boyut' : 'En küçük boyut'); arBoy = y; localStorage.setItem('umre1448.arb', String(arBoy)); arUygula(); }
    if (a && a.dataset.act === 'seslen') { const d = window.IBADET.dualar[a.dataset.k]; if (d) oku(d.ar, 'ar', 'd' + a.dataset.k); }
    if (a && a.dataset.act === 'psek') { progSek = a.dataset.s; yeniden(SY.plan); }
    if (a && a.dataset.act === 'yer') { progSek = 'yer'; yeniden(SY.plan); const z = V.info.ziyaret.findIndex(y => y.ad === a.dataset.ad), el = $('yer-' + z); if (el) { el.querySelector('details').open = true; el.scrollIntoView({ block: 'center' }); } }
    if (a && a.dataset.act === 'taksi') taksi(Number(a.dataset.i));
    if (a && a.dataset.act === 'kaydet') { secilecek = a.dataset.k; const f = $('dosya'); f.value = ''; f.click(); }
    if (a && a.dataset.act === 'toplu') { const f = $('dosyalar'); f.value = ''; f.click(); }
    if (a && a.dataset.act === 'ac') belgeAc(a.dataset.k, a.dataset.ad);
    if (a && a.dataset.act === 'temizle') { if (confirm('Bu telefona kaydedilen tüm belgeler silinsin mi? Drive\'daki asılları etkilenmez.')) bTemizle().then(yerelOku).then(() => { yeniden(SY.belge); flash('Telefondaki kayıtlar silindi'); }); }
    if (a && a.dataset.act === 'pano') Promise.resolve().then(() => navigator.clipboard.readText()).then(t => kodKur(t), () => flash('Pano okunamadı; linki kutuya yapıştır.'));
  });
  document.addEventListener('click', e => { const k = e.target.closest('.tk [data-act="kapat"]') || (e.target.classList && e.target.classList.contains('tk') ? e.target : null); if (k) document.querySelector('.tk').remove(); });
  function yeniden(i) { const pg = $('pager'), y = pg ? pg.children[i].scrollTop : 0; ciz(); const p2 = $('pager'); if (p2) p2.children[i].scrollTop = y; }
  const norm = t => trk(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\.(pdf|jpe?g|png|heic|webp)$/i, '').replace(/\s*\(\d+\)$/, '').replace(/[^a-z0-9]+/g, '');
  const uygun = f => /^(application\/pdf|image\/)/.test(f.type || '') || /\.(pdf|jpe?g|png|heic|webp)$/i.test(f.name);
  document.addEventListener('change', async e => {
    if (e.target.id !== 'dosyalar') return;
    const fs = Array.from(e.target.files || []); if (!fs.length) return;
    const tum = Object.values(belgeListe()).flat(); let ok = 0; const bos = [];
    for (const f of fs) {
      const x = tum.find(y => y.boyut && y.boyut === f.size) || tum.find(y => y.dosya && norm(y.dosya) === norm(f.name));
      if (!x || !uygun(f) || f.size > 40 * 1024 * 1024) { bos.push(f.name); continue; }
      try { await bKoy(did(x.url), { blob: f, ad: f.name, tip: f.type || (/\.pdf$/i.test(f.name) ? 'application/pdf' : 'image/jpeg'), t: Date.now() }); ok++; } catch (er) { bos.push(f.name); }
    }
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { /* yok */ });
    await yerelOku(); yeniden(SY.belge);
    flash(`${ok} belge telefona kaydedildi.${bos.length ? ` ${bos.length} dosya eşleşmedi; onları belgenin yanındaki Kaydet ile ekle.` : ''}`);
  });
  document.addEventListener('change', e => {
    if (e.target.id !== 'dosya' || !secilecek) return;
    const f = e.target.files && e.target.files[0]; if (!f) return;
    if (f.size > 40 * 1024 * 1024) { flash('Dosya çok büyük (40 MB üstü).'); return; }
    if (!/^(application\/pdf|image\/)/.test(f.type || '') && !/\.(pdf|jpe?g|png|heic|webp)$/i.test(f.name)) { flash('PDF ya da fotoğraf seç.'); return; }
    const k = secilecek; secilecek = '';
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { /* yok */ });
    bKoy(k, { blob: f, ad: f.name, tip: f.type || (/\.pdf$/i.test(f.name) ? 'application/pdf' : 'image/jpeg'), t: Date.now() }).then(yerelOku).then(() => { yeniden(SY.belge); flash('Telefona kaydedildi; artık internetsiz açılır.'); }, () => flash('Kaydedilemedi; telefonda yer olmayabilir.'));
  });
  let acikUrl = '';
  function belgeAc(k, ad) {
    bAl(k).then(v => {
      if (!v) { flash('Bu telefonda kayıt yok.'); return; }
      if (acikUrl) URL.revokeObjectURL(acikUrl);
      const blob = v.blob.type ? v.blob : new Blob([v.blob], { type: v.tip }); acikUrl = URL.createObjectURL(blob);
      const d = document.createElement('div'); d.className = 'tk bg'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', ad || 'Belge');
      d.innerHTML = `<div class="bg-in"><div class="row"><h3>${esc(ad || '')}</h3><button class="yen koyu" data-act="kapat" aria-label="Kapat">✕</button></div>${/^image\//.test(v.tip) ? `<img src="${acikUrl}" alt="${esc(ad || '')}">` : `<p class="mut">PDF · ${esc(v.ad || '')}</p>`}<a class="btn genis" href="${acikUrl}" target="_blank" rel="noopener">Tam ekran aç</a>${navigator.canShare && navigator.canShare({ files: [new File([blob], v.ad || 'belge', { type: v.tip })] }) ? '<button class="btn genis ikinci" data-act="paylas">Paylaş / Dosyalar\'a kaydet</button>' : ''}</div>`;
      d.querySelector('[data-act="paylas"]') && d.querySelector('[data-act="paylas"]').addEventListener('click', () => navigator.share({ files: [new File([blob], v.ad || 'belge', { type: v.tip })] }).catch(() => { /* vazgeçildi */ }));
      document.body.appendChild(d);
    }, () => flash('Belge açılamadı.'));
  }
  app.addEventListener('submit', e => { e.preventDefault(); kodKur(e.target.elements.l ? e.target.elements.l.value.trim() : ''); });
  function kodKur(metin) {
    const k = linktenKod(metin);
    if (!k) { flash('Bu link tanınmadı; WhatsApp\'taki aile linkini olduğu gibi kopyala.'); return; }
    kod = k; try { localStorage.setItem(KOD, k); } catch (x) { /* yok */ }
    yukle();
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && kod && Date.now() - son > 60000) yukle(); });
  addEventListener('resize', () => { const pg = $('pager'); if (pg) pg.scrollLeft = aktif * pg.clientWidth; });

  /* ---------- açılış ---------- */
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { /* yok */ });
  if (!kod) kurulum('');
  else yukle();
})();
