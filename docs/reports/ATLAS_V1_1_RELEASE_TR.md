# Atlas v1.1.0 · Sürüm raporu

Yayın 10 Aralık 2026 tarihinde mevcut `atlas-app` Worker’ına yapıldı. Cloudflare sürüm kimliği `dfc168a0-2fec-4aac-9abc-d7026f5e54b2`. Canlı Service Worker önbelleği `atlas-shell-1.1.0-de104dec51d3`. [Canlı Atlas](https://atlas-app.iz-app.workers.dev)

## Keşif kütüphanesi

| Alan | Sürüm kapsamı |
| --- | ---: |
| Özgün Türkçe ülke metni | 195 |
| Şehir profili | 638 |
| Özgün şehir rehberi | 113 |
| GeoNames temelli konum profili | 525 |
| Kaynaklı yer kaydı | 674 |
| Yerel lisanslı destinasyon fotoğrafı | 34 |
| Eklenen fotoğraf | 22 |

Konum profilleri idari bölgeyi, koordinatları veya aynı ülkedeki komşu şehre göre yön ve kuş uçuşu mesafeyi verir. Kapsamlı editoryal şehir rehberleri ayrı işaretlenir. Lisanslı fotoğrafı bulunmayan kayıtlar Atlas’ın nötr görselini kullanır. Eklenen görseller arasında Santorini, Bali, Topkapı, Ankara, İzmir, Londra, Tokyo, Sidney ve Rio bulunur. Oia ve Jatiluwih ayrı kaynaklı keşif sayfalarına sahiptir. [Veri kaynakları](../GEOGRAPHIC_DATA_SOURCES.md) · [Fotoğraf atıfları](https://atlas-app.iz-app.workers.dev/media/credits.html)

## Harita

1:50 milyon temel harita hafif açılışı korur ve Tuvalu geometrisini içerir. 3D ve 2D **Sınırlar** katmanı Natural Earth 1:10 milyon kaynağından hazırlanmıştır. Lejant uluslararası, idari, tartışmalı ve ayrı iddia çizgilerini renk ve çizgi türüyle ayırır. Atlas kapsamındaki 195 ülke iki haritada da geometriyle eşleşir. Ayrıntılı TopoJSON 3.041.109 bayttır ve önbelleğe alındıktan sonra çevrimdışı açılır. [Doğal sınır yaklaşımı](https://www.naturalearthdata.com/about/disputed-boundaries-policy/) · [Detaylı harita kanıtı](evidence/v1.1.0/boundaries-mobile.png)

## iPhone simgesi

- Mevcut Atlas markası 180×180, opak, 8 bit × 3 kanal RGB PNG olarak kaydedildi. Köşelerde aynı opak zemin devam eder.
- Vite tek Apple Touch Icon etiketine PNG’yi Base64 olarak ekler. Kök `/apple-touch-icon.png`, gömülü dosyayla byte düzeyinde aynıdır. Ayrıca PNG favicon ve PNG manifest ikonları sunulur.
- Cloudflare CSP `img-src 'self' blob: data:` ile gömülü PNG’nin kod çözmesine izin verir. Kök PNG doğru `image/png` başlığı ve yeniden doğrulama politikasıyla sunulur.
- 1.1.0 yeni Service Worker önbelleğine geçer. 195 bayrak tek çevrimdışı pakette hazırlanır ve ilk kurulum istekleri 239’dan 45’e iner. Mevcut site kayıtları korunur.
- Safari’nin **Ana Ekrana Ekle** önizlemesi için fiziksel iPhone ekranı bekliyor. WebKit otomasyonunda gömülü PNG kod çözümü, boyut, MIME, kök fallback ve manifest doğrulandı. [iPhone’da kurulum](../IPHONE_INSTALLATION_TR.md) · [Apple simge kılavuzu](https://developer.apple.com/library/archive/documentation/AppleApplications/Reference/SafariWebContent/ConfiguringWebApplications/ConfiguringWebApplications.html)

## QA ve teslim

TypeScript, ESLint, üretim derlemesi, üç veri ve varlık denetimi, beş Vitest testi, Cloudflare kuru çalıştırması ve statik paket denetimi geçti. Yerel Playwright koşusunda 25 geçti ve 8 tarayıcıya özel senaryo atlandı. Son paket için ön yayın koşusundaki dokuz hedefli senaryo geçti. Canlı dağıtımda Chromium, WebKit ve Firefox ile 25 senaryo doğrulandı. Paralel koşuda 22 senaryo geçti. Süre sınırına takılan üç WebKit senaryosu ayrı koşularda geçti. Sekiz tarayıcıya özel senaryo atlandı.

İngilizce ve Türkçe README ürün tanıtımı olarak yenilendi. Ekran görselleri çalışan Atlas’tan, telefon ve tablet kareleri tarayıcı emülasyonundan alındı. GitHub kaynak yayını Cloudflare dağıtımını izleyen ayrı yayın adımıdır. [Türkçe ürün tanıtımı](../../README_TR.md) · [İngilizce ürün tanıtımı](../../README.md) · [Ürün görselleri](../showcase/) · [Atlas deposu](https://github.com/ErdemYy/Atlas)

[Makinece okunabilir sürüm ve test ölçümleri](ATLAS_V1_1_METRICS.json)
