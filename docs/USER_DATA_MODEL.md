# Kullanıcı Veri Modeli

Dexie şema sürümü 2. state kaydı profil, tercihler, durumlar, bağımsız kaydetmeler, ziyaretler, rotalar, koleksiyon, günlük ve quiz özetlerini tutar. media tablosu ayrı Blob kayıtları içerir. Mutasyonlar tek IndexedDB yazma transaction’ında güncel kaydı okur. Referanssız medya aynı transaction’da temizlenir.
