/* Umre 2027 — aile yolculuk uygulaması.
 * Kabuk GitHub Pages'te durur; veri, Apps Script (apps-script/Kod.gs) üzerinden Seyfettin'in Drive'ındaki
 * "umre2027-veri.json" dosyasından gelir. Depoda veri, adres ya da anahtar yoktur: aile linki (#u=…&k=…)
 * ilk açılışta bu cihaza kaydedilir. Düzenleme anahtarı (&w=…) yalnız Seyfettin'in linkinde vardır.
 * Pasaport ve belge dosyaları uygulamadan geçmez: yalnız Drive linkleri gösterilir, erişimi Drive paylaşımı belirler.
 * Belge klasörleri bilgi dosyasında (info.belgeKlasorleri) tanımlıdır. */
(function () {
  'use strict';
  const DEPO = 'umre27.ayar', ONB = 'umre27.veri';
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

  let ayar = ayarOku(), V = null, onbZaman = 0, canli = false, duzen = false, mesgul = false, bekleyen = false, plan = null, ft = null;

  function flash(m, kalsin) { toast.textContent = m; toast.hidden = !m; clearTimeout(ft); if (m && !kalsin) ft = setTimeout(() => { toast.hidden = true; }, 3000); }

  /* ---------- ayar: aile linkinden (#u=…&k=…[&w=…]) ya da cihazdan ---------- */
  function linktenAyar(metin) {
    const i = String(metin || '').indexOf('#'); if (i < 0) return null;
    const q = new URLSearchParams(String(metin).slice(i + 1)), u = q.get('u') || '', k = q.get('k') || '', w = q.get('w') || '';
    if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(u) || !/^[\w-]{6,64}$/.test(k)) return null;
    const a = { u: u, k: k }; if (/^[\w-]{16,128}$/.test(w)) a.w = w; return a;
  }
  function ayarOku() {
    const a = linktenAyar(location.href);
    if (a) { try { localStorage.setItem(DEPO, JSON.stringify(a)); } catch (e) { /* özel sekme */ } return a; }
    try { return JSON.parse(localStorage.getItem(DEPO) || 'null'); } catch (e) { return null; }
  }

  /* ---------- ağ ---------- */
  async function yukle() {
    try {
      const r = await fetch(ayar.u + '?k=' + encodeURIComponent(ayar.k) + '&t=' + Date.now(), { cache: 'no-store', redirect: 'follow', referrerPolicy: 'no-referrer' });
      const j = await r.json();
      if (!j.ok) {
        if (j.hata === 'kod') { try { localStorage.removeItem(DEPO); } catch (e) { /* yok */ } ayar = null; return kurulum('Aile kodu artık geçerli değil. Seyfettin\'den güncel linki iste.'); }
        throw new Error(j.hata || 'hata');
      }
      al(j.veri); canli = true; ciz();
    } catch (e) {
      canli = false;
      if (V) { ciz(); flash('İnternet yok; ' + saat(onbZaman) + ' tarihli kayıt gösteriliyor.'); }
      else app.innerHTML = `<div class="wrap kur"><h2>Veri alınamadı</h2><p>İnternet bağlantını kontrol edip tekrar dene.</p><p><button class="btn" data-act="yenile">Tekrar dene</button></p></div>`;
    }
  }
  function al(v) { V = v; onbZaman = Date.now(); try { localStorage.setItem(ONB, JSON.stringify({ t: onbZaman, v: v })); } catch (e) { /* dolu */ } }

  function planla() { clearTimeout(plan); plan = setTimeout(kaydet, 700); flash('Kaydediliyor…', true); }
  async function kaydet() {
    if (mesgul) { bekleyen = true; return; }
    mesgul = true; bekleyen = false;
    const govde = JSON.stringify({ w: ayar.w, rev: V.rev, d: { todos: V.todos, exp: V.exp, notes: V.notes } });
    try {
      const r = await fetch(ayar.u, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: govde, cache: 'no-store', redirect: 'follow', referrerPolicy: 'no-referrer' });
      const j = await r.json();
      if (j.ok) { V.rev = j.veri.rev; V.up = j.veri.up; V.info = j.veri.info; V.belgeler = j.veri.belgeler; al(V); flash('Kaydedildi'); }
      else if (j.hata === 'cakisma') { al(j.veri); bekleyen = false; flash('Veri başka bir cihazdan değişmiş; son hali yüklendi. Değişikliğini tekrar yap.'); }
      else if (j.hata === 'yetki') { delete ayar.w; try { localStorage.setItem(DEPO, JSON.stringify(ayar)); } catch (e) { /* yok */ } duzen = false; bekleyen = false; flash('Düzenleme anahtarı geçersiz; değişiklik kaydedilmedi.'); }
      else flash('Kaydedilemedi: ' + (j.hata || 'bilinmeyen hata'));
    } catch (e) { flash('Kaydedilemedi; internet bağlantısını kontrol et.'); }
    mesgul = false; ciz();
    if (bekleyen) planla();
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
    return `<header class="top"><div class="wrap"><p class="kick"><span>${esc(I.dates)}</span></p><h1>Umre 2027</h1><p class="route">${esc(I.route)}</p>
<div class="count"><b>${esc(buyuk)}</b><span>${esc(alt)}</span></div>
<div class="pills"><a href="#yapilacak">${acik} iş açık</a>${n ? `<a href="#duyuru">Son duyuru ${esc(fd(n.d))}</a>` : ''}<button data-act="yenile">Yenile</button></div>
<p class="durum">${canli ? 'Güncel' : 'Çevrimdışı kayıt'} · son değişiklik ${esc(saat(V.up))}</p></div></header>
<nav class="nav" aria-label="Bölümler"><div class="scroll">${NAV.map(x => `<a href="#${x[0]}">${x[1]}</a>`).join('')}</div></nav>
${duzen ? '<div class="ed"><div class="wrap">Düzenleme açık. Değişiklikler herkesin gördüğü veriye kaydedilir.</div></div>' : ''}`;
  }

  function duyurular() {
    const l = V.notes.map(n => `<li><time>${esc(fd(n.d))}</time><p>${esc(n.t)}</p>${duzen ? `<button class="x" data-del="notes" data-id="${esc(n.id)}">Sil</button>` : ''}</li>`).join('');
    return bolum('duyuru', 'Duyurular', `<ul class="notes">${l || '<li class="mut">Henüz duyuru yok.</li>'}</ul>${duzen ? `<form class="add" data-form="note"><label for="n-t">Yeni duyuru</label><textarea id="n-t" name="t" rows="3" required></textarea><button>Duyuruyu ekle</button></form>` : ''}`);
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
    return bolum('belge', 'Belgeler', `<p class="mut">Belgeler Seyfettin'in Drive klasörlerinde duruyor. Açmak için Google hesabınla klasöre erişimin olmalı.</p>
${g.map(k => `<h3 class="bh">${esc(k.ad)}</h3><ul class="docs">${(k.dosyalar || []).map(x => `<li><a href="${link(x.url)}" target="_blank" rel="noopener">${esc(x.ad)}</a></li>`).join('') || '<li class="mut">Henüz belge yok.</li>'}</ul>${k.klasor ? `<p class="links"><a href="${link(k.klasor)}" target="_blank" rel="noopener">Klasörü Drive'da aç</a></p>` : ''}`).join('') || '<p class="mut">Henüz belge klasörü yok.</p>'}`);
  }

  function isler() {
    const l = V.todos.slice().sort((a, b) => a.done - b.done).map(t => `<li class="${t.done ? 'done' : ''}"><label><input type="checkbox" data-todo="${esc(t.id)}"${t.done ? ' checked' : ''}${duzen ? '' : ' disabled'}><span>${esc(t.t)}</span></label><span class="who">${esc(WHO[t.w] || '')}${t.due ? ' · son gün ' + esc(fd(t.due)) : ''}</span>${duzen ? `<button class="x" data-del="todos" data-id="${esc(t.id)}">Sil</button>` : ''}</li>`).join('');
    const acik = V.todos.filter(t => !t.done).length;
    return bolum('yapilacak', 'Yapılacaklar', `<ul class="todo">${l || '<li class="mut">Liste boş.</li>'}</ul>${duzen ? `<form class="add" data-form="todo"><label for="t-t">Yeni iş</label><input id="t-t" name="t" required>
<div class="two"><div><label for="t-w">Kimin işi</label><select id="t-w" name="w"><option value="S">Seyfettin</option><option value="M">Mehmet abi</option><option value="H">Herkes</option></select></div><div><label for="t-d">Son gün (isteğe bağlı)</label><input id="t-d" name="due" type="date"></div></div><button>İşi ekle</button></form>` : ''}`, `<span class="mut">${acik} açık · ${V.todos.length - acik} bitti</span>`);
  }

  function hesap() {
    const od = { S: 0, M: 0 }, pay = { S: 0, M: 0 }; let top = 0;
    V.exp.forEach(e => { od[e.by] = (od[e.by] || 0) + e.a; const p = PAY[e.sp] || PAY.kisi; pay.S += e.a * p[0]; pay.M += e.a * p[1]; top += e.a; });
    const f = od.S - pay.S, denk = Math.abs(f) < 1;
    const kim = denk ? 'Hesap denk' : (f > 0 ? 'Mehmet abi ailesinden Seyfettin ailesine' : 'Seyfettin ailesinden Mehmet abi ailesine');
    const aile = k => `<div class="card"><p class="who">${FAM[k]} · ${V.info.people[k].length} kişi</p><p>Ödediği <b>${tl(od[k])}</b></p><p>Payına düşen <b>${tl(pay[k])}</b></p><div class="bar"><i data-w="${top ? Math.round(pay[k] / top * 100) : 0}"></i></div></div>`;
    const l = V.exp.map(e => `<li><span>${esc(e.t)}</span><span class="n">${tl(e.a)}</span><span class="m"><span>${esc(fd(e.d))}</span><span>${esc(FAM[e.by] || '')} ödedi</span><span>${esc(SPL[e.sp] || '')}</span>${duzen ? `<button class="x" data-del="exp" data-id="${esc(e.id)}">Sil</button>` : ''}</span></li>`).join('');
    const form = duzen ? `<form class="add" data-form="exp"><label for="e-t">Yeni harcama</label><input id="e-t" name="t" placeholder="Ne için" required>
<div class="two"><div><label for="e-a">Tutar (TL)</label><input id="e-a" name="a" inputmode="decimal" placeholder="12.500" required></div><div><label for="e-d">Tarih</label><input id="e-d" name="d" type="date" value="${bugun()}"></div>
<div><label for="e-b">Kim ödedi</label><select id="e-b" name="by"><option value="S">Seyfettin ailesi</option><option value="M">Mehmet abi ailesi</option></select></div>
<div><label for="e-s">Nasıl bölünsün</label><select id="e-s" name="sp">${Object.keys(SPL).map(k => `<option value="${k}">${SPL[k]}</option>`).join('')}</select></div></div><button>Harcamayı ekle</button></form>` : '';
    return bolum('hesap', 'Harcama ve hesaplaşma', `<div class="bal"><p>${esc(kim)}</p><b>${denk ? '0 TL' : tl(Math.abs(f))}</b><p>Ortak harcamalar ${tl(top)}. Uçak ve ortak oda kişi başına (4 kişi / 2 kişi) bölünür, her aile kendi odasını öder.</p></div>
<div class="fams">${aile('S')}${aile('M')}</div><ul class="exps">${l || '<li class="mut">Henüz harcama yok.</li>'}</ul>${form}`);
  }

  function ayak() {
    return `<footer class="wrap foot"><p>Bu uygulamayı Seyfettin günceller. Bilgiler cihazda saklanır, internet yokken son kayıt açılır.</p>${ayar.w ? `<p><button class="btn alt" data-act="duzen">${duzen ? 'Düzenlemeyi kapat' : 'Düzenle'}</button></p>` : ''}</footer>`;
  }

  function ciz() {
    if (!V) return;
    app.innerHTML = bas() + duyurular() + program() + ucuslar() + oteller() + belgeler() + isler() + hesap() + ayak();
    app.querySelectorAll('[data-w]').forEach(el => { el.style.width = el.dataset.w + '%'; });
  }

  function kurulum(not) {
    app.innerHTML = `<header class="top"><div class="wrap"><p class="kick">17–27 Ocak 2027</p><h1>Umre 2027</h1><p class="route">Aile yolculuk uygulaması</p></div></header>
<div class="wrap kur">${not ? `<p><b>${esc(not)}</b></p>` : ''}<p>Bu uygulama, WhatsApp grubunda paylaşılan aile linkiyle açılır. Linke dokunman yeter; ya da linki aşağıya yapıştır.</p>
<form class="add" data-form="kur"><label for="k-l">Aile linki</label><input id="k-l" name="l" autocomplete="off" autocapitalize="off" spellcheck="false" required><button>Aç</button></form></div>`;
  }

  /* ---------- olaylar ---------- */
  const sayi = s => { s = String(s).replace(/\s|TL/gi, ''); if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ''); return parseFloat(s); };
  const kimlik = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  app.addEventListener('click', e => {
    const c = e.target.closest('[data-copy]');
    if (c) { const v = c.dataset.copy; Promise.resolve().then(() => navigator.clipboard.writeText(v)).then(() => flash('Kopyalandı: ' + v), () => flash('Kopyalanamadı')); return; }
    const a = e.target.closest('[data-act]');
    if (a && a.dataset.act === 'yenile') { yukle(); return; }
    if (a && a.dataset.act === 'duzen') { duzen = !duzen; ciz(); if (duzen) $('duyuru').scrollIntoView(); return; }
    const d = e.target.closest('[data-del]');
    if (d && duzen) { const k = d.dataset.del; V[k] = V[k].filter(x => x.id !== d.dataset.id); ciz(); planla(); }
  });
  app.addEventListener('change', e => {
    const t = e.target; if (!t.dataset.todo || !duzen) return;
    const it = V.todos.find(x => x.id === t.dataset.todo); if (it) { it.done = t.checked; ciz(); planla(); }
  });
  app.addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target, v = n => ((f.elements[n] && f.elements[n].value) || '').trim();
    if (f.dataset.form === 'kur') { const a = linktenAyar(v('l')); if (!a) { flash('Bu link tanınmadı; WhatsApp\'taki aile linkini olduğu gibi yapıştır.'); return; } ayar = a; try { localStorage.setItem(DEPO, JSON.stringify(a)); } catch (x) { /* yok */ } yukle(); return; }
    if (!duzen) return;
    if (f.dataset.form === 'note') { if (!v('t')) return; V.notes.unshift({ id: 'n' + kimlik(), d: bugun(), t: v('t') }); }
    else if (f.dataset.form === 'todo') { if (!v('t')) return; V.todos.push({ id: 't' + kimlik(), t: v('t'), w: v('w') || 'S', due: v('due'), done: false }); }
    else if (f.dataset.form === 'exp') { const a = sayi(v('a')); if (!v('t') || !(a > 0)) { flash('Açıklama ve tutar gerekli'); return; } V.exp.unshift({ id: 'e' + kimlik(), t: v('t'), a: Math.round(a * 100) / 100, by: v('by') || 'S', sp: v('sp') || 'kisi', d: v('d') || bugun() }); }
    else return;
    ciz(); planla();
  });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && ayar && !mesgul && !duzen && Date.now() - onbZaman > 60000) yukle(); });

  /* ---------- açılış ---------- */
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { /* yok */ });
  if (!ayar) kurulum('');
  else {
    try { const o = JSON.parse(localStorage.getItem(ONB) || 'null'); if (o && o.v) { V = o.v; onbZaman = o.t; ciz(); } } catch (e) { /* yok */ }
    yukle();
  }
})();
