# Umre 2027 — aile yolculuk uygulaması

Telefondan açılan, ana ekrana eklenebilen yolculuk uygulaması: program, uçuşlar, oteller, belgeler, yapılacaklar, harcama ve hesaplaşma, duyurular. İnternet yokken son yüklenen veriyi gösterir.

Bu depo yalnız arayüzü yayımlar (GitHub Pages). **Veri, adres ya da anahtar içermez.**

- Veri: Seyfettin'in Drive'ında `Umre 2027/umre2027-veri.json`.
- Belgeler: `Umre 2027/Belgeler` klasörü. Uygulama yalnız dosya adını ve Drive linkini gösterir; dosyayı açabilmek Drive paylaşımına bağlıdır.
- Aradaki servis: `apps-script/Kod.gs` (Google Apps Script web uygulaması). Anahtarları `kurulum()` üretir ve Komut Dosyası Özellikleri'nde tutar.

## Kurulum (bir kez)

1. script.google.com › Yeni proje, adı "Umre 2027". `apps-script/Kod.gs` içeriğini yapıştır, kaydet.
2. `kurulum` işlevini çalıştır, Drive iznini ver.
3. Dağıt › Yeni dağıtım › Web uygulaması: "Şu kullanıcı olarak çalıştır: Ben", "Erişimi olanlar: Herkes". Çıkan Web uygulaması URL'sini kodun başındaki `WEB_URL`'ye yapıştır, kaydet.
4. `linkler` işlevini çalıştır. Yürütme günlüğünde iki link çıkar:
   - **Aile linki**: WhatsApp grubuna atılır. Herkes açar, bakar.
   - **Senin linkin**: sonunda `&w=` vardır, düzenlemeyi açar; kimseyle paylaşılmaz.
5. Telefonda linki aç › Paylaş › Ana Ekrana Ekle.

Aile linki başkasına geçerse: `aileKodunuYenile` ve ardından `linkler` çalıştır, yeni aile linkini gruba at.

## Güncelleme

- Yapılacaklar, harcamalar, duyurular: uygulamada **Düzenle** (yalnız Seyfettin'in linkinde görünür).
- Uçuş, otel ve program bilgisi: Drive'daki `umre2027-veri.json` içindeki `info` bölümü.
- Arayüz değişince `sw.js` içindeki `SURUM` artırılır.
