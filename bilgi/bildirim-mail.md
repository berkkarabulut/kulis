# Bildirim ve mail saatleri

Türkiye saati. Tam liste `bilgi/sunucu-isleri.md`, mail kuralları `MAIL-KURALLARI.md`.

- 10:00 Astrolog masası: bildirimi açık olanlara. Cevap bekleyen sorusu olana gitmez. <!-- kod: functions/index.js | exports.astroMasa = onSchedule({ schedule: "0 10 * * *" -->
- Pazartesi 10:00 Haftanın itirafı: sadece yazarına.
- 14:00 Üç gün önce kapanan kişi şikâyetinin sahibine "nasıl gidiyor" sorusu.
- 18:30 Instagram ve puanlama: üyeliğin 1, 3, 5. günü Instagram, 2 ve 4. günü puanlama, sonra haftada bir. 30 gündür girmeyene gitmez. <!-- kod: functions/index.js | exports.yeniUyeSeri = onSchedule({ schedule: "30 18 * * *" -->
- 19:10 Hoş geldin ve geri çağırma mailleri (14 gün girmeyene 1, 30 gün sonra son 1). <!-- kod: functions/index.js | exports.mailGunluk = onSchedule({ schedule: "10 19 * * *" -->
- 19:40 Sen yokken: 2 ile 6 gündür girmeyene, en fazla 5 günde bir. Son görülmesini kapatana gitmez. <!-- kod: functions/index.js | if (st.songor === false) continue; -->
- 20:00 Perde hatırlatması. 20:10 seri hatırlatması (en az 3 günlük seri).
- Pazartesi, çarşamba, cuma 20:30 Kulis Saati maili.
- 21:00 Kulis Saati bildirimi, Günün sorusu da bu saatte değişir. <!-- kod: functions/index.js | exports.kulisSaati = onSchedule({ schedule: "0 21 * * *" -->
- Bildirim maili kişi başı günde 1, son 5 dakikada sitede olana gitmez. <!-- kod: functions/index.js | if (simdi - ls < 5 * 60 * 1000) return; -->
- Üye o sohbetin içindeyse o sohbetten bildirim gitmez.
- Açık nokta: mail işleri herkese açık son girişe bakar. Son görülmesini kapatan üye her gün girse de geri çağırma maili alabilir. <!-- kod: functions/index.js | where("lastSeen", "<=", FTS.fromMillis(simdi - 14 * G)) -->
