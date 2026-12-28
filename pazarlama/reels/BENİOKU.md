# Kulis Reels yapım seti

**Yeni Reels yapmadan önce `REELS-KURALLARI.md` okunur.**

Her sabah 09:00'a hazır olan Instagram Reels videoları bu araçlarla yapılır. Esas alınacak örnek: `ornek-2026-12-03-v2.html` (anonim soru linki, 124 BPM house, vuruşa oturan kesmeler). Eski sakin örnek: `ornek-2026-12-03.html` (artık bu tarz istenmiyor). Özellik ekranları için `ekran_soru.py` bir örnek: demo modda özelliği açıp ekran görüntüsü alır.

## Akış
1. Siteyi derle: `node build/derle.mjs --out /tmp/kdist`, `cp -r icons /tmp/kdist/`, `/tmp/kdist` içinde `python3 -m http.server 8799`.
2. Uygulama ekranları (demo modu, koyu tema, 390x844 @3x): `python3 ekran.py` → s_akis, s_itiraf, s_kesfet, s_sohbet, s_profil.jpg; `python3 ekran_uzun.py` → kayan akış için s_akis_uzun.jpg. `nav.jpg` = s_akis.jpg'nin alt 300 px'i. `logo.svg` = icons/logo.svg.
3. Müzik: `python3 muzik.py` → muzik.wav (numpy ile üretilir, telifsiz; ~-13 LUFS). Her gün tempo/akor/melodi değiştir.
4. Sahne dosyası: ornek html'i kopyala, metinleri ve sahneleri o günün konusuna göre değiştir. `window.frame(t)` her kareyi zamana göre çizer (deterministik).
5. Kontrol kareleri: `python3 kare.py 1.6,4.3,9.5,...` → k_<t>.jpg. Tam render'dan önce mutlaka bak.
6. Render: `python3 render.py` (sahne başına bir mp4, 30 fps, libx264 crf 18 veryfast), sonra concat + müzik:
   `ffmpeg -f concat -safe 0 -i liste.txt -c copy video.mp4` ve `ffmpeg -i video.mp4 -i muzik.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart kulis-reels-<tarih>.mp4`

## Tarz kuralları
- Koyu gece arka planı, kadife perde ve sahne ışığı, mercan (#FF8A65) vurgu, lila-beyaz (#F1E9FF) italik serif başlıklar (Crimson Text), DM Sans gövde.
- Gerçek uygulama ekranları telefon çerçevesinde. Kapanış: logo, "Herkesin bir kulisi var.", kulistr.com hapı.
- İlk cümle en güçlü kanca.
- **Instagram güvenli alanı (1080x1920 videoda, 3 Aralık'ta telefonda denendi):**
  - Üst **0–320 px boş kalsın**: "Reels / Arkadaşlar" başlığı ve + butonu buraya biniyor (3 Aralık videosunda y 170'teki başlık bu yüzden okunmadı). Başlıklar en erken y 340'tan başlasın.
  - Alt **1520 px'ten aşağısı boş**: kullanıcı adı, açıklama ve ilerleme çubuğu orada.
  - Sağ kenarda **x 860'tan sağı, y 1050–1700 arası boş**: beğen/yorum/paylaş butonları.
  - Uzun telefonlarda video yanlardan kırpılıyor: önemli her şey **x 110–970** arasında kalsın.
  - Telefon mockup'ı ve başlık birlikte bu alana sığmıyorsa telefonu küçült (genişlik ~470–500 px) ya da başlığı telefonun üstüne bindir.
  - Her kontrol karesinde bu alanları yarı saydam kırmızıyla işaretleyip kendin bak.
- Örnek itiraflar uydurmadır ve "örnek itiraflar" diye etiketlenir; gerçek kullanıcı içeriği kullanılmaz.
- 30–45 sn. Müzik kendi üretimimiz (telifsiz).
- Hedefleme ya da metinde cinsel yönelim, sağlık, kimlik gibi kişisel nitelik ima edilmez (Meta kuralı).

`gecmis.md`: yapılan videoların konusu, kancası ve açıklaması. Aynı kancayı tekrarlama.


**Yeni Reels planlanınca (29 Aralık 2026):** aynı gün Kulis akışındaki Instagram şeridine de konur, paylaşılması beklenmez. `src/js/h10-akis-reklam.js` içindeki `RK_REELS` listesinin en başına satır eklenir: `["", kapak adı, en fazla 85 harflik özet, "2027-01-01T12:30+03:00"]`. Saati gelince akışta kendiliğinden görünür. Paylaşılınca baştaki `""` yerine Instagram kodu yazılır. Plan saati değişirse satırdaki saat de değişir. Kapak 216x288 webp, `icons/reklam/` ve `beta/icons/reklam/` içine; derleme eksik kapakta durur. Haftalık bildirimin listesi (`functions/index.js`, `TANITIM_REELS`) ayrı güncellenir, oraya sadece kodu belli olan Reels girer ve sunucuda `yeniUyeSeri` yeniden yüklenir.
Her akşam 21:47'deki "Kulis akışı Instagram güncellemesi" görevi eksik kalanı ekler, kodları yazar.

**Videoları Instagram ve Facebook'a planlama (27 Aralık 2026, 8 videoyla denendi):**
- Yer: Meta Business Suite, menüden **Reels videosu oluştur** (tekli ekran). Instagram ve Facebook sayfası baştan seçili gelir, kapak ve saat burada ayarlanır.
- Kullanma: "Toplu Reels videosu yükle" (Instagram seçeneği yok, sadece Facebook sayfası) ve "Gönderileri toplu olarak planlayın" (8 video yüklendi, ekran gri kutularda takıldı).
- Hızlı yol: her video için ayrı tarayıcı sekmesi açılır, metinler önceden yazılır. Berk sırayla dosyaları seçer (dosyayı Claude seçemiyor), kapak ve saatleri Claude girer. Yeni sekme `tabs_create` ile açılır; `preview_start` açık sayfanın üstüne açıp yüklenenleri siliyor. **Berk yükleme yaparken sayfa değiştirilmez.**
- Kapak: "Çerçeve seç", şeritte istenen saniyeye tıklanır (sürükleme çalışmıyor). Bölüm yüklenmeden tıklanırsa takılıyor, o zaman temiz sekme açılır.
- Saat kutusuna yazı yapıştırılmaz, rakamlar tek tek basılır. Facebook ve Instagram saatleri ayrı ayrı girilir.
- "Açıklamalı altyazılar" kapatılır (videolarda konuşma yok), müzik eklenmez.
- Bitince Planlayıcı'da her video iki kere görünür: biri Facebook, biri Instagram.
- Hikâye de planlanır: aynı menüden **Hikaye oluştur**, görsel eklenir, "Planla" seçilir. 31 Aralık 18:00 tombala kartı böyle kondu.
