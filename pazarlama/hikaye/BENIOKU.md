# Akış hikâyelerinin videoları (27 Aralık 2026)

Sıra: Astrolog (video yok, soru ekranını açar), İlk itiraf, Eşleşme, Perde, Oyunlar, Bildirim. Site tarafı: `src/js/91-hikayeler.js`.
Bir ekran değişince ilgili video buradan yeniden çekilir. Yeni videonun kimliği de değişir ki herkese "yeni" görünsün.

1. Dosyaları `/tmp/v`'ye kopyala. Siteyi sıkıştırmadan derle: `node build/derle.mjs --out /tmp/kv`, `cp -r icons veri /tmp/kv/`, `assets/app.*.js` içinde `const REMOTE=(()` yerine `let REMOTE=(()` yaz, 8770'te sun. `/tmp/v`'yi 8771'de sun; orada `kk` depoya, `ff` `/usr/share/fonts/truetype/google-fonts/ofl`'ye bağlantı olsun.
2. `python3 videolar.py itiraf`: gerçek site ekranlarını sahte veriyle çeker, süreyi ve dokunuşları `t.json`'a yazar. Tarih 15 Ocak 2027'ye sabit (yılbaşı süsü çıkmasın).
3. `python3 ciz.py itiraf kare`: kontrol kareleri. Önce bunlara bak.
4. `bash hepsi.sh itiraf`: müzik (ses.py, kendi bestemiz) + video + sıkıştırma.

Kurallar: üstte ilk 300 piksel boş (hikâye başlığı orada), telefon büyük, zoom yerine çerçeveyle vurgu, sonda bekleyen boş ekran yok. Fotoğraftaki kişiler yapay zekâ üretimi. Üst yazıda "kimse görmez" deme: gerçek fotoğrafı Kulis yönetimi de görebilir.
