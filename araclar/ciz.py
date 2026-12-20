# Umre 1448 çizimleri: 400x240, tek tip palet, düz vektör.
import math, random
W,H=400,240
def svg(name, defs, body):
    open(name+'.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice"><defs>{defs}</defs>{body}</svg>\n')
def lg(id,stops,x2=0,y2=1):
    s=''.join(f'<stop offset="{o}" stop-color="{c}"/>' for o,c in stops)
    return f'<linearGradient id="{id}" x1="0" y1="0" x2="{x2}" y2="{y2}">{s}</linearGradient>'
def sky(id): return f'<rect width="{W}" height="{H}" fill="url(#{id})"/>'
def stars(n,seed,ymax=120):
    r=random.Random(seed); return ''.join(f'<circle cx="{r.uniform(0,W):.1f}" cy="{r.uniform(4,ymax):.1f}" r="{r.choice([0.6,0.8,1.1])}" fill="#fff" opacity="{r.uniform(.4,.9):.2f}"/>' for _ in range(n))
def minaret(x,base,h,w=7,c='#f2ede3',cap='#d9b25f',sh='#d6cfc0'):
    return (f'<rect x="{x-w/2}" y="{base-h}" width="{w}" height="{h}" fill="{c}"/><rect x="{x}" y="{base-h}" width="{w/2}" height="{h}" fill="{sh}" opacity=".5"/>'
            f'<rect x="{x-w/2-2}" y="{base-h*0.62}" width="{w+4}" height="3" fill="{sh}"/><rect x="{x-w/2-1.5}" y="{base-h*0.3}" width="{w+3}" height="2.5" fill="{sh}"/>'
            f'<path d="M{x-w/2} {base-h} L{x} {base-h-14} L{x+w/2} {base-h} Z" fill="{c}"/><circle cx="{x}" cy="{base-h-16}" r="1.6" fill="{cap}"/>')
def dome(cx,base,r,c,hl):
    return f'<path d="M{cx-r} {base} A{r} {r*1.05} 0 0 1 {cx+r} {base} Z" fill="{c}"/><path d="M{cx-r*0.55} {base-r*0.55} A{r} {r} 0 0 1 {cx+r*0.1} {base-r*0.98}" stroke="{hl}" stroke-width="2.2" fill="none" opacity=".6"/><rect x="{cx-0.8}" y="{base-r*1.05-8}" width="1.6" height="8" fill="#d9b25f"/>'
def palm(x,base,s=1):
    t=f'<path d="M{x} {base} q{3*s} {-25*s} {1*s} {-45*s}" stroke="#6b4a2b" stroke-width="{3*s}" fill="none"/>'
    lv=''.join(f'<path d="M{x+1*s} {base-45*s} q{dx*s} {dy*s} {ex*s} {ey*s}" stroke="#2f6b45" stroke-width="{3.2*s}" fill="none" stroke-linecap="round"/>' for dx,dy,ex,ey in [(-14,-6,-22,6),(14,-6,22,6),(-8,-10,-18,-8),(8,-10,18,-8),(0,-8,2,-16)])
    return t+lv
def umbrellas(y,xs,c='#f6f1e7'):
    return ''.join(f'<rect x="{x-1}" y="{y}" width="2" height="16" fill="#cfc6b4"/><path d="M{x-14} {y+2} Q{x} {y-10} {x+14} {y+2} Z" fill="{c}"/><path d="M{x-14} {y+2} Q{x-7} {y-2} {x} {y+2} Q{x+7} {y-2} {x+14} {y+2}" fill="#e3dccd"/>' for x in xs)

# 1 Kâbe — gece
d=lg('s',[(0,'#0b1a2c'),(0.7,'#1e3a55'),(1,'#36577a')])+lg('m',[(0,'#efe9dc'),(1,'#cfc6b2')])
b=sky('s')+stars(45,1,110)+'<path d="M344 34 a14 14 0 1 0 10 24 a11 11 0 1 1 -10 -24z" fill="#f3e3b3"/>'
b+='<path d="M250 150 L250 70 L258 62 L258 40 L264 28 L270 40 L270 62 L278 70 L278 150 Z" fill="#2a4a6b"/><circle cx="264" cy="50" r="6.5" fill="#e9d9a6"/><path d="M264 28 L264 14" stroke="#3c7a5a" stroke-width="2.5"/><circle cx="264" cy="12" r="2" fill="#d9b25f"/>'
b+='<rect x="0" y="128" width="400" height="30" fill="#132538"/>'+''.join(f'<rect x="{x}" y="{y}" width="5" height="{158-y}" fill="#18304a"/><circle cx="{x+2.5}" cy="{y-3}" r="1.5" fill="#e6c97a" opacity=".8"/>' for x,y in [(40,100),(92,96),(150,104),(318,100),(368,98)])
b+='<ellipse cx="200" cy="200" rx="230" ry="62" fill="url(#m)"/><ellipse cx="200" cy="200" rx="150" ry="38" fill="none" stroke="#bdb39c" stroke-width="1" opacity=".6"/>'
r=random.Random(7); b+=''.join(f'<circle cx="{200+math.cos(a)*rx:.1f}" cy="{198+math.sin(a)*ry:.1f}" r="1.6" fill="{r.choice(["#ffffff","#f4efe4","#e0d9c8","#cfc7b6"])}"/>' for a,rx,ry in [(r.uniform(0,6.28),r.uniform(90,170),r.uniform(22,42)) for _ in range(170)])
b+='<path d="M168 196 L168 140 L210 130 L210 190 Z" fill="#0d0d0d"/><path d="M210 130 L240 140 L240 196 L210 190 Z" fill="#1d1d1d"/><path d="M168 140 L198 132 L240 140 L210 130 Z" fill="#2b2b2b"/>'
b+='<path d="M168 152 L210 142 L210 148 L168 158 Z" fill="#d9b25f"/><path d="M210 142 L240 152 L240 158 L210 148 Z" fill="#b8913f"/><rect x="190" y="160" width="10" height="20" fill="#c9a24e" transform="skewY(-13) translate(0 46)"/>'
b+='<path d="M166 190 Q126 196 128 176 Q131 158 166 154" fill="none" stroke="#ece6d8" stroke-width="5" stroke-linecap="round"/><path d="M166 190 Q126 196 128 176 Q131 158 166 154" fill="none" stroke="#c9bfa9" stroke-width="1.2" transform="translate(0 3)"/>'
b+='<rect x="252" y="192" width="12" height="12" fill="#cfae5c"/><path d="M250 192 Q258 180 266 192 Z" fill="#e2c06a"/><rect x="255" y="195" width="6" height="9" fill="#8a6d2f" opacity=".6"/>'
svg('kabe',d,b)

# 2 Mescid-i Nebevi — gün batımı
d=lg('s',[(0,'#7a5b8c'),(0.45,'#e98e6b'),(1,'#f7c88a')])+lg('g',[(0,'#3aa06a'),(1,'#1f6e47')])
b=sky('s')+'<circle cx="320" cy="118" r="26" fill="#ffd9a0" opacity=".9"/>'
b+='<rect x="0" y="150" width="400" height="90" fill="#efe7d8"/><rect x="0" y="120" width="400" height="34" fill="#f3ede2"/>'+''.join(f'<path d="M{x} 154 L{x} 134 Q{x+7} 124 {x+14} 134 L{x+14} 154 Z" fill="#cbbfa9"/>' for x in range(6,400,22))
b+=minaret(60,122,80)+minaret(132,122,96)+minaret(268,122,96)+minaret(340,122,80)
b+='<rect x="166" y="104" width="68" height="18" fill="#f3ede2"/><rect x="166" y="104" width="68" height="3" fill="#d9cfbd"/>'
b+='<rect x="178" y="90" width="44" height="15" fill="#1f6e47"/><rect x="178" y="90" width="44" height="2.5" fill="#d9b25f"/>'+''.join(f'<rect x="{x}" y="94" width="3" height="8" rx="1.5" fill="#164f34"/>' for x in range(182,220,6))
b+='<path d="M178 91 C178 62 222 62 222 91 Z" fill="url(#g)"/>'+''.join(f'<path d="M200 66 Q{200+dx} 76 {200+dx*1.6:.1f} 91" stroke="#185c3b" stroke-width="1" fill="none" opacity=".55"/>' for dx in (-14,-7,0,7,14))
b+='<path d="M186 82 Q188 70 198 66" stroke="#bdf0cf" stroke-width="2.2" fill="none" opacity=".6"/><rect x="199.2" y="54" width="1.6" height="12" fill="#d9b25f"/><circle cx="200" cy="57" r="2" fill="#d9b25f"/><path d="M197 49 a4.5 4.5 0 1 0 6 -1.5 a3.4 3.4 0 1 1 -6 1.5z" fill="#d9b25f"/>'
b+=dome(244,104,9,'#cfd6d4','#fff')
b+=dome(110,122,12,'#efe9df','#fff')+dome(290,122,12,'#efe9df','#fff')
b+=umbrellas(190,[30,90,150,250,310,370])+umbrellas(206,[60,120,280,340])
svg('nebevi',d,b)

# 3 Otel — Medine
d=lg('s',[(0,'#8cc6dd'),(1,'#f0e6cf')])
b=sky('s')+'<circle cx="60" cy="50" r="18" fill="#fff4cf"/>'+minaret(46,200,110,8)+minaret(354,200,96,7)
b+='<rect x="120" y="58" width="160" height="150" fill="#e7dcc6"/><rect x="200" y="58" width="80" height="150" fill="#d8cab0"/><rect x="114" y="50" width="172" height="10" fill="#cdbd9e"/>'
b+=''.join(f'<rect x="{x}" y="{y}" width="12" height="10" fill="{"#7fa6b8" if (x+y)%3 else "#f3d9a0"}" opacity=".9"/>' for y in range(68,196,16) for x in range(130,272,18))
b+='<rect x="0" y="206" width="400" height="34" fill="#efe7d8"/><rect x="170" y="186" width="60" height="22" fill="#8a6d45"/>'+umbrellas(208,[30,80,320,370])
svg('otel-medine',d,b)

# 4 Otel — Mekke (Saat Kulesi)
d=lg('s',[(0,'#23395b'),(0.55,'#b8738a'),(1,'#f2b880')])+lg('t',[(0,'#e3d3b0'),(1,'#b8a47e')])
b=sky('s')+stars(18,4,70)
b+='<path d="M60 240 L60 150 L130 150 L130 120 L270 120 L270 150 L340 150 L340 240 Z" fill="#c7b38c"/><path d="M200 120 L270 120 L270 150 L340 150 L340 240 L200 240 Z" fill="#a8946d" opacity=".55"/>'
b+='<path d="M168 120 L168 64 L176 56 L176 40 L224 40 L224 56 L232 64 L232 120 Z" fill="url(#t)"/><circle cx="200" cy="70" r="17" fill="#f6f2e6" stroke="#d9b25f" stroke-width="3"/><path d="M200 70 L200 58 M200 70 L209 74" stroke="#1e3a2e" stroke-width="2"/>'
b+='<path d="M184 40 L190 22 L210 22 L216 40 Z" fill="#2f8f5b"/><path d="M196 22 L200 4 L204 22 Z" fill="#d9b25f"/><path d="M200 2 a3 3 0 1 0 3 4" stroke="#d9b25f" stroke-width="1.4" fill="none"/>'
b+=''.join(f'<rect x="{x}" y="{y}" width="6" height="5" fill="#f7dca0" opacity=".85"/>' for y in range(160,236,14) for x in list(range(70,130,14))+list(range(276,336,14)))
b+=''.join(f'<rect x="{x}" y="{y}" width="5" height="5" fill="#f7dca0" opacity=".7"/>' for y in range(128,148,10) for x in range(140,262,12))
svg('otel-mekke',d,b)

# 5 Kuba
d=lg('s',[(0,'#7fbbd6'),(1,'#eef1e6')])
b=sky('s')+'<path d="M0 190 Q100 170 200 188 T400 182 L400 240 L0 240Z" fill="#e8d3a9"/>'
b+='<rect x="80" y="130" width="240" height="66" fill="#f6f3ec"/>'+''.join(f'<path d="M{x} 196 L{x} 168 Q{x+8} 156 {x+16} 168 L{x+16} 196 Z" fill="#d9d2c3"/>' for x in range(92,310,26))
b+=dome(130,130,16,'#fbfaf6','#fff')+dome(170,130,14,'#fbfaf6','#fff')+dome(230,130,14,'#fbfaf6','#fff')+dome(270,130,16,'#fbfaf6','#fff')+dome(200,128,22,'#ffffff','#fff')
b+=minaret(84,196,104,8)+minaret(316,196,104,8)+palm(40,214,1)+palm(364,214,0.9)
svg('kuba',d,b)

# 6 Uhud
d=lg('s',[(0,'#9cc9e0'),(1,'#f6e7c9')])
b=sky('s')+'<path d="M0 170 L40 120 L80 132 L130 82 L170 104 L215 70 L262 110 L300 92 L350 128 L400 110 L400 240 L0 240Z" fill="#9a5b3a"/><path d="M130 82 L170 104 L215 70 L210 140 L120 150Z" fill="#b06d45" opacity=".6"/>'
b+='<path d="M0 190 Q120 168 240 186 T400 184 L400 240 L0 240Z" fill="#e2c79a"/><path d="M240 200 Q270 176 300 200 Z" fill="#c9a575"/>'
b+='<rect x="70" y="196" width="130" height="14" fill="none" stroke="#7a6a52" stroke-width="2"/>'+''.join(f'<line x1="{x}" y1="196" x2="{x}" y2="210" stroke="#7a6a52" stroke-width="1"/>' for x in range(78,200,8))
svg('uhud',d,b)

# 7 Kıbleteyn
d=lg('s',[(0,'#86bfd9'),(1,'#f2eadb')])
b=sky('s')+'<rect x="0" y="196" width="400" height="44" fill="#e9dcc1"/>'
b+='<rect x="96" y="132" width="208" height="66" fill="#f7f4ee"/>'+''.join(f'<path d="M{x} 198 L{x} 172 Q{x+8} 160 {x+16} 172 L{x+16} 198 Z" fill="#d8d0bf"/>' for x in range(108,292,24))
b+=dome(160,132,26,'#ffffff','#fff')+dome(240,132,26,'#ffffff','#fff')+minaret(100,198,118,9)+minaret(300,198,118,9)
svg('kibleteyn',d,b)

# 8 Nur Dağı · Hira
d=lg('s',[(0,'#0f2238'),(0.7,'#3a4f6e'),(1,'#d79c78')])
b=sky('s')+stars(40,8,100)+'<path d="M40 240 L150 120 L196 50 L214 60 L250 112 L360 240Z" fill="#3e2a22"/><path d="M196 50 L214 60 L250 112 L300 240 L210 240 L205 90Z" fill="#5a3b2c" opacity=".7"/>'
b+='<circle cx="207" cy="72" r="5" fill="#ffd98a"/><circle cx="207" cy="72" r="14" fill="#ffd98a" opacity=".2"/>'
b+='<path d="M160 240 L190 210 L170 190 L200 166 L184 146 L206 120 L196 100" stroke="#e6c48a" stroke-width="1.5" stroke-dasharray="3 4" fill="none" opacity=".8"/><path d="M0 220 Q100 205 200 222 T400 214 L400 240 L0 240Z" fill="#26190f"/>'
svg('hira',d,b)

# 9 Sevr
d=lg('s',[(0,'#a6c9dc'),(1,'#f3e3c3')])
b=sky('s')+'<path d="M0 240 L60 170 L120 150 L190 80 L240 100 L300 140 L360 160 L400 150 L400 240Z" fill="#7d5a44"/><path d="M190 80 L240 100 L300 140 L280 240 L200 240Z" fill="#94705a" opacity=".6"/>'
b+='<ellipse cx="214" cy="104" rx="7" ry="5" fill="#2a1a12"/><path d="M0 214 Q140 196 260 212 T400 206 L400 240 L0 240Z" fill="#dcc195"/>'
svg('sevr',d,b)

# 10 Arafat · Cebel-i Rahme
d=lg('s',[(0,'#8fc4de'),(1,'#f7ecd2')])
b=sky('s')+'<circle cx="330" cy="50" r="20" fill="#fff3c8"/><path d="M0 170 Q100 150 200 160 T400 150 L400 240 L0 240Z" fill="#c9a36f" opacity=".5"/>'
b+='<path d="M110 196 Q150 120 200 112 Q250 120 290 196 Z" fill="#8c6a4f"/><path d="M200 112 Q250 120 290 196 L220 196 Z" fill="#a17b5c" opacity=".7"/><rect x="196" y="72" width="8" height="42" fill="#fbfaf6"/><rect x="193" y="70" width="14" height="4" fill="#e9e4d8"/>'
b+='<rect x="0" y="194" width="400" height="46" fill="#e6d2a8"/>'+''.join(f'<path d="M{x} 222 L{x+9} 210 L{x+18} 222 Z" fill="#fbfaf6"/>' for x in range(0,400,22))
svg('arafat',d,b)

# 11 Müzdelife — gece
d=lg('s',[(0,'#0c1a2b'),(1,'#2d4766')])
b=sky('s')+stars(55,11,150)+'<path d="M300 40 a12 12 0 1 0 9 21 a9.5 9.5 0 1 1 -9 -21z" fill="#f3e3b3"/>'
b+='<path d="M0 180 L60 150 L120 166 L190 140 L260 160 L330 138 L400 158 L400 240 L0 240Z" fill="#1a2a3c"/><rect x="0" y="196" width="400" height="44" fill="#3a3a33"/>'
r=random.Random(3); b+=''.join(f'<circle cx="{r.uniform(0,400):.0f}" cy="{r.uniform(200,238):.0f}" r="{r.uniform(.8,1.6):.1f}" fill="#cfc6b0" opacity=".7"/>' for _ in range(70))
b+=''.join(f'<circle cx="{x}" cy="{186}" r="2" fill="#ffd98a"/>' for x in range(20,400,40))
svg('muzdelife',d,b)

# 12 Mina
d=lg('s',[(0,'#9ccbe2'),(1,'#f4ead3')])
b=sky('s')+'<path d="M0 150 L50 110 L110 130 L170 96 L240 126 L300 100 L360 124 L400 112 L400 240 L0 240Z" fill="#a0785a"/>'
for row,(y,s) in enumerate([(150,12),(172,15),(198,19)]):
    b+=''.join(f'<path d="M{x} {y+s} L{x+s*0.15} {y} L{x+s*0.85} {y} L{x+s} {y+s} Z" fill="#fbfaf6" stroke="#d9d2c2" stroke-width=".6"/>' for x in range(-s+(row*7)%s,400,int(s*1.15)))
b+='<rect x="0" y="222" width="400" height="18" fill="#e3d6ba"/>'
svg('mina',d,b)

# 13 Mescit (Zülhuleyfe, Ten'im, Yedi Mescitler)
d=lg('s',[(0,'#bfe0ef'),(1,'#f6efe0')])
b=sky('s')+'<path d="M0 200 Q120 186 220 200 T400 196 L400 240 L0 240Z" fill="#e6d4ae"/>'
b+='<rect x="70" y="120" width="260" height="84" fill="#fbf9f4"/>'+''.join(f'<path d="M{x} 204 L{x} 158 Q{x+11} 140 {x+22} 158 L{x+22} 204 Z" fill="#e0d8c8"/>' for x in range(82,320,30))
b+='<rect x="70" y="118" width="260" height="6" fill="#e9e3d6"/>'+dome(200,118,20,'#ffffff','#fff')+minaret(350,204,124,10)+palm(36,214,1)
svg('mescit',d,b)
print('ok')
