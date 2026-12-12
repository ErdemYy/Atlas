# Yedek Biçimi

ATLAS10P düz, ATLAS10E şifreli zarf işaretidir. Düz gövde 4 bayt big-endian manifest uzunluğuyla başlar. JSON manifestten sonra JSON kişisel kayıtlar ve sıralı ayrı ikili fotoğraf segmentleri gelir. Manifest her segmentin uzunluğunu ve SHA-256 özetini taşır. Toplam 60 MiB sınır, sıkıştırma ve dosya yolu bulunmayan zarf. Şifreli zarf 16 bayt salt, 12 bayt IV ve AES-GCM şifreli gövde taşır. PBKDF2-HMAC-SHA-256 600.000 iterasyon kullanır. AES-GCM ek doğrulanan veri olarak zarf işaretini kullanır.
