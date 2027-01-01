<!-- Bu dosya koddan üretilir (node build/bilgi.mjs), elle değiştirme. -->

# Sunucudaki işler

Saatler Türkiye saatidir.

## Saatli çalışanlar

- **mailOtomatik** · pazartesi, çarşamba, cuma 20:30 (`index.js:1115`)
- **senYokken** · her gün 19:40 (`index.js:1736`) Sen yokken: geri çağırma Her akşam 19:40 (Türkiye): 2-6 gündür girmeyen ve okumadığı bildirimi olan ya da akışta yeni itiraf birikmiş kişilere tek bir hatırlatma gider. Aynı kişiye en fazla 5 günde bir. Ayarlardan "Hatırlatmalar" kapatılabilir; sessiz saatlere uyar.
- **mektupAc** · 30 dakikada bir (`index.js:2587`) Geleceğe mektup: açılış bildirimi (13 Aralık 2026) mektupSaati/{uid_mid}: açılış zamanı gelen mektuplar için sahibine bildirim gider, takvim kaydı silinir.
- **haftaninItirafi** · pazartesi 10:00 (`index.js:3327`) Haftanın itirafı: her pazartesi 10:00'da son 7 günün en çok tepki alan itirafı seçilir. Yazarı Kadın ise "İtiraf Kraliçesi", Erkek ise "İtiraf Kralı" unvanı alır; config/haftanin'e yazılır, yazara haber gider.
- **kulisSaati** · her gün 21:00 (`index.js:3347`)
- **yilbasiKutlama** · 30-49 20 31 12 * (`index.js:3369`)
- **soruErken** · * 20 29 12 * (`index.js:3403`)
- **astroMasa** · her gün 10:00 (`index.js:3423`)
- **yeniUyeSeri** · her gün 18:30 (`index.js:3487`)
- **reelsDuyuru** · sadece 25.12 tarihinde 09:00 (`index.js:3534`)
- **perdeHatirlat** · her gün 20:00 (`index.js:3564`) Perde hatırlatması (her akşam 20:00): - 24 saattir cevaplanmamış perde isteği: karşı tarafa bir kez "perde sırası sende" - 3 günden eski, en az 30 mesajlı ama perdesi hiç açılmamış sohbet: iki tarafa bir kez "perdeyi açmaya ne dersiniz?"
- **seriHatirlat** · her gün 20:10 (`index.js:3859`) Akşam hatırlatması: dün sayılmış (seri canlı) ama bugün henüz tamamlanmamış, en az 3 günlük serilerde bugün yazmamış tarafa tek bildirim. Ayarlardaki "hatırlatmalar" kapalıysa ya da sessiz saatteyse gitmez.
- **kayitHatirlat** · 30 dakikada bir (`index.js:3956`)
- **mailGunluk** · her gün 19:10 (`index.js:4071`)
- **geriDonenler** · saatte bir (`index.js:4085`) Geri dönen mailler (20 Aralık 2026) Hostinger'ın "teslim edilemedi" mailleri info@kulistr.com'a düşer. Saatte bir info@ kutusu (IMAP) okunur: - teslim edilemedi raporu: kesin hata (5.x.x, adres yok) -> adres ölü; geçici hata (4.x.x ya da kutu dolu 5.2.2) -> 3 kez olunca ölü. Ölü adrese işlem maili (giriş kodu) dışında hiçbir şey gitmez (posta.js adresOlu). - "unsubscribe" konulu mail (List-Unsubscribe mailto):…
- **kadinSor** · her gün 14:00 (`kadin.js:60`) Her gün 14:00: 3 gün önce kapanan kişi şikâyetleri. Üye banlandıysa sorulmaz. Kilit ekranında konu belli olmaz.
- **kadinDuyuru** · sadece 25.12 tarihinde 19:30 (`kadin.js:81`)

## Veritabanında bir şey değişince kendiliğinden çalışan

- **anlatKisi** (`anlat-kisi.js:107`)
- **dnItiraf** (`denetim.js:68`) İtiraf
- **dnItirafSil** (`denetim.js:73`)
- **dnYorumSil** (`denetim.js:87`) Yorum
- **dnTepki** (`denetim.js:104`)
- **dnBegeni** (`denetim.js:105`)
- **dnArama** (`denetim.js:106`)
- **dnHata** (`denetim.js:109`) Hata: panelden silinse de telefon türü ve site sürümü burada kalır, sebebi sonradan bulunabilsin (27 Aralık 2026). Telefonun modeli ve hatanın metni yazılmaz. İkisi de üyenin cihazından gelir: tür…
- **dnMesajSil** (`denetim.js:111`) Ekibin sildiği sohbet mesajı: içeriği ve kiminle konuşulduğu yazılmaz
- **dnTakma** (`denetim.js:118`) Takma ad (üyelikte alınan ilk ad sayılmaz)
- **dnDuyuru** (`denetim.js:126`) Duyuru
- **dnHikaye** (`denetim.js:131`)
- **dnRozet** (`denetim.js:137`) Rozet: selfie kararı ve elle verilen/alınan rozet users.dg üzerinden değil, karar belgesinden
- **dnFotoSil** (`denetim.js:143`) Perde arkası fotoğrafı ekip silerse
- **dnAyar** (`denetim.js:151`)
- **destekMesajDurum** (`destek.js:303`) yazışma durumu: üye yazınca "bekliyor", ekip yazınca "cevaplandı"
- **destekKapandi** (`destek.js:325`) talep kapandı: üyeye haber
- **fotoTara** (`icerik-denetim.js:57`)
- **fotoKarar** (`icerik-denetim.js:60`) Ekip "sorun yok" ya da "gerekeni yaptım" deyip kapatınca fotoğraf yeniden görünür. Kaldırıldıysa dosya zaten silinir. Yeniden açılırsa yine gizlenir.
- **rozetDuzelt** (`index.js:169`) Site sayıyı değiştirdi (üye okudu): iPhone uygulamasının simgesindeki sayı sessizce düzelir. Yazısı olmadığı için ekranda bildirim çıkmaz. Android'de sayı bekleyen bildirimlerden gelir (site…
- **benzerAd** (`index.js:746`) Benzer takma ad: i ile ı aynı sayılır (functions/benzer-ad.js). Ad alınınca ya da bırakılınca adIz kaydı yenilenir.
- **fmYetkiSahip** (`index.js:863`)
- **fmYetkiYonetici** (`index.js:864`)
- **bildirimTelefona** (`index.js:1179`) Telefona bildirim
- **mesajBildirimi** (`index.js:1224`)
- **aramaBildirimi** (`index.js:1262`) Gelen arama bildirimi
- **engelAynasi** (`index.js:1491`) Engel (23 Aralık 2026) users/{engelleyen}/blocks/{engellenen} belgesinin aynası: users/{engellenen}/engelleyen/{engelleyen}. Site bununla, engelleyenin itiraf ve yorumlarını engellenene göstermez.…
- **sikayetSonucu** (`index.js:1503`)
- **tepkiRekoru** (`index.js:1695`)
- **anonimYorumBildirimi** (`index.js:1711`) Anonim itirafa yorum gelince sahibine bildirim. Tarayıcı anonim itirafın sahibini bilmediği (bilmemesi gerektiği) için bu bildirimi sunucu bırakır; sahibin kim olduğu yorumu yazana hiçbir şekilde…
- **etkSohbet** (`index.js:1939`)
- **etkPerde** (`index.js:1945`)
- **etkArama** (`index.js:1954`)
- **davetOdulu** (`index.js:2112`)
- **premiumBankaUygula** (`index.js:2166`) Açılış dönemi kapanınca biriken Premium günlerini hesaplara ekle
- **ekipMesaji** (`index.js:2605`) Kulis Ekibi mesajı Ekipten (yönetici/moderatör) kullanıcıya mesaj gelince telefonuna bildirim gönder
- **adminSikayet** (`index.js:2650`)
- **adminAstro** (`index.js:2660`)
- **adminEkipMesaji** (`index.js:2670`)
- **adminSatinAlma** (`index.js:2676`)
- **adminBan** (`index.js:2681`)
- **mesajDosyaTemizle** (`index.js:2726`) moderatör bildirilen fotoğraflı/sesli mesajı kaldırınca dosyası da silinir
- **sohbetTemizle** (`index.js:2756`)
- **perdeDosyaTemizle** (`index.js:2791`) perde fotoğrafı değişince ya da kaldırılınca eskisi silinir
- **hesapDosyaTemizle** (`index.js:2804`) hesap silinince kullanıcının bütün dosyaları silinir
- **tekGorunumTemizle** (`index.js:2854`) Tek görünümlük fotoğraf açılınca (img alanı kalkınca) dosyası depodan silinir; kimse tekrar açamaz
- **hikayeTemizle** (`index.js:2861`) Hikâye silinince (elle ya da süresi dolunca) dosyası ve görenler listesi de silinir
- **dogrulamaSonuc** (`index.js:3143`)
- **sohbetSeri** (`index.js:3815`)
- **istekRed** (`kadin.js:23`)
- **kimlikSakla** (`yasal-sakla.js:56`)

## Sitenin çağırdığı

- **anlatKisiBul** (`anlat-kisi.js:108`)
- **anlatKisiler** (`anlat-kisi.js:115`) formdaki "Kiminle ilgili?" listesi: üyenin yazıştığı kişiler, sildiği sohbetler dahil. Sadece kendi sohbetleri, sadece kimlik döner; mesaj ve silme bilgisi dönmez.
- **destekSor** (`destek.js:172`) üye: asistana soru
- **destekBilgi** (`destek.js:228`) destek penceresi: sık sorulanlar listesi (misafir de görür; asistanla aynı bilgi)
- **destekGeri** (`destek.js:234`) üye: "çözüldü mü" cevabı
- **destekAktar** (`destek.js:241`) üye: talebi ekibe aktar
- **destekTalep** (`destek.js:282`) üye: kendi talebini kapatır ya da yeniden açar
- **girisMaili** (`index.js:300`) Giriş bağlantısı maili: Firebase'in kendi gönderdiği mail (firebaseapp.com) Hotmail/Outlook'a çoğu zaman düşmüyor. Bağlantıyı Firebase üretir, maili Brevo kulistr.com adresinden gönderir. Kötüye…
- **girisKoduAl** (`index.js:334`) Giriş kodu: girişli cihazdan 6 haneli kod al, başka cihaza (iPhone ana ekran uygulaması gibi) yazıp gir iPhone'da ana ekrandaki Kulis, Safari/Chrome'dan ayrı çalışıyor; Google ve mail girişi…
- **girisKoduKullan** (`index.js:348`)
- **epostaKoduGonder** (`index.js:438`)
- **epostaKoduGir** (`index.js:492`)
- **appleSiteGir** (`index.js:570`)
- **bitenEslesmeler** (`index.js:626`) Kişinin eski, silinmiş eşleşmelerini kapatır (uygulama açılışında günde bir): karşılıklı beğeni var, sohbet yok -> bekleme + beğeniler silinir
- **eslesmeBitir** (`index.js:642`) Sohbet silme (eşleşme sohbetleri): bekleme kaydı + aradaki bütün beğeniler (anonim dahil) silinir, sonra sohbet belgesi silinir. Mesajları sohbetTemizle sohbetArsiv'e taşır (sohbet geçmişi…
- **anonBegen** (`index.js:662`) Keşfet'te anonim itirafa sağa kaydırma: beğeni yazara bildirim olarak gider. Yazarın kimliği beğenene asla dönmez, kendiliğinden eşleşme olmaz.
- **anonTanidik** (`index.js:694`) 23 Aralık 2026: eskiden sohbetin olan kişilerin anonim itiraf numaraları dönüyordu; tek bir mesaj isteği atmak yazarı bulmaya yetiyordu. Artık hep boş döner (eski sürümler çağırmaya devam ettiği…
- **eslesYas** (`index.js:753`) Eşleş kartları ve "Seni beğenenler" için toplu kontrol: kişiler (uids) ve anonim itiraflar (pids). Anonim itirafın sahibi asla dönmez.
- **anonBegenTara** (`index.js:771`) Eski anonim beğenileri "Seni beğenenler"e taşır (uygulama açılışında, günde bir). Eşleşme açmaz: yazar isterse geri beğenir.
- **anonGeriBegen** (`index.js:800`) Anonim itirafını beğenen birini geri beğenme: beğeni gerçekten varsa eşleşme ve sohbet açılır
- **adminFmDinleyen** (`index.js:824`) Yönetici paneli: kimin kaç anonim itirafı var (anonOwners istemciye kapalı; sadece sayı döner) Kulis FM: şu an kaç kişi dinliyor (sadece yöneticiler). Üyeler fmDinle/{uid}/{cihaz} kaydını dinlerken…
- **fmYayin** (`index.js:873`)
- **fmSohbetYaz** (`index.js:914`)
- **fmSohbetSil** (`index.js:946`) Moderatör / yönetici: tek mesajı sil, bir kişinin bütün mesajlarını sil ya da sohbeti tamamen temizle
- **fmTepki** (`index.js:966`)
- **fmSustur** (`index.js:989`) Moderatör / yönetici: bir kişiyi sohbetten sustur (dk dakika; 0 = susturmayı kaldır). Yönetici susturulamaz.
- **adminAnonSayilari** (`index.js:1002`)
- **mailDeneme** (`index.js:1022`) Yönetici: kendi adresine deneme maili (koşullara bakmadan)
- **mailPanel** (`index.js:1121`) Yönetici paneli: mail durumu, otomatik mail anahtarları ve "bana örnek gönder"
- **erisimKaydi** (`index.js:1317`)
- **anonimItiraf** (`index.js:1395`)
- **anonimYorum** (`index.js:1433`) Anonim yorum (11 Aralık 2026) Yorumu sunucu yazar: herkese "Anonim" görünür (uid: "anon"), gerçek yazan sadece anonCmOwners/{cid} içinde durur (istemciye kapalı; şikâyet/ban için yönetici panelinden…
- **icerikKaldir** (`index.js:1533`)
- **sikayetOzet** (`index.js:1636`) Şikâyet kartı: şikâyet edilen üyenin son 30 günde attığı mesaj isteği sayısı. Sadece sayı döner, sohbetlerin içeriği ve kiminle olduğu dönmez.
- **misafirOlay** (`index.js:1670`)
- **huniHesap** (`index.js:1850`)
- **etkGecmis** (`index.js:1971`) Bir kerelik geçmiş sayımı. Yönetici paneli Etkileşim sekmesi ilk açılışta çağırır; tekrar çağrılırsa aynı sonucu yeniden yazar (çift saymaz).
- **sehirSay** (`index.js:2033`)
- **misafirAkis** (`index.js:2083`)
- **turnAl** (`index.js:2186`) Arama aktarma sunucusu (TURN) TURN bilgisi herkese açık ayar belgesinden değil, buradan verilir: sadece doğrulanmış, banlı olmayan, karşı tarafla açık sohbeti olan ve engellenmemiş kişiye, arama…
- **perdeFoto** (`index.js:2223`)
- **banla** (`index.js:2271`)
- **kayitKontrol** (`index.js:2301`) kayda başlayan kişi: banlı biri mi (yeniden.js). Hata olursa kayıt durmaz.
- **banKaldir** (`index.js:2320`)
- **hesapAskiya** (`index.js:2381`)
- **hesapAc** (`index.js:2400`)
- **sahneDurum** (`index.js:2433`)
- **sahneRolTak** (`index.js:2486`) Açtığı rollerden birini profiline takar (rol: null ise çıkarır). Sadece sahneDurum'un açık saydığı roller takılabilir.
- **alkisVer** (`index.js:2498`) Hediye alkış artık profilden değil itiraflardan gönderiliyor (15 Aralık 2026). Eski sürümler için kapalı tutulur.
- **itirafAlkis** (`index.js:2507`)
- **alkisSirasi** (`index.js:2568`)
- **adminBildirimAyar** (`index.js:2688`) Panel: ayarları oku / kaydet. Okumayı bütün ekip yapabilir, değiştirmeyi sadece site sahibi.
- **duyuruGonder** (`index.js:2870`) Yöneticiden duyuru (toplu bildirim) Sadece yönetici. "deneme": yalnızca gönderene; "herkes": bütün üyelere. Her kişiye bir bildirim kaydı yazılır, telefona gönderimi bildirimTelefona yapar (kişinin…
- **duyuruAcildi** (`index.js:2952`) Duyuru açılma sayacı Duyuru bildirimine dokunan ya da maildeki "Kulis'i aç" linkine basan kişi sayılır. Kişi başı kanal başına bir kez. Kimin açtığı panelde gösterilmez, sadece toplam sayı tutulur.
- **kelimeYakala** (`index.js:2967`) Yasaklı kelime sayacı Bir üyenin yazısı yasaklı bir kelimeye takılınca o kelimenin günlük sayısı bir artar (kişi başı kelime başı günde bir kez). Yazının kendisi ve kimin yazdığı tutulmaz.
- **anonimSoru** (`index.js:2986`) Anonim soru linki kulistr.com/?soru=takmaad: üye olmayan biri de o kişiye anonim soru sorabilir. Soran kişinin kimliği tutulmaz; kötüye kullanıma karşı IP'nin tek yönlü özeti ile saatlik sınır…
- **oneCikar** (`index.js:3050`)
- **superBegen** (`index.js:3068`)
- **dogrulamaFoto** (`index.js:3126`) Selfie ile profil doğrulama Kullanıcı uygulama içinden o an çekilmiş bir selfie gönderir (v/{uid}/...). Selfie herkese açık olmaz; moderatör, selfie ile kişinin perde arkasındaki fotoğrafını yan…
- **gifAra** (`index.js:3156`) GIF arama (GIPHY) Anahtar GitHub secret'ından (GIPHY_KEY) yüklemede functions/.env'e yazılır. Beta anahtar saatte 100 istekle sınırlı: sonuçlar Firestore'da önbelleğe alınır (arama 6 saat, popüler 1…
- **gorevDurum** (`index.js:3198`)
- **adminGorevDurum** (`index.js:3268`) Yönetici: Kurucu görevleri tablosu Sadece yönetici. Her üyenin 6 görevden kaçını bitirdiği, hangilerinin eksik olduğu ve Premium'u hak edip etmediği. Sadece okur; üyenin kaydına bir şey yazmaz (gün…
- **adminBildirimDurum** (`index.js:3291`) Yönetici: kimin telefon bildirimi açık Sadece yönetici. Her üye için: bildirim kaydı var mı, hangi cihaz türleri. Token'ların kendisi gönderilmez.
- **itirafOzet** (`index.js:3314`) Büyüme ve tutundurma (Aralık 2026) İtiraf cevap linki sayfası: linke gelen (üye olmayan) kişiye itirafın metnini gösterir. Sadece adı görünen, gizlenmemiş itiraflar; yazarın kimliği yerine sadece…
- **tanitimTik** (`index.js:3554`) Üye "Takip et"e bastı ya da mağazaya puana gitti (veya "zaten yaptım" dedi): o konuda bir daha bildirim gitmez
- **adminAppCheck** (`index.js:3599`) Yönetici: App Check durumu ve zorunluluk anahtarı { zorla: true/false } gelirse ayarı değiştirir. Her durumda son 7 günün sayılarını döner.
- **astroSor** (`index.js:3694`)
- **astroEk** (`index.js:3733`)
- **astroCevap** (`index.js:3752`)
- **seriKurtar** (`index.js:3831`)
- **sikayetIslem** (`karar.js:25`)
- **sikayetCevap** (`karar.js:190`) üye: ekibin sorusuna cevap
- **adminMesajSayilari** (`uye-denetim.js:65`)
- **adminKaynakKalan** (`uye-denetim.js:73`)
- **adminKarsilik** (`uye-denetim.js:114`)
- **adminUyeFoto** (`uye-denetim.js:121`)
- **adminUyeFotolar** (`uye-denetim.js:128`)

## Dışarıdan açılan adresler

- **mailKapat** (`index.js:1038`) Maildeki "bu mailleri bir daha gönderme" linki: imza doğruysa e-posta bildirimlerini kapatır. k=haber: sadece Kulis Saati davet maillerini kapatır, mesaj ve eşleşme mailleri devam eder. GET (linke…
- **aramaReddet** (`index.js:1282`)
- **verifyPurchase** (`index.js:1358`)
- **verifyProduct** (`index.js:3091`)
- **yilbasiGorsel** (`index.js:3390`) Android uygulamasında yılbaşı görselini paylaşma sayfası (yilbasi-gorsel.js)
- **gokGorsel** (`index.js:3395`) Android uygulamasında "Doğduğun gecenin göğü" görselini paylaşma sayfası (gok-gorsel.js). Veritabanına dokunmaz
