# Üye neyi yapabilir

Sohbetin ayrıntısı `SOHBET-KURALLARI.md`'de, giriş `GIRIS-KURALLARI.md`'de.

- İtiraf: iki itiraf arası 15 dakika, günlük sınır kapalı. Silince 15 dakika hakkı geri gelir. <!-- kod: src/js/29-itiraf-et.js | POST_LIMIT_ON=false, POST_GAP_MS=15*60e3 -->
- Anonim itirafın cevabı yolda kaybolursa site itirafın akışa düşüp düşmediğine bakar, düştüyse "akışta" der. <!-- kod: src/kulis-db.js | async anonDustuMu( -->
- Yasaklı kelime geçen takma ad kayıtta ve profilde daha yazarken geri çevrilir. Eskiden alınmış ad durur. <!-- kod: src/js/32-kayit.js | const nickKelime= -->
- İtiraf kutusunun altında ön uyarı yazar: tanışma ve arayış ilanı, hakaret, cinsel içerik, iletişim bilgisi kaldırılır. Günün sorusu'nda ve Gelecekteki bana'da çıkmaz. Çarpıyla kapanır, sonraki itirafta yeniden çıkar; kırmızı çizgi yazmaya başlayınca durur. <!-- kod: src/js/29-itiraf-et.js | const ITIRAF_UYARI= -->
- Günün sorusu: liste tarihe bağlı, 29 Aralık 2026'dan 28 Şubat 2027'ye kadar yazılı, her akşam 21:00'de değişir. Bir soru 2 ay dolmadan tekrar gelmez, sıra aynı olmaz, dönenler en çok cevap alanlardan seçilir, aile sorusu konmaz. Yeni liste Berk'e gösterilmeden çıkmaz, sona eklenir. Liste biterse yedek sıra döner. <!-- kod: src/js/12-gunun-sorusu.js | const SORU_ILK= -->
- Düzenleme: kendi itirafının metnini değiştirir, sağ üstte "düzenlendi" yazar.
- Kayıt biter bitmez o günün sorusu çıkar; cevap (en az 3 harf) ilk itirafı sayılır. "Şimdi değil" diyen akışa geçer, ekran bir daha çıkmaz. Bildirim adımı bundan sonra gelir. Astroloğa soru yazıp üye olan ve ekip görmez. <!-- kod: src/js/i6-ilk-soru.js | function iksUygun -->
- Yayında itirafı olmayan üye okur ve bakar ama tepki, yorum, mesaj ve kaydırma yapamaz, Mesajlar ekranı kapalıdır (Destek Ekibi ve Bize anlat açık). Akışta Gökyüzü kartı paylaşmak da sayılır. Ekip kilitlenmez. <!-- kod: src/js/h14-mesaj-kilidi.js | function mkKapali -->
- İtirafını silip yayında itirafı kalmayana ek olarak istek de atılamaz, eşleşemez, Uyumlu kişiler'de çıkmaz; bunu sunucu ve kurallar da tutar (`itirafDurum/{uid}`, sadece sahibi okur). Hiç yazmayanı (hesabını silip aynı hesapla dönen de öyle) 31 Aralık 2026'dan beri sunucu da tutar: `hic: true`, listede `y`. O görünür, ona istek ve beğeni gelir ama açamaz, yazamaz, beğenemez. Ekip itirafını kaldırdıysa da geçerli. Yeni itiraf yazınca birkaç saniyede açılır, sohbetler durur. <!-- kod: functions/itiraf-durum.js | async function yenile -->
- Yorum kutusunda hazır seçim itirafa göre gelir: anonim itirafta "Anonim", takma adla yazılmışta "Takma adımla". Üye değiştirirse pencere kapanana kadar öyle kalır, sonraki itirafta yine itirafa göre açılır. <!-- kod: src/js/21-itiraf-detay.js | if(!eski)CM_ANON=!!p.anon -->
- "Şikâyet et" üç adım: sebep, hangi mesaj ya da neyi, ne oldu (itiraf, yorum ve fotoğraf şikâyetinde iki adım). Mesaj seçmek şart değil. En az 5 kelime, "Diğer"de 10. En fazla 3 ekran görüntüsü eklenir. Bitince karşıdakini engellemeyi önerir. <!-- kod: src/js/31-sikayet.js | const SIK_ILK= -->
- Yarım kalan şikâyet ve Bize anlat yazısı 30 dakika durur, sayfa yenilenirse gider. Hazır başlangıç seçen üye yazı yazmadan da gönderebilir. <!-- kod: src/js/h7-bize-anlat.js | let KD_T=null -->
- "Bize anlat" girişleri kadın üyelere ve yöneticilere açık. <!-- kod: src/js/h7-bize-anlat.js | const kdAcik= -->
- Kadın üyelere ve yöneticilere koltuk kartı (28 Aralık 2026): akışta 1. itirafın altında, kişi başına 3 kez, her gösterim 30 dakika sürer (sayfa yenilense de durur), çarpı hepsini bitirir; görüldü bilgisi izlenen hikâyeler listesine yazılır, başka cihazda görülen de sayılır. 31 Aralık 2026 00:30'da kendiliğinden kalkar. Sayı elle yazılı, resimdeki koltuk sayısıyla aynı olmalı. <!-- kod: src/js/h16-kadin-koltuk.js | const KK_ID= -->
- Akışta herkes herkesin itirafını görür. Eşleş sadece kadın ile erkek arasında.
- Eşleş: kaydırılan itiraf 1 hafta çıkmaz, eşleşilen kişi bir daha çıkmaz, eşleşme silinirse 30 gün eşleşme ve istek yok.
- Gökyüzü sorusunun cevabı Eşleş kartı olmaz (1 Ocak 2027), akışta ve profilde durur. Günün sorusu cevabı Eşleş'te çıkar. <!-- kod: src/js/40-yonetici-paneli-sunucu.js | p.u!=="me"&&!p.gs --> Test: `tests/site/gokyuzu-cevap.mjs`
- Yaş aralığı mesaj isteğini ve Eşleş'i iki yönlü etkiler, akışı etkilemez.
- Yönetici, akışta ya da itiraf penceresinde anonim itirafın ya da anonim yorumun simgesine dokununca yazanın profili açılır. Moderatör ve üyede açılmaz, sunucu da cevap vermez. Bu bakış "Profiline bakanlar"a düşmez. Eşleş kartında ve panelin ekranlarında yoktur. <!-- kod: src/js/h17-anonim-yazan.js | R.admin!==true --> <!-- kod: functions/anonim-yazan.js | rolesOf(me)).admin --> Test: `tests/site/anonim-yazan.mjs`, `tests/sunucu/anonim-yazan.cjs`
- Anonim itirafa gelen beğeni kendiliğinden eşleşme açmaz, yazan geri beğenirse açılır.
- Takma ad 15 günde en fazla 2 kez değişir.
- Takma adda 31 ve 69 geçemez (kayıtta ve ad değiştirirken, sunucu da reddeder). Eskiden alınmış adlar durur. <!-- kod: src/js/32-kayit.js | const nickYasak -->
- Takma adda en fazla 3 rakam olur, ad sadece rakamdan (nokta ve çizgiyle de) oluşamaz. Aynı üç yerde denetlenir, eski adlar durur. 27 Aralık'ta kurala uymayan eski adların sahiplerine tek bildirim gitti. <!-- kod: src/js/32-kayit.js | const nickSebep -->
- Takma adda i ile ı aynı harf sayılır: biri varken öbürü "alınmış" der (kayıtta), sunucu da reddeder. 31 Aralık 2026'dan önce alınmış benzer adlar durur. Kaydı sunucu tutar: `adIz/{ad}`. <!-- kod: functions/benzer-ad.js | const iz = nick --> Test: `kurallar.test.mjs`, `tests/sunucu/benzer-ad.cjs`
- Tikler: ✓ gitti, daha okunmadı. Mavi ✓✓ okundu. Gri ✓✓ gitti ama iki taraftan birinin okundu bilgisi kapalı. Ayar karşılıklı işler. <!-- kod: src/js/85-sohbet-listesi.js | function tikDurumu -->
- Mesaj isteği sınırsız. İsteği açmak "görüldü" göndermez, reddedilince mesaj hemen silinir.
- Mesaj 15 dakika içinde düzenlenir. Sohbet son 50 mesajla açılır, eskisi kaydırınca gelir.
- Hesabını silen 90 gün gizli bekler; aynı hesapla girerse her şey (üye numarası, takma ad, itiraf, sohbet) geri açılır. Dönmezse her akşam 19:40 işi kalıcı siler. "Beklemeden kalıcı sil" hemen siler. Kendisi silenin giriş kaydı da gider, banlınınki durur. Bekleyen hesap üye sayısında kalır. <!-- kod: functions/silme-bekle.js | BEKLE_GUN = 90 -->
- Mesaj geçmişi buluttan silinmez. Hesap silinirse mesajları 2 yıl saklanır.
- Gerçek fotoğraf perde arkasında durur, iki taraf da açınca görünür. Sınırsız ve ücretsiz.
- Gerçek profil fotoğrafı 800 piksele kadar saklanır (31 Aralık 2026'dan önce 320 idi, o gün öncesinde yüklenenler yeniden yüklenmeden netleşmez). Kırparken tamamı görünene kadar uzaklaşır, boşluğu bulanık hâli doldurur. Listelerde 384 piksellik kopya durur, asıl hâli büyütünce ve perde açılırken görünür. <!-- kod: src/js/20-fotograf.js | const PP_BOY=800 --> Test: `tests/site/foto-net.mjs`
- "Son görülmemi göster" kapalıysa diğer üyeler göremez, o da başkalarınınkini göremez. Kulis ekibi görür. <!-- kod: src/js/27-ayarlar.js | Kulis ekibi görür. -->
- Astrolog: üye başına günde 1 soru, soru başına 1 ek soru, ilk 1 saat kimse cevaplayamaz.
- Ücretsiz üyenin kalan hakkı ekranda hiç gösterilmez. Açılış döneminde herkes Premium gibi kullanır.
- Kar ve yılbaşı görünümü 11 Aralık ile 7 Ocak arası.

## Gökyüzü kartları ve sohbet oyunları

- Gökyüzü destesi 78 kart, kart başına 4 söz. Deste kişiye özel karılır, günde 4 kart çekilir; aynı kart ortalama 19 günde bir gelir ve yorumu değişmiş olur. <!-- kod: src/js/h3a-kart-deste.js | function destedenCek -->
- Gökyüzü'nün saatleri ve manzarası üyenin yaşadığı şehre göre; seçmeyende ve yurt dışında Ankara. Şehir burada da seçilir, profile işler, gizli gelir. <!-- kod: src/js/a5-gokyuzu.js | const gkIl= -->
- Gökyüzü sorusu üyenin şehrinde güneş batınca açılır, gece yarısı kapanır. Cevap normal itiraftır (15 dakika kuralı geçerli), sunucuda soru metnin ilk satırında durur, sitede Günün sorusu cevabı gibi ayrı ve gökyüzü renginde görünür (`i5-gokyuzu-cevap.js`). 60 soru, hepsi gökle ilgili; dolunay, yeni ay ve kayan yıldız gecelerinin ayrı soruları var. Aile sorusu konmaz. <!-- kod: src/js/gec/gok.js | function gokSoruBugun -->
- Doğduğun gecenin göğü doğum ilini ve saatini alır, Kulis Astroloğu ile aynı kayda yazar. Gündüz doğana o günün 23:00 göğü çizilir. <!-- kod: src/js/gec/gok.js | function gokDogum( -->
- Yeni ay dileği yeni aydan sonraki 4 gün yazılır, dolunay akşamı 20:00'de açılır. Geleceğe mektup altyapısını kullanır, bildirimi de oradan gider. <!-- kod: src/js/gec/gok.js | function gokDilekHal -->
- İtirafta `kart` alanı kart kodudur: kart (0-77) + 100 × söz (0-3). Kural ve anonimItiraf en fazla 377 kabul eder. <!-- kod: firebase/firestore.rules | kart <= 377 -->
- Oyunlarda önce görülmemiş sorular gelir, bitince en eski görülenler. Yeni soru hep `c4a-oyun-havuz.js`'e ve sona eklenir. <!-- kod: src/js/c2-sohbet-oyun.js | function oySec -->
- XOX sınırsız: kişi başı 3 taş, dördüncüde en eskisi kalkar; hamle 8 saniye, dolunca sıra geçer; 30 hamlede berabere. <!-- kod: src/js/c2-sohbet-oyun.js | XOX_SURE=8 -->

## Banlanan üye ne görür
- Süreli ban: bildirim gider, pencerede bitiş tarihi ve sebep yazar. Kulis açıksa pencere yenilemeden çıkar. <!-- kod: src/js/38-perde.js | function banGeldi -->
- Mail koduyla girmeye çalışan süreli banlıya kod gider; tarih ve sebebi ancak doğru kodu yazınca görür. <!-- kod: functions/index.js | async function banHatasi -->
- 3 farklı üyenin engellediği hesap 1 ay kısıtlanır (Berk, 29 Aralık 2026; Topluluk Kuralları, "Şikâyet ve engelleme"). Kendiliğinden olmaz, ekip bakıp panelden verir. Engelleyenler söylenmez. <!-- kod: build/yasal-metinler.json | 3 farklı üye seni engellerse -->
- Süresiz ban: hesap kapanır, sebep bir kez maille gider, girişte sebepsiz "Hesabın kapatıldı" çıkar. İtirafları ban silmez.
- Banlanan aynı cihazdan ya da aynı e-posta kutusundan yeni hesap açamaz; adı ve doğum tarihi aynı olan yeni üye ekibe düşer, otomatik ceza yok. Var olan üyeye dokunmaz. Ban kalkınca engel de kalkar. <!-- kod: functions/yeniden.js | async function kontrol -->
- Yasal metinlerin kaynağı `build/yasal-metinler.json`, `node build/yasal.mjs` sayfaları ve uygulama içi pencereyi üretir. `surum` değişince her üyeye bir kez onay ekranı çıkar. Onay haftada en fazla bir kez, pazar günü alınır: hafta içi değişen metin hemen yayınlanır ama `surum` yükselmez, belgenin kendi `guncelleme`si yazılır; pazar günü birikmiş değişiklik varsa `surum` o günün tarihi olur. Eski sürüm `yasal-eski/` klasörüne konur. <!-- kod: src/js/16-yasal-metinler.js | const YASAL_SURUM= -->

## Aramalar

- Sesli arama kulaktan, görüntülü hoparlörden başlar; Hoparlör butonu sadece telefon iki yolu da tanıtıyorsa çıkar. Kulaklık takılıysa sese karışılmaz. Bilgisayarda buton yok. <!-- kod: src/js/26-sesli-goruntulu-arama-webrtc-esler-arasi.js | async function sesYollari -->
- Aramada perde açıksa gerçek fotoğraf, kapalıysa avatar görünür. Mikrofon ve kamera kapalı yazıyla değil üstü çizili işaretle gösterilir. Mikrofon ve kamera durumu karşı tarafa aramanın kendi kanalından gider, sunucuya yazılmaz. <!-- kod: src/js/26-sesli-goruntulu-arama-webrtc-esler-arasi.js | function durumKanali -->
- Görüntülü arama Kulis açıkken çalınca arkada üyenin kendi ön kamerası görünür, görüntü cevaplayana kadar telefondan çıkmaz. Kamera izni önceden verilmemişse açılmaz, izin sorulmaz, avatarlı ekran kalır. Safari izni her sayfada yeniden sorduğu için orada açılmaz; iPhone uygulamasında ilk görüntülü aramadan sonra açılır. <!-- kod: src/js/26-sesli-goruntulu-arama-webrtc-esler-arasi.js | async function onKamAc -->
- Meşgul üyeyi arayan "Şu an başka bir aramada" görür, aranana tek "seni aradı" bildirimi düşer. Kayıtta status `decline` ve `answer.mesgul` durur. <!-- kod: functions/index.js | sonra.answer.mesgul === true -->
- İki üye aynı anda birbirini ararsa aynı aramaya bağlanır; türler farklıysa sesli seçilir. <!-- kod: src/js/26-sesli-goruntulu-arama-webrtc-esler-arasi.js | const arCiftSec -->
- Bildirimdeki Reddet, Kulis açılmadan aramayı kapatır (imzalı adres). iPhone tarayıcısı bildirimde buton göstermez. <!-- kod: functions/index.js | exports.aramaReddet -->
- Arama ekranının arkasındaki sahne kişiye özel: takma ad, yoksa kendi adıyla yazdığı itirafların konusu, o da yoksa addan sabit seçim. Anonim itiraf kullanılmaz. <!-- kod: src/js/h15-arama-sahne.js | function arSahne -->
- Zil, ilk dokunuşta açılan mesaj sesi motorundan çalar; iPhone dokunuş dışında açılan yeni motoru susturur. iPhone sessizdeyse çalmaz. <!-- kod: src/js/26-sesli-goruntulu-arama-webrtc-esler-arasi.js | function ringStart -->
- Android 2.0.31 ve sonrası (bildirim kaydında `kulis-app ar1`): arama "sadece veri" gider, telefon kendi zil sesiyle çalar, Cevapla/Reddet ve kilit ekranı çıkar; arama bitince sunucu susturur. Eski sürümler düz bildirim alır. <!-- kod: capacitor/yamalar/KulisArama.java | static void goster -->
- iPhone uygulaması 1.4 ve sonrası (push kaydında `voip` alanı): arama Apple'a doğrudan gider (`voipYolla`), telefon Apple'ın arama ekranıyla çalar. Sinyal gitmezse o telefona düz bildirim düşer. Cevaplanınca Apple'ın araması kapanır, konuşma Kulis'in ekranında sürer; Apple'ınki açık kalırsa web görünümü mikrofonu alamıyor. <!-- kod: capacitor/ios-kaynak/KulisArama.swift | private func siteyeGec -->
- iPhone kilitliyken sesli arama da görüntülü gibi bildirilir, adın yanında "(sesli arama)" yazar: Apple kilitliyken uygulamayı sadece görüntülüde kendiliğinden açıyor. Kamera açılmaz. Bölgesi Çin olan telefonda bu ekran yasak, düz bildirim gelir. <!-- kod: capacitor/ios-kaynak/KulisArama.swift | let kilitli = -->
- Tam ekran arama beyanı Play'de "Diğer" (Berk, 28 Aralık): Android 14 ve sonrasında ekran kilitliyken telefon çalar ama ekran kendiliğinden yanmaz; daha eskilerde tam ekran açılır. <!-- kod: capacitor/yamalar/arama.py | USE_FULL_SCREEN_INTENT -->
- "Uygulama yavaş mı?" satırı ve Hızlandır butonu sadece Android uygulamasında, Ayarlar'ın en üstünde: kar, yanıp sönen süsler ve buzlu cam kapanır, Geri al ile döner, seçim telefonda kalır. Kaydırırken saniyede 45 karenin altına düşen telefonda aynı soru bir kez kart olarak çıkar. <!-- kod: src/js/h16-hizlandir.js | const HZ_ESIK=45 -->
- Belleği 4 GB ve altı görünen Android (tarayıcı da uygulama da) kendiliğinden hafif, orada satır ve kart çıkmaz. <!-- kod: src/js/h16-hizlandir.js | navigator.deviceMemory<=4 -->
## Akıştaki Instagram şeridi
- 3. itirafın altında üç Reels durur. Her gün başka üçlü gelir: hiç görülmeyen önce, sonra en eski görülen; dünküler bugün gelmez. Neyin görüldüğü telefonda tutulur. <!-- kod: src/js/h10-akis-reklam.js | function rkUclu -->
- Planlanan Reels çıkış saatiyle listeye konur, saati gelince kendiliğinden görünür. <!-- kod: src/js/h10-akis-reklam.js | const rkListe -->
- Kapak yüklenemezse sayfa yenilenmeden yeniden denenir. <!-- kod: src/js/h10-akis-reklam.js | function rkResim -->
- Canlı destek (28 Aralık 2026): gitmeyen mesaj kırmızı çerçeveyle ekranda ve cihazda kalır, bağlantı gelince kendiliğinden gider. Asistan yazışması ekibe geçince de görünür. Asistan çökerse günde bir kez 5 soru beklemeden ekibe geçilir. <!-- kod: src/js/e2-destek.js | function dsGonder(g) -->
- Desteğe ekran görüntüsü: "Sorunu ekranda göster" Kulis'in o anki ekranını yeniden çizer (telefonun ekranı değil, Google penceresini çekemez), başka üyelerin fotoğrafını gri kutu yapar; ikinci yol galeri. Göndermeden önce karalanır. Dosya `d/{uid}/`, hesap silinince silinir. <!-- kod: src/js/h16-destek-gorsel.js | async function gorCek() --> Test: `tests/site/destek-uye.mjs`
- Üye olmayan destekte "Bize mesaj gönder"e basınca giriş için üç öneri, giriş butonu ve hazır mail görür. <!-- kod: src/js/e2-destek.js | function dsMisafirHTML() -->
- İtirafın yorum sayısı her değiştiğinde sunucu gerçek yorumları sayar, tutmuyorsa düzeltir. <!-- kod: functions/index.js | async function yorumSayDuzelt -->
- Telefondan ilk kez gelen misafir karşılamayı ve ilk itirafları kod inmeden görür: `index.html` içindeki `erkenKod` çizer, asıl kod inince aynı ekran onun yerine geçer. Karşılama yazısı ya da kart düzeni değişirse orası da değişir, `erken-misafir` testi bakar. Üyede, bilgisayarda, uygulamada ve özel bağlantıda çalışmaz; ziyaret sayacına eklenmez. <!-- kod: src/index.html | id="erkenKod" -->
- 2027 açılış perdesi: 1 Ocak 00:00 ile 3 Ocak 00:00 arası her üyeye 1 kez. Sohbeti, aramayı, açık pencereyi bölmez. <!-- kod: src/js/i1-yeni-yil.js | const YY_ID="yy-2027" -->

## Kulis FM
- Kulis FM ekran kilitlenince de çalar. iPhone'da ses oturumu "ambient" olursa kilitte susar; radyo çalarken "playback" kalır, bunu `sesBos()` seçer. Oturumu değiştiren yeni kod da onu kullanmalı. <!-- kod: src/js/72-mesaj-sesi.js | const sesBos -->
- Android uygulamasında (30 Aralık 2026 sonrası sürüm) radyo çalarken bildirimde ve kilit ekranında oynatıcı çıkar, oradan durdurulup başlatılır; duraklatılırsa 10 dakika sonra kalkar. Eski sürümde yok. <!-- kod: capacitor/yamalar/KulisRadyo.java | static final long BEKLE -->
- Doğum günü ekranı: doğum gününde (Türkiye saati) giren üyeye yılda 1 kez. Perde açılır, üye mumu üfler, görselini paylaşabilir; takma ad görselde sadece üye açarsa yazar. Sohbeti, aramayı, açık pencereyi bölmez. Bildirimine dokunan o gün yeniden izler. <!-- kod: src/js/i2-dogum-gunu.js | function dguBugun( -->
- Android uygulamasının içindeki tarayıcı dosya paylaşamaz ve indiremez. Doğum günü görseli bu yüzden telefonun kendi tarayıcısında açılan sayfadan paylaşılır. <!-- kod: functions/dogum-gorsel.js | const SAYFA = -->
- Yılbaşı perdesinde "Paylaş": hazır görsel telefonun paylaşma ekranına gider. Android uygulamasında dış tarayıcıda açılan sayfadan (yilbasiGorsel) paylaşılır. <!-- kod: src/js/gec/yeni-yil.js | function yyPaylas(ov) -->
- Kayıtta doğum tarihi boş gelir, üye günü, ayı ve yılı seçmeden devam edemez. 31 Aralık 2026 sabahına kadar 12 Mart 1997 hazır geliyordu: 12 Mart doğumlu görünen 42 üyenin çoğu buna dokunmadan geçmiş. <!-- kod: src/js/32-kayit.js | const tarihTam= -->
- Yaşadığı şehir (31 Aralık 2026): 81 il + KKTC + Yurt dışı listesinden seçilir. Yeni üye kayıtta cinsiyet ekranında seçmeden geçemez, eski üye Profili düzenle'de seçer; seçilen boşaltılamaz. "Profilimde gözüksün" kapalı gelir; kapalıyken diğer üyeler görmez, yönetim görür. Berk: ileride aynı şehirdekiler eşleştirilecek, daha yapılmadı. <!-- kod: src/js/a2b-sehir.js | const sehirBolum --> Test: `tests/site/sehir.mjs`
- Şehrin asıl kaydı `uyeSehir/{uid}` {il, gor, ts}. Herkesin okuduğu `users.sehir` sadece "gözüksün" denirse dolar; gizli şehri kullanan yeni iş bunu bozmamalı (sadece aynı şehirdekileri göstermek gizli şehri belli eder). <!-- kod: firebase/firestore.rules | match /uyeSehir/{uid} -->
- "Nerede yaşıyorsun?" kartı (31 Aralık 2026): şehrini seçmemiş eski üyeye Kulis'e girip ekran 8 saniye boş kalınca çıkar, seçmeden kapanmaz (Berk, 14:27: mecbur). Sadece kayıt hata verirse ya da 12 saniye cevap gelmezse "Sonra dene" çıkar, 10 dakika sonra yeniden sorar. Bildirim izni sorulacaksa önce o. Bildirim ve mail gitmez. <!-- kod: src/js/i3-sehir-kart.js | sheetGuard=()=>!olmadi --> Test: `tests/site/sehir-kart.mjs`
