<!-- Bu dosya koddan üretilir (node build/bilgi.mjs), elle değiştirme. -->

# Sunucudaki işler

Saatler Türkiye saatidir.

## Saatli çalışanlar

- **mailOtomatik** · pazartesi, çarşamba, cuma 20:30 (`index.js:1051`)
- **senYokken** · her gün 19:40 (`index.js:1656`) Sen yokken: geri çağırma Her akşam 19:40 (Türkiye): 2-6 gündür girmeyen ve okumadığı bildirimi olan ya da akışta yeni itiraf birikmiş kişilere tek bir hatırlatma gider. Aynı kişiye en fazla 5 günde bir. Ayarlardan "Hatırlatmalar" kapatılabilir; sessiz saatlere uyar.
- **mektupAc** · 30 dakikada bir (`index.js:2507`) Geleceğe mektup: açılış bildirimi (13 Aralık 2026) mektupSaati/{uid_mid}: açılış zamanı gelen mektuplar için sahibine bildirim gider, takvim kaydı silinir.
- **haftaninItirafi** · pazartesi 10:00 (`index.js:3244`) Haftanın itirafı: her pazartesi 10:00'da son 7 günün en çok tepki alan itirafı seçilir. Yazarı Kadın ise "İtiraf Kraliçesi", Erkek ise "İtiraf Kralı" unvanı alır; config/haftanin'e yazılır, yazara haber gider.
- **kulisSaati** · her gün 21:00 (`index.js:3262`)
- **astroMasa** · her gün 10:00 (`index.js:3279`)
- **yeniUyeSeri** · her gün 18:30 (`index.js:3341`)
- **reelsDuyuru** · sadece 25.12 tarihinde 09:00 (`index.js:3388`)
- **perdeHatirlat** · her gün 20:00 (`index.js:3418`) Perde hatırlatması (her akşam 20:00): - 24 saattir cevaplanmamış perde isteği: karşı tarafa bir kez "perde sırası sende" - 3 günden eski, en az 30 mesajlı ama perdesi hiç açılmamış sohbet: iki tarafa bir kez "perdeyi açmaya ne dersiniz?"
- **seriHatirlat** · her gün 20:10 (`index.js:3713`) Akşam hatırlatması: dün sayılmış (seri canlı) ama bugün henüz tamamlanmamış, en az 3 günlük serilerde bugün yazmamış tarafa tek bildirim. Ayarlardaki "hatırlatmalar" kapalıysa ya da sessiz saatteyse gitmez.
- **kayitHatirlat** · 30 dakikada bir (`index.js:3810`)
- **mailGunluk** · her gün 19:10 (`index.js:3924`)
- **geriDonenler** · saatte bir (`index.js:3938`) Geri dönen mailler (20 Aralık 2026) Hostinger'ın "teslim edilemedi" mailleri info@kulistr.com'a düşer. Saatte bir info@ kutusu (IMAP) okunur: - teslim edilemedi raporu: kesin hata (5.x.x, adres yok) -> adres ölü; geçici hata (4.x.x ya da kutu dolu 5.2.2) -> 3 kez olunca ölü. Ölü adrese işlem maili (giriş kodu) dışında hiçbir şey gitmez (posta.js adresOlu). - "unsubscribe" konulu mail (List-Unsubscribe mailto):…
- **kadinSor** · her gün 14:00 (`kadin.js:60`) Her gün 14:00: 3 gün önce kapanan kişi şikâyetleri. Üye banlandıysa sorulmaz. Kilit ekranında konu belli olmaz.
- **kadinDuyuru** · sadece 25.12 tarihinde 19:30 (`kadin.js:81`)

## Veritabanında bir şey değişince kendiliğinden çalışan

- **dnItiraf** (`denetim.js:59`) İtiraf
- **dnItirafSil** (`denetim.js:64`)
- **dnYorumSil** (`denetim.js:78`) Yorum
- **dnTepki** (`denetim.js:95`)
- **dnBegeni** (`denetim.js:96`)
- **dnArama** (`denetim.js:97`)
- **dnHata** (`denetim.js:100`) Hata: panelden silinse de telefon türü ve site sürümü burada kalır, sebebi sonradan bulunabilsin (27 Aralık 2026). Telefonun modeli ve hatanın metni yazılmaz. İkisi de üyenin cihazından gelir: tür…
- **dnMesajSil** (`denetim.js:102`) Ekibin sildiği sohbet mesajı: içeriği ve kiminle konuşulduğu yazılmaz
- **dnTakma** (`denetim.js:109`) Takma ad (üyelikte alınan ilk ad sayılmaz)
- **dnDuyuru** (`denetim.js:117`) Duyuru
- **dnHikaye** (`denetim.js:122`)
- **dnRozet** (`denetim.js:128`) Rozet: selfie kararı ve elle verilen/alınan rozet users.dg üzerinden değil, karar belgesinden
- **dnFotoSil** (`denetim.js:134`) Perde arkası fotoğrafı ekip silerse
- **dnAyar** (`denetim.js:142`)
- **destekMesajDurum** (`destek.js:294`) yazışma durumu: üye yazınca "bekliyor", ekip yazınca "cevaplandı"
- **destekKapandi** (`destek.js:316`) talep kapandı: üyeye haber
- **fotoTara** (`icerik-denetim.js:57`)
- **fotoKarar** (`icerik-denetim.js:60`) Ekip "sorun yok" ya da "gerekeni yaptım" deyip kapatınca fotoğraf yeniden görünür. Kaldırıldıysa dosya zaten silinir. Yeniden açılırsa yine gizlenir.
- **rozetDuzelt** (`index.js:122`) Site sayıyı değiştirdi (üye okudu): iPhone uygulamasının simgesindeki sayı sessizce düzelir. Yazısı olmadığı için ekranda bildirim çıkmaz. Android'de sayı bekleyen bildirimlerden gelir (site…
- **fmYetkiSahip** (`index.js:804`)
- **fmYetkiYonetici** (`index.js:805`)
- **bildirimTelefona** (`index.js:1115`) Telefona bildirim
- **mesajBildirimi** (`index.js:1160`)
- **aramaBildirimi** (`index.js:1198`) Gelen arama bildirimi
- **engelAynasi** (`index.js:1425`) Engel (23 Aralık 2026) users/{engelleyen}/blocks/{engellenen} belgesinin aynası: users/{engellenen}/engelleyen/{engelleyen}. Site bununla, engelleyenin itiraf ve yorumlarını engellenene göstermez.…
- **sikayetSonucu** (`index.js:1437`)
- **tepkiRekoru** (`index.js:1616`)
- **anonimYorumBildirimi** (`index.js:1631`) Anonim itirafa yorum gelince sahibine bildirim. Tarayıcı anonim itirafın sahibini bilmediği (bilmemesi gerektiği) için bu bildirimi sunucu bırakır; sahibin kim olduğu yorumu yazana hiçbir şekilde…
- **etkSohbet** (`index.js:1859`)
- **etkPerde** (`index.js:1865`)
- **etkArama** (`index.js:1874`)
- **davetOdulu** (`index.js:2032`)
- **premiumBankaUygula** (`index.js:2086`) Açılış dönemi kapanınca biriken Premium günlerini hesaplara ekle
- **ekipMesaji** (`index.js:2525`) Kulis Ekibi mesajı Ekipten (yönetici/moderatör) kullanıcıya mesaj gelince telefonuna bildirim gönder
- **adminSikayet** (`index.js:2567`)
- **adminAstro** (`index.js:2577`)
- **adminEkipMesaji** (`index.js:2587`)
- **adminSatinAlma** (`index.js:2593`)
- **adminBan** (`index.js:2598`)
- **mesajDosyaTemizle** (`index.js:2643`) moderatör bildirilen fotoğraflı/sesli mesajı kaldırınca dosyası da silinir
- **sohbetTemizle** (`index.js:2673`)
- **perdeDosyaTemizle** (`index.js:2708`) perde fotoğrafı değişince ya da kaldırılınca eskisi silinir
- **hesapDosyaTemizle** (`index.js:2721`) hesap silinince kullanıcının bütün dosyaları silinir
- **tekGorunumTemizle** (`index.js:2771`) Tek görünümlük fotoğraf açılınca (img alanı kalkınca) dosyası depodan silinir; kimse tekrar açamaz
- **hikayeTemizle** (`index.js:2778`) Hikâye silinince (elle ya da süresi dolunca) dosyası ve görenler listesi de silinir
- **dogrulamaSonuc** (`index.js:3060`)
- **sohbetSeri** (`index.js:3669`)
- **istekRed** (`kadin.js:23`)
- **kimlikSakla** (`yasal-sakla.js:47`)

## Sitenin çağırdığı

- **destekSor** (`destek.js:167`) üye: asistana soru
- **destekBilgi** (`destek.js:222`) destek penceresi: sık sorulanlar listesi (misafir de görür; asistanla aynı bilgi)
- **destekGeri** (`destek.js:228`) üye: "çözüldü mü" cevabı
- **destekAktar** (`destek.js:235`) üye: talebi ekibe aktar
- **destekTalep** (`destek.js:273`) üye: kendi talebini kapatır ya da yeniden açar
- **girisMaili** (`index.js:252`) Giriş bağlantısı maili: Firebase'in kendi gönderdiği mail (firebaseapp.com) Hotmail/Outlook'a çoğu zaman düşmüyor. Bağlantıyı Firebase üretir, maili Brevo kulistr.com adresinden gönderir. Kötüye…
- **girisKoduAl** (`index.js:285`) Giriş kodu: girişli cihazdan 6 haneli kod al, başka cihaza (iPhone ana ekran uygulaması gibi) yazıp gir iPhone'da ana ekrandaki Kulis, Safari/Chrome'dan ayrı çalışıyor; Google ve mail girişi…
- **girisKoduKullan** (`index.js:299`)
- **epostaKoduGonder** (`index.js:387`)
- **epostaKoduGir** (`index.js:439`)
- **appleSiteGir** (`index.js:517`)
- **bitenEslesmeler** (`index.js:573`) Kişinin eski, silinmiş eşleşmelerini kapatır (uygulama açılışında günde bir): karşılıklı beğeni var, sohbet yok -> bekleme + beğeniler silinir
- **eslesmeBitir** (`index.js:589`) Sohbet silme (eşleşme sohbetleri): bekleme kaydı + aradaki bütün beğeniler (anonim dahil) silinir, sonra sohbet belgesi silinir. Mesajları sohbetTemizle sohbetArsiv'e taşır (sohbet geçmişi…
- **anonBegen** (`index.js:609`) Keşfet'te anonim itirafa sağa kaydırma: beğeni yazara bildirim olarak gider. Yazarın kimliği beğenene asla dönmez, kendiliğinden eşleşme olmaz.
- **anonTanidik** (`index.js:641`) 23 Aralık 2026: eskiden sohbetin olan kişilerin anonim itiraf numaraları dönüyordu; tek bir mesaj isteği atmak yazarı bulmaya yetiyordu. Artık hep boş döner (eski sürümler çağırmaya devam ettiği…
- **eslesYas** (`index.js:694`) Eşleş kartları ve "Seni beğenenler" için toplu kontrol: kişiler (uids) ve anonim itiraflar (pids). Anonim itirafın sahibi asla dönmez.
- **anonBegenTara** (`index.js:712`) Eski anonim beğenileri "Seni beğenenler"e taşır (uygulama açılışında, günde bir). Eşleşme açmaz: yazar isterse geri beğenir.
- **anonGeriBegen** (`index.js:741`) Anonim itirafını beğenen birini geri beğenme: beğeni gerçekten varsa eşleşme ve sohbet açılır
- **adminFmDinleyen** (`index.js:765`) Yönetici paneli: kimin kaç anonim itirafı var (anonOwners istemciye kapalı; sadece sayı döner) Kulis FM: şu an kaç kişi dinliyor (sadece yöneticiler). Üyeler fmDinle/{uid}/{cihaz} kaydını dinlerken…
- **fmYayin** (`index.js:814`)
- **fmSohbetYaz** (`index.js:855`)
- **fmSohbetSil** (`index.js:887`) Moderatör / yönetici: tek mesajı sil, bir kişinin bütün mesajlarını sil ya da sohbeti tamamen temizle
- **fmTepki** (`index.js:907`)
- **fmSustur** (`index.js:930`) Moderatör / yönetici: bir kişiyi sohbetten sustur (dk dakika; 0 = susturmayı kaldır). Yönetici susturulamaz.
- **adminAnonSayilari** (`index.js:943`)
- **mailDeneme** (`index.js:958`) Yönetici: kendi adresine deneme maili (koşullara bakmadan)
- **mailPanel** (`index.js:1057`) Yönetici paneli: mail durumu, otomatik mail anahtarları ve "bana örnek gönder"
- **erisimKaydi** (`index.js:1251`)
- **anonimItiraf** (`index.js:1329`)
- **anonimYorum** (`index.js:1367`) Anonim yorum (11 Aralık 2026) Yorumu sunucu yazar: herkese "Anonim" görünür (uid: "anon"), gerçek yazan sadece anonCmOwners/{cid} içinde durur (istemciye kapalı; şikâyet/ban için yönetici panelinden…
- **icerikKaldir** (`index.js:1467`)
- **sikayetOzet** (`index.js:1570`) Şikâyet kartı: şikâyet edilen üyenin son 30 günde attığı mesaj isteği sayısı. Sadece sayı döner, sohbetlerin içeriği ve kiminle olduğu dönmez.
- **misafirOlay** (`index.js:1604`)
- **huniHesap** (`index.js:1770`)
- **etkGecmis** (`index.js:1891`) Bir kerelik geçmiş sayımı. Yönetici paneli Etkileşim sekmesi ilk açılışta çağırır; tekrar çağrılırsa aynı sonucu yeniden yazar (çift saymaz).
- **sehirSay** (`index.js:1953`)
- **misafirAkis** (`index.js:2003`)
- **turnAl** (`index.js:2106`) Arama aktarma sunucusu (TURN) TURN bilgisi herkese açık ayar belgesinden değil, buradan verilir: sadece doğrulanmış, banlı olmayan, karşı tarafla açık sohbeti olan ve engellenmemiş kişiye, arama…
- **perdeFoto** (`index.js:2143`)
- **banla** (`index.js:2191`)
- **kayitKontrol** (`index.js:2221`) kayda başlayan kişi: banlı biri mi (yeniden.js). Hata olursa kayıt durmaz.
- **banKaldir** (`index.js:2240`)
- **hesapAskiya** (`index.js:2301`)
- **hesapAc** (`index.js:2320`)
- **sahneDurum** (`index.js:2353`)
- **sahneRolTak** (`index.js:2406`) Açtığı rollerden birini profiline takar (rol: null ise çıkarır). Sadece sahneDurum'un açık saydığı roller takılabilir.
- **alkisVer** (`index.js:2418`) Hediye alkış artık profilden değil itiraflardan gönderiliyor (15 Aralık 2026). Eski sürümler için kapalı tutulur.
- **itirafAlkis** (`index.js:2427`)
- **alkisSirasi** (`index.js:2488`)
- **adminBildirimAyar** (`index.js:2605`) Panel: ayarları oku / kaydet. Okumayı bütün ekip yapabilir, değiştirmeyi sadece site sahibi.
- **duyuruGonder** (`index.js:2787`) Yöneticiden duyuru (toplu bildirim) Sadece yönetici. "deneme": yalnızca gönderene; "herkes": bütün üyelere. Her kişiye bir bildirim kaydı yazılır, telefona gönderimi bildirimTelefona yapar (kişinin…
- **duyuruAcildi** (`index.js:2869`) Duyuru açılma sayacı Duyuru bildirimine dokunan ya da maildeki "Kulis'i aç" linkine basan kişi sayılır. Kişi başı kanal başına bir kez. Kimin açtığı panelde gösterilmez, sadece toplam sayı tutulur.
- **kelimeYakala** (`index.js:2884`) Yasaklı kelime sayacı Bir üyenin yazısı yasaklı bir kelimeye takılınca o kelimenin günlük sayısı bir artar (kişi başı kelime başı günde bir kez). Yazının kendisi ve kimin yazdığı tutulmaz.
- **anonimSoru** (`index.js:2903`) Anonim soru linki kulistr.com/?soru=takmaad: üye olmayan biri de o kişiye anonim soru sorabilir. Soran kişinin kimliği tutulmaz; kötüye kullanıma karşı IP'nin tek yönlü özeti ile saatlik sınır…
- **oneCikar** (`index.js:2967`)
- **superBegen** (`index.js:2985`)
- **dogrulamaFoto** (`index.js:3043`) Selfie ile profil doğrulama Kullanıcı uygulama içinden o an çekilmiş bir selfie gönderir (v/{uid}/...). Selfie herkese açık olmaz; moderatör, selfie ile kişinin perde arkasındaki fotoğrafını yan…
- **gifAra** (`index.js:3073`) GIF arama (GIPHY) Anahtar GitHub secret'ından (GIPHY_KEY) yüklemede functions/.env'e yazılır. Beta anahtar saatte 100 istekle sınırlı: sonuçlar Firestore'da önbelleğe alınır (arama 6 saat, popüler 1…
- **gorevDurum** (`index.js:3115`)
- **adminGorevDurum** (`index.js:3185`) Yönetici: Kurucu görevleri tablosu Sadece yönetici. Her üyenin 6 görevden kaçını bitirdiği, hangilerinin eksik olduğu ve Premium'u hak edip etmediği. Sadece okur; üyenin kaydına bir şey yazmaz (gün…
- **adminBildirimDurum** (`index.js:3208`) Yönetici: kimin telefon bildirimi açık Sadece yönetici. Her üye için: bildirim kaydı var mı, hangi cihaz türleri. Token'ların kendisi gönderilmez.
- **itirafOzet** (`index.js:3231`) Büyüme ve tutundurma (Aralık 2026) İtiraf cevap linki sayfası: linke gelen (üye olmayan) kişiye itirafın metnini gösterir. Sadece adı görünen, gizlenmemiş itiraflar; yazarın kimliği yerine sadece…
- **tanitimTik** (`index.js:3408`) Üye "Takip et"e bastı ya da mağazaya puana gitti (veya "zaten yaptım" dedi): o konuda bir daha bildirim gitmez
- **adminAppCheck** (`index.js:3453`) Yönetici: App Check durumu ve zorunluluk anahtarı { zorla: true/false } gelirse ayarı değiştirir. Her durumda son 7 günün sayılarını döner.
- **astroSor** (`index.js:3548`)
- **astroEk** (`index.js:3587`)
- **astroCevap** (`index.js:3606`)
- **seriKurtar** (`index.js:3685`)
- **sikayetIslem** (`karar.js:25`)
- **sikayetCevap** (`karar.js:163`) üye: ekibin sorusuna cevap
- **adminMesajSayilari** (`uye-denetim.js:63`)
- **adminKaynakKalan** (`uye-denetim.js:71`)
- **adminKarsilik** (`uye-denetim.js:112`)
- **adminUyeFoto** (`uye-denetim.js:119`)

## Dışarıdan açılan adresler

- **mailKapat** (`index.js:974`) Maildeki "bu mailleri bir daha gönderme" linki: imza doğruysa e-posta bildirimlerini kapatır. k=haber: sadece Kulis Saati davet maillerini kapatır, mesaj ve eşleşme mailleri devam eder. GET (linke…
- **aramaReddet** (`index.js:1218`)
- **verifyPurchase** (`index.js:1292`)
- **verifyProduct** (`index.js:3008`)
