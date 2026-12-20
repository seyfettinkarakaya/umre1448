/* Umre 1448 — yolculuk yardımcıları (internetsiz çalışır).
   Harem yoğunluğu tahmini, namaz vakitleri, tavaf/sa'y ve zikir sayacı, kayboldum kartı,
   buluşma noktası, otele dönüş pusulası, Ravza/Nusuk, bavul listesi, riyal hesaplayıcı,
   Arapça cümleler, kadınlar için hükümler.
   Kişisel bilgiler (telefon, isim, buluşma notu) yalnız bu cihazın localStorage'ında durur. */
(function () {
  'use strict';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const ls = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem('umre1448.' + k)); localStorage.setItem('umre1448.' + k, JSON.stringify(v)); } catch (e) { return null; } return v; };
  const titret = p => { if (navigator.vibrate) navigator.vibrate(p); };

  const SV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  const IK = {
    kalabalik: '<circle cx="9" cy="8" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 14.2A4.5 4.5 0 0 1 21 18.5"/>',
    vakit: '<path d="M12 3a7 7 0 1 0 7 9 5.5 5.5 0 0 1-7-9z"/><path d="M18 3v3M16.5 4.5h3"/>',
    sayac: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/><path d="M9 2.5h6"/>',
    kayip: '<circle cx="12" cy="7.5" r="3.5"/><path d="M5 20c.6-3.6 3.4-6 7-6s6.4 2.4 7 6"/><path d="M18.5 3.5v4M18.5 10v.3"/>',
    bulus: '<path d="M12 21s-6.5-5.6-6.5-10.5a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z"/><path d="M9.5 10.5l1.8 1.8 3.4-3.6"/>',
    pusula: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    ravza: '<path d="M4 20h16"/><path d="M6 20v-6.5a6 6 0 0 1 12 0V20"/><path d="M12 7.5V6"/><path d="M12.9 2.4a1.8 1.8 0 1 0 0 3.2 2.3 2.3 0 0 1 0-3.2z"/><path d="M10 20v-4a2 2 0 0 1 4 0v4"/>',
    bavul: '<rect x="4" y="7" width="16" height="13" rx="2.5"/><path d="M9 7V4.5h6V7"/><path d="M8 11v5M16 11v5"/>',
    para: '<rect x="3" y="6" width="18" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 9.5v.01M17.5 14.5v.01"/>',
    dil: '<path d="M4 5h16v10H9l-5 4z"/><path d="M8.5 9.5h7M8.5 12h4"/>',
    kadin: '<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M12 2.3c-3.1 0-5.2 2.5-5.2 5.6 0 1.7.5 3 1.2 4C5.4 13.1 3.8 15.6 3.8 18.7V21.5h16.4v-2.8c0-3.1-1.6-5.6-4.2-6.8.7-1 1.2-2.3 1.2-4 0-3.1-2.1-5.6-5.2-5.6zM12 5.4c1.5 0 2.6 1.3 2.6 3s-1.1 3.1-2.6 3.1-2.6-1.4-2.6-3.1 1.1-3 2.6-3z"/>',
    tesbih: '<circle cx="12" cy="4.5" r="1.6"/><circle cx="16.6" cy="6.4" r="1.6"/><circle cx="18.5" cy="11" r="1.6"/><circle cx="16.6" cy="15.6" r="1.6"/><circle cx="7.4" cy="6.4" r="1.6"/><circle cx="5.5" cy="11" r="1.6"/><circle cx="7.4" cy="15.6" r="1.6"/><path d="M12 17.5v4M10.5 21.5h3"/><circle cx="12" cy="17.5" r="1.6"/>',
    geri: '<path d="M15 5l-7 7 7 7"/>',
    canli: '<circle cx="12" cy="12" r="3"/><path d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14"/>',
    dis: '<path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    ses: '<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
    tik: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    sifir: '<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4h4"/>',
    konum: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><circle cx="12" cy="12" r="7"/>'
  };
  const ikon = k => SV + (IK[k] || '') + '</svg>';

  /* ---------- konumlar (yaklaşık; aile otelde "konumu kaydet" ile düzeltebilir) ---------- */
  const YER = {
    med: { ad: 'Medine', lat: 24.4672, lng: 39.6111, otel: { lat: 24.4697, lng: 39.6092 } },
    mek: { ad: 'Mekke', lat: 21.4225, lng: 39.8262, otel: { lat: 21.4189, lng: 39.8257 } }
  };
  const sehirTarih = d => (d >= '2027-01-21' ? 'mek' : 'med');
  // Suudi Arabistan saati (UTC+3), cihaz hangi saat diliminde olursa olsun
  const suudi = () => { const d = new Date(Date.now() + 3 * 36e5); return { tarih: d.toISOString().slice(0, 10), saat: d.getUTCHours() + d.getUTCMinutes() / 60, gun: d.getUTCDay() }; };

  /* ---------- namaz vakitleri: Ümmü'l-Kurâ yöntemi (sabah 18,5°, yatsı akşamdan 90 dk sonra) ---------- */
  const R = Math.PI / 180;
  function vakitler(tarih, c) {
    const y = YER[c], [Y, M, D] = tarih.split('-').map(Number);
    const jd = Date.UTC(Y, M - 1, D, 12 - 3) / 864e5 + 2440587.5, d = jd - 2451545;
    const g = (357.529 + 0.98560028 * d) * R, q = 280.459 + 0.98564736 * d;
    const L = (q + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * R, e = (23.439 - 0.00000036 * d) * R;
    const RA = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)) / R / 15;
    const dec = Math.asin(Math.sin(e) * Math.sin(L));
    const eqt = q / 15 - ((RA % 24) + 24) % 24; const EqT = eqt - 24 * Math.round(eqt / 24);
    const ogle = 12 + 3 - y.lng / 15 - EqT, lat = y.lat * R;
    const T = a => Math.acos((-Math.sin(a * R) - Math.sin(dec) * Math.sin(lat)) / (Math.cos(dec) * Math.cos(lat))) / R / 15;
    const asrA = -Math.atan(1 / (1 + Math.tan(Math.abs(lat - dec)))) / R;
    const aksam = ogle + T(0.833);
    return { imsak: ogle - T(18.5), gunes: ogle - T(0.833), ogle: ogle + 2 / 60, ikindi: ogle + T(asrA), aksam, yatsi: aksam + 1.5 };
  }
  const VAD = [['imsak', 'Sabah'], ['gunes', 'Güneş'], ['ogle', 'Öğle'], ['ikindi', 'İkindi'], ['aksam', 'Akşam'], ['yatsi', 'Yatsı']];
  const hs = h => { const m = Math.round(h * 60); return pad(Math.floor(m / 60) % 24) + ':' + pad(m % 60); };
  function siradaki(c) {
    const s = suudi(), v = vakitler(s.tarih, c);
    for (const [k, ad] of VAD) if (k !== 'gunes' && v[k] > s.saat) return { ad, saat: hs(v[k]), kalan: v[k] - s.saat };
    const yarin = new Date(Date.parse(s.tarih) + 864e5).toISOString().slice(0, 10), v2 = vakitler(yarin, c);
    return { ad: 'Sabah', saat: hs(v2.imsak), kalan: 24 - s.saat + v2.imsak };
  }
  const kalanYaz = h => { const m = Math.max(0, Math.round(h * 60)); return m >= 60 ? Math.floor(m / 60) + ' sa ' + (m % 60) + ' dk' : m + ' dk'; };

  /* ---------- Harem yoğunluğu: namaz vakitlerine ve bilinen kalabalık saatlerine dayalı TAHMİN ---------- */
  const TABAN = [.55, .5, .45, .42, .45, .5, .42, .34, .28, .26, .28, .32, .36, .38, .34, .36, .42, .5, .6, .66, .7, .68, .64, .6];
  function yogunluk(tarih, c, alan) {
    const v = vakitler(tarih, c), cuma = new Date(tarih + 'T12:00:00Z').getUTCDay() === 5;
    const tepe = [[v.imsak, .3], [v.ogle, cuma ? .5 : .25], [v.ikindi, .22], [v.aksam, .38], [v.yatsi, .34]];
    return TABAN.map((b, h) => {
      let x = b; for (const [p, w] of tepe) x += w * Math.exp(-Math.pow((h + 0.5 - p) / 0.8, 2));
      if (cuma) x += .06; if (alan === 'say') x -= .1; if (c === 'med') x -= .05;
      return Math.max(.12, Math.min(1, x));
    });
  }
  const seviye = x => (x < .45 ? ['sakin', 'Sakin'] : x < .72 ? ['orta', 'Orta'] : ['yogun', 'Yoğun']);
  const KATLAR = { tavaf: [['Zemin', 0, 25, 55], ['1. kat', -.08, 55, 45], ['Çatı', -.16, 85, 40]], say: [['Zemin', 0, 30, 35], ['1. kat', -.08, 40, 30], ['2. kat', -.14, 45, 25]] };
  const sureYaz = (x, k) => { const m = k[2] + x * k[3]; const a = Math.round(m / 5) * 5; return a + '–' + (a + 15) + ' dk'; };
  function enSakin(dizi) { let en = 6; for (let h = 6; h < 24; h++) if (dizi[h] < dizi[en]) en = h; return pad(en) + ':00'; }

  /* ---------- durum ---------- */
  let info = null, sheet = null, aktifArac = '', ySek = 'tavaf', nvSehir = '', sayMod = ls('saymod') || 'tavaf', pusulaIzle = null;
  const st = { say: ls('sayac') || { tavaf: 0, say: 0 }, zikir: ls('zikir') || { i: 0, n: 0 }, bavul: ls('bavul') || {}, kayip: ls('kayip') || { ad: '', tel: '' }, bulus: ls('bulus') || { med: '', mek: '' }, otel: ls('otelkonum') || {}, kur: ls('kur') || 13.7 };
  const sehirSimdi = () => { const s = suudi().tarih; return s < '2027-01-17' ? 'med' : sehirTarih(s); };

  /* ---------- Özet kartı ---------- */
  function ozet(I, c, ikonApp) {
    info = I;
    const s = suudi(), sc = c === 'mek' || c === 'med' ? c : sehirSimdi(), n = siradaki(sc);
    const dizi = yogunluk(s.tarih, 'mek', 'tavaf'), h = Math.floor(s.saat), sv = seviye(dizi[h]);
    const ARAC = [['yogunluk', 'Harem yoğunluğu', 'kalabalik'], ['vakit', 'Namaz vakitleri', 'vakit'], ['sayac', 'Tavaf sayacı', 'sayac'], ['kayip', 'Kayboldum kartı', 'kayip'], ['bulus', 'Buluşma noktası', 'bulus'], ['pusula', 'Otele dönüş', 'pusula'], ['ravza', 'Ravza ve Nusuk', 'ravza'], ['bavul', 'Bavul listesi', 'bavul'], ['para', 'Riyal ↔ TL', 'para'], ['dil', 'Arapça cümleler', 'dil'], ['kadin', 'Kadınlar için', 'kadin'], ['zikir', 'Zikirmatik', 'tesbih']];
    return `<section class="card arz"><button class="arz-v" data-arac="vakit"><span class="arz-i">${ikon('vakit')}</span><span><small>Sıradaki namaz · ${esc(YER[sc].ad)}</small><b>${esc(n.ad)} ${esc(n.saat)}</b><em>${esc(kalanYaz(n.kalan))} sonra</em></span></button>
<button class="arz-y ${sv[0]}" data-arac="yogunluk"><span><small>Mataf şimdi · tahmin</small><b>${sv[1]}</b></span><span class="mbar" aria-hidden="true">${dizi.map((x, i) => `<i class="${seviye(x)[0]} y${Math.round(x * 10)}${i === h ? ' simdi' : ''}"></i>`).join('')}</span></button></section>
<section class="ara"><h3>Yardımcılar</h3><div class="arg">${ARAC.map(a => `<button data-arac="${a[0]}"><span>${ikon(a[2])}</span><b>${a[1]}</b></button>`).join('')}</div></section>`;
  }

  /* ---------- sayfalar ---------- */
  const otelBul = c => (info && info.hotels || []).find(h => h.city === YER[c].ad) || {};
  const SAYFA = {
    yogunluk() {
      const s = suudi(), c = 'mek', dizi = yogunluk(s.tarih, c, ySek), h = Math.floor(s.saat), x = dizi[h], sv = seviye(x), K = KATLAR[ySek];
      const ibre = Math.round(x * 100);
      return { bas: 'Harem yoğunluğu', alt: 'Mescid-i Haram · saat saat tahmin', govde: `<div class="seg2"><button data-ys="tavaf" aria-pressed="${ySek === 'tavaf'}">Tavaf (Mataf)</button><button data-ys="say" aria-pressed="${ySek === 'say'}">Sa'y (Mes'a)</button></div>
<section class="card pad yk"><div class="yk-u"><span class="yk-i ${sv[0]}">${ikon('kalabalik')}</span><div><h3>${ySek === 'tavaf' ? 'Mataf' : "Mes'a"} şu an: <em class="${sv[0]}">${sv[1]}</em></h3><p class="mut">Tahmini süre ${sureYaz(x, K[0])} · En sakin: ${enSakin(dizi)}</p></div></div>
<div class="ibre"><i class="ib-${Math.min(19, Math.floor(ibre / 5))}"></i></div>
<div class="katlar">${K.map((k, i) => { const kx = Math.max(.1, x + k[1]), ks = seviye(kx); return `<div class="${i === 0 ? 'on' : ''}"><b>${k[0]}</b><span class="${ks[0]}">${ks[1]}</span><small>${sureYaz(kx, k)}</small></div>`; }).join('')}</div>
<p class="etk2">Bugün saat saat · Mekke saati · koyu çubuk şimdi</p>
<div class="bars">${dizi.map((v, i) => `<i class="${seviye(v)[0]} y${Math.round(v * 10)}${i === h ? ' simdi' : ''}"></i>`).join('')}</div><div class="bars-e"><span>00</span><span>06</span><span>12</span><span>18</span><span>24</span></div></section>
<p class="not-k">${ikon('kalabalik')}<span>Bu ekran canlı ölçüm değil, tahmin. Namaz vakitlerinden ve Harem'in bilinen kalabalık saatlerinden hesaplanır, internetsiz çalışır. Gerçek durum için aşağıdaki resmî canlı ekranı aç.</span></p>
<a class="card pad canli" href="https://alharamain.gov.sa/public/?module=module_794625" target="_blank" rel="noopener"><span class="cn-i">${ikon('canli')}</span><span><b>Resmî canlı yoğunluk</b><small>Harameyn İdaresi · Mataf ve Mes'a anlık doluluk · internet gerekir</small></span>${ikon('dis')}</a>
<a class="card pad canli yt" href="https://www.youtube.com/results?search_query=%D8%A8%D8%AB+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1+%D8%A7%D9%84%D8%AD%D8%B1%D9%85+%D8%A7%D9%84%D9%85%D9%83%D9%8A&sp=EgJAAQ%253D%253D" target="_blank" rel="noopener"><span class="cn-i">${ikon('canli')}</span><span><b>Harem'den canlı yayın</b><small>YouTube · Mekke ve Medine canlı yayınları · mobil veri kullanır</small></span>${ikon('dis')}</a>
<section class="card pad"><h3>İpuçları</h3><ul class="ipuc"><li>Tavaf için en sakin saatler genelde kuşluk vakti (09:00–11:00) ve öğleden sonra ikindiye kadardır.</li><li>Ezandan önceki ve sonraki yarım saat Mataf dolar; namazdan hemen sonra çıkış kalabalığı olur.</li><li>Cuma günü ve akşam–yatsı arası en yoğun zamanlardır.</li><li>Zemin kat kısa ama kalabalık; 1. kat ve çatı daha rahat ama daha uzun sürer.</li></ul></section>` };
    },
    vakit() {
      const c = nvSehir || sehirSimdi(), s = suudi(), n = siradaki(c);
      const gunler = []; for (let t = Date.parse('2027-01-17'); t <= Date.parse('2027-01-27'); t += 864e5) gunler.push(new Date(t).toISOString().slice(0, 10));
      const AY = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
      const gy = t => { const [, m, d] = t.split('-').map(Number); return d + ' ' + AY[m - 1]; };
      const bv = vakitler(s.tarih, c);
      return { bas: 'Namaz vakitleri', alt: YER[c].ad + ' · Ümmü\'l-Kurâ takvimi', govde: `<div class="seg2"><button data-nv="med" aria-pressed="${c === 'med'}">Medine</button><button data-nv="mek" aria-pressed="${c === 'mek'}">Mekke</button></div>
<section class="card nvk"><small>Sıradaki namaz</small><b>${esc(n.ad)} · ${esc(n.saat)}</b><em>${esc(kalanYaz(n.kalan))} sonra</em><div class="nv6">${VAD.map(([k, ad]) => `<span class="${ad === n.ad ? 'on' : ''}"><small>${ad}</small><b>${hs(bv[k])}</b></span>`).join('')}</div><p>Bugün · ${esc(gy(s.tarih))}</p></section>
<section class="card"><table class="nvt"><thead><tr><th>Gün</th>${VAD.map(v => `<th>${v[1]}</th>`).join('')}</tr></thead><tbody>${gunler.map(t => { const v = vakitler(t, c); return `<tr class="${t === s.tarih ? 'on' : ''}${sehirTarih(t) === c ? '' : ' soluk'}"><td>${gy(t)}</td>${VAD.map(([k]) => `<td>${hs(v[k])}</td>`).join('')}</tr>`; }).join('')}</tbody></table></section>
<p class="not-k">${ikon('vakit')}<span>Vakitler Suudi Arabistan'ın resmî Ümmü'l-Kurâ yöntemiyle hesaplanır, Harem'deki ezanla 1–2 dakika fark olabilir. Soluk satırlar o gün başka şehirde olduğunuz günlerdir.</span></p>` };
    },
    sayac() {
      const m = sayMod, n = st.say[m] || 0, bitti = n >= 7;
      const yon = m === 'say' ? (n % 2 === 0 ? 'Safa → Merve' : 'Merve → Safa') : 'Kâbe solunda';
      return { bas: m === 'tavaf' ? 'Tavaf sayacı' : "Sa'y sayacı", alt: 'Her şavtın sonunda büyük düğmeye dokun', govde: `<div class="seg2"><button data-sm="tavaf" aria-pressed="${m === 'tavaf'}">Tavaf</button><button data-sm="say" aria-pressed="${m === 'say'}">Sa'y</button></div>
<section class="sayb ${bitti ? 'bitti' : ''}"><div class="halka">${Array.from({ length: 7 }, (_, i) => `<i class="h${i}${i < n ? ' on' : ''}"></i>`).join('')}<button data-sy="arti" aria-label="Şavtı tamamladım"><b>${bitti ? '✓' : n + 1}</b><small>${bitti ? 'Tamamlandı' : (m === 'tavaf' ? 'şavt · ' : 'şavt · ') + yon}</small></button></div>
<p class="say-n">${bitti ? (m === 'tavaf' ? "Allah kabul etsin. Şimdi Makam-ı İbrahim'in arkasında iki rekât tavaf namazı kıl ve zemzem iç." : 'Allah kabul etsin. Sa\'y bitti; şimdi tıraş ya da saç kısaltma.') : `${n} şavt tamam · ${7 - n} kaldı`}</p>
<div class="say-a"><button class="btn ikinci" data-sy="eksi">Bir geri al</button><button class="btn ikinci" data-sy="sifir">${ikon('sifir')}<span>Sıfırla</span></button></div></section>
${m === 'tavaf' ? `<section class="card pad dua-k"><small>Rükn-i Yemânî ile Hacerü'l-Esved arasında</small><p class="ar" lang="ar" dir="rtl">رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ</p><p class="okn">Rabbenâ âtinâ fi'd-dünyâ haseneten ve fi'l-âhirati haseneten ve kınâ azâbe'n-nâr.</p><p class="mut">Her şavtta Hacerü'l-Esved hizasına gelince el kaldırıp "Bismillâhi Allâhu ekber" de.</p></section>` : `<section class="card pad dua-k"><small>Safa ve Merve'de, Kâbe'ye dönerek</small><p class="ar" lang="ar" dir="rtl">لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ</p><p class="okn">Lâ ilâhe illallâhu vahdehû lâ şerîke leh, lehu'l-mülkü ve lehu'l-hamdü ve hüve alâ külli şey'in kadîr.</p><p class="mut">Erkekler iki yeşil ışık arasında hafifçe koşar (hervele). Safa'dan Merve'ye bir şavt, Merve'den Safa'ya bir şavt sayılır; 7. şavt Merve'de biter.</p></section>`}` };
    },
    zikir() {
      const Z = [['سُبْحَانَ اللَّهِ', 'Sübhânallâh'], ['الْحَمْدُ لِلَّهِ', 'Elhamdülillâh'], ['اللَّهُ أَكْبَرُ', 'Allâhu ekber']];
      const z = st.zikir, i = z.i % 3;
      return { bas: 'Zikirmatik', alt: 'Her 33\'te bir sonrakine geçer', govde: `<section class="sayb zk"><div class="halka"><button data-zk="arti" aria-label="Say"><span class="ar" lang="ar" dir="rtl">${Z[i][0]}</span><b>${z.n}</b><small>${Z[i][1]} · ${z.n}/33</small></button></div>
<div class="zk3">${Z.map((x, j) => `<span class="${j === i ? 'on' : j < i ? 'ok' : ''}">${x[1]}</span>`).join('')}</div><div class="say-a"><button class="btn ikinci" data-zk="sifir">${ikon('sifir')}<span>Sıfırla</span></button></div></section>` };
    },
    kayip() {
      const c = sehirSimdi(), o = otelBul(c), k = st.kayip;
      return { bas: 'Kayboldum kartı', alt: 'Kaybolursan bu ekranı bir görevliye göster', tam: true, govde: `<section class="kyp"><p class="kyp-ar" lang="ar" dir="rtl">أنا تائه، أرجو مساعدتي</p><p class="kyp-en">I am lost. Please help me.</p><p class="kyp-tr">Kayboldum, lütfen yardım edin.</p>
${k.ad ? `<p class="kyp-ad">${esc(k.ad)}</p>` : ''}
<div class="kyp-o"><small>فندقي · My hotel · Otelim</small><b lang="ar" dir="rtl">${esc(o.ar || o.name || '')}</b>${o.arAdres ? `<span lang="ar" dir="rtl">${esc(o.arAdres)}</span>` : ''}<em>${esc(o.name || '')} · ${esc(YER[c].ad)}</em></div>
${k.tel ? `<a class="kyp-t" href="tel:${esc(k.tel.replace(/[^\d+]/g, ''))}"><small>اتصلوا بعائلتي · Please call my family</small><b dir="ltr">${esc(k.tel)}</b></a>` : '<p class="kyp-uy">Aşağıdan ailenin telefon numarasını ekle; kartta büyük yazılır.</p>'}</section>
<form class="card pad kyp-f" data-af="kayip"><h3>Bu telefona özel bilgiler</h3><p class="mut sm">Yalnız bu telefonda saklanır, uygulamaya ya da internete gönderilmez.</p><label>Çocuğun adı<input name="ad" value="${esc(k.ad)}" autocomplete="off"></label><label>Aranacak numara (anne/baba)<input name="tel" type="tel" value="${esc(k.tel)}" placeholder="+90 5xx xxx xx xx" autocomplete="off"></label><button class="btn">Kaydet</button></form>
<section class="card pad"><h3>Çocuklarla konuşun</h3><ul class="ipuc"><li>Kaybolursan olduğun yerde kal, koşma.</li><li>Yeşil ya da gri yelekli görevliye, polise veya bir anneye git; bu ekranı göster.</li><li>En yakın kapının numarasına bak ve söyle.</li><li>Kalabalıkta herkes elinden tutulan büyüğün yanında yürür.</li></ul></section>` };
    },
    bulus() {
      const b = st.bulus;
      return { bas: 'Buluşma noktası', alt: 'Ayrılırsak nerede buluşuruz', govde: `<section class="card pad bls mek"><small>Mekke · Mescid-i Haram</small><h3>${esc(b.mek || 'Kral Abdülaziz Kapısı (1 numara) önü')}</h3><p class="mut">Otelimiz Saat Kulesi'nde. Kulenin tam önündeki büyük kapı Kral Abdülaziz Kapısı'dır.</p></section>
<section class="card pad bls med"><small>Medine · Mescid-i Nebevi</small><h3>${esc(b.med || 'Otel lobisi (Millennium Taiba)')}</h3><p class="mut">Mescid-i Nebevi'de ilk gün oteldeki en yakın kapıyı birlikte seçip buraya yazın.</p></section>
<form class="card pad kyp-f" data-af="bulus"><h3>Kendi buluşma noktanız</h3><p class="mut sm">Bu telefona kaydedilir.</p><label>Mekke<input name="mek" value="${esc(b.mek)}" placeholder="ör. 79 numaralı Kral Fahd Kapısı içi" autocomplete="off"></label><label>Medine<input name="med" value="${esc(b.med)}" placeholder="ör. 21 numaralı kapı önü" autocomplete="off"></label><button class="btn">Kaydet</button></form>
<section class="card pad"><h3>Kapı numaraları nasıl okunur?</h3><ul class="ipuc"><li>Her kapının üstünde büyük bir numara ile Arapça ve İngilizce adı yazar.</li><li>Ayrılırsanız aranızda konuşmadan doğrudan buluşma noktasına gidin.</li><li>Telefonlar çekmezse 15 dakika bekleyin, sonra otele dönün.</li><li>Kadın ve erkek namaz alanları ayrı; namazdan sonra hep aynı noktada buluşun.</li></ul></section>` };
    },
    pusula() {
      const c = sehirSimdi(), o = otelBul(c), k = st.otel[c] || YER[c].otel;
      return { bas: 'Otele dönüş', alt: o.name || 'Otel', govde: `<section class="card pad psl"><div class="psl-d"><div class="psl-ok" id="psl-ok">${ikon('geri')}</div><span class="psl-n">K</span></div><p class="psl-m" id="psl-m">Konum bekleniyor…</p><p class="mut" id="psl-y">Başlat'a dokun; konum ve pusula izni iste. İnternet gerekmez.</p><button class="btn genis" data-ps="basla">${ikon('pusula')}<span>Başlat</span></button></section>
<section class="card pad"><h3>Otelin konumu</h3><p class="mut sm">${st.otel[c] ? 'Senin kaydettiğin konum kullanılıyor.' : 'Yaklaşık konum kullanılıyor. Otelin kapısındayken aşağıdaki düğmeye bas, konum tam olsun.'}</p><p class="mut sm">${k.lat.toFixed(4)}, ${k.lng.toFixed(4)}</p><button class="btn ikinci genis" data-ps="kaydet">${ikon('konum')}<span>Şu an oteldeyim, konumu kaydet</span></button></section>
<p class="not-k">${ikon('pusula')}<span>Ok, telefonu düz tuttuğunda otelin yönünü gösterir. Harem'in içinde GPS sapabilir; çıkınca daha doğru olur.</span></p>` };
    },
    ravza() {
      return { bas: 'Ravza ve Nusuk', alt: 'Medine: 18–20 Ocak', govde: `<section class="card pad rvz"><small>Ravza-i Mutahhara</small><h3>Ravza'da namaz için Nusuk izni gerekir</h3><p>Kabr-i şerif ile minber arası Ravza'ya yalnız Nusuk uygulamasından alınan saatli izinle girilir. İzin kişiye özeldir; her yolcu kendi Nusuk hesabından ya da aile hesabına eklenerek izin alır.</p></section>
<section class="card pad"><h3>Yapılacaklar</h3><ol class="ylist"><li><b>Nusuk uygulamasını indir</b><span>Her yetişkin pasaport ve vize bilgisiyle hesap açar; çocuklar aile hesabına eklenir.</span></li><li><b>İzinleri kontrol et</b><span>Medine'de olacağımız 18, 19 ve 20 Ocak için "Ravza-i Şerif'te namaz" bölümüne bak. Boş saatler birkaç gün önceden açılır ve hızla dolar.</span></li><li><b>Saatinden önce orada ol</b><span>İzin ekranında yazan kapıdan, saatten 15–30 dakika önce sıraya gir; kadın ve erkek saatleri ayrıdır.</span></li><li><b>Selam ziyareti</b><span>Kabr-i şerife selam için ayrıca randevu istenip istenmediğini Nusuk'ta kontrol et.</span></li></ol></section>
<p class="not-k">${ikon('ravza')}<span>Son kurallara göre aynı kişiye belirli bir süre içinde (yılda bir) Ravza izni veriliyor. Kurallar sık değişiyor; yola çıkmadan Nusuk'taki güncel bilgiye bak.</span></p>` };
    },
    bavul() {
      const G = [['Belgeler', ['Pasaport', 'Vize çıktısı', 'Uçak biletleri', 'Otel rezervasyonları', 'Nüfus cüzdanı', 'Kredi kartı ve bir miktar riyal']], ['İhram ve giyim', ['2 takım ihram (erkekler)', 'İhram kemeri', 'Topuğu açık terlik/sandalet', 'Tesettür kıyafeti ve bone (kadınlar)', 'Hafif mont (Medine geceleri serin)', 'Rahat yürüyüş ayakkabısı']], ['Bakım (kokusuz)', ['Kokusuz sabun ve şampuan', 'Kokusuz deodorant', 'Kokusuz güneş kremi', 'Kokusuz dudak kremi', 'Tırnak makası (ihramdan önce)', 'Misvak']], ['Sağlık', ['Düzenli ilaçlar', 'Ağrı kesici ve ateş düşürücü', 'İshal ve mide ilacı', 'Yara bandı ve pişik kremi', 'Maske ve el dezenfektanı']], ['Elektronik', ['Telefon şarj aleti', 'Powerbank', 'Priz adaptörü (G tipi, İngiliz)', 'Kulaklık']], ['Harem çantası', ['Küçük sırt çantası', 'Ayakkabı torbası', 'Hafif seccade', 'Su matarası', 'Dua kitapçığı / Kur\'an']]];
      const tum = G.reduce((a, g) => a + g[1].length, 0), sec = Object.keys(st.bavul).filter(k => st.bavul[k]).length;
      return { bas: 'Bavul listesi', alt: sec + '/' + tum + ' hazır · bu telefonda saklanır', govde: G.map(([g, l]) => `<section class="card pad bv"><h3>${g}</h3><ul>${l.map(x => `<li><button data-bv="${esc(x)}" aria-pressed="${!!st.bavul[x]}"><span class="kt">${ikon('tik')}</span><span>${esc(x)}</span></button></li>`).join('')}</ul></section>`).join('') + `<button class="lnk" data-bv="__sifir">Listeyi temizle</button>` };
    },
    para() {
      const k = st.kur;
      return { bas: 'Riyal ↔ TL', alt: 'İnternetsiz hesaplayıcı', govde: `<section class="card pad pr"><label><small>Suudi riyali (SAR)</small><input id="pr-s" inputmode="decimal" placeholder="0"></label><div class="pr-o">⇅</div><label><small>Türk lirası (TL)</small><input id="pr-t" inputmode="decimal" placeholder="0"></label><div class="pr-h">${[5, 10, 20, 50, 100, 500].map(x => `<button data-pr="${x}">${x} SAR</button>`).join('')}</div></section>
<form class="card pad kyp-f" data-af="kur"><h3>Kur</h3><p class="mut sm">1 SAR = ${String(k).replace('.', ',')} TL. Değiştirmek istersen yaz.</p><label>1 SAR kaç TL?<input name="kur" inputmode="decimal" value="${String(k).replace('.', ',')}"></label><button class="btn ikinci">Kuru kaydet</button></form>
<p class="not-k">${ikon('para')}<span>Pazarlıkta kabaca: riyal fiyatını 14 ile çarp. 10 SAR ≈ ${Math.round(10 * k)} TL.</span></p>` };
    },
    dil() {
      const C = [['Selâm', 'السَّلَامُ عَلَيْكُمْ', "Es-selâmu aleyküm", 'Selamün aleyküm'], ['Teşekkür', 'شُكْرًا', 'Şükran', 'Teşekkür ederim'], ['Allah razı olsun', 'جَزَاكَ اللَّهُ خَيْرًا', 'Cezâkellâhu hayran', 'Allah razı olsun'], ['Evet / Hayır', 'نَعَمْ / لَا', "Na'am / Lâ", 'Evet / Hayır'], ['Taksi', 'إِلَى الْحَرَمِ مِنْ فَضْلِكَ', 'İle\'l-Harem min fadlik', "Harem'e lütfen"], ['Taksi', 'أُرِيدُ الذَّهَابَ إِلَى الْفُنْدُقِ', "Ürîdu'z-zehâbe ile'l-funduk", 'Otele gitmek istiyorum'], ['Taksi', 'بِكَمْ إِلَى هُنَاكَ؟', 'Bikem ilâ hünâk?', 'Oraya kaç para?'], ['Taksi', 'قِفْ هُنَا مِنْ فَضْلِكَ', 'Kıf hünâ min fadlik', 'Burada durun lütfen'], ['Alışveriş', 'بِكَمْ هَذَا؟', 'Bikem hâzâ?', 'Bu ne kadar?'], ['Alışveriş', 'غَالِي، مُمْكِن تَخْفِيض؟', 'Gâlî, mümkin tahfîd?', 'Pahalı, indirim olur mu?'], ['Yardım', 'أَيْنَ الْحَمَّامُ؟', "Eyne'l-hammâm?", 'Tuvalet nerede?'], ['Yardım', 'أَنَا تَائِهٌ', 'Ene tâih', 'Kayboldum'], ['Yardım', 'سَاعِدْنِي مِنْ فَضْلِكَ', 'Sâidnî min fadlik', 'Bana yardım edin lütfen'], ['Yardım', 'أَحْتَاجُ طَبِيبًا', 'Ahtâcu tabîben', 'Doktora ihtiyacım var'], ['Yardım', 'لَا أَتَكَلَّمُ الْعَرَبِيَّةَ', "Lâ etekellemu'l-arabiyye", 'Arapça bilmiyorum'], ['Su', 'مَاءٌ / زَمْزَم', "Mâ' / Zemzem", 'Su / Zemzem']];
      return { bas: 'Arapça cümleler', alt: 'Dokun, sesli dinle', govde: `<ul class="dl">${C.map((c, i) => `<li class="card"><button data-dl="${i}" aria-label="Sesli dinle"><small>${esc(c[0])}</small><span class="ar" lang="ar" dir="rtl">${esc(c[1])}</span><b>${esc(c[2])}</b><em>${esc(c[3])}</em><i>${ikon('ses')}</i></button></li>`).join('')}</ul>`, veri: C };
    },
    kadin() {
      const M = [['İhram kıyafeti', 'Kadınlar kendi örtülü, normal elbiseleriyle ihrama girer. Belirli bir renk ya da dikişsiz giysi şartı yoktur.'], ['Yüz ve eller', 'İhramlıyken yüzü örten peçe ve eldiven giyilmez; yüz ve eller açık kalır.'], ['Telbiye', 'Telbiye ve dualar yüksek sesle değil, kendi duyacağı kadar okunur.'], ['Tavaf ve sa\'y', "Kadınlar tavafta remel (çalımlı yürüyüş) ve ıztıba yapmaz; sa'yde yeşil ışıklar arasında koşmaz."], ['Hacerü\'l-Esved', 'Kalabalıkta yaklaşmak gerekmez; uzaktan el kaldırarak selamlamak (istilam) yeter.'], ['Saç kısaltma', 'Umre sonunda saçın ucundan bir parmak boğumu kadar kesilir; tıraş olunmaz.'], ['Özel hâl', "Ay hâli ya da lohusalık ihrama girmeye engel değildir; telbiye ve dua yapılır. Ancak temizlenene kadar Mescid-i Haram'a girilmez ve tavaf yapılmaz. Temizlenince tavaf ve sa'y yapılır."], ['Dönüş yaklaşırsa', 'Temizlenmeden dönüş günü gelirse ne yapılacağı için mutlaka bir din görevlisine danış (Mekke\'de Diyanet irtibat bürosu var).'], ['Abdest', "Tavaf için abdest şarttır; sa'y için şart değildir ama abdestli olmak güzeldir."]];
      return { bas: 'Kadınlar için', alt: "Diyanet'in umre rehberi esas alınmıştır", govde: M.map(m => `<section class="card pad kd"><h3>${esc(m[0])}</h3><p>${esc(m[1])}</p></section>`).join('') + `<p class="not-k">${ikon('kadin')}<span>Mezhebe göre ayrıntılar değişebilir. Emin olmadığın konuda kafiledeki ya da Mekke'deki Diyanet görevlisine sor.</span></p>` };
    }
  };

  /* ---------- sayfa aç/kapat ---------- */
  function ac(ad) {
    if (!SAYFA[ad]) return; aktifArac = ad;
    if (!sheet) { sheet = document.createElement('div'); sheet.className = 'ars'; sheet.setAttribute('role', 'dialog'); document.body.appendChild(sheet); }
    const s = SAYFA[ad](), y = sheet.querySelector('.ars-g') ? sheet.querySelector('.ars-g').scrollTop : 0, ayni = sheet.dataset.ad === ad;
    sheet.dataset.ad = ad; sheet.setAttribute('aria-label', s.bas);
    sheet.className = 'ars ars-' + ad + (s.tam ? ' tam' : '');
    sheet.innerHTML = `<header class="ars-u"><button class="ars-k" data-ak="kapat" aria-label="Geri">${ikon('geri')}</button><div><h2>${esc(s.bas)}</h2><p>${esc(s.alt)}</p></div></header><div class="ars-g">${s.govde}</div>`;
    sheet._veri = s.veri;
    if (ayni) sheet.querySelector('.ars-g').scrollTop = y;
    document.documentElement.classList.add('ars-acik');
  }
  function kapat() { pusulaDur(); if (sheet) { sheet.remove(); sheet = null; } aktifArac = ''; document.documentElement.classList.remove('ars-acik'); }
  const yenile = () => { if (aktifArac) ac(aktifArac); };

  /* ---------- pusula ---------- */
  let konum = null, yon = null;
  function pusulaCiz() {
    const c = sehirSimdi(), k = st.otel[c] || YER[c].otel, ok = document.getElementById('psl-ok'), m = document.getElementById('psl-m'), y = document.getElementById('psl-y');
    if (!ok || !konum) return;
    const f1 = konum.lat * R, f2 = k.lat * R, dl = (k.lng - konum.lng) * R;
    const mes = 6371e3 * 2 * Math.asin(Math.sqrt(Math.pow(Math.sin((f2 - f1) / 2), 2) + Math.cos(f1) * Math.cos(f2) * Math.pow(Math.sin(dl / 2), 2)));
    const brg = (Math.atan2(Math.sin(dl) * Math.cos(f2), Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dl)) / R + 360) % 360;
    ok.style.transform = 'rotate(' + Math.round(brg - (yon || 0) + 90) + 'deg)';
    m.textContent = mes < 1000 ? Math.round(mes / 10) * 10 + ' m' : (mes / 1000).toFixed(1).replace('.', ',') + ' km';
    y.textContent = mes < 40 ? 'Otele geldin.' : (yon == null ? 'Pusula yok: ok kuzeye göre yönü gösteriyor (K).' : 'Ok yönünde yürü · yaklaşık ' + Math.max(1, Math.round(mes / 70)) + ' dk');
  }
  function yonAl(e) { const h = e.webkitCompassHeading != null ? e.webkitCompassHeading : (e.absolute && e.alpha != null ? 360 - e.alpha : null); if (h != null) { yon = h; pusulaCiz(); } }
  function pusulaBasla() {
    if (!navigator.geolocation) { document.getElementById('psl-y').textContent = 'Bu telefonda konum yok.'; return; }
    const izin = window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission ? DeviceOrientationEvent.requestPermission().catch(() => 'denied') : Promise.resolve('granted');
    izin.then(r => { if (r === 'granted') { window.addEventListener('deviceorientationabsolute', yonAl); window.addEventListener('deviceorientation', yonAl); } });
    pusulaDur(true);
    pusulaIzle = navigator.geolocation.watchPosition(p => { konum = { lat: p.coords.latitude, lng: p.coords.longitude }; pusulaCiz(); }, () => { const y = document.getElementById('psl-y'); if (y) y.textContent = 'Konum izni verilmedi. Ayarlar › Gizlilik › Konum Servisleri.'; }, { enableHighAccuracy: true, maximumAge: 5000 });
  }
  function pusulaDur(yalnizKonum) { if (pusulaIzle != null) navigator.geolocation.clearWatch(pusulaIzle); pusulaIzle = null; if (!yalnizKonum) { window.removeEventListener('deviceorientationabsolute', yonAl); window.removeEventListener('deviceorientation', yonAl); } }

  /* ---------- sesli okuma (app.js'teki seçici varsa onu kullan) ---------- */
  function soyle(metin) { if (window.UMRE_OKU) return window.UMRE_OKU(metin, 'ar', 'dl' + metin.length); if ('speechSynthesis' in window) { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(metin); u.lang = 'ar-SA'; u.rate = 0.8; speechSynthesis.speak(u); } }

  /* ---------- olaylar ---------- */
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-arac]'); if (t) { ac(t.dataset.arac); return; }
    if (!sheet || !sheet.contains(e.target)) return;
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.ak === 'kapat') return kapat();
    if (d.ys) { ySek = d.ys; return yenile(); }
    if (d.nv) { nvSehir = d.nv; return yenile(); }
    if (d.sm) { sayMod = d.sm; ls('saymod', sayMod); return yenile(); }
    if (d.sy) { const m = sayMod, n = st.say[m] || 0; if (d.sy === 'arti' && n < 7) { st.say[m] = n + 1; titret(st.say[m] === 7 ? [80, 60, 160] : 40); } if (d.sy === 'eksi' && n > 0) st.say[m] = n - 1; if (d.sy === 'sifir') st.say[m] = 0; ls('sayac', st.say); return yenile(); }
    if (d.zk) { const z = st.zikir; if (d.zk === 'arti') { z.n++; titret(15); if (z.n >= 33) { z.n = 0; z.i = (z.i + 1) % 3; titret([60, 40, 60]); } } else { z.n = 0; z.i = 0; } ls('zikir', z); return yenile(); }
    if (d.bv) { if (d.bv === '__sifir') st.bavul = {}; else st.bavul[d.bv] = !st.bavul[d.bv]; ls('bavul', st.bavul); return yenile(); }
    if (d.pr) { const s = document.getElementById('pr-s'); s.value = d.pr; s.dispatchEvent(new Event('input', { bubbles: true })); return; }
    if (d.dl && sheet._veri) { soyle(sheet._veri[Number(d.dl)][1]); return; }
    if (d.ps === 'basla') { pusulaBasla(); return; }
    if (d.ps === 'kaydet') {
      if (!navigator.geolocation) return;
      b.disabled = true;
      navigator.geolocation.getCurrentPosition(p => { st.otel[sehirSimdi()] = { lat: p.coords.latitude, lng: p.coords.longitude }; ls('otelkonum', st.otel); yenile(); }, () => { b.disabled = false; const y = document.getElementById('psl-y'); if (y) y.textContent = 'Konum alınamadı. Konum iznini kontrol et.'; }, { enableHighAccuracy: true, timeout: 20000 });
    }
  });
  document.addEventListener('input', e => {
    if (!sheet || !sheet.contains(e.target)) return;
    const sayi = v => Number(String(v).replace(/\./g, '').replace(',', '.')) || 0, yaz = n => n ? (Math.round(n * 100) / 100).toLocaleString('tr-TR') : '';
    if (e.target.id === 'pr-s') document.getElementById('pr-t').value = yaz(sayi(e.target.value) * st.kur);
    if (e.target.id === 'pr-t') document.getElementById('pr-s').value = yaz(sayi(e.target.value) / st.kur);
  });
  document.addEventListener('submit', e => {
    const f = e.target.closest('[data-af]'); if (!f || !sheet || !sheet.contains(f)) return;
    e.preventDefault(); const v = Object.fromEntries(new FormData(f).entries());
    if (f.dataset.af === 'kayip') { st.kayip = { ad: String(v.ad || '').trim().slice(0, 60), tel: String(v.tel || '').trim().slice(0, 30) }; ls('kayip', st.kayip); }
    if (f.dataset.af === 'bulus') { st.bulus = { mek: String(v.mek || '').trim().slice(0, 120), med: String(v.med || '').trim().slice(0, 120) }; ls('bulus', st.bulus); }
    if (f.dataset.af === 'kur') { const k = Number(String(v.kur).replace(',', '.')); if (k > 0 && k < 1000) { st.kur = k; ls('kur', k); } }
    yenile(); if (sheet) sheet.querySelector('.ars-g').scrollTop = 0;
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && sheet) kapat(); });
  // açık sayfayı ve Özet kartını dakikada bir tazele (sayaç ve sıradaki namaz için)
  setInterval(() => { if (aktifArac === 'vakit' || aktifArac === 'yogunluk') yenile(); }, 60000);

  window.ARAC = { ozet, ac, kapat, vakitler, yogunluk };
})();
