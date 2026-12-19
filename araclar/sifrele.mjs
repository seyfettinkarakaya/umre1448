// Kullanım: UMRE_KOD=<aile kodu> node araclar/sifrele.mjs <düz veri.json>  → veri.enc.json yazar.
// Aile kodu depoya yazılmaz. Biçim app.js'deki coz() ile birebir: PBKDF2-SHA256 → AES-GCM-256.
import { readFileSync, writeFileSync } from 'node:fs';
import { webcrypto as wc } from 'node:crypto';
const kod = process.env.UMRE_KOD || '', kaynak = process.argv[2];
if (!/^[A-Za-z0-9]{12,64}$/.test(kod) || !kaynak) { console.error('UMRE_KOD ve kaynak dosya gerekli'); process.exit(1); }
const veri = JSON.parse(readFileSync(kaynak, 'utf8'));
for (const k of ['up', 'info', 'notes', 'todos', 'exp', 'belgeler']) if (!(k in veri)) { console.error('eksik alan: ' + k); process.exit(1); }
const b64 = u => Buffer.from(u).toString('base64'), TEKRAR = 600000;
const tuz = wc.getRandomValues(new Uint8Array(16)), iv = wc.getRandomValues(new Uint8Array(12));
const ham = await wc.subtle.importKey('raw', new TextEncoder().encode(kod), 'PBKDF2', false, ['deriveKey']);
const anahtar = await wc.subtle.deriveKey({ name: 'PBKDF2', salt: tuz, iterations: TEKRAR, hash: 'SHA-256' }, ham, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const ct = await wc.subtle.encrypt({ name: 'AES-GCM', iv }, anahtar, new TextEncoder().encode(JSON.stringify(veri)));
writeFileSync(new URL('../veri.enc.json', import.meta.url), JSON.stringify({ v: 1, i: TEKRAR, tuz: b64(tuz), iv: b64(iv), ct: b64(ct) }) + '\n');
console.log('veri.enc.json yazıldı');
