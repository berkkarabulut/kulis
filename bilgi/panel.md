# Yönetim paneli

Üç panel var: eski, V1, V2. Logoya 5 kez dokununca açılır. Üçü aynı üye listesini okur, eklenen şey üçünde de çalışmalı.

## Kim online sayılır

- "Şu an sitede": son 5 dakikada sinyal bırakan üye. Ekip, misafir ve resmi hesap sayılmaz. <!-- kod: src/js/gec/yonetim-yeni.html | const CANLI_MS=5*60e3 --> <!-- kod: src/js/gec/admin.js | const ONLINE_MS=5*60e3 -->
- Sinyal: site açılınca 4 saniye sonra, ekrandayken 2 dakikada bir, arka plandan dönünce. Ayarlar geç yüklenirse bekler, atlanmaz. <!-- kod: src/js/38-perde.js | setTimeout(tch,4000) --> <!-- kod: src/js/38-perde.js | if(!document.hidden)tch()},120e3) -->
- "Son görülmemi göster"i kapatan üye de panelde görünür, yanında "gizli" yazar (27 Aralık 2026 kuralı). Saati `gizliSon/{uid}`'de durur, sadece yönetici okur, diğer üyeler göremez. <!-- kod: firebase/database.rules.json | "gizliSon": { -->
- Gizleyenin hangi ekranda olduğu tutulmaz, gizlilik metninde söz verildi. <!-- kod: src/js/h2-nerede.js | songor===false)return "" -->
- Üye yazdı ama online değilse: yazıp çıkmıştır (5 dakikada düşer) ya da uygulaması eski sürümdedir.
- Sohbetin üstündeki "çevrimiçi" yazısı ayrıdır: anlık bağlantıdan gelir, panelin 5 dakikasıyla aynı olmak zorunda değil. <!-- kod: src/kulis-db.js | m.ref(d, "durum/" + KDB.uid) -->
- V1 ve V2 açıkken üye listesi 15 saniyede bir, günlük sayaçlar 5 dakikada bir tazelenir.
- Rekor (aynı anda en çok üye) sunucuda ölçülür, gizleyenler de sayılır. <!-- kod: functions/rekor.js | await gizliSon(simdi - PENCERE) -->

## Sayılar ne demek

- Yeni üye: seçilen tarihte hesabı açılan. Giren üye: seçilen sürede en az bir kez giren.
- Mesajlaşan üye: en az bir mesaj gönderen. Birden çok gün seçilince her gün ayrı sayılır (3 gün yazan 3 eder). Ekip de sayılır.
- Eşleşme: iki üyenin Eşleş'te birbirini beğenip sohbetin açılması. Mesaj isteği: hiç konuşmadığı birine gönderilen istek.
- Siteyi açan ziyaretçi: üye girişi yapmadan açan cihaz, seçilen sürede bir kez sayılır.
- Reklam linkinden üye: `?k=` kodlu linkle gelip üye olan.
- Gün hep Türkiye saatiyle başlar.

## Hatalar ekranı

- "Bir üyenin mesajı gitmedi" ve "Bir üyenin yorumu gitmedi": sunucu yazıyı geri çevirmiş, sebebi yanında yazar. Üyenin ne yazdığı kayda girmez. <!-- kod: src/js/e8-mesaj-kuyrugu.js | reportError("Bir üyenin mesajı gitmedi. Sebep: " --> <!-- kod: src/js/21-itiraf-detay.js | reportError("Bir üyenin yorumu gitmedi. Sebep: " -->
- Karşı taraf engellediyse bu arıza değildir, kayıt düşmez (27 Aralık 2026 kuralı). <!-- kod: src/js/e8-mesaj-kuyrugu.js | R.engelleyen.has(c.u) --> <!-- kod: src/js/21-itiraf-detay.js | R.engelleyen.has(p.uid) -->
- Yorumda "önceki yorumunun üstünden 8 saniye geçmemiş" yazıyorsa üye peş peşe yazmıştır, arıza değildir. <!-- kod: src/js/21-itiraf-detay.js | önceki yorumunun üstünden 8 saniye geçmemiş -->
- Panelden silinen hata tamamen kaybolmaz: türü, saati, telefon türü ("Android 14 uygulama" gibi) ve site sürümü 7 gün daha denetim akışında durur, günlük hata denetimi oradan okur. Telefonun modeli ve hatanın metni silinince gider. <!-- kod: functions/denetim.js | c: telefonTuru(h.ua) --> <!-- kod: build/teshis/hata-denetim.mjs | son 24 sa telefon: -->
- "Belli değil" yazıyorsa sunucu kuralına bakılır, bulunan sebep `mesajRedNeden` ya da `yorumRedNeden` içine eklenir. <!-- kod: src/js/21-itiraf-detay.js | async function yorumRedNeden( -->

## Şikâyet ve destek

- "Sorun yok, kapat": şikâyet edene "kurallara aykırı bir şey bulamadık" gider. Hata bildirimlerinde basma.
- "Gerekeni yaptım, kapat": "gerekeni yaptık" gider.
- "Bize anlat"tan gelen her yazı otomatik "Acil" görünür.
- Destek yazısını önce asistan cevaplar, 5 cevaptan sonra "Sorunun çözüldü mü?" sorar, çözülmediyse canlı desteğe düşer. Acil ve taciz konuları beklemez.
- Üyelere görünen destek isimleri sırayla İpek, Vera, Aylin.
- Şehirler ekranında yurt dışı: ülke IP'den bulunur, ama telefonun saati Türkiye'deyse yurt dışı sayılmaz ("VPN ya da yanlış konum"). Otomatik testler ve botlar sayılmaz. "Üye olan": kaydı biten ve o dönemde hiç Türkiye'den girmemiş cihaz. <!-- kod: functions/konum.js | function konumAdi -->
- "Ülkesi belli değil": 27 Aralık 2026'dan önceki kayıtlar ve eski sürümler. O kayıtların çoğu bizim testler ve botlardı; sadece açıp hiçbir şey yapmayan sayılmaz. Bir kez bile Türkiye'den giren cihaz kendi iline yazılır. Kayıtlar duruyor, silinmedi. <!-- kod: functions/konum.js | function sehirTopla -->
