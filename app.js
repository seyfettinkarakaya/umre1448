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
    yenile: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>'
  };
  const ikon = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IK[k]}</svg>`;
  const SEKME = [['ozet', 'Özet'], ['belge', 'Belgeler'], ['plan', 'Program'], ['yol', 'Yolculuk'], ['ziyaret', 'Ziyaret'], ['is', 'İşler'], ['hesap', 'Hesap']];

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
    ciz();
    if (!canli) flash('İnternet yok; cihazdaki son kayıt gösteriliyor.');
  }

  /* ---------- parçalar ---------- */
  const sayfa = (id, baslik, govde, ek) => `<section class="pane" id="p-${id}" aria-label="${baslik}"><div class="in"><div class="ph"><h2>${baslik}</h2>${ek ? `<span>${ek}</span>` : ''}</div>${govde}</div></section>`;
  const cip = st => st === 'ok' ? '<span class="chip ok">Alındı</span>' : st === 'kismen' ? '<span class="chip kis">Kısmen</span>' : '<span class="chip todo">Alınmadı</span>';
  const kopya = (v, l) => `<button class="code" data-copy="${esc(v)}" aria-label="${esc(l)} ${esc(v)}, kopyala">${esc(v)}</button>`;
  const lis = a => (a || []).map(x => `<li>${esc(x)}</li>`).join('');
  const sehirBugun = () => { const g = V.info.days.find(x => x.d === bugun()); return g ? g.c : (bugun() > V.info.days[V.info.days.length - 1].d ? 'mek' : 'med'); };

  function hesapla() {
    const od = { S: 0, M: 0 }, pay = { S: 0, M: 0 }; let top = 0;
    V.exp.forEach(e => { od[e.by] = (od[e.by] || 0) + e.a; const p = PAY[e.sp] || PAY.kisi; pay.S += e.a * p[0]; pay.M += e.a * p[1]; top += e.a; });
    return { od, pay, top, f: od.S - pay.S };
  }

  function ozet() {
    const I = V.info, t = bugun(), sonGun = I.days[I.days.length - 1].d, gun = I.days.find(x => x.d === t);
    let buyuk, alt;
    if (gun) { buyuk = gun.t; alt = 'Bugün · ' + SEHIR[gun.c]; }
    else if (t > sonGun) { buyuk = 'Allah kabul etsin'; alt = 'Hayırlı yolculuklar'; }
    else { buyuk = Math.max(0, Math.ceil((new Date(I.dep) - new Date()) / 864e5)) + ' gün'; alt = 'yola çıkışa · ' + I.depText; }
    const c = sehirBugun(), ucus = I.flights.find(f => f.status === 'ok') || I.flights[0];
    const otel = I.hotels.find(h => h.city === (c === 'mek' ? 'Mekke' : 'Medine')) || I.hotels[0];
    const acik = V.todos.filter(x => !x.done).length, h = hesapla();
    const notlar = V.notes.slice(0, 3).map(n => `<li><time>${esc(fd(n.d))}</time><p>${esc(n.t)}</p></li>`).join('');
    return `<section class="pane" id="p-ozet" aria-label="Özet"><div class="in">
<div class="hero"><img src="gorseller/${c === 'mek' ? 'kabe' : 'nebevi'}.svg" alt="">
<div class="ov"><div class="top"><div><p class="ttl">Umre 1448</p><p class="dt">${esc(I.dates)}</p></div><button class="yen" data-act="yenile" aria-label="Yenile">${ikon('yenile')}</button></div>
<div><p class="big">${esc(buyuk)}</p><p class="sub">${esc(alt)}</p></div></div></div>
<div class="tiles">
<button class="tile wide" data-git="1"><span class="ti">${ikon('belge')}</span><div><small>Resmi evraklar</small><b>Vize, bilet, otel, pasaport</b><span>${belgeSay()} belge · tek dokunuşla aç</span></div></button>
<button class="tile" data-git="3"><small>${esc(ucus.dir)} uçuşu</small><b>${esc(ucus.ft)} ${esc(ucus.fc)} → ${esc(ucus.tc)}</b><span>${esc(ucus.date)}</span></button>
<button class="tile" data-git="3"><small>Otel · ${esc(otel.city)}</small><b>${esc(otel.name)}</b><span>${esc(otel.span)}</span></button>
<button class="tile" data-git="5"><small>Yapılacaklar</small><b>${acik} iş açık</b><span>${V.todos.length - acik} iş bitti</span></button>
<button class="tile" data-git="6"><small>Bütçe</small><b>${tl(butce().tahTop)}</b><span>${tl(h.top)} ödendi</span></button>
</div>
<div class="card pad"><h3>Duyurular</h3><ul class="notes">${notlar || '<li class="mut">Henüz duyuru yok.</li>'}</ul></div>
<p class="durum">${canli ? 'Güncel' : 'Çevrimdışı kayıt'} · son güncelleme ${esc(saat(V.up))} · yana kaydır</p>
</div></section>`;
  }

  function belgeListe() {
    const out = { vize: [], ucak: [], otel: [], pasaport: [], diger: [] };
    (Array.isArray(V.belgeler) ? V.belgeler : []).forEach(g => (g.dosyalar || []).forEach(x => {
      const ad = String(x.ad || ''), p = ad.split(/\s+-\s+/);
      let tur = /pasaport/i.test(g.ad) ? 'pasaport' : /^vize/i.test(ad) ? 'vize' : /^(uçak|bilet)/i.test(ad) ? 'ucak' : /^otel/i.test(ad) ? 'otel' : 'diger';
      let bas = tur === 'pasaport' ? ad : p.length > 1 ? p.slice(1).join(' - ') : ad, alt = '';
      if (tur === 'otel') { const c = p[0].replace(/^otel\s*/i, ''), h = V.info.hotels.find(o => o.city === c); alt = h ? `${h.name} · ${c}` : c; bas = bas.charAt(0).toLocaleUpperCase('tr') + bas.slice(1); }
      if (tur === 'ucak') { alt = 'Uçak bileti'; }
      out[tur].push({ bas, alt, url: x.url });
    }));
    return out;
  }
  const belgeSay = () => { const b = belgeListe(); return Object.values(b).reduce((a, x) => a + x.length, 0); };

  function belgeler() {
    const B = belgeListe(), I = V.info, kisiler = I.people.S.concat(I.people.M);
    const satir = (x, ik) => `<li><a class="doc" href="${link(x.url)}" target="_blank" rel="noopener"><span class="di ${ik}">${ikon(ik)}</span><span class="dt"><b>${esc(x.bas)}</b>${x.alt ? `<small>${esc(x.alt)}</small>` : ''}</span><span class="ac">Aç</span></a></li>`;
    const yok = (bas, alt, ik) => `<li><div class="doc yok"><span class="di ${ik}">${ikon(ik)}</span><span class="dt"><b>${esc(bas)}</b><small>${esc(alt)}</small></span><span class="chip todo">Yok</span></div></li>`;
    const kisiBolum = (liste, ik, eksikMetin) => kisiler.map(k => { const x = liste.find(y => y.bas.toLocaleLowerCase('tr') === k.toLocaleLowerCase('tr')); return x ? satir(x, ik) : yok(k, eksikMetin, ik); }).join('') + liste.filter(y => !kisiler.some(k => k.toLocaleLowerCase('tr') === y.bas.toLocaleLowerCase('tr'))).map(x => satir(x, ik)).join('');
    const ucakEksik = I.flights.filter(f => f.status !== 'ok').map(f => yok(`${f.dir} · ${f.fc} → ${f.tc}`, `${f.date} · bilet henüz alınmadı`, 'yol')).join('');
    const otelEks = []; I.hotels.filter(h => h.status !== 'ok').forEach(h => h.rooms.filter(r => !r.rez).forEach(r => otelEks.push(yok(`${h.city} · ${r.who}`, `${h.name} · ${r.dates} · henüz rezerve edilmedi`, 'otel')))); const otelEksik = otelEks.join('');
    const bolum = (bas, say, top, ic) => `<section class="dsec"><div class="dsh"><h3>${bas}</h3><span>${say}/${top}</span></div><div class="card"><ul class="dlist">${ic}</ul></div></section>`;
    const n = B.vize.length, np = B.pasaport.length;
    const govde = `<p class="mut sm dnot">Belgeler Seyfettin'in Google Drive'ında. Açılmazsa Drive'a aynı Google hesabıyla girdiğinden emin ol ya da Seyfettin'den paylaşım iste. Havalimanı ve otel girişinde ekran görüntüsü yerine PDF'i açman daha güvenli.</p>
${bolum('Vizeler', n, kisiler.length, kisiBolum(B.vize, 'vize', 'Vize henüz çıkmadı'))}
${bolum('Uçak biletleri', B.ucak.length, B.ucak.length + I.flights.filter(f => f.status !== 'ok').length, B.ucak.map(x => satir(x, 'yol')).join('') + ucakEksik)}
${bolum('Otel rezervasyonları', B.otel.length, B.otel.length + otelEks.length, B.otel.map(x => satir(x, 'otel')).join('') + otelEksik)}
${bolum('Pasaportlar', np, kisiler.length, kisiBolum(B.pasaport, 'pasaport', 'Görsel henüz eklenmedi'))}
${B.diger.length ? bolum('Diğer', B.diger.length, B.diger.length, B.diger.map(x => satir(x, 'belge')).join('')) : ''}`;
    return sayfa('belge', 'Belgeler', govde, `${belgeSay()} belge`);
  }

  function program() {
    const t = bugun();
    return sayfa('plan', 'Program', `<ol class="days">${V.info.days.map(x => {
      const p = x.d.split('-').map(Number), b = x.d === t;
      return `<li class="day ${esc(x.c)}${b ? ' now' : ''}"${b ? ' id="bugun"' : ''}><div class="dd"><b>${p[2]}</b><span>${AY[p[1] - 1].slice(0, 3)}</span><small>${esc(GUN[x.n] || x.n)}</small></div><div><p class="city"><i></i>${esc(SEHIR[x.c] || '')}${b ? ' · BUGÜN' : ''}</p><h3>${esc(x.t)}</h3><ul>${lis(x.i)}</ul></div></li>`;
    }).join('')}</ol>`, V.info.dates.split(' · ')[0]);
  }

  function yolculuk() {
    const I = V.info;
    const ucus = I.flights.map(f => `<article class="card pad"><div class="row"><h3>${esc(f.dir)} · ${esc(f.date)}</h3>${cip(f.status)}</div>
<div class="leg"><div><b>${esc(f.ft)}</b><span>${esc(f.fc)} · ${esc(f.from)}</span></div><div class="ln"><small>${esc(f.dur)}</small></div><div class="r"><b>${esc(f.tt)}</b><span>${esc(f.tc)} · ${esc(f.to)}</span></div></div>
${f.plus ? `<p class="mut sm">${esc(f.plus)}</p>` : ''}<dl><dt>Uçuş</dt><dd>${esc(f.no)}</dd>${f.pnr ? `<dt>PNR</dt><dd>${kopya(f.pnr, 'PNR')}</dd>` : ''}${f.cls ? `<dt>Sınıf</dt><dd>${esc(f.cls)}</dd>` : ''}</dl><ul class="bul sm">${lis(f.notes)}</ul></article>`).join('');
    const otel = I.hotels.map(h => `<article class="card ${h.city === 'Mekke' ? 'mek' : 'med'}">${resim(h.img)}<div class="pad"><div class="row"><div><h3>${esc(h.name)}</h3><p class="mut sm">${esc(h.city)} · ${esc(h.span)}</p></div>${cip(h.status)}</div>
<div class="rooms">${h.rooms.map(r => `<div class="room"><p class="who">${esc(r.who)}</p><p><b>${esc(r.dates)}</b></p><p class="sm">${esc(r.room)}</p><p class="mut sm">${esc(r.bf)}${r.cancel ? ' · ' + esc(r.cancel) : ''}</p>${r.rez ? `<p class="sm">Rez. no ${kopya(r.rez, 'Rezervasyon numarası')}</p>` : ''}<p class="pr">${tl(r.price)}${h.status === 'ok' || r.rez ? ' · ödendi' : ' · plan'}</p></div>`).join('')}</div>
<ul class="bul sm">${lis(h.facts)}</ul><p class="links sm">${h.map ? `<a href="${link(h.map)}" target="_blank" rel="noopener">Haritada aç</a>` : ''}${h.tel ? `<a href="tel:${esc(h.tel.replace(/\s/g, ''))}">${esc(h.tel)}</a>` : ''}</p></div></article>`).join('');
    return sayfa('yol', 'Yolculuk', `<p class="sec-t">Uçuşlar</p>${ucus}<p class="sec-t">Oteller</p>${otel}`);
  }

  function ziyaret() {
    const z = Array.isArray(V.info.ziyaret) ? V.info.ziyaret : [];
    let onceki = '', html = '';
    z.forEach(y => {
      if (y.sehir !== onceki) { html += `<p class="sec-t">${esc(y.sehir)}</p>`; onceki = y.sehir; }
      html += `<article class="card zy ${y.sehir === 'Mekke' ? 'mek' : 'med'}">${resim(y.img)}<div class="pad"><h3>${esc(y.ad)}</h3><p class="meta">${esc(y.gun)}${y.mesafe ? ' · ' + esc(y.mesafe) : ''}</p><p class="sm">${esc(y.not)}</p></div></article>`;
    });
    return sayfa('ziyaret', 'Ziyaret yerleri', html || '<p class="mut">Henüz eklenmedi.</p>');
  }

  function isler() {
    const l = V.todos.slice().sort((a, b) => a.done - b.done).map(t => `<li class="${t.done ? 'done' : ''}"><span class="ck" aria-hidden="true"></span><div><p class="tx">${esc(t.t)}</p><p class="who">${esc(WHO[t.w] || '')}${t.due ? ' · son gün ' + esc(fd(t.due)) : ''}${t.done ? ' · tamam' : ''}</p></div></li>`).join('');
    const acik = V.todos.filter(t => !t.done).length;
    return sayfa('is', 'Yapılacaklar', `<div class="card pad"><ul class="todo">${l || '<li class="mut">Liste boş.</li>'}</ul></div>`, `${acik} açık · ${V.todos.length - acik} bitti`);
  }

  const KAT = { ucak: 'Uçak', otel: 'Otel', vize: 'Vize', ulasim: 'Ulaşım', yemek: 'Yemek', diger: 'Diğer' };
  const katBul = e => e.k && KAT[e.k] ? e.k : (/vize|sigorta/i.test(e.t) ? 'vize' : /bilet|uçu[sş]|ajet|thy|pegasus/i.test(e.t) ? 'ucak' : /oda|otel|gece/i.test(e.t) ? 'otel' : /taksi|tren|otobüs|transfer|araç/i.test(e.t) ? 'ulasim' : /yemek|kahvaltı|market|restoran/i.test(e.t) ? 'yemek' : 'diger');

  function butce() {
    const P = Array.isArray(V.plan) ? V.plan : [], ger = {}, kat = {};
    let gerTop = 0, tahTop = 0;
    const ek = (k, g, t) => { kat[k] = kat[k] || { g: 0, t: 0 }; kat[k].g += g; kat[k].t += t; gerTop += g; tahTop += t; };
    V.exp.forEach(e => { if (e.p && P.some(x => x.id === e.p)) ger[e.p] = (ger[e.p] || 0) + e.a; else ek(katBul(e), e.a, e.a); });
    const kal = P.map(x => { const g = ger[x.id] || 0, t = x.bitti ? g : Math.max(x.a, g); ek(x.k && KAT[x.k] ? x.k : 'diger', g, t); return Object.assign({}, x, { g, tah: t, dr: x.bitti || (g && g >= x.a) ? 'ok' : g ? 'kis' : 'plan' }); });
    return { kal, kat, gerTop, tahTop };
  }

  function hesap() {
    const h = hesapla(), B = butce(), denk = Math.abs(h.f) < 1, I = V.info;
    const kisi = I.people.S.length + I.people.M.length, oran = B.tahTop ? Math.min(100, B.gerTop / B.tahTop * 100) : 0;
    const gece = I.hotels.reduce((a, x) => a + (parseInt((x.span.match(/(\d+)\s*gece/) || [])[1], 10) || 0), 0);
    const sira = Object.keys(B.kat).sort((a, b) => B.kat[b].t - B.kat[a].t);
    const katL = sira.map(k => { const c = B.kat[k]; return `<li><div class="kr"><span class="dot k-${k}"></span><b>${KAT[k]}</b><span class="n">${tl(c.g)} <small>/ ${tl(c.t)}</small></span></div><div class="pb"><i class="k-${k}" data-w="${c.t ? Math.min(100, c.g / c.t * 100).toFixed(1) : 0}"></i></div></li>`; }).join('');
    const DR = { ok: ['ok', 'Ödendi'], kis: ['kis', 'Kısmen'], plan: ['todo', 'Plan'] };
    const kalL = B.kal.slice().sort((a, b) => ({ kis: 0, plan: 1, ok: 2 })[a.dr] - ({ kis: 0, plan: 1, ok: 2 })[b.dr] || b.tah - a.tah).map(x => `<li><span>${esc(x.t)}</span><span class="n">${tl(x.dr === 'ok' ? x.g : x.a)}</span><span class="m"><span class="chip ${DR[x.dr][0]}">${DR[x.dr][1]}</span> ${esc(KAT[x.k] || 'Diğer')} · ${esc(SPL[x.sp] || '')}${x.dr === 'kis' ? ` · ödenen ${tl(x.g)}, kalan ${tl(x.a - x.g)}` : ''}${x.dr === 'ok' && Math.abs(x.g - x.a) >= 1 ? ` · plan ${tl(x.a)}` : ''}</span></li>`).join('');
    const kim = denk ? 'Hesap denk' : (h.f > 0 ? 'Mehmet abi ailesi → Seyfettin ailesi' : 'Seyfettin ailesi → Mehmet abi ailesi');
    const aile = k => `<div class="card pad"><p class="who">${FAM[k]} · ${I.people[k].length} kişi</p><p class="sm">Ödediği <b>${tl(h.od[k])}</b></p><p class="sm">Payı <b>${tl(h.pay[k])}</b></p><div class="bar"><i data-w="${h.top ? Math.round(h.pay[k] / h.top * 100) : 0}"></i></div></div>`;
    const l = V.exp.map(e => `<li><span>${esc(e.t)}</span><span class="n">${tl(e.a)}</span><span class="m">${esc(fd(e.d))} · ${esc(KAT[katBul(e)])} · ${esc(FAM[e.by] || '')} ödedi · ${esc(SPL[e.sp] || '')}</span></li>`).join('');
    return sayfa('hesap', 'Hesap', `<div class="bal"><p>Tahmini seyahat bütçesi</p><b>${tl(B.tahTop)}</b>
<div class="gb"><i data-w="${oran.toFixed(1)}"></i></div><p class="sm">Gerçekleşen <strong>${tl(B.gerTop)}</strong> · %${Math.round(oran)}</p>
<div class="st"><div><small>Kişi başı tahmini</small><b>${tl(B.tahTop / kisi)}</b><span>${kisi} kişi</span></div><div><small>Kişi başı ödenen</small><b>${tl(B.gerTop / kisi)}</b><span>şu ana kadar</span></div><div><small>Kalan ödeme</small><b>${tl(B.tahTop - B.gerTop)}</b><span>tahmini</span></div><div><small>Konaklama</small><b>${gece} gece</b><span>Medine + Mekke</span></div></div></div>
<div class="card pad"><h3>Kategoriler</h3><p class="mut sm">Gerçekleşen / tahmini</p><ul class="kat">${katL || '<li class="mut">Henüz plan yok.</li>'}</ul></div>
${B.kal.length ? `<div class="card pad"><h3>Bütçe kalemleri</h3><ul class="exps">${kalL}</ul>${V.planNot ? `<p class="mut sm" style="margin-top:8px">${esc(V.planNot)}</p>` : ''}</div>` : ''}
<p class="sec-t">Aileler arası hesap</p><div class="card pad"><p class="sm mut">${esc(kim)}</p><p class="due">${denk ? '0 TL' : tl(Math.abs(h.f))}</p><p class="mut sm">Ödenen harcamalara göre. Uçak ve ortak giderler kişi başına (4 kişi / 2 kişi) bölünür, her aile kendi odasını öder.</p></div>
<div class="fams">${aile('S')}${aile('M')}</div><div class="card pad"><h3>Gerçekleşen harcamalar</h3><ul class="exps">${l || '<li class="mut">Henüz harcama yok.</li>'}</ul></div>`);
  }

  function ciz() {
    app.innerHTML = `<main class="pager" id="pager">${ozet()}${belgeler()}${program()}${yolculuk()}${ziyaret()}${isler()}${hesap()}</main>
<nav class="tabbar" aria-label="Sayfalar">${SEKME.map((s, i) => `<button data-git="${i}"${i === aktif ? ' aria-current="page"' : ''}>${ikon(s[0])}<span>${s[1]}</span></button>`).join('')}</nav>`;
    app.querySelectorAll('[data-w]').forEach(el => { el.style.width = el.dataset.w + '%'; });
    const pg = $('pager');
    pg.scrollLeft = aktif * pg.clientWidth;
    const b = $('bugun'); if (b) b.scrollIntoView({ block: 'start' });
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
    if (a && a.dataset.act === 'pano') Promise.resolve().then(() => navigator.clipboard.readText()).then(t => kodKur(t), () => flash('Pano okunamadı; linki kutuya yapıştır.'));
  });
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
