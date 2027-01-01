# Günlük Instagram ve Facebook hikâyeleri (Berk, 28 Aralık 2026)

Her gün **2 Reels + 4 hikâye**. Akıştaki hikâye videoları ayrı iştir (`../hikaye/`).

Saatler: 10:00, 15:00, 18:00, 22:30. Reels 12:30 ve 20:30'da, hikâye onların arasına girer. Günün dördü birbirine benzemez: biri doldurulup paylaşılan kart (öğlenki Reels'e bağlanır), biri cevap yazdıran soru, biri arkadaş etiketleten, 22:30'daki Kulis'e yazmaya çağırır.

| Gün | 10:00 | 15:00 | 18:00 | 22:30 |
|---|---|---|---|---|
| 28 Ara | (15:00) Boş fiş | (17:30) Asansör: hangi kattasın | (19:00) Mars'a "napıyon" | Işığı yanan daireler |
| 29 Ara | Kayıp ilanı | Yalan testi kartı | Hediye sözlüğü | Gece treni bileti |
| 30 Ara | Çamaşır makinesi programı | Başarı belgesi | 2026'dan 2027'ye koli | Perde tabelası |
| 31 Ara | Son takvim yaprağı | Yanına alma tabelası | Tombala kartı (27 Aralık'ta planlandı) | (22:45) 23:59 saati |
| 1 Oca | Çalar saat 13.20 | Boş son kullanma etiketi | Kazı kazan | Kavanozdaki sır |
| 2 Oca | Buzdolabı notu | "Bir şey yok" tutanağı | Pizza: hangisi kim | Yastık |
| 3 Oca | Pazar bulmacası | Boş fincan, falını çiz | Anahtarlık | Kilitli günlük |
| 4 Oca | Yaka etiketi | Kaset: en uzun ses kaydı | Priz çoklayıcı | Radyo istek kartı |
| 5 Oca | Diyet çikolatası | Sır senedi | Dört çorap | Buğulu cam (`cam0105.py`) |

Yapım: `ortak.py` (yazı ve doku), `sahne.py` (Blender yardımcıları), `gGG.py d` dokuları, `sGG.py N 40` sahneyi, `gGG.py u N` üst yazıyı yapar. `pip install bpy`, yazı tipleri `npm pack @fontsource/...` ile `/tmp/h/f` içine açılır. Mars için `/tmp/h/o/dunya.png` o günün Reels'inin ilk karesidir.

Kurallar: üst 220 piksel boş, önemli yazı 1700 pikselin üstünde, "Kulis" imzası şekilli K ile. Her görsel gerçek bir eşya gibi durur, düz renkli kart yapılmaz.

Planlama: Meta Business Suite, Hikaye oluştur. En çok 9 sekme açılıyor. Dosyayı Berk seçer, tarih ve saati Claude girer.

**Uzaktan yükleme olmuyor (28 Aralık, denendi):** Meta sayfası dışarıdan dosya çekmeyi engelliyor (Play Console yöntemi burada çalışmaz), masaüstündeki dosya penceresine de Claude erişemiyor. Berk bilgisayar başında değilse o günün hikâyelerini telefondan paylaşır ya da Meta Business Suite telefon uygulamasından planlar.

**Planlama sırası (28 Aralık'ta böyle bitti):** her sekmede Hikaye oluştur açılır, Berk görselleri seçer, önizlemeden hangi görsel hangi sekmede bakılır. Bütün sekmelerde "Planla" seçilir, 3 saniye beklenir, sayfa en alta kaydırılır, ancak ondan sonra tarih ve saat girilir (beklemeden girilince yazılmıyor). Planla'ya basınca takvim yenilenip her saatin iki kere (Facebook ve Instagram) göründüğüne bakılır.

**Planlanan her paylaşım panelin Paylaşım takvimine de girer** (Berk, 1 Ocak 2027). Nasıl: `bilgi/panel.md`, "Paylaşım takvimi".

**1 Ocak 2027 (Berk: "bağlı olanları kaydır"):** Reels günde 1'e inip günleri değişince Reels'e bağlı hikâyeler de kaydı, hepsi kendi videosunun akşamı 21:30'da: Dört çorap 1 Ocak (Kemal), "Bir şey yok" tutanağı 5 Ocak, Sır senedi 6 Ocak, Falını çiz 7 Ocak, En uzun ses kaydı 8 Ocak. Üstteki tabloda eski günleri yazar, doğrusu `../takvim.json`. Günü değişen Reels'in hikâyesi de taşınır: Meta'da İçerik, Hikayeler, Planlandı, hikâyeye dokun, üç nokta, "Hikayeyi yeniden planla" (Instagram ve Facebook ayrı ayrı).
