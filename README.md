# Umre 1448 — aile yolculuk uygulaması

Telefondan açılan, ana ekrana eklenebilen yolculuk uygulaması: program, uçuşlar, oteller, belgeler, yapılacaklar, harcama ve hesaplaşma, duyurular. İnternet yokken cihazdaki son kaydı gösterir.

- **Veri** `veri.enc.json` içinde, aile koduyla şifreli (PBKDF2-SHA256 → AES-GCM-256). Kod depoda yoktur; aile linkinin `#k=…` kısmıyla gelir ve sunucuya gitmez.
- **Belgeler** (pasaport, bilet, otel, vize) Seyfettin'in Drive'ında durur. Uygulama yalnız Drive linklerini gösterir; açabilmek Drive paylaşımına bağlıdır.
- Görseller `gorseller/` altındaki çizimlerdir (bu uygulama için çizildi; fotoğraf değildir).
- Sayfalar yana kaydırılır, alttaki sekmeler aynı sayfalara götürür. iPhone'da Safari › Paylaş › Ana Ekrana Ekle; Android'de Chrome › Uygulamayı yükle.
- Uygulama yalnız okur; veriyi Claude günceller: düz veriyi düzenler, `UMRE_KOD=… node araclar/sifrele.mjs veri.json` ile şifreler, yükler.
- Arayüz değişince `sw.js` içindeki `SURUM` artırılır.
