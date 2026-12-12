# Atlas v1.1.0 proje durumu

Canlı uygulama [Atlas](https://atlas-app.iz-app.workers.dev). Cloudflare version ID `dfc168a0-2fec-4aac-9abc-d7026f5e54b2`. Hizmet çalışanı `1.1.0-de104dec51d3`.

| Alan | Durum |
| --- | --- |
| İçerik | 195 özgün ülke metni, 113 özgün şehir metni ve 525 GeoNames temelli konum profili. |
| Destinasyon fotoğrafları | 34 dosya bazında lisanslanmış yerel fotoğraf. Önceki 12 fotoğrafa 22 ek. Diğer kayıtlar nötr Atlas kapağını kullanır. |
| Ayrıntılı harita | İki haritada 195 ülke geometrisi, 2D ve 3D’de Natural Earth 1:10 milyon Sınırlar katmanı ve kaynak lejantı. |
| iPhone kurulumu | Tek Base64 Apple Touch Icon, aynı kök 180×180 RGB PNG, güvenlik başlığı ve sürümlü önbellek. Fiziksel ana ekran testi bekliyor. |
| Ürün tanıtımı | Türkçe ve İngilizce README, yeni mobil ve masaüstü ürün görselleri, iPhone kurulum sayfası. |
| Cloudflare | Aynı Atlas Worker’ında 1.1.0 yayında. Diğer projelerin dağıtımları değişmedi. |
| GitHub | Kaynak kodu, iki dilli ürün tanıtımı ve görsel galeri. [Atlas deposu](https://github.com/ErdemYy/Atlas) |

[1.1.0 sürüm raporu](reports/ATLAS_V1_1_RELEASE_TR.md) · [İlk 1.0.0 teslimi](reports/ATLAS_V1_FINAL_RELEASE_REPORT_TR.md) · [Fiziksel cihaz kabulü](DEVICE_ACCEPTANCE_CHECKLIST_TR.md)

İlk Service Worker kurulumunda 195 bayrak tek istekle hazırlanır. Temel ve ayrıntılı harita isimleri ile kişisel veri şeması korunur.

Fiziksel kabul durumu **PENDING USER VALIDATION**.
