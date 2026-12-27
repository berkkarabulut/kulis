# Kulis sohbet kuralları (kalite standardı)

20 Aralık 2026'da Berk'in isteğiyle sabitlendi: **Kulis'te sohbet WhatsApp ve Telegram kadar akıcı olmalı, onlarla birebir aynı hissettirmeli.**
Sohbete dokunan her değişiklik (mesaj listesi, sohbet ekranı, gönderme, bildirim, oyun, ek, arama) bu kurallara göre yapılır ve test edilir.
Bir kural bozuluyorsa değişiklik canlıya çıkmaz. Yeni bir şey eklerken "WhatsApp'ta/Telegram'da bu nasıl çalışıyor?" diye bakılır, öyle yapılır.

## 1. Hiçbir mesaj kaybolmaz

1. Gönder'e basılan her mesaj ya karşıya ulaşır ya da ekranda **"Gönderilemedi · Tekrar dene · Sil"** olarak kalır. Sessizce kaybolan mesaj olmaz.
2. Art arda hızlı yazılan mesajların hepsi gider, yazıldığı sırayla gider, hiçbiri iki kez gitmez (`src/kulis-db.js` mesaj kuyruğu; sunucunun 1 sn hız sınırına takılan mesaj sırada bekler, gerekirse tekrar denenir).
3. Bağlantı yokken yazılan mesajlar ekranda saat simgesiyle görünür, bağlantı gelince kendiliğinden gider.
4. Sayfa ya da uygulama kapanırsa sırada bekleyen mesaj cihazda saklanır, açılınca geri gelir. Uygulama öldürülse de (kapanma haberi gelmeden) kaybolmaz:
   sıra hem localStorage'a hem IndexedDB'ye (`kulis-kuyruk`) yazılır. localStorage diske 5 saniyeden geç iner, tek başına güvenilmez (27 Aralık 2026).
5. Kullanıcıların sohbet geçmişi buluttan asla silinmez.

## 1b. Hız (telefon hızında ölçülür: işlemci 4 kat yavaşlatılmış, 600 mesajlık sohbet)

- Sohbet son 50 mesajla açılır, son mesaj 1,5 sn içinde ekranda (cihazdaki kopyadan ikinci açılış 1 sn). Ekranda aynı anda en fazla ~60 mesaj çizilir.
- Yukarı kaydırınca 50'şer eski mesaj gelir, okunan yer kaymaz, en başa kadar inilebilir.
- Yazarken her harf ekrana 100 ms içinde düşer, karşıdan mesaj yağarken bile. Gelen değişiklik yazmayı kesmez.
- Bir değişiklikte ekranın yeniden hesaplanması 120 ms altında.
- Sohbet açıkken başka pencere (ana ekrana ekle vb.) araya girmez; sohbetten çıkınca gösterilir.

## 2. Mesajın durumu her an belli

6. Saat simgesi: daha sunucuya ulaşmadı. ✓: ulaştı, daha okunmadı. Mavi ✓✓: karşı taraf gördü.
   Gri ✓✓: ulaştı ama iki taraftan birinin okundu bilgisi kapalı. Okunmasını beklemeden çıkar, yani "okudu" demek değildir (27 Aralık 2026, Berk).
7. Durum işareti mesajın saatinin yanında durur, balonun boyunu değiştirmez.

## 3. Anında ve akıcı

8. Gönder'e basınca mesaj **anında** ekranda olur, sunucu beklenmez.
9. Gönderince klavye kapanmaz, yazı kutusu boşalır, liste en alta iner.
10. Yazı kutusuna gönderilen yazı geri gelmez (iPhone klavyesinin öneri/düzeltme geri yazması dahil).
11. Gelen mesaj, "yazıyor…", çevrimiçi değişince ekran baştan çizilmez; yazı kutusu, odak ve okunan yer korunur.
12. Yukarıda eski mesaj okurken yeni mesaj ya da fotoğraf gelince ekran kaymaz; altta "aşağı in" butonu ve yeni mesaj sayısı çıkar.
13. Fotoğraf, GIF, ses yüklenirken yer önceden ayrılır, balon zıplamaz.

13b. Anlık çekilen fotoğraf ekranda nasıl görünüyorsa öyle gider: ön kamera aynalı, arka kamera düz. Galeriden seçilen fotoğraf hiç çevrilmez (`src/js/g5-kamera.js`, test: `tests/site/kamera.mjs`).

## 4. Sohbeti açınca eksik yok

14. Sohbet açılınca son mesajlar eksiksiz görünür. Liste önce cihazdaki kopyadan gelir, sunucu 3 sn'de cevap vermezse bağlantı kendiliğinden tazelenir.
15. Uygulamaya ya da sekmeye geri dönünce bağlantı beklenmeden tazelenir, yeni mesajlar hemen gelir.
16. Sohbetin içindeyken o sohbetten bildirim gelmez.

## 5. Taslak

17. Yazıp göndermediğin mesaj o cihazda taslak olarak kalır, listede "Taslak: …" görünür.
18. Gönderilen mesaj taslakta kalmaz.

## Test kuralları (hatalardan alınan dersler)

Kulis'in 200'den fazla üyesi var ve tek kaynağımız sohbet ekranı. Bir hata kaçtığında sebebi buraya kural olarak yazılır,
aynı türden hata ikinci kez kaçmaz. Her sohbet işinde bu durumların hepsi denenir:

1. **Boş telefonla test yetmez (21 Aralık 2026 dersi).** Sohbet hızı güncellemesi testlerden geçti ama gerçek iPhone'da sohbet,
   telefondaki günler önceki kopyayla açıldı, dünkü mesajlar yoktu. Testler hep boş önbellekle başlıyordu. Artık her sohbet
   değişikliğinde şunlar denenir: telefonda **eski kopya** var + sunucuda **yeni mesajlar** var + açılışta **bağlantı yavaş/takılı**.
2. **Yazma ve dinleme ayrı ayrı bozulabilir.** Mesaj gitti (sunucu onayladı) ama sohbet ekranı sunucuyla daha eşitlenmedi:
   liste tikli, içerisi saatli göründü. Test: dinleme kanalı takılıyken gönderilen mesajın durumu listeyle aynı olmalı.
3. **Bağlantı her türlü denenir:** hiç yok, yavaş, yarıda kopan, güncellemeden/arka plandan dönünce yeniden kurulan.
4. **Kaydırma tekrar tekrar denenir.** Tek seferlik yükleme çalışıyor diye ikincisi çalışmaz (20-21 Aralık: ikinci "eski mesaj
   yükle" hiç tetiklenmiyordu). Her yükleme en baştaki mesaja kadar zincir halinde test edilir; kısa sohbette hiç tetiklenmez.
5. **Sohbet boyları:** boş, kısa (ekranı doldurmayan), 50 civarı, 600+ mesaj.
6. **Cihazlar:** iPhone ana ekran uygulaması, iPhone Safari, Android uygulaması, dar Android, bilgisayar.
7. **"Sorun yok" denmez.** Rapor "şu durumlar denendi, şunlar denenemedi" diye yazılır. Emülatörün taklit edemediği şeyler
   (gerçek iPhone ana ekran uygulaması, gerçek mobil ağ) açıkça söylenir ve canlıdan sonra Berk'e iPhone'dan kısa bir kontrol
   listesi verilir. Berk "tamam" demeden iş kapandı sayılmaz.
8. **Tek kişiyle test yetmez (21 Aralık gecesi dersi).** 4 kişilik ekip testi ilk turda gerçek hatalar buldu: hızlı yazan
   kişinin mesajları 1 sn hız sınırı yüzünden sırada birikiyordu, sayfa kapanınca sıradakiler "Gönderilemedi"ye düşüyordu,
   gönderir göndermez kapanan sayfada mesaj kayboluyordu. Her sohbet işinde `sohbet-ekip.mjs` (4 kişi, 4 cihaz, aynı anda) geçer.
9. **Fotoğraf gerçek yüklemeyle test edilir** (depolama emülatörü). Sahte adresle "fotoğraf gönderildi" saymak yetmez.
10. **Sayfa kapanması ve yenileme her an olabilir:** gönderir göndermez, yükleme sürerken, kuyrukta mesaj varken. Hiçbirinde
   mesaj kaybolmaz, iki kez de gitmez (mesaj kimliği sabit).
11. **Aynı hesap birden fazla cihazda** (telefon + bilgisayar) denenir: her mesaj iki cihazda da doğru tarafta, aynı sırada.
12. **Rastgele uzun kullanım (21 Aralık sabahı dersi).** Kısa senaryolar geçerken 3 dakikalık rastgele kullanımda (5 cihaz, ~470 işlem:
   yazı, foto, sohbet değiştirme, yenileme, kısa kopma) iki gerçek hata çıktı: yüklenirken uygulama kapanan fotoğraf kayboluyordu,
   bağlantı tazelenirken aynı fotoğraf iki kez gidiyordu. `sohbet-dayaniklilik.mjs` her sohbet işinde geçer, rastgele olduğu için
   önemli değişikliklerde en az 3 kez paralel çalıştırılır. Test sunucuyu okurken sayfalamaya dikkat: emülatör listede 150'den fazla
   belge vermiyor, sorgu (runQuery) kullanılır.
13. **Yeni bir hata kaçarsa** önce o hatayı yakalayan test yazılır, testin eski kodda gerçekten **kırmızı** yandığı görülür,
   sonra düzeltilir ve bu listeye ders olarak eklenir.

## Test

Sohbete dokunan her değişiklik en az şu testlerden geçer (hepsi gerçek güvenlik kurallarıyla, Firebase emülatöründe ya da demo kipinde, iPhone, dar Android ve bilgisayar ekranında):

- `tests/site/sohbet-dayaniklilik.mjs`: aynı hesap iki cihaz, arka plandan dönüş, mesaj silme, art arda 5 + büyük fotoğraf, yüklenirken kapanan fotoğraf, yavaş internet, 5 cihaz 3 dk rastgele kullanım.
- `tests/site/sohbet-ekip.mjs`: 4 kişi aynı anda yazışma, fotoğraf, kopma, yenileme.
- `tests/site/sohbet-hiz.mjs`: hız şartları (yukarıdaki 1b).
- `tests/site/oldurulen-uygulama.mjs`: arka planda öldürülen Android uygulaması yeniden açılınca (`hizli-acilis-test.yml` içinde).
- `tests/android/oldur.mjs`: aynısı gerçek uygulamayla, sanal Android telefonda (`android-oldur-test.yml`, elle koşar, 8-10 dk). Mesaj sırasına ya da telefondaki veritabanına dokunan işte bu da koşar.
- `tests/site/kuyruk-disk.mjs`: bekleyen mesaj sırası diske hemen iniyor mu, eski kopya giden mesajı geri getiriyor mu (`hizli-acilis-test.yml` içinde, 20 sn).
- `tests/site/mesaj-kuyrugu.mjs`: eski cihaz kopyası + yavaş/takılı bağlantı + yeni mesajlar sunucuda, kısa sohbette kaydırma, art arda mesaj, bağlantı kopukken mesaj, gidemeyen mesaj (Tekrar dene / Sil), sayfa kapanınca kaybolmama, klavye geri yazma, taslak, kapalıyken gelen mesajların eksiksiz görünmesi.
- `tests/site/mesaj-neden.mjs`: gidemeyen mesajın paneldeki kaydı (27 Aralık 2026). Karşı taraf engellediyse kayıt düşmez, gerçekten gitmeyenin sebebi Türkçe yazar, mesajın metni kayda girmez. Mesajı reddeden yeni bir kural eklenince sebebi `mesajRedNeden`'e de yazılır (`e8-mesaj-kuyrugu.js`), yoksa panelde "belli değil" görünür.
- `tests/site/whatsapp.mjs`: liste (saat, okunmamış sayısı, tik, yazıyor, taslak), sohbet (tikler, okunmamış ayracı, aşağı in, alıntı, bağlantı, emoji).
- `tests/site/geri-kaydir.mjs`: iPhone'da sol kenardan çekince geri (gerçek simülatör: `ios-geri-test.yml`). Yeni tam ekran pencere ve yeni yatay hareket eklenince burada da denenir.
- `tests/site/ekran-goruntusu.mjs`, `ekran-goruntusu-uc.mjs`: ekran görüntüsü satırı ve Android koruması. Yeni bir gizli ekran eklenince `h9-ekran-goruntusu.js`'teki `gizli` listesine yazılır. Kabuk (MainActivity, AppDelegate) değişince `ekran-goruntusu-test.yml` elle çalıştırılır.
- `tests/site/sohbet-kayma.mjs`: fotoğraf/GIF gelince ekranın kare kare kaymaması.
- `tests/site/sohbet-ekleri.mjs`, `sohbet-oyun.mjs`, `mesaj-istekleri.mjs`: ekler, oyunlar, istekler.

Yeni bir sohbet özelliği eklenince bu listeye testi de eklenir.
14. **Yükleme tam o anda denk gelen hareketle denenir (22 Aralık 2026 dersi).** "Eski mesajların devamı gelmiyor" emülatör testinde
   ara sıra kırmızı yanıyordu, tekrar çalıştırınca geçtiği için geç bulundu. Üç ayrı sebep çıktı: yükleme biter bitmez başa varanın
   isteği yutuluyordu, yüklenirken kaydıran kişi geri atılıyordu, son mesaj kendisininse (ya da karşı taraf mesajını görünce) en alta
   atılıyordu. `sohbet-eski.mjs` bu anları her seferinde aynen dener, sonda rastgele kullanım var. Ara sıra kırmızı yanan test
   "şansa" sayılmaz, sebebi bulunana kadar peşi bırakılmaz.
15. **Konuşmada delik olmaz (22 Aralık 2026 dersi).** Sorgu son 50 mesajı tutar, yeni mesaj gelince en eskisi düşer. Düşenler ekranda
   kalır ama sadece yeni listeyle ortak mesaj varsa (`pencereDusen`). Ortak mesaj yoksa eskiler bırakılır. İlk hâlinde bağlantı kopup
   gelince ortadan bir mesaj eksik kalıyordu, dayanıklılık testi yakaladı. Testi: `mesaj-pencere.mjs`.
16. **Telefon fotoğrafı ekrana asıl boyuyla konmaz.** Önizleme, balon ve yükleme `shrinkImg`'in küçük hâlini kullanır (`sohbet-medya.mjs`).
17. **Yeni tam ekran pencere `g1-ust-pencere.js`'teki `UST_SEC` listesine yazılır.** Yoksa geri tuşu onu tanımaz, arkadaki sohbeti
   kapatır ya da siteden çıkarır. Arama ekranı her pencerenin üstünde kalır. Mikrofon açan pencere kapanınca mikrofon da kapanır
   (`sohbet-butonlar.mjs`).
18. **"Gördüm" bilgisi cihazda kalmaz (24 Aralık 2026 dersi).** Mesajı olmayan eşleşmeye bakınca kayıt sadece o cihazda duruyordu, öbür
   cihazlarda hep 1 görünüyordu. Görülen an hesaba yazılır (`sohbetAyar/{sohbet}.g`, `h4-gorulen.js`). Bir kez oynayan her animasyon da
   hesaba yazılır ve cihazdaki eski kopyadan sonra gelen kayıt "yeni" sayılmaz (perde: `senkron/ana.pz`). Test: `tests/site/gorulen.mjs`.

19. **Ses kaydının dosyası da kontrol edilir (26 Aralık 2026 dersi).** Tarayıcının kaydettiği webm'de ilk paketten sonra dakikalarca boşluk
   çıkabiliyor (23 saniyelik ses 38 dakika). Bu yüzden ses gönderilmeden WAV'a çevrilir (`sesHerYerde`), iPhone'un mp4 kaydı olduğu gibi gider.
   Ham webm gönderilmez (artık `sesBirlestir`, `h11-ses.js`). Dosyanın süresi mesajda yazan süreyle tutmalı. Sessizdeki iPhone'da da ses çıkmalı (`sesOturumu`). Teşhis: `ses-kopya.mjs`.

20. **Sesli mesaj WhatsApp gibi çalışır (26 Aralık 2026, Berk).** Basılı tut konuş, bırakınca gider; sola iptal, yukarı kilit; kilitliyken duraklat, dinle,
   devam et. Sohbetten çıkınca, arama gelince ya da uygulama arkaya gidince kayıt silinmez, duraklar. Biten sesin hemen altındaki ses kendiliğinden çalar.
   Ses testi "balon çıktı" diye geçmez: gönderilen dosya **karşı tarafta sonuna kadar çalınır** ve süresi mesajdakiyle karşılaştırılır.
   Testler: `ses-whatsapp.mjs`, `ses-iki.mjs` (gerçek yükleme), `ios-ses-test.yml` (iPhone simülatörü, elle).
21. **Durum kontrolü nesnenin kendisine değil alanına bakar.** `CALL` hep dolu bir nesne, "arama var mı" `CALL.id||CALL.busy` ile sorulur. Yanlış sorulduğu için
   "sessizde de ses çıksın" ayarı 26 Aralık'ta canlıya çalışmaz hâlde çıktı.
22. **Uygulama düzgün kapanmaz, öldürülür (27 Aralık 2026 dersi).** Android arka plandaki uygulamayı haber vermeden kapatır. Testler hep düzgün kapattığı için
   "itiraflar geç geldi"nin asıl sebebi üç gün bulunamadı: ölen oturum açık sayılıyor, yeni açılış onun işini de yapıyordu. Açılışa, veritabanı bağlantısına ya da
   mesaj kuyruğuna dokunan her işte uygulama `kill -9` ile öldürülüp yeniden açılır (`oldurulen-uygulama.mjs`). Android uygulamasında veritabanı tek sekme kipindedir
   (`TEK_SAYFA`, kulis-db.js), tarayıcıda çok sekmeli kalır; ikisi ayrı ayrı denenir.
23. **Ses parçası boş çıkabilir (27 Aralık 2026 dersi).** Durdurup devam edip hemen gönderince ikinci parçaya ses düşmeyebilir. Boş parça dolu olanı yakmaz, atlanır.
   Mikrofon ilk istekte verilmezse kısa aralarla iki kez daha istenir. Üyenin telefonunda çıkan hata panele düz Türkçe ve sebebiyle yazılır (`sesHata`).

## Silinen sohbetler (23 Aralık 2026)
- Sohbet silinince iki ekrandan da kalkar, mesajlar `sohbetArsiv`'e taşınır. Kimse (üye, moderatör, yönetici paneli) okuyamaz.
- Saklanmaz: reddedilen istekler, açılmamış tek görünümlük fotoğraf, oyunlar. Üyelerden biri hesabını silerse kopya da silinir.
- Silme penceresinde ve gizlilik metninde kopyanın saklandığı yazar. Biri değişirse diğerleri de değişir.
- Test: `tests/sunucu/sohbet-arsiv.cjs`
