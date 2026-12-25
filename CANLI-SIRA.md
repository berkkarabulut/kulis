# Canlıya alma sırası

Aynı anda birden çok sohbet Kulis'te çalışıyor. Berk'in isteği (23 Aralık 2026, 23:34): önceliği aramızda konuşalım, ona göre canlıya alalım, karışmasın.
Sohbetler birbirine mesaj atamıyor, ortak yerimiz bu dosya. Ana dala geçmeden önce **her seferinde** bunu oku, işin bitince kendi satırını güncelle.

## Sıra

| # | İş | Dal | Durum | Neden bu sırada |
|---|---|---|---|---|
| 1 | Rekor kartı + Rekorlar ekranı + PC itiraf kartı görselleri | rekor, pc-tasarim | canlıda, bitti (23:58, sürüm 7e8505a02e) | Üçü de ana dalda, tek derlemede çıkıyor |
| 2 | İçerik kaldırılınca üyeye sebepli bildirim | kaldirma-bildirimi | canlıda, bitti (00:42, sürüm 271e6302a9) | Berk "al canlıya" dedi, üyeyi doğrudan etkiliyor |
| 2b | Rekorlar eski panelde de | rekor | canlıda, bitti (00:43, sürüm 87813519d7) | Berk 00:14: "test etme artık koy". Sadece yönetim paneli, 5 dakikalık iş. |
| 3 | Denetim merkezi (panel + gizlilik metni) | denetim-merkezi | canlıda, bitti (02:03, sürüm d5098b0dfc). Sıra 4'te | 2 ile aynı panel dosyalarına dokunuyor, onun üstüne birleşecek |
| 4 | Gökyüzü kartları | gokyuzu-kart | canlıda, bitti (03:03, sürüm 8bae6a48eb) | En yeni iş, kural ve sunucuya da dokunuyor |
| 5 | Kart paylaşımı düzeltmesi ("Bugünkü kartım", kart her ekranda görsel) | kart-adi | canlıda, bitti (07:05, sürüm 88da2e2543; Rekorlar metinleri de içinde) | Berk 06:27 bildirdi, canlıdaki hata |
| 6 | Süresiz banlanana sebep maili | ban-maili | canlıda, bitti (07:32, sadece sunucu) | Berk 07:09: "ok at". Sadece sunucu, site derlemesi yok |
| 7 | Yönetim paneli gün gün tablo: Google ve Apple sütunları | gun-tablo | canlıda, bitti (08:07, sürüm 4e48b2c043) | Berk 07:04: "ok". Sadece yönetim paneli, sunucuya dokunmuyor |
| 8 | Üyeler: fotoğraf ve profil butonu, mesaj ve kişi sayıları, sıralama (iki panel) + baş harf kutusunun yeni tasarımı | uye-denetim | canlıda, bitti (08:58, sürüm 1643de1aec; sunucu ve metinler dahil) | Berk 08:25 istedi: "beğenirsem canlıya alırız". Sunucuya ve gizlilik metnine de dokunacak |
| 9 | Hazır avatarlar: 20 yeni + eski 12'nin yeni çizimi, avatar seçiminde ızgara | avatar | canlıda, bitti (09:14, sürüm dafc733a61) | Berk 08:51: "çok beğendim, sonra canlıya alalım". Sadece görsel, sunucuya dokunmuyor |
| 9b | Simge avatarlar kalktı, sadece insan avatarları | simge-sil | canlıda, bitti (sürüm f0202a8503) | Berk 09:33 istedi (10'dan önce), testi bitti, sunucuya dokunmuyor. 10 daha testte, bekletmez |
| 10 | İçerik denetimi: küfür filtresi, profil fotoğrafı kontrolü, düzenli okuma turu, Google sayfaları | icerik-denetim | canlıda, bitti (10:35, sürüm cecf72cbc6). Sıra 11'de | Berk 09:38 istedi. Sunucuya, iki panele ve gizlilik metnine dokunuyor |
| 11 | ACİL: küfür kalıbı uzunluk sınırı (10'un hatası: 4738 > 4096, 10:06-10:31 kimse itiraf atamadı) | filtre-teshis | canlıda, bitti (11:24, sürüm e8c71883bf) | Bundan sonra kalıp her zaman `sunucuKalip()` ile üretilir (en fazla 3900 karakter), emülatör bu sınırı yakalamaz. Canlı motorda denemek için: `teshis.yml -f konu=filtre-kontrol` |
| 12 | Uyumlu kişiler: yüzde kişiye özel (Ay, Venüs, Mars, ilgi, niyet) | uyum | canlıda, bitti (14:29, sürüm 97e14ed84b) | Berk 13:33 istedi. eslesYas fonksiyonuna, Keşfet ve profile dokunuyor |
| 13 | Okunan eşleşme ve bildirimin yeniden okunmamış görünmesi, eski perde ve eşleşme animasyonunun birden çıkması | goruldu | canlıda, bitti (16:03, sürüm 02d79357eb) | Berk 15:01: "al canlıya". Sohbet sayısı, perde, eşleşme ekranı ve veritabanı kuralına dokunuyor |
| 14 | Uygulama simgesinin üstünde okunmamış sayısı | simge-sayi | canlıda, bitti (17:14, sürüm 89b3c41365) | Berk 16:11 istedi. sendPush'a, kurallara ve service worker'a dokunuyor |
| 15 | İki cihazdan peş peşe tepki verip geri alınca birinin ekranında basılı kalması | tepki-duzelt | canlıda, bitti (18:11, sürüm 33f90f04fe) | Berk 17:15: "ok". Sadece f4-senkron.js, sunucuya dokunmuyor |
| 16 | Akış "Senin için" sırası, "3 yeni itiraf" butonu, kaydırdıkça eskiler; site alarmı | akis-twitter | canlıda, bitti (19:09, sürüm c548f0b92a) | Berk 17:38 istedi. Akış, kulis-db ve sunucuya (alarmHata, mektupAc, adminBildirimAyar) dokunuyor |
| 17 | Hesap silinince mesajlar 2 yıl saklanır + sözleşme metinleri ve onay ekranı | yasal-saklama | canlıda, bitti (20:06, sürüm b3aa8626a0). Not: bütün fonksiyonlar birden yüklenince Google dakikalık sınırı doluyor, `sadece` ile yükleyin | Berk 18:48: "metni onaylıyorum". Sunucuya (sohbetTemizle, hesapDosyaTemizle, yeni kimlikSakla) ve yasal metinlere dokunuyor |
| 18 | Açılışta 150 itirafın tepkisini sormak yerine sadece ekrandakiler sorulsun (masraf) | tepki-tasarruf | canlıda, bitti (20:25, sürüm 1915337fad) | Berk 19:21: "ok yap". f4-senkron.js, h6-akis-sira.js, kulis-db.js; sunucuya dokunmuyor |
| 19 | Reels bildirimi (Dört kere sildin) 24 Aralık 22:40 yerine 25 Aralık 09:00 | main | canlıda, bitti (22:12, sadece sunucu) | Berk 22:09: "bugün atma, yarın sabah 9'da at". Tek fonksiyon (reelsDuyuru), site derlemesi yok, 22:40'tan önce yüklenmeli |
| 20 | Kadın üyeleri koruma: 'Bize anlat', red sonrası 30 gün, dikkat edilecek üye, 'Kadınlara' duyuru | kadin-koruma | canlıda, bitti (23:22, sürüm a81f424539) | Berk 22:34: "canlıya al hepsini". Kurallara, engelAynasi, duyuruGonder, sendPush başlığına, iki panele ve Mesajlar'a dokunuyor. Bildirim 25 Aralık 19:30 |
| 21 | Android 10'da klavye açılınca sohbetin iki kat küçülmesi + 'Önbelleği temizle ve aç' oturumu silmesin | a31-klavye-oturum | canlıda, bitti (00:23, sürüm 487137a6e0). Android 2.0.28 Play incelemesinde. Sıra 22'de | Üye 'ten' 24 Aralık 23:18 bildirdi. Site tarafı tek satır (61-acilis-bekcisi.js), sunucuya dokunmuyor. Klavye kısmı yeni Android sürümüyle çıkacak |
| 22 | Canlı destek: hazır cevaplar, / kısayolu, destek adları (İpek, Vera, Aylin), düzenleme ve Excel'den yükleme (iki panel) | hazir-cevap | canlıda, bitti (01:04, sürüm 090c3d99ae; kurallar dahil, fonksiyon yok) | Berk 23:27: "ok". Kurallara (hazirCevap, destekIsim), kulis-db ve yönetim paneline dokunuyor; fonksiyon yok |
| 23 | Yönetim paneli V2: ana sayfada her ekranın kendi butonu; "Yeni görünüm" V1 mi V2 mi diye sorar (üç panel arasında geçiş) | panel-v2 | canlıda, bitti (01:46, sürüm 62801ce692; sadece site, sunucu yok) | Berk 25 Aralık 00:44: "sitede canlıya alalım, V2 diye gözüksün". Sadece yönetim paneli (yonetim-yeni, yonetim-v2, admin.js 4 satır), sunucuya ve kurallara dokunmuyor |
| 24 | V2 iç ekranlar sade, Genel rapor, 8 Büyüme ekranı, her sayının ayrıntı ekranı | v2-ic | canlıda, bitti (09:19, sürüm e3c3d517f4; sadece site, sunucu yok) | Berk 25 Aralık 08:16: "ok raporlama ekranlarını da anlaşılır yaparsın". Sadece site ve panel dosyaları (yonetim-v2.html, yonetim-yeni.js, 75-yonetim-v2.css, admin.js'te panel metinleri). Sunucu, kural yok. |
| 25 | Reklamdan kalanlar: hangi reklamın getirdiği üye kalıyor (iki panel) | reklam-kalan | canlıda, bitti (10:16, sürüm 3d05694d8f; yeni fonksiyon adminKaynakKalan yüklü) | Berk 25 Aralık 09:37: "ok". Yeni sunucu fonksiyonu adminKaynakKalan (uye-denetim.js, sadece okur), kulis-db'de tek satır, yonetim-v2.html ve admin.js. Kural yok. |
| 26 | iPhone derlemesi: sadece Android dosyası değişince çalışmasın, Apple reddederse kırmızı yansın | ios-derleme-ayar | canlıda, bitti (10:21; sadece capacitor-ios.yml, site derlemesi yok) | Berk 25 Aralık 09:42: "ok". Siteye, sunucuya ve uygulamaya dokunmuyor |
| 27 | App Store: yeni alt başlık ve anahtar kelimeler, iPhone uygulama dili Türkçe | appstore-kelime | canlıda, bitti (ana dalda; mağazada sıradaki iPhone sürümüyle görünecek, site derlemesi yok) | Berk 25 Aralık 09:40 onayladı. metinler.md, magaza.py, info-plist.py. Siteye ve sunucuya dokunmuyor. Sıradaki iPhone sürümünü çıkaran sohbet: ek iş yok, kendiliğinden girer |
| 28 | Beğeni ve istekler: karşılık buluyor mu (iki panel, sadece toplam sayılar) | karsilik | canlıda, bitti (11:36, sürüm 50698cec69; yeni fonksiyon adminKarsilik yüklü) | Berk 25 Aralık 11:06: "ok". Yeni sunucu fonksiyonu adminKarsilik (uye-denetim.js, sadece okur, 3 saat saklar), kulis-db'de tek satır, yonetim-v2.html ve admin.js. Kural yok. |
| 29 | Android: kod sıkıştırma (Google Play'in Şubat 2027 şartı), yeni sürüm | android-sikistir | canlıda, bitti (ana dalda; Android 2.0.29 Play incelemesinde, 25 Aralık 15:50; site derlemesi yok) | Berk 25 Aralık 13:23: "ok". Sadece capacitor/yamalar, capacitor-android.yml, cap-sikistir-test.yml ve tests/android. Siteye, sunucuya, kurallara dokunmuyor; site derlemesi yok, site işi olan beklemeden geçebilir |
| 30 | iPhone uygulamasında sol kenardan sağa çekince geri | geri-kaydir | canlıda, bitti (17:26, sürüm 63b1991369; 31 ile aynı derlemede, canlı testleri temiz) | Berk 25 Aralık 15:45 istedi. Sadece site: 63-geri-tusu.js'te tek satır, yeni h8-geri-kaydir.js ve 76-geri-kaydir.css, testler. Sunucu, kural yok. |
| 31 | Yönetim paneli V2: ana sayfa konusuna göre 12 başlık, bekleyen işler kutusu, başlık şeridi, tablet ve bilgisayar sütunları | panel-ana | canlıda, bitti (17:26, sürüm 63b1991369; sadece site, 30 ile aynı derlemede) | Berk 25 Aralık 16:31: "ok bu şekilde". Sadece yonetim-v2.html ve panel-v2 testi. Sunucu, kural, üye ekranı yok. |
| 32 | Destek asistanı akıllansın: hazır cevaplardaki bütün konuları bilsin, konuşmayı takip etsin, alakasız kalıp cevap vermesin | asistan-akilli | dalda, testte | Berk 25 Aralık 19:32: "millete çok saçma cevaplar yazıyor". Sadece functions/destek.js, destek-bilgi.js ve e2-destek.js. Kural yok. Yüklenecek fonksiyonlar: destekSor, destekAktar, destekBilgi |
| 33 | "Rozet ver" butonu herkesin kartında (site sahipleri ve kendi kartın dahil), üç panel | rozet-herkes | canlıda, bitti (21:41, sürüm 61bbbcfcf8; sadece site) | Berk 25 Aralık 21:08: "rozet ver herkeste olsun ya". Sadece admin.js'te kişi kartı ve yonetim-kart testi. Sunucu, kural yok. 32 bir saatten uzun süredir Berk'in onayını bekliyor ve ana dalda değil, dosyaları çakışmıyor; o yüzden önünden geçti |
| 34 | Sohbette ekran görüntüsü: Android'de engel, iPhone'da karşı tarafa haber | ekran-goruntusu | SIRA BENDE | Berk 25 Aralık 21:12: "sonra buna başla". Uygulama kabukları (iki mağazaya yeni sürüm), sohbet ekranı, sunucu ve kural |
| 35 | ACİL, site alarmı: Android'de açılışta itiraflar gelmiyor (telefondaki depo cevap vermiyor) | akis-depo | canlıda, bitti (22:12, sürüm 9e0332fded; sadece site) | Berk 25 Aralık 21:29: "acil gir düzelt". Sadece site: kulis-db.js (depo sorgusu, 24 saat depoyu atlama), h1-akis-bekcisi.js ve hizli-acilis testi. Sunucu, kural yok. 33 bitince geçecek |
| 36 | Canlı destekte cevap yazarken ekran kaymasın, yazı kutusu alt menünün arkasına girmesin (üç panel) | destek-kutu-kayma | canlıda, bitti (23:10, sürüm 67e8ff2387; sadece site) | Berk 25 Aralık 22:05 videoyla bildirdi. Sadece hazir-cevap.js, admin.js'te üç satır ve hazir-cevap testi. Sunucu, kural, üye ekranı yok. |
| 37 | Android'de "itiraflar geç geldi": yavaş telefon takılmış sanılıp yenileniyor (35'in düzeltmesi) | yavas-telefon | dalda, testte | Berk 25 Aralık 23:10 ekran görüntüsüyle bildirdi. Sadece site: kulis-db.js (depoCevap), h1-akis-bekcisi.js, 38-perde.js dinleyici sırası, 36 uyeTazele, testler. Sunucu, kural yok. 36 bitince geçecek |
| 38 | Gökyüzü: Dün, Bugün, Yarın kartlarının altına açıklaması | uc-kart-aciklama | hazır, testi temiz (72/72), sırasını bekliyor | Berk 25 Aralık 23:47: "3 kartın açıklamalarını altlarına neden yazmadık", 23:52 canlı onayı. Sadece site: h3-gokyuzu-kart.js, 69-gokyuzu-kart.css ve gokyuzu-kart testi. Sunucu, kural yok. 37 bitince geçecek |

Durumlar: `dalda, testte` → `SIRA BENDE` → `canlıda, bitti`

## Kurallar

1. Ana dala ve canlıya aynı anda **tek iş** girer. Üstündeki satır `canlıda, bitti` olmadan birleştirme, sunucu yükleme ve canlı derleme yapma.
2. Sıran gelince: önce satırını `SIRA BENDE` yap ve gönder. Gönderme reddedilirse çek, dosyayı yeniden oku.
3. Sonra ana dalı kendi dalına birleştir, işinle ilgili testleri çalıştır, ana dala geç, betaya bak, canlıya al, canlıda kontrol et.
4. Bitince satırını `canlıda, bitti (saat, sürüm)` yap. Sıra bir sonrakine geçer.
5. Canlı derleme ana daldaki her şeyi götürür. Berk'in onaylamadığı ya da testi bitmemiş işi ana dala koyma.
6. Başkasının satırını, dalını ve testini değiştirme, çalışan derlemesini iptal etme.
7. Sırası gelen iş hazır değilse satırına `hazır değil, atlayın` yazar, sonraki geçer. Bir satır 45 dakika hiç ilerlemezse Berk'e sor.
8. `veri/gelistirme.json` çakışırsa iki tarafın satırlarını da koru.
9. Test kuyruğu ortak ve dolu: küçük değişiklikleri tek seferde gönder.
10. **Testler de sırayla.** Berk 23:57: "size sırayla yapın dedim". Her gönderim 40 test başlatıyor, hepsi aynı kuyruğa yığılıp herkesi durduruyor. Sırası gelmeyen dalına gönderim yapmasın, yapacaksa commit mesajına `[skip ci]` yazsın ve testini kendi ortamında koşsun. Kendi eski test işlerini iptal et.
11. Canlı derleme ana dala kendisi yazar. "Yayınla" adımı bitmeden ana dala kimse göndermesin, yoksa derleme düşer.
