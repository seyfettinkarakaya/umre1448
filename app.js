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
    kitap: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>',
    yasak: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',
    bilgi: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    yildiz: '<path d="M12 3l2.6 5.5 6 .8-4.4 4.2 1.1 6L12 16.6 6.7 19.5l1.1-6L3.4 9.3l6-.8z"/>',
    yenile: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>'
  };
  const ikon = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IK[k]}</svg>`;
  const SEKME = [['ozet', 'Özet'], ['ibadet', 'İbadet'], ['belge', 'Belgeler'], ['plan', 'Program'], ['yol', 'Yolculuk'], ['hesap', 'Hesap']];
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
  let ibSek = 'rehber', tavafSay = 0, sayTur = 0, quizI = 0, quizP = 0, quizCevap = -1;
  const rozet = (() => { try { return JSON.parse(localStorage.getItem('umre1448.rozet') || '[]'); } catch (e) { return []; } })();
  const CIZIM = {
    tavaf: n => `<svg class="cz" viewBox="0 0 360 300" role="img" aria-label="Tavaf: Kâbe solda kalacak şekilde 7 tur">
<defs><marker id="ok1" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#0b5a41"/></marker></defs>
<ellipse cx="180" cy="150" rx="160" ry="134" fill="#f3efe6" stroke="#e2dccf"/>
<path d="M290 52 A130 112 0 1 0 312 120" fill="none" stroke="#0b5a41" stroke-width="3" stroke-dasharray="7 6" marker-end="url(#ok1)"/>
<path d="M118 112 Q70 150 118 188" fill="none" stroke="#c9bfa9" stroke-width="7" stroke-linecap="round"/>
<rect x="128" y="102" width="96" height="96" rx="3" fill="#161616"/><rect x="128" y="124" width="96" height="9" fill="#d9b25f"/>
<rect x="188" y="102" width="14" height="5" fill="#d9b25f"/>
<circle cx="224" cy="102" r="8" fill="#0b5a41" stroke="#fff" stroke-width="2"/><circle cx="224" cy="198" r="6" fill="#9a6c12" stroke="#fff" stroke-width="2"/>
<path d="M205 64 q8 -10 16 0 v12 h-16z" fill="#d9b25f"/>
<line x1="224" y1="102" x2="352" y2="40" stroke="#0b5a41" stroke-width="2"/>
<text x="350" y="32" text-anchor="end" class="czb">Başlangıç: Hacerü'l-Esved</text>
<text x="213" y="58" text-anchor="middle" class="czt">Makam-ı İbrahim</text>
<text x="195" y="95" text-anchor="middle" class="czt">Kapı</text>
<text x="58" y="154" text-anchor="middle" class="czt">Hicr</text>
<text x="238" y="226" class="czt">Rükn-i Yemânî</text>
<text x="176" y="160" text-anchor="middle" fill="#fff" class="czt">Kâbe</text>
${n !== undefined ? `<circle class="hac" cx="${180 + Math.cos(-0.7 - n * 0.9) * 140}" cy="${150 + Math.sin(-0.7 - n * 0.9) * 120}" r="10" fill="#e9c46a" stroke="#0b5a41" stroke-width="3"/>` : ''}
</svg>`,
    say: () => `<svg class="cz" viewBox="0 0 360 170" role="img" aria-label="Sa'y: Safa'dan Merve'ye 7 şavt">
<rect x="20" y="60" width="320" height="50" rx="10" fill="#f3efe6" stroke="#e2dccf"/>
<rect x="140" y="60" width="80" height="50" fill="#d8efe3"/><line x1="140" y1="56" x2="140" y2="114" stroke="#1f9d62" stroke-width="5"/><line x1="220" y1="56" x2="220" y2="114" stroke="#1f9d62" stroke-width="5"/>
<path d="M10 120 Q30 70 60 120Z" fill="#c9b48e"/><path d="M300 120 Q330 76 352 120Z" fill="#c9b48e"/>
<text x="38" y="140" text-anchor="middle" class="czb">Safa</text><text x="325" y="140" text-anchor="middle" class="czb">Merve</text>
<text x="180" y="50" text-anchor="middle" class="czt">Yeşil ışıklar: erkekler hafifçe koşar</text>
${[1, 2, 3, 4, 5, 6, 7].map(i => `<text x="${i % 2 ? 300 : 60}" y="${82 + ((i - 1) >> 1) * 8}" text-anchor="middle" class="czs">${i}</text>`).join('')}
<path d="M70 78 H290" stroke="#0b5a41" stroke-width="2.5" marker-end="url(#ok2)"/><path d="M290 96 H70" stroke="#9a6c12" stroke-width="2.5" marker-end="url(#ok3)"/>
<defs><marker id="ok2" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#0b5a41"/></marker><marker id="ok3" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#9a6c12"/></marker></defs>
<text x="180" y="162" text-anchor="middle" class="czt">Safa → Merve = 1 · Merve → Safa = 2 … 7. şavt Merve'de biter</text>
</svg>`
  };

  function duaKart(k, kucuk) {
    const d = (window.IBADET.dualar || {})[k]; if (!d) return '';
    return `<article class="card dua${kucuk ? ' kc' : ''}"><div class="pad"><div class="row"><div><small class="eb">${esc(d.ne)}</small><h3>${esc(d.ad)}</h3></div><button class="dinle" data-act="seslen" data-k="${esc(k)}" aria-label="Okunuşu sesli oku">${ikon('ses')}</button></div>
<p class="ar" lang="ar" dir="rtl">${esc(d.ar)}</p><p class="okn">${esc(d.ok)}</p><p class="mea">${esc(d.tr)}</p><p class="kay">${ikon('kitap')}${esc(d.kay)}</p></div></article>`;
  }

  function ibadet() {
    const IB = window.IBADET || { adimlar: [], dualar: {}, kurallar: {}, hikayeler: [], quiz: [], rozetler: [] };
    const SEK = [['rehber', 'Adım adım'], ['dua', 'Dualar'], ['kural', 'Kurallar'], ['hikaye', 'Hikâyeler'], ['cocuk', 'Çocuklar']];
    const seg = `<div class="seg ib" role="tablist">${SEK.map(s => `<button data-act="isek" data-s="${s[0]}" role="tab" aria-selected="${ibSek === s[0]}">${s[1]}</button>`).join('')}</div>`;
    let g = '';
    if (ibSek === 'rehber') {
      g = `<div class="ibh"><img src="gorseller/kabe.svg" alt=""><div><p>Umre 6 adımda</p><small>İhram › Telbiye › Tavaf › Namaz ve zemzem › Sa'y › Tıraş</small></div></div>
<ol class="adim">${IB.adimlar.map(a => `<li><details${a.no === 3 ? ' open' : ''}><summary><span class="an">${a.no}</span><span class="at2"><b>${esc(a.ad)}</b><small>${esc(a.yer)}</small></span></summary>
<div class="ai"><p class="ao">${esc(a.ozet)}</p>${a.cizim ? CIZIM[a.cizim]() : ''}<ul class="bul">${lis(a.madde)}</ul>${(a.dua || []).map(k => duaKart(k, true)).join('')}</div></details></li>`).join('')}</ol>`;
    } else if (ibSek === 'dua') {
      g = Object.keys(IB.dualar).map(k => duaKart(k)).join('') + '<p class="mut sm">Okunuş, Türkçe harflerle yaklaşık telaffuzdur. Mümkünse Arapçasından ya da bir hocadan dinleyerek öğren.</p>';
    } else if (ibSek === 'kural') {
      const K = IB.kurallar, blok = (b, l, c) => `<section class="card pad kb ${c}"><h3>${b}</h3><ul>${lis(l)}</ul></section>`;
      g = `${blok('Farzlar', K.farz, 'fz')}${blok('Vacipler', K.vacip, 'vc')}${blok('Sünnetler', K.sunnet, 'sn')}
<section class="card pad"><h3>İhram yasakları</h3><ul class="yas">${(K.yasak || []).map(y => `<li><span class="yi">${ikon('yasak')}</span><span>${esc(y[0])}</span></li>`).join('')}</ul><p class="kilit uyari">${ikon('bilgi')}<span>${esc(K.not)}</span></p></section>
<p class="kay">${ikon('kitap')}Hanefî mezhebine göre; Diyanet İşleri Başkanlığı, Hac İlmihali</p>`;
    } else if (ibSek === 'hikaye') {
      g = IB.hikayeler.map(h => `<article class="card hk"><img class="ban" src="gorseller/${esc(h.img)}.svg" alt="" loading="lazy"><div class="pad"><small class="eb">${esc(h.yer)}</small><h3>${esc(h.ad)}</h3><p class="cz-c">${ikon('yildiz')}<span>${esc(h.cocuk)}</span></p><p>${esc(h.metin)}</p><p class="kay">${ikon('kitap')}${esc(h.kay)}</p></div></article>`).join('');
    } else {
      const q = IB.quiz[quizI];
      g = `<section class="card pad oyun"><div class="row"><h3>Tavaf oyunu</h3><span class="say${tavafSay >= 7 ? ' tam' : ''}">${tavafSay}/7</span></div><p class="sm">Kâbe'ye her dokunuşta bir tur at. Kâbe hep solunda kalsın!</p>
<button class="tvf" data-act="tavaf" aria-label="Bir tur at">${CIZIM.tavaf(tavafSay)}</button>${tavafSay >= 7 ? '<p class="tebrik">🎉 Maşallah! Tavafı tamamladın. Şimdi iki rekât namaz ve zemzem!</p><button class="lnk" data-act="tsifir">Yeniden başla</button>' : ''}</section>
<section class="card pad oyun"><div class="row"><h3>Sa'y oyunu</h3><span class="say${sayTur >= 7 ? ' tam' : ''}">${sayTur}/7</span></div><div class="syol"><span>Safa</span><button class="sy-b" data-act="say" aria-label="Bir şavt yürü"><i style="left:${sayTur % 2 ? 82 : 4}%">🚶</i></button><span>Merve</span></div>${sayTur >= 7 ? '<p class="tebrik">🎉 Merve\'de bitirdin! Tıpkı Hz. Hacer gibi yedi kez yürüdün.</p><button class="lnk" data-act="ssifir">Yeniden başla</button>' : '<p class="sm mut">Yürüyen adama dokun.</p>'}</section>
<section class="card pad oyun"><div class="row"><h3>Bil bakalım</h3><span class="say tam">${quizP} puan</span></div>${q ? `<p class="qs">${esc(q.s)}</p><div class="qc">${q.c.map((c, i) => `<button data-act="quiz" data-i="${i}" class="${quizCevap < 0 ? '' : i === q.d ? 'dogru' : i === quizCevap ? 'yanlis' : ''}"${quizCevap >= 0 ? ' disabled' : ''}>${esc(c)}</button>`).join('')}</div>${quizCevap >= 0 ? `<button class="btn genis" data-act="qsonraki">${quizI + 1 < IB.quiz.length ? 'Sonraki soru' : 'Bitir'}</button>` : ''}` : `<p class="tebrik">🎉 ${quizP}/${IB.quiz.length} doğru! Aferin.</p><button class="lnk" data-act="qsifir">Yeniden oyna</button>`}</section>
<section class="card pad oyun"><h3>Rozet defterim</h3><p class="sm">Bir yeri gezince rozetine dokun ve topla.</p><div class="rz">${IB.rozetler.map(r => `<button data-act="rozet" data-k="${r[0]}" class="${rozet.includes(r[0]) ? 'var' : ''}"><img src="gorseller/${r[0] === 'tavaf' || r[0] === 'say' ? 'kabe' : r[0]}.svg" alt=""><span>${esc(r[1])}</span>${rozet.includes(r[0]) ? `<em>${ikon('tik')}</em>` : ''}</button>`).join('')}</div><p class="sm mut">${rozet.length}/${IB.rozetler.length} rozet</p></section>`;
    }
    return sayfa('ibadet', 'İbadet', `${seg}${g}`);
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
<div class="st"><div><small>Kişi başı</small><b>${tl(B.tahTop / kisi)}</b></div><div><small>Kalan ödeme</small><b>${tl(B.tahTop - B.gerTop)}</b></div></div></section>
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
    app.innerHTML = `<main class="pager" id="pager">${ozet()}${ibadet()}${belgeler()}${program()}${yolculuk()}${hesap()}</main>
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
    if (a && a.dataset.act === 'tavaf') { if (tavafSay < 7) tavafSay++; yeniden(SY.ibadet); if (navigator.vibrate) navigator.vibrate(tavafSay >= 7 ? [60, 40, 120] : 20); }
    if (a && a.dataset.act === 'tsifir') { tavafSay = 0; yeniden(SY.ibadet); }
    if (a && a.dataset.act === 'say') { if (sayTur < 7) sayTur++; yeniden(SY.ibadet); }
    if (a && a.dataset.act === 'ssifir') { sayTur = 0; yeniden(SY.ibadet); }
    if (a && a.dataset.act === 'quiz' && quizCevap < 0) { quizCevap = Number(a.dataset.i); if (quizCevap === window.IBADET.quiz[quizI].d) quizP++; yeniden(SY.ibadet); }
    if (a && a.dataset.act === 'qsonraki') { quizI++; quizCevap = -1; yeniden(SY.ibadet); }
    if (a && a.dataset.act === 'qsifir') { quizI = 0; quizP = 0; quizCevap = -1; yeniden(SY.ibadet); }
    if (a && a.dataset.act === 'rozet') { const k = a.dataset.k, i = rozet.indexOf(k); if (i < 0) rozet.push(k); else rozet.splice(i, 1); try { localStorage.setItem('umre1448.rozet', JSON.stringify(rozet)); } catch (x) { /* yok */ } yeniden(SY.ibadet); }
    if (a && a.dataset.act === 'seslen') { const d = window.IBADET.dualar[a.dataset.k]; if (d && 'speechSynthesis' in window) { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(d.ar); u.lang = 'ar-SA'; u.rate = 0.8; speechSynthesis.speak(u); } else flash('Bu telefonda sesli okuma yok.'); }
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
