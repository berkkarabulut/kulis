# Üye neyi yapabilir

Sohbetin ayrıntısı `SOHBET-KURALLARI.md`'de, giriş `GIRIS-KURALLARI.md`'de.

- İtiraf: iki itiraf arası 15 dakika, günlük sınır kapalı. Silince 15 dakika hakkı geri gelir. <!-- kod: src/js/29-itiraf-et.js | POST_LIMIT_ON=false, POST_GAP_MS=15*60e3 -->
- Düzenleme: kendi itirafının metnini değiştirir, sağ üstte "düzenlendi" yazar.
- Hiç itiraf yazmamış üye okur ve bakar ama tepki, yorum, yeni mesaj ve kaydırma yapamaz. Akışta Gökyüzü kartı paylaşmak da sayılır.
- Akışta herkes herkesin itirafını görür. Eşleş sadece kadın ile erkek arasında.
- Eşleş: kaydırılan itiraf 1 hafta çıkmaz, eşleşilen kişi bir daha çıkmaz, eşleşme silinirse 30 gün eşleşme ve istek yok.
- Yaş aralığı mesaj isteğini ve Eşleş'i iki yönlü etkiler, akışı etkilemez.
- Anonim itirafa gelen beğeni kendiliğinden eşleşme açmaz, yazan geri beğenirse açılır.
- Takma ad 15 günde en fazla 2 kez değişir.
- Mesaj isteği sınırsız. İsteği açmak "görüldü" göndermez, reddedilince mesaj hemen silinir.
- Mesaj 15 dakika içinde düzenlenir. Sohbet son 50 mesajla açılır, eskisi kaydırınca gelir.
- Mesaj geçmişi buluttan silinmez. Hesap silinirse mesajları 2 yıl saklanır.
- Gerçek fotoğraf perde arkasında durur, iki taraf da açınca görünür. Sınırsız ve ücretsiz.
- "Son görülmemi göster" kapalıysa diğer üyeler göremez, o da başkalarınınkini göremez. Kulis ekibi görür. <!-- kod: src/js/27-ayarlar.js | Kulis ekibi görür. -->
- Astrolog: üye başına günde 1 soru, soru başına 1 ek soru, ilk 1 saat kimse cevaplayamaz.
- Ücretsiz üyenin kalan hakkı ekranda hiç gösterilmez. Açılış döneminde herkes Premium gibi kullanır.
- Kar ve yılbaşı görünümü 11 Aralık ile 7 Ocak arası.
