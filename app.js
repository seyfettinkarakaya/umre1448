/* Umre 1448 — aile yolculuk uygulaması (yalnız okuma).
 * Kabuk ve veri GitHub Pages'te durur. Veri (veri.enc.json) aile koduyla şifrelidir: PBKDF2-SHA256 ile
 * AES-GCM anahtarı türetilir; kod depoda yoktur, aile linkinin #k=… kısmıyla gelir ve sunucuya hiç gitmez.
 * Pasaport ve belgeler uygulamadan geçmez: yalnız Drive linkleri gösterilir, erişimi Drive paylaşımı belirler.
 * Veriyi Claude günceller (araclar/sifrele.mjs ile şifreleyip yükler). */
(function () {
  'use strict';
  const KOD = 'umre1448.kod', ONB = 'umre1448.sifreli';
  const $ = id => document.getElementById(id);
  const app = $('app'), toast = $('toast');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const link = u => /^https:\/\//.test(u || '') ? esc(u) : '#';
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
  const NAV = [['duyuru', 'Duyurular'], ['plan', 'Program'], ['ucus', 'Uçuşlar'], ['otel', 'Oteller'], ['belge', 'Belgeler'], ['yapilacak', 'Yapılacaklar'], ['hesap', 'Hesap']];

  let kod = kodOku(), V = null, canli = false, ft = null, son = 0;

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

  async function yukle() {
    son = Date.now();
    let metin = null;
    try {
      const r = await fetch('veri.enc.json?t=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) throw new Error(r.status);
      metin = await r.text(); canli = true;
    } catch (e) {
      canli = false;
      try { metin = localStorage.getItem(ONB); } catch (x) { metin = null; }
      if (!metin) { app.innerHTML = `<div class="wrap kur"><h2>Veri alınamadı</h2><p>İnternet bağlantını kontrol edip tekrar dene.</p><p><button class="btn" data-act="yenile">Tekrar dene</button></p></div>`; return; }
    }
    try { V = await coz(kod, JSON.parse(metin)); }
    catch (e) { kod = ''; try { localStorage.removeItem(KOD); } catch (x) { /* yok */ } return kurulum('Aile kodu çalışmadı. WhatsApp grubundaki güncel linki aç.'); }
    if (canli) { try { localStorage.setItem(ONB, metin); } catch (e) { /* dolu */ } }
    ciz();
    if (!canli) flash('İnternet yok; cihazdaki son kayıt gösteriliyor.');
  }

  /* ---------- çizim ---------- */
  const bolum = (id, h, govde, ek) => `<section id="${id}" class="sec"><div class="wrap"><div class="sh"><h2>${h}</h2>${ek || ''}</div>${govde}</div></section>`;
  const cip = st => st === 'ok' ? '<span class="chip ok">Alındı</span>' : '<span class="chip todo">Alınmadı</span>';
  const kopya = (v, l) => `<button class="code" data-copy="${esc(v)}" aria-label="${esc(l)} ${esc(v)}, kopyala">${esc(v)}</button>`;
  const lis = a => (a || []).map(x => `<li>${esc(x)}</li>`).join('');

  function bas() {
    const I = V.info, t = bugun(), son = I.days[I.days.length - 1].d, gun = I.days.find(x => x.d === t);
    let buyuk, alt;
    if (gun) { buyuk = gun.t; alt = 'Bugün · ' + SEHIR[gun.c]; }
    else if (t > son) { buyuk = 'Allah kabul etsin'; alt = 'Hayırlı yolculuklar'; }
    else { buyuk = Math.max(0, Math.ceil((new Date(I.dep) - new Date()) / 864e5)) + ' gün'; alt = 'yola çıkışa · ' + I.depText; }
    const acik = V.todos.filter(x => !x.done).length, n = V.notes[0];
    return `<header class="top"><div class="wrap"><p class="kick"><span>${esc(I.dates)}</span></p><h1>Umre 1448</h1><p class="route">${esc(I.route)}</p>
<div class="count"><b>${esc(buyuk)}</b><span>${esc(alt)}</span></div>
<div class="pills"><a href="#yapilacak">${acik} iş açık</a>${n ? `<a href="#duyuru">Son duyuru ${esc(fd(n.d))}</a>` : ''}<button data-act="yenile">Yenile</button></div>
<p class="durum">${canli ? 'Güncel' : 'Çevrimdışı kayıt'} · son güncelleme ${esc(saat(V.up))}</p></div></header>
<nav class="nav" aria-label="Bölümler"><div class="scroll">${NAV.map(x => `<a href="#${x[0]}">${x[1]}</a>`).join('')}</div></nav>`;
  }

  function duyurular() {
    return bolum('duyuru', 'Duyurular', `<ul class="notes">${V.notes.map(n => `<li><time>${esc(fd(n.d))}</time><p>${esc(n.t)}</p></li>`).join('') || '<li class="mut">Henüz duyuru yok.</li>'}</ul>`);
  }

  function program() {
    const t = bugun();
    return bolum('plan', 'Gün gün program', `<ol class="days">${V.info.days.map(x => {
      const p = x.d.split('-').map(Number), b = x.d === t;
      return `<li class="day ${esc(x.c)}${b ? ' now' : ''}"><div class="dd"><b>${p[2]}</b><span>${AY[p[1] - 1].slice(0, 3)}</span><small>${esc(GUN[x.n] || x.n)}</small></div><div><p class="city"><i></i>${esc(SEHIR[x.c] || '')}${b ? ' · bugün' : ''}</p><h3>${esc(x.t)}</h3><ul>${lis(x.i)}</ul></div></li>`;
    }).join('')}</ol>`);
  }

  function ucuslar() {
    return bolum('ucus', 'Uçuşlar', V.info.flights.map(f => `<article class="card"><div class="row"><h3>${esc(f.dir)} · ${esc(f.date)}</h3>${cip(f.status)}</div>
<div class="leg"><div><b>${esc(f.ft)}</b><span>${esc(f.fc)} · ${esc(f.from)}</span></div><div class="ln"><small>${esc(f.dur)}</small></div><div class="r"><b>${esc(f.tt)}</b><span>${esc(f.tc)} · ${esc(f.to)}</span></div></div>
${f.plus ? `<p class="mut">${esc(f.plus)}</p>` : ''}<dl><dt>Uçuş</dt><dd>${esc(f.no)}</dd>${f.pnr ? `<dt>PNR</dt><dd>${kopya(f.pnr, 'PNR')}</dd>` : ''}${f.cls ? `<dt>Sınıf</dt><dd>${esc(f.cls)}</dd>` : ''}</dl><ul class="bul">${lis(f.notes)}</ul></article>`).join(''));
  }

  function oteller() {
    return bolum('otel', 'Oteller', V.info.hotels.map(h => `<article class="card ${h.city === 'Mekke' ? 'mek' : 'med'}"><div class="row"><h3>${esc(h.name)}</h3>${cip(h.status)}</div><p class="mut">${esc(h.city)} · ${esc(h.span)}</p>
<div class="rooms">${h.rooms.map(r => `<div class="room"><p class="who">${esc(r.who)}</p><p><b>${esc(r.dates)}</b></p><p>${esc(r.room)}</p><p class="mut">${esc(r.bf)}${r.cancel ? ' · ' + esc(r.cancel) : ''}</p>${r.rez ? `<p>Rez. no ${kopya(r.rez, 'Rezervasyon numarası')}</p>` : ''}<p class="pr">${tl(r.price)}${h.status === 'ok' ? ' · ödendi' : ' · plan'}</p></div>`).join('')}</div>
<ul class="bul">${lis(h.facts)}</ul><p class="links">${h.map ? `<a href="${link(h.map)}" target="_blank" rel="noopener">Haritada aç</a>` : ''}${h.tel ? `<a href="tel:${esc(h.tel.replace(/\s/g, ''))}">Otel: ${esc(h.tel)}</a>` : ''}</p></article>`).join(''));
  }

  function belgeler() {
    const g = Array.isArray(V.belgeler) ? V.belgeler : [];
    return bolum('belge', 'Belgeler', `<p class="mut">Belgeler Seyfettin'in Drive'ında duruyor. Açmak için Google hesabınla belgeye erişimin olmalı.</p>
${g.map(k => `<h3 class="bh">${esc(k.ad)}</h3><ul class="docs">${(k.dosyalar || []).map(x => `<li><a href="${link(x.url)}" target="_blank" rel="noopener">${esc(x.ad)}</a></li>`).join('') || '<li class="mut">Henüz belge yok.</li>'}</ul>`).join('') || '<p class="mut">Henüz belge yok.</p>'}`);
  }

  function isler() {
    const l = V.todos.slice().sort((a, b) => a.done - b.done).map(t => `<li class="${t.done ? 'done' : ''}"><label><input type="checkbox" disabled${t.done ? ' checked' : ''}><span>${esc(t.t)}</span></label><span class="who">${esc(WHO[t.w] || '')}${t.due ? ' · son gün ' + esc(fd(t.due)) : ''}</span></li>`).join('');
    const acik = V.todos.filter(t => !t.done).length;
    return bolum('yapilacak', 'Yapılacaklar', `<ul class="todo">${l || '<li class="mut">Liste boş.</li>'}</ul>`, `<span class="mut">${acik} açık · ${V.todos.length - acik} bitti</span>`);
  }

  function hesap() {
    const od = { S: 0, M: 0 }, pay = { S: 0, M: 0 }; let top = 0;
    V.exp.forEach(e => { od[e.by] = (od[e.by] || 0) + e.a; const p = PAY[e.sp] || PAY.kisi; pay.S += e.a * p[0]; pay.M += e.a * p[1]; top += e.a; });
    const f = od.S - pay.S, denk = Math.abs(f) < 1;
    const kim = denk ? 'Hesap denk' : (f > 0 ? 'Mehmet abi ailesinden Seyfettin ailesine' : 'Seyfettin ailesinden Mehmet abi ailesine');
    const aile = k => `<div class="card"><p class="who">${FAM[k]} · ${V.info.people[k].length} kişi</p><p>Ödediği <b>${tl(od[k])}</b></p><p>Payına düşen <b>${tl(pay[k])}</b></p><div class="bar"><i data-w="${top ? Math.round(pay[k] / top * 100) : 0}"></i></div></div>`;
    const l = V.exp.map(e => `<li><span>${esc(e.t)}</span><span class="n">${tl(e.a)}</span><span class="m"><span>${esc(fd(e.d))}</span><span>${esc(FAM[e.by] || '')} ödedi</span><span>${esc(SPL[e.sp] || '')}</span></span></li>`).join('');
    return bolum('hesap', 'Harcama ve hesaplaşma', `<div class="bal"><p>${esc(kim)}</p><b>${denk ? '0 TL' : tl(Math.abs(f))}</b><p>Ortak harcamalar ${tl(top)}. Uçak ve ortak oda kişi başına (4 kişi / 2 kişi) bölünür, her aile kendi odasını öder.</p></div>
<div class="fams">${aile('S')}${aile('M')}</div><ul class="exps">${l || '<li class="mut">Henüz harcama yok.</li>'}</ul>`);
  }

  function ciz() {
    app.innerHTML = bas() + duyurular() + program() + ucuslar() + oteller() + belgeler() + isler() + hesap() +
      '<footer class="wrap foot"><p>Bu uygulamayı Seyfettin günceller. İnternet yokken cihazdaki son kayıt açılır.</p></footer>';
    app.querySelectorAll('[data-w]').forEach(el => { el.style.width = el.dataset.w + '%'; });
    if (location.hash && /^#[a-z]+$/.test(location.hash)) { const el = $(location.hash.slice(1)); if (el) el.scrollIntoView(); }
  }

  function kurulum(not) {
    app.innerHTML = `<header class="top"><div class="wrap"><p class="kick">17–27 Ocak 2027</p><h1>Umre 1448</h1><p class="route">Aile yolculuk uygulaması</p></div></header>
<div class="wrap kur">${not ? `<p><b>${esc(not)}</b></p>` : ''}<p>Bu uygulama, WhatsApp grubunda paylaşılan aile linkiyle açılır. Linke dokunman yeter; ya da linki aşağıya yapıştır.</p>
<p><button class="btn" data-act="pano">Kopyaladığım linki kullan</button></p>
<form class="add" data-form="kur"><label for="k-l">ya da linki buraya yapıştır</label><input id="k-l" name="l" autocomplete="off" autocapitalize="off" spellcheck="false" required><button>Aç</button></form>
<p class="mut">iPhone'da ana ekrana eklenen uygulama Safari'den ayrı çalışır; ilk açılışta WhatsApp'taki linki uzun basıp kopyalaman ve buradaki düğmeye basman yeter.</p></div>`;
  }

  /* ---------- olaylar ---------- */
  app.addEventListener('click', e => {
    const c = e.target.closest('[data-copy]');
    if (c) { const v = c.dataset.copy; Promise.resolve().then(() => navigator.clipboard.writeText(v)).then(() => flash('Kopyalandı: ' + v), () => flash('Kopyalanamadı')); return; }
    const a = e.target.closest('[data-act]');
    if (a && a.dataset.act === 'yenile') yukle();
    if (a && a.dataset.act === 'pano') Promise.resolve().then(() => navigator.clipboard.readText()).then(t => kodKur(t), () => flash('Pano okunamadı; linki kutuya yapıştır.'));
  });
  app.addEventListener('submit', e => {
    e.preventDefault();
    kodKur(e.target.elements.l ? e.target.elements.l.value.trim() : '');
  });
  function kodKur(metin) {
    const k = linktenKod(metin);
    if (!k) { flash('Bu link tanınmadı; WhatsApp\'taki aile linkini olduğu gibi kopyala.'); return; }
    kod = k; try { localStorage.setItem(KOD, k); } catch (x) { /* yok */ }
    yukle();
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && kod && Date.now() - son > 60000) yukle(); });

  /* ---------- açılış ---------- */
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { /* yok */ });
  if (!kod) kurulum('');
  else yukle();
})();
