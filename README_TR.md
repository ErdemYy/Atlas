<p align="center"><img src="public/icons/icon-192.png" width="84" height="84" alt="Atlas dünya küresi simgesi"></p>

<h1 align="center">Atlas</h1>
<p align="center"><strong>Dünyayı Keşfet.</strong></p>
<p align="center"><a href="https://atlas-app.iz-app.workers.dev">Atlas’ı Aç</a> · <a href="README.md">English</a> · <a href="docs/IPHONE_INSTALLATION_TR.md">iPhone’a Kur</a></p>

![Atlas'ın masaüstü keşif görünümü ve mobil İstanbul ekranı](docs/showcase/hero.webp)

**Bir gezinin ilk merakından dönüşte kalan anılara kadar.** Atlas, gerçek zamanlı Dünya küresini, gezilecek yerleri ve kişisel seyahat planlarını tek bir yerde buluşturur. Ülkeleri Türkçe keşfet, duraklarını haritada birleştir ve gezdiğin yerlerden kendi seyahat haritanı oluştur.

| Keşfet | Bir şehre yakından bak | Kendi haritanı oluştur |
| --- | --- | --- |
| ![Etkileşimli Dünya küresi ve keşif kartları](docs/showcase/discover.webp) | ![Ayasofya fotoğraflı İstanbul şehir rehberi](docs/showcase/city.webp) | ![Ziyaret edilen yerlerle kişisel seyahat haritası](docs/showcase/travel-map.webp) |

| Günlük rota planı | Seyahat günlüğü | Masaüstünde keşif |
| --- | --- | --- |
| ![Atlas'ta günlere ayrılmış seyahat planı](docs/showcase/itinerary.webp) | ![Mobil tarayıcıda Atlas seyahat günlüğü](docs/showcase/journal.webp) | ![Masaüstü tarayıcıda Atlas keşif ekranı ve Dünya küresi](docs/showcase/desktop.webp) |

[Ürün görsellerinin tamamı](docs/showcase/README.md) · [Ayrıntılı sınırlar katmanı](docs/showcase/boundaries.webp)

## Atlas ile neler yapabilirsin?

- **Dünyayı haritadan oku.** Küreyi döndür, şehirlere yakınlaş veya 2D haritaya geç. Sınırlar katmanı, Natural Earth 1:10 milyon verisinden uluslararası sınırları, idari ayrımları, tartışmalı hatları ve ayrı iddia çizgilerini farklı işaretlerle gösterir.
- **Bir destinasyonu tanı.** Her ülkenin özgün Türkçe coğrafya metni ve her şehrin keşif profili var. Editoryal şehir rehberleri yerel bağlamı, GeoNames profilleri idari bölge ile ölçülebilir harita komşuluğunu anlatır.
- **Bir yolculuğu planla.** Kırk hazır rotadan kendi planını çıkar. Günleri, durakları, hazırlık listelerini ve bütçeni birlikte düzenle.
- **Gezinin izini sakla.** Ziyaretlerini, fotoğraflı günlüğünü ve koleksiyonlarını cihazında tut. İstersen bir Atlas yedeği indirip parolayla koru.
- **Çevrimdışı keşfet.** İlk çevrimiçi kullanımın ardından temel haritalar, metinler, quizler ve seyahat planı çevrimdışı açılabilir.

## iPhone, iPad ve Android

iPhone’da [Atlas’ı Safari’de aç](https://atlas-app.iz-app.workers.dev), **Paylaş → Ana Ekrana Ekle** adımını izle ve görünüyorsa **Web Uygulaması Olarak Aç** seçeneğini etkinleştir. Atlas sürümü, 180×180 RGB Apple simgesini ve aynı simgenin standart dosya yolunu sunar. Tarayıcı doğrulaması tamamlandı. Fiziksel iPhone’daki ana ekran önizlemesi cihaz kabulünün parçasıdır. [Ayrıntılı iPhone kurulum ve güncelleme adımları](docs/IPHONE_INSTALLATION_TR.md)

[iPad kurulumu](docs/IPAD_INSTALLATION_TR.md) · [Android kurulumu](docs/ANDROID_INSTALLATION_TR.md) · [Fiziksel cihaz kabulü](docs/DEVICE_ACCEPTANCE_CHECKLIST_TR.md)

## Katalog ve veri yaklaşımı

**195 ülke · 638 şehir · 674 yer · 34 lisanslı fotoğraf.** 113 şehir için özgün editoryal metin, 525 şehir için gazetteer verisinden oluşturulmuş yerel konum profili var. Santorini ve Bali dâhil 22 yeni lisanslı fotoğraf yerel koleksiyona eklendi.

Sınır katmanı Natural Earth’in fiilî yönetim ve ayrı toprak iddiası çizgisi yaklaşımını izler. Konumlara göre fotoğraflar ve metinler yerel pakette bulunur. Lisanslı destinasyon fotoğrafı bulunmayan kayıtlar Atlas'ın nötr görselini kullanır. [Veri kaynakları](docs/GEOGRAPHIC_DATA_SOURCES.md) · [Fotoğraf atıfları](https://atlas-app.iz-app.workers.dev/media/credits.html)

## Geliştirme

React, TypeScript, Vite, Three.js, d3-geo, Dexie ve Cloudflare Workers Static Assets.

```sh
npm ci
npm run dev
npm run build
npm run lint
npm run content:validate
npm run geo:validate
npm run assets:validate
npm test
npx playwright install chromium firefox webkit
npm run test:e2e
```

[Uygulama mimarisi](docs/ARCHITECTURE.md) · [Veri ve yedekleme](docs/DATA_PROTECTION.md) · [Güncel sürüm raporu](docs/reports/ATLAS_V1_1_RELEASE_TR.md)

Ürün görselleri çalışan Atlas arayüzünden alındı. Telefon ve tablet kareleri tarayıcı emülasyonudur. Varlıklar kendi lisanslarını korur. Atlas kaynak kodu için MIT önerisi proje sahibinin onayını bekler.
