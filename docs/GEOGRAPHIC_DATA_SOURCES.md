# Coğrafi veri kaynakları

## Ülke ve şehir kütüphanesi

195 ülkelik kapsam, 193 BM üyesi ve iki gözlemci devletten oluşur. Ülke kimlikleri sayısal ISO kodu ve ISO alfa-2 koduyla korunur. Ülke tablosu mledoze/countries kaynağından türetilmiş ODbL verisidir. 2024 nüfus kesiti ayrı World Development Indicators SP.POP.TOTL dosyasıdır ve CC BY 4.0 koşullarına tabidir.

GeoNames cities15000, countryInfo, admin1CodesASCII ve ülke kesitleri 10 Aralık 2026 tarihinde alınmıştır. Koordinatlar WGS84, kaynak kimlikleri kalıcıdır. 638 şehirden 113’ü özgün editoryal metin, 525’i GeoNames idari bölgeleri ve Atlas’taki aynı ülkeye ait komşu şehirler kullanılarak hazırlanmış konum profili içerir. Mesafeler şehir merkezleri arası kuş uçuşudur. 674 yerin arasında Oia ve Jatiluwih için belediye, GeoNames veya UNESCO kaynak bağlantıları da bulunur.

195 ülkenin özgün Türkçe coğrafya metni `scripts/country-editorial.tsv` içinde tutulur. `scripts/enrich-catalog.py` ülke ve şehir TSV metinleri ile kontrol edilmiş fotoğraf kayıtlarını statik kataloğa uygular. Bu işlem kullanıcı kişisel veritabanını kullanmaz.

[BM üyeleri](https://www.un.org/en/about-us/member-states) · [BM gözlemci devletleri](https://www.un.org/en/about-us/non-member-states) · [GeoNames](https://www.geonames.org/export/) · [Ülke tablosu](https://github.com/mledoze/countries) · [Dünya Bankası göstergesi](https://data.worldbank.org/indicator/SP.POP.TOTL)

## Temel harita ve Sınırlar katmanı

- Temel harita world-atlas 2.0.2 içindeki Natural Earth 1:50 milyon verisini kullanır. Bu kesitte bulunmayan Tuvalu 1:10 milyon geometrisinden tamamlanır.
- Sınırlar katmanı Natural Earth Vector v5.1.2 `ne_10m_admin_0_countries`, `ne_10m_admin_0_boundary_lines_land` ve `ne_10m_admin_0_boundary_lines_disputed_areas` kaynaklarını kullanır. 258 harita geometrisi içinden 195 Atlas ülkesinin tamamı sayısal kimlikle eşleşir. Kapsam dışındaki geometriler yerel kaynak sınıflandırmasına göre çizilir.
- `scripts/geography-build.mjs` halkaları D3’ün küresel çizim yönüne uyarlar, ortak yayları TopoJSON’a dönüştürür, küçük ülke geometrilerini koruyarak diğer yayları sadeleştirir ve koordinatları yeniden nicemler. Çizgi gruplarında 439 uluslararası, 20 diğer idari veya referans, 90 tartışmalı ya da belirsiz, 41 ayrı toprak iddiası kaydı vardır.
- Sınır çizgileri fiilî yönetim ve ek iddia gösterimi yaklaşımına dayanır. Uygulama deniz yetki alanları veya resmî kadastro sınırı sunmaz.

[Natural Earth kullanım koşulları](https://www.naturalearthdata.com/about/terms-of-use/) · [Sınır çizgileri](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-0-boundary-lines/) · [Sınır yaklaşımı](https://www.naturalearthdata.com/about/disputed-boundaries-policy/) · [Sabit kaynak revizyonu](https://github.com/nvkelso/natural-earth-vector/tree/v5.1.2/geojson)
