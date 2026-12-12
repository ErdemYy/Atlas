# Atlas v1.0.0 final teslim raporu

## Yayın kaydı

- Tarih 10 Aralık 2026
- Canlı uygulama [Atlas](https://atlas-app.iz-app.workers.dev)
- Cloudflare Worker `atlas-app` · Workers Free Static Assets · version ID `ef649bce-f5b9-41f5-9032-950913c9daf1`
- Service Worker `1.0.0-6af4fcc67b89`
- Fiziksel iPhone, iPad ve Android kabulü **PENDING USER VALIDATION**. [Kabul listesi](../DEVICE_ACCEPTANCE_CHECKLIST_TR.md)

## İş paketleri

| Paket | Teslim |
|---|---|
| A ve B · Altyapı ve marka | React 19.3, Vite 8.4, strict TypeScript 6.0, Fraunces ve DM Sans. Çizgisel SVG küre, wordmark, favicon ve opak iOS/Android simgeleri. Açık yüzey, petrol mavisi aksiyon, fotoğraflı kartlar ve ortak etkileşim durumları. |
| C · Dünya küresi | Three.js 0.187, iki doku görünümü, drag/pinch/tekerlek, otomatik dönüş, 3D ülke raycast, şehir marker’ı, odak, katman ve vektör 2D geri dönüşü. Marker’lar tek instanced çizimle işlenir. |
| D ve E · Katalog ve keşif | Yerel ve Türkçe karakter duyarlı arama, alternatif adlar, ülke/şehir/yer detayları, kıta filtreleri, günlük fotoğraflı keşif ve 2024 referans yıllı nüfus verisi. |
| F · Kişisel seyahat haritası | Vektör 2D ülke dolgu durumları, şehir/yer işaretçileri, rota çizgisi, seçilebilir coğrafya, doğrudan ve türetilen ziyaret kayıtları, tarihli ve tarihsiz tekrar ziyaret. |
| G · Rotalar | Hazır rotayı kişisel kopyalama, durak sıralama, gün planı, tarih ve not, arşivleme, hazırlık listesi, tek para biriminde bütçe ve kuş uçuşu mesafe. |
| H · Koleksiyonlar ve günlük | Koleksiyon kapağı/sıralama, kişisel günlük notu ve fotoğraf, düzenleme/silme. |
| I · Quiz | Çoktan seçmeli ve harita üzerinden ülke seçimi, erişilebilir liste alternatifi, cihazda test geçmişi. |
| J · Profil ve veri | Profil, benzersiz ziyaretler, dijital keşif, kıta göstergeleri, yıllık kayıt özeti, PNG kartları, IndexedDB ve düz ve şifreli yedekler, doğrulanmış geri yükleme. |
| K · PWA | Manifest, maskable ve Apple simgeleri, kurulum rehberi, sürümlü yükleme ve isteğe bağlı güncelleme. Çekirdek içerik çevrimdışı, yüksek çözünürlüklü fotoğraflar isteğe bağlı önbelleğe alınır. |
| L · Kalite ve yayın | TypeScript, ESLint, katalog/geometri/varlık doğrulama, Vitest, Playwright, paket denetimi, üretim başlıkları ve Cloudflare HTTPS. |

## İçerik, coğrafi doğruluk ve lisans

- **195 ülke** · 193 BM üyesi ve iki gözlemci devlet. 194 ülkenin sayısal kimliği 241 çizim özelliği içeren Natural Earth 1:50m geometrisiyle eşleşir. Tuvalu katalogdan ve konum listesinden açılabilir. Haritadaki sınırlar Natural Earth’in fiilî yönetim yaklaşımını izler. [Veri kaynakları](../GEOGRAPHIC_DATA_SOURCES.md)
- **632 şehir**, **672 yer**. Yerlerin 12’si editoryal, 660’ı GeoNames sınıflarından seçilmiş kaynak kayıtlarıdır. Bunlara ek olarak **40 hazır rota**, **765 çoktan seçmeli soru** ve **10 harita sorusu** vardır. Ülke nüfusu **194** kayıt için 2024 Dünya Bankası kesitinden gelir.
- İstanbul, Londra, Tokyo, New York, Sydney, Cape Town ve Rio de Janeiro ülke katmanıyla karşılaştırıldı. New York ve Rio için kıyı genelleştirmesi nedeniyle 0,12° test toleransı kullanıldı. Enlem-boylam ters dönüşümü kutuplar ve antimeridian yakınında, rota mesafesi tarih çizgisi geçişinde test edildi.
- 12 yerel destinasyon fotoğrafı dosya bazında kaynaklandırıldı. Blue Marble dokusu ve renk uyarlaması, Natural Earth, GeoNames, ülke ODbL verisi, bayrak ve font lisansları kayıt altında. Paket, lisans metinlerini ve Apache bildirimlerini içerir. [Varlık lisansları](../ASSET_LICENSES.md) · [Canlı fotoğraf atıfları](https://atlas-app.iz-app.workers.dev/media/credits.html)

## Güvenlik, veri koruma ve test

- Dexie şema sürümü 2, işlem içi yazma ve kullanılmayan Blob temizliği kullanır. Medya kod çözmeden önce imza, format ve çözünürlük sınırlarıyla denetlenir. Yeniden kodlama EXIF/GPS bilgilerini kaldırır.
- Normal ve şifreli `.atlasbackup` yedekleri, SHA-256 manifesti ve ayrı ikili medya segmentleri kullanır. Şifreli paket AES-GCM ve PBKDF2-HMAC-SHA-256 kullanır. Geri yükleme önce doğrulanır ve ayrı kullanıcı onayından sonra atomik yazılır. Yanlış parola, bozuk veri ve iptal senaryoları tarayıcıda sınandı. [Yedek biçimi](../BACKUP_FORMAT.md)
- TypeScript, lint, production build, content:validate, geo:validate ve assets:validate geçti. npm audit **0** bilinen açık bildirdi. Dağıtım denetimi referans, kimlik bilgisi, tarayıcı profili, yedek, gizli dosya ve test çıktısı dışlamasını kontrol etti.
- Vitest **5 geçti**. Son yerel Chromium paketi **8 geçti**. Canlı Chromium, WebKit, Firefox sonucu **16 geçti, 8 senaryo hedef tarayıcıya göre kapsam dışı bırakıldı**. Son Cloudflare sürümünde canlı duman testi ve 390×844 harita yakınlaştırma geçti.
- Canlı HTTPS’de CSP, frame engeli, MIME koruması, referrer ve izin politikası, SPA yenileme, manifest, PWA ikonları ve çevrimdışı yeniden açılış denetlendi. Cloudflare kendi NEL yanıt başlığını ekler. Atlas kaynak kodunda uygulama analitiği veya harici tile isteği bulunmaz. Canlı akışta uygulama kaynaklı harici istek, HTTP varlık hatası veya sayfa hatası görülmedi.

## Ölçümler

Windows, Chromium emülasyonu, 1440×900 ve DPR 1, ANGLE SwiftShader yazılımsal WebGL. Süre ve FPS, aynı render motorunu içeren yerel ölçüm örneğidir. Paket ve çekirdek önbellek boyutları yayımlanan son paketten ölçüldü. Fiziksel mobil cihaz GPU ölçümü bekliyor.

| Ölçüm | Sonuç |
|---|---:|
| Production paket | 6.441.781 bayt / 254 fiziksel dosya |
| İlk JS | 423.479 bayt / 136.730 gzip bayt |
| 3D lazy JS | 571.547 bayt / 142.330 gzip bayt |
| Sınır geometrisi | 756.420 bayt |
| Dünya dokuları | 216.576 ve 121.334 bayt |
| Ülke, şehir, yer, nüfus JSON | 632.263 bayt |
| İlk küre hazır ve sayfa kaynak aktarımı | 1.428 ms / 1.104.575 bayt |
| Otomatik dönüş ve 55 şehir katmanı | 36,9 ve 36,3 FPS |
| İlk render sonrası boşta ve ekrandan çıkış sonrası | Örneklenen iki 1,2 saniyelik pencerenin her birinde 0 WebGL çizim çağrısı |
| 2D geri dönüş | 2.589 ms / 241 şekil |
| Çekirdek önbellek | 4.565.820 bayt / 236 giriş |

## Tasarım, kanıt ve teslim dosyaları

İki 1122×1402 referans incelendi. 390×844 çalıştırmada ilk turdan sonra koyu okyanus ve silüet fotoğrafı düzeltildi. İkinci turda ülke/şehir kapakları, rota önceliği, PNG ve SVG ikonlar, boş durumlar ve masaüstü yerleşimi gözden geçirildi. Emüle edilmiş iPad, Android ve masaüstü ekranları kaydedildi. 15 çözünürlükte ülke listesi yatay taşma kontrolünden geçti. İkonlar görsel olarak açıldı. Android maskable sembolü yarıçapı %40 olan güvenli dairenin içinde kalır. [Görsel karşılaştırma](evidence/final-release/reference-comparison.png) · [Canlı ekran görüntüsü](evidence/final-release/live-production.png) · [Ürün görselleri](../showcase/)

[İngilizce README](../../README.md) ve [Türkçe README](../../README_TR.md) hazır. Graphify yerel, LLM kullanmadan üretildi. Son kaynak grafiği **341 düğüm, 916 bağlantı ve 18 topluluk**. [Graphify raporu](../../graphify-out/GRAPH_REPORT.md)

## Sınırlar ve açık maddeler

- Tam editoryal genişlik sağlanmadı. Ülke ve şehirlerde özgün açıklama sayıları sırasıyla **6 ve 5**. Kaynak kayıtları ile kişiye özel editoryal inceleme kapsamı ayrıdır. 81 ilin idari kapsamı tamamlanmadı. Fotoğrafsız kayıtlar nötr görsel kullanır.
- 1:50m sınırlar mikro devletler ve kıyılar için ölçekle sınırlıdır. Tartışmalı sınırlar için bağımsız çizgi stili ve bütün bölgelerde ayrıntılı statü notu açık kalmıştır.
- İstatistiklerde yıllık liste özeti bulunur. Geniş yıllık grafik, tüm şehirler için ayrı kültür/coğrafya metni, tam medya kütüphanesi ve uzun süreli fiziksel mobil performans kabulü açık kalmıştır. 37 PNG ekran kanıtı kaydedildi. Önerilen boş harita ekranı, seyahat haritası kanıtında gösterilir. Rota paylaşım kartı başlık ve durakları içerir. Fotoğraflı rota kartı ve paylaşılacak alanların tek tek seçimi açık kalmıştır. Sürüm değişimi sırasında açık taslak, uzun süreli önbellek aktarımı ve farklı fiziksel cihazlarda kurulum davranışı için cihaz kabulü bekliyor.
- Kaynak kod lisansı için MIT önerildi. Karar proje sahibine ait. Yerel `main` kullanıldı. GitHub’a dosya, commit, tag, remote, PR veya Release gönderilmedi ve GitHub CI sonucu beyan edilmedi.

[Ölçümlerin JSON kaydı](RELEASE_METRICS.json) · [Uygulama bakım durumu](../PROJECT_STATUS.md)
