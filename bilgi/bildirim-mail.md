# Bildirim ve mail saatleri

Türkiye saati. Tam liste `bilgi/sunucu-isleri.md`, mail kuralları `MAIL-KURALLARI.md`.

- 10:00 Astrolog masası: bildirimi açık olanlara. Cevap bekleyen sorusu olana gitmez. <!-- kod: functions/index.js | exports.astroMasa = onSchedule({ schedule: "0 10 * * *" -->
- Pazartesi 10:00 Haftanın itirafı: sadece yazarına.
- 14:00 Üç gün önce kapanan kişi şikâyetinin sahibine "nasıl gidiyor" sorusu.
- 18:30 Instagram ve puanlama: üyeliğin 1, 3, 5. günü Instagram, 2 ve 4. günü puanlama, sonra haftada bir. 30 gündür girmeyene gitmez. <!-- kod: functions/index.js | exports.yeniUyeSeri = onSchedule({ schedule: "30 18 * * *" -->
- 19:10 Hoş geldin ve geri çağırma mailleri (14 gün girmeyene 1, 30 gün sonra son 1). <!-- kod: functions/index.js | exports.mailGunluk = onSchedule({ schedule: "10 19 * * *" -->
- 19:40 Sen yokken: 2 ile 6 gündür girmeyene, en fazla 5 günde bir. Son görülmesini kapatana gitmez. <!-- kod: functions/index.js | if (st.songor === false) continue; -->
- 19:40 Kurucu görevi: dün itiraf yazmış, bugün yazmamış ve 3 farklı gün itiraf görevi bitmemiş üyeye, günde en fazla bir. "Hatırlatmalar" kapalıysa gitmez. <!-- kod: functions/index.js | if (r.gorevler.itiraf) continue; -->
- 20:00 Perde hatırlatması. 20:10 seri hatırlatması (en az 3 günlük seri).
- Pazartesi, çarşamba, cuma 20:30 Kulis Saati maili.
- 21:00 Kulis Saati bildirimi, Günün sorusu da bu saatte değişir. <!-- kod: functions/index.js | exports.kulisSaati = onSchedule({ schedule: "0 21 * * *" -->
- Bildirim maili kişi başı günde 1, son 5 dakikada sitede olana gitmez. <!-- kod: functions/index.js | if (simdi - ls < 5 * 60 * 1000) return; -->
- Yoruma yanıt: yorumun sahibine bildirim gider (takma adla, anonim ya da admin yanıtı fark etmez), telefonda ve yedek mailde başlık "Yorumuna yanıt geldi". <!-- kod: functions/yanit.js | const yanitMi -->
- Yorum beğenisi: 👍 gelince yorumun sahibine beğenenin takma adıyla bildirim gider, anonim yorumda da. 👎 gitmez, aynı kişi aynı yorum için ikinci kez gitmez, mail yoktur. Ayarlar'daki "Tepkiler" ile kapanır. 1 Ocak 2027 öncesi beğeniler bildirilmez. <!-- kod: functions/yorum-begeni.js | yorumBegeni: onDocumentWritten -->
- Üye o sohbetin içindeyse o sohbetten bildirim gitmez.
- Son görülmesini kapatan üyede gerçek giriş saatine bakılır. Saati hiç bilinmiyorsa geri çağırma maili gitmez. <!-- kod: functions/son-giris.js | const gercekSon = -->
- Kaydı yarım kalana (girdi ama profil açmadı, ya da kod istedi ama girmedi) 1 saat sonra tek mail gider, yarım saatte bir bakılır. İkincisi gitmez. Hesabını silene gitmez. 21-27 Aralık'ta 67 mailden 3 kişi döndü. <!-- kod: functions/index.js | async function hatirlatmaAdaylari -->
- Süresiz ban: son 30 günde o üyeyi engelleyenlere kim olduğu yazmayan tek bildirim. Açık şikâyeti olana gitmez, ona şikâyet sonucu gider. Süreli banda gitmez. <!-- kod: functions/yeniden.js | async function engelHaber -->
- Şikâyet, uyarı, silinen içerik ve ban metinleri "siz" diliyle yazılır, "Kulis Destek Ekibi" ile biter. Kilit ekranında sebep ve konu yazmaz. <!-- kod: functions/karar.js | const IMZA = -->
- Destek kapanış cümlesi her yerde "Başka bir konu olursa buradayız" (asistanda "buradayım"). "Başka bir şey" ya da "başka bir sorun" yazılmaz. <!-- kod: src/js/gec/karar.js | başka bir konu olursa buradayız -->
- Şikâyet edene tek bildirim gider, o da şikâyet kapanınca. Silmek kapatmadığı için silince gitmez. <!-- kod: functions/index.js | exports.sikayetSonucu = onDocumentUpdated -->
- Üyenin başkasına bıraktığı bildirim (yorum, tepki, istek, eşleşme, arama, perde) sadece sitenin kendi cümlelerinden biri olabilir. Sitede bu cümlelerden biri değişecekse önce kural değişir. <!-- kod: firebase/firestore.rules | function ntKisi() -->
- Tek seferlik, 31 Aralık 2026 20:30: yılbaşı kutlaması, bütün üyelere (bildirimi kapalı olana sadece uygulama içinde). Aynı akşam 21:00 bildirimi yılın son sorusunu sorar. <!-- kod: functions/index.js | exports.yilbasiKutlama = onSchedule -->
- Doğum günü, her sabah 10:00, 31 Aralık 2026'dan beri: o gün doğan üyeye bildirim, haber maili açık olana bir de mail. Yılda bir. O gün Astrolog masası bildirimi ona gitmez. 29 Şubat doğumlular artık yıl değilse 28 Şubat'ta. Kapatmak için `config/genel.dogumGunu = false`. <!-- kod: functions/dogum-gunu.js | dogumGunu: onSchedule -->
- Gün batımı: üyenin şehrinde güneş batınca zilde "Gökyüzü sorusu açıldı" satırı çıkar, gece yarısı kalkar. Sadece site içinde: telefona, maile ve simge sayısına gitmez, sunucuda kaydı yoktur. <!-- kod: src/js/i4-gokyuzu-bildirim.js | function gksSatir -->
- Avatar duyurusu: 1 Ocak 2027 20:50'den 7 gün boyunca herkesin zilinde "Avatarını artık sen yapıyorsun!" satırı. Sadece site içinde, kadın erkek aynı metin; dokununca Profili düzenle avatar bölümünde açılır. <!-- kod: src/js/j2-avatar-bildirim.js | function avbSatir -->
- Bir telefonun bildirimi tek hesaba gider: çıkışta kaydı silinir, başka hesaba girince eskisinden düşer, iPhone simgesindeki sayı yeni hesabınki olur. <!-- kod: functions/cihaz.js | async function geldi --> Test: `tests/sunucu/cihaz.cjs`
