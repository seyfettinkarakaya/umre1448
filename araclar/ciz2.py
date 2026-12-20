# Umre 1448 — ibadet ve çocuk çizimleri (elle yazılmış SVG). gorseller/ içinde çalıştır.
def yaz(ad, vb, govde, defs=''):
    open(ad + '.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}">{"<defs>"+defs+"</defs>" if defs else ""}{govde}</svg>\n')

# Maskot: Deve "Hamdi" (yüz ifadeli, insan figürü yok)
yaz('deve', '0 0 200 200', '''
<ellipse cx="100" cy="186" rx="70" ry="8" fill="#000" opacity=".12"/>
<path d="M52 150 v30 M70 154 v28 M128 154 v28 M146 150 v30" stroke="#b07a3c" stroke-width="10" stroke-linecap="round"/>
<path d="M40 128 C40 92 64 78 84 92 C92 66 120 64 128 92 C146 84 160 100 156 128 C152 152 46 156 40 128Z" fill="#e0a95f"/>
<path d="M84 92 C92 66 120 64 128 92" fill="#d39548"/>
<path d="M58 104 q10 -6 20 0 q10 6 20 0 q10 -6 20 0 q10 6 20 0" stroke="#c0392b" stroke-width="5" fill="none" stroke-linecap="round"/>
<path d="M58 112 q10 -6 20 0 q10 6 20 0 q10 -6 20 0 q10 6 20 0" stroke="#f1c40f" stroke-width="4" fill="none" stroke-linecap="round"/>
<path d="M150 118 C164 104 160 72 156 56" stroke="#e0a95f" stroke-width="20" fill="none" stroke-linecap="round"/>
<ellipse cx="160" cy="46" rx="26" ry="20" fill="#e8b46c"/>
<ellipse cx="180" cy="52" rx="10" ry="8" fill="#f3cd92"/><circle cx="183" cy="50" r="1.8" fill="#7a4b1d"/>
<path d="M146 30 q-4 -10 4 -12 q4 6 0 12z" fill="#c98b40"/>
<circle cx="160" cy="42" r="6.5" fill="#fff"/><circle cx="162" cy="43" r="4" fill="#2b1a0e"/><circle cx="163.5" cy="41.5" r="1.4" fill="#fff"/>
<path d="M152 33 q8 -4 15 0" stroke="#7a4b1d" stroke-width="2" fill="none" stroke-linecap="round"/>
<path d="M172 60 q6 4 12 0" stroke="#7a4b1d" stroke-width="2.2" fill="none" stroke-linecap="round"/>
<ellipse cx="170" cy="56" rx="4" ry="2.6" fill="#f08a8a" opacity=".7"/>
<path d="M40 126 q-14 4 -12 20" stroke="#c98b40" stroke-width="6" fill="none" stroke-linecap="round"/>''')

# İslami geometrik desen (8 köşeli yıldız), arka plan döşemesi
yaz('desen', '0 0 60 60', '''
<g fill="none" stroke="#d9b25f" stroke-width="1" opacity=".55">
<path d="M30 6 L36 24 L54 30 L36 36 L30 54 L24 36 L6 30 L24 24Z"/>
<rect x="17" y="17" width="26" height="26" transform="rotate(45 30 30)"/>
<rect x="17" y="17" width="26" height="26"/>
<circle cx="30" cy="30" r="4"/>
<path d="M0 0 L8 8 M60 0 L52 8 M0 60 L8 52 M60 60 L52 52"/></g>''')

# Adım rozetleri (120x120)
def rozet(ad, bg1, bg2, ic):
    yaz(ad, '0 0 120 120', f'<circle cx="60" cy="60" r="58" fill="url(#g)"/><circle cx="60" cy="60" r="52" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2" stroke-dasharray="3 5"/>{ic}',
        f'<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{bg1}"/><stop offset="1" stop-color="{bg2}"/></linearGradient>')
rozet('ad-ihram', '#e9f5ef', '#9fd8bd', '<path d="M30 64 h60 v26 a4 4 0 0 1 -4 4 h-52 a4 4 0 0 1 -4 -4z" fill="#fff"/><path d="M36 72 h48 M36 80 h48" stroke="#dbeee4" stroke-width="2"/><path d="M34 60 C40 34 58 28 74 30 L92 34 L80 62 C66 54 50 56 34 60z" fill="#fff"/><path d="M48 50 C58 42 70 40 82 40" stroke="#dbeee4" stroke-width="2" fill="none"/><circle cx="90" cy="28" r="10" fill="#e9c46a"/><path d="M85 28 l3.5 3.5 l6 -7" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>')
rozet('ad-telbiye', '#fff3d6', '#f2c46d', '<path d="M30 40 h50 a10 10 0 0 1 10 10 v18 a10 10 0 0 1 -10 10 h-30 l-14 12 v-12 h-6 a10 10 0 0 1 -10 -10 v-18 a10 10 0 0 1 10 -10z" fill="#fff"/><text x="57" y="66" font-family="Amiri,serif" font-size="22" text-anchor="middle" fill="#0b5a41">لبيك</text>')
rozet('ad-tavaf', '#1b3150', '#0b1a2c', '<ellipse cx="60" cy="66" rx="40" ry="22" fill="none" stroke="#e9c46a" stroke-width="3" stroke-dasharray="6 5"/><path d="M98 60 l4 8 l-9 -1z" fill="#e9c46a"/><path d="M44 74 v-30 l16 -6 l16 6 v30 l-16 6z" fill="#111"/><path d="M60 38 l16 6 l-16 6 l-16 -6z" fill="#2c2c2c"/><path d="M44 54 l16 6 l16 -6 v5 l-16 6 l-16 -6z" fill="#d9b25f"/>')
rozet('ad-zemzem', '#e3f1fb', '#8cc3ea', '<path d="M40 44 h40 l-5 40 a6 6 0 0 1 -6 5 h-18 a6 6 0 0 1 -6 -5z" fill="#fff"/><path d="M42 58 h36 l-3 26 a6 6 0 0 1 -6 5 h-18 a6 6 0 0 1 -6 -5z" fill="#4aa3df"/><path d="M60 22 c6 9 10 14 10 19 a10 10 0 0 1 -20 0 c0 -5 4 -10 10 -19z" fill="#4aa3df"/><circle cx="52" cy="66" r="3" fill="#fff" opacity=".7"/>')
rozet('ad-say', '#fde7dc', '#f0a07a', '<path d="M14 92 Q30 50 46 92Z" fill="#c9a06b"/><path d="M74 92 Q90 54 106 92Z" fill="#c9a06b"/><path d="M40 76 H80" stroke="#fff" stroke-width="3" stroke-dasharray="5 4"/><path d="M76 71 l7 5 l-7 5z" fill="#fff"/><rect x="52" y="64" width="4" height="24" rx="2" fill="#1f9d62"/><rect x="64" y="64" width="4" height="24" rx="2" fill="#1f9d62"/><text x="30" y="104" font-size="10" font-weight="800" text-anchor="middle" fill="#7a4b1d" font-family="sans-serif">SAFA</text><text x="90" y="104" font-size="10" font-weight="800" text-anchor="middle" fill="#7a4b1d" font-family="sans-serif">MERVE</text>')
rozet('ad-tiras', '#efe8fb', '#b9a3e6', '<circle cx="44" cy="76" r="11" fill="none" stroke="#fff" stroke-width="5"/><circle cx="76" cy="76" r="11" fill="none" stroke="#fff" stroke-width="5"/><path d="M50 67 L80 30 M70 67 L40 30" stroke="#fff" stroke-width="6" stroke-linecap="round"/><circle cx="60" cy="52" r="3" fill="#7b5fc4"/><path d="M84 40 l4 -8 l4 8 l8 2 l-6 5 l2 8 l-8 -4 l-8 4 l2 -8 l-6 -5z" fill="#e9c46a"/>')

# Çocuk oyun kartı görselleri
yaz('oy-yildiz', '0 0 40 40', '<path d="M20 2l5.6 11.6 12.6 1.6-9.2 8.8 2.4 12.6L20 30.4 8.6 36.6 11 24 1.8 15.2l12.6-1.6z" fill="#f7c33a" stroke="#e0a106" stroke-width="1.5" stroke-linejoin="round"/>')
yaz('balon', '0 0 400 140', '''<rect width="400" height="140" fill="#7fd3f7"/>
<circle cx="340" cy="34" r="20" fill="#ffe27a"/>
<g fill="#fff" opacity=".9"><ellipse cx="80" cy="40" rx="34" ry="13"/><ellipse cx="104" cy="34" rx="22" ry="12"/><ellipse cx="250" cy="26" rx="28" ry="10"/><ellipse cx="270" cy="20" rx="16" ry="9"/></g>
<path d="M0 112 Q60 84 120 106 T240 102 T400 96 V140 H0Z" fill="#f6d79b"/><path d="M0 124 Q80 104 170 120 T400 114 V140 H0Z" fill="#efc77d"/>
<path d="M300 112 l12 -40 l12 40z" fill="#fff"/><rect x="309" y="58" width="6" height="16" fill="#fff"/><circle cx="312" cy="56" r="3" fill="#e9c46a"/>''')
