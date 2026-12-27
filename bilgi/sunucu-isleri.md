<!-- Bu dosya koddan üretilir (node build/bilgi.mjs), elle değiştirme. -->

# Sunucudaki işler

Saatler Türkiye saatidir.

## Saatli çalışanlar

- **mailOtomatik** · pazartesi, çarşamba, cuma 20:30 (`index.js:1035`)
- **senYokken** · her gün 19:40 (`index.js:1595`) Sen yokken: geri çağırma Her akşam 19:40 (Türkiye): 2-6 gündür girmeyen ve okumadığı bildirimi olan ya da akışta yeni itiraf birikmiş kişilere tek bir hatırlatma gider. Aynı kişiye en fazla 5 günde bir. Ayarlardan "Hatırlatmalar" kapatılabilir; sessiz saatlere uyar.
- **mektupAc** · 30 dakikada bir (`index.js:2435`) Geleceğe mektup: açılış bildirimi (13 Aralık 2026) mektupSaati/{uid_mid}: açılış zamanı gelen mektuplar için sahibine bildirim gider, takvim kaydı silinir.
- **haftaninItirafi** · pazartesi 10:00 (`index.js:3168`) Haftanın itirafı: her pazartesi 10:00'da son 7 günün en çok tepki alan itirafı seçilir. Yazarı Kadın ise "İtiraf Kraliçesi", Erkek ise "İtiraf Kralı" unvanı alır; config/haftanin'e yazılır, yazara haber gider.
- **kulisSaati** · her gün 21:00 (`index.js:3186`)
- **astroMasa** · her gün 10:00 (`index.js:3203`)
- **yeniUyeSeri** · her gün 18:30 (`index.js:3265`)
- **reelsDuyuru** · sadece 25.12 tarihinde 09:00 (`index.js:3312`)
- **perdeHatirlat** · her gün 20:00 (`index.js:3342`) Perde hatırlatması (her akşam 20:00): - 24 saattir cevaplanmamış perde isteği: karşı tarafa bir kez "perde sırası sende" - 3 günden eski, en az 30 mesajlı ama perdesi hiç açılmamış sohbet: iki tarafa bir kez "perdeyi açmaya ne dersiniz?"
- **seriHatirlat** · her gün 20:10 (`index.js:3637`) Akşam hatırlatması: dün sayılmış (seri canlı) ama bugün henüz tamamlanmamış, en az 3 günlük serilerde bugün yazmamış tarafa tek bildirim. Ayarlardaki "hatırlatmalar" kapalıysa ya da sessiz saatteyse gitmez.
- **kayitHatirlat** · 30 dakikada bir (`index.js:3734`)
- **mailGunluk** · her gün 19:10 (`index.js:3848`)
- **geriDonenler** · saatte bir (`index.js:3862`) Geri dönen mailler (20 Aralık 2026) Hostinger'ın "teslim edilemedi" mailleri info@kulistr.com'a düşer. Saatte bir info@ kutusu (IMAP) okunur: - teslim edilemedi raporu: kesin hata (5.x.x, adres yok) -> adres ölü; geçici hata (4.x.x ya da kutu dolu 5.2.2) -> 3 kez olunca ölü. Ölü adrese işlem maili (giriş kodu) dışında hiçbir şey gitmez (posta.js adresOlu). - "unsubscribe" konulu mail (List-Unsubscribe mailto):…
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
- **destekMesajDurum** (`destek.js:285`) yazışma durumu: üye yazınca "bekliyor", ekip yazınca "cevaplandı"
- **destekKapandi** (`destek.js:307`) talep kapandı: üyeye haber
- **fotoTara** (`icerik-denetim.js:57`)
- **fotoKarar** (`icerik-denetim.js:60`) Ekip "sorun yok" ya da "gerekeni yaptım" deyip kapatınca fotoğraf yeniden görünür. Kaldırıldıysa dosya zaten silinir. Yeniden açılırsa yine gizlenir.
- **rozetDuzelt** (`index.js:111`) Site sayıyı değiştirdi (üye okudu): iPhone uygulamasının simgesindeki sayı sessizce düzelir. Yazısı olmadığı için ekranda bildirim çıkmaz. Android'de sayı bekleyen bildirimlerden gelir (site…
- **fmYetkiSahip** (`index.js:788`)
- **fmYetkiYonetici** (`index.js:789`)
- **bildirimTelefona** (`index.js:1099`) Telefona bildirim
- **mesajBildirimi** (`index.js:1144`)
- **aramaBildirimi** (`index.js:1182`) Gelen arama bildirimi
- **engelAynasi** (`index.js:1393`) Engel (23 Aralık 2026) users/{engelleyen}/blocks/{engellenen} belgesinin aynası: users/{engellenen}/engelleyen/{engelleyen}. Site bununla, engelleyenin itiraf ve yorumlarını engellenene göstermez.…
- **sikayetSonucu** (`index.js:1403`) Şikâyet sonucu Yönetici/moderatör bir şikâyeti sonuçlandırınca şikâyet eden kişiye kısa bir bildirim gider (kimin ne yaptığı söylenmez).
- **tepkiRekoru** (`index.js:1555`)
- **anonimYorumBildirimi** (`index.js:1570`) Anonim itirafa yorum gelince sahibine bildirim. Tarayıcı anonim itirafın sahibini bilmediği (bilmemesi gerektiği) için bu bildirimi sunucu bırakır; sahibin kim olduğu yorumu yazana hiçbir şekilde…
- **etkSohbet** (`index.js:1798`)
- **etkPerde** (`index.js:1804`)
- **etkArama** (`index.js:1813`)
- **davetOdulu** (`index.js:1960`)
- **premiumBankaUygula** (`index.js:2014`) Açılış dönemi kapanınca biriken Premium günlerini hesaplara ekle
- **ekipMesaji** (`index.js:2453`) Kulis Ekibi mesajı Ekipten (yönetici/moderatör) kullanıcıya mesaj gelince telefonuna bildirim gönder
- **adminSikayet** (`index.js:2494`)
- **adminAstro** (`index.js:2504`)
- **adminEkipMesaji** (`index.js:2514`)
- **adminSatinAlma** (`index.js:2520`)
- **adminBan** (`index.js:2525`)
- **mesajDosyaTemizle** (`index.js:2570`) moderatör bildirilen fotoğraflı/sesli mesajı kaldırınca dosyası da silinir
- **sohbetTemizle** (`index.js:2600`)
- **perdeDosyaTemizle** (`index.js:2635`) perde fotoğrafı değişince ya da kaldırılınca eskisi silinir
- **hesapDosyaTemizle** (`index.js:2648`) hesap silinince kullanıcının bütün dosyaları silinir
- **tekGorunumTemizle** (`index.js:2696`) Tek görünümlük fotoğraf açılınca (img alanı kalkınca) dosyası depodan silinir; kimse tekrar açamaz
- **hikayeTemizle** (`index.js:2703`) Hikâye silinince (elle ya da süresi dolunca) dosyası ve görenler listesi de silinir
- **dogrulamaSonuc** (`index.js:2984`)
- **sohbetSeri** (`index.js:3593`)
- **istekRed** (`kadin.js:23`)
- **kimlikSakla** (`yasal-sakla.js:47`)

## Sitenin çağırdığı

- **destekSor** (`destek.js:167`) üye: asistana soru
- **destekBilgi** (`destek.js:222`) destek penceresi: sık sorulanlar listesi (misafir de görür; asistanla aynı bilgi)
- **destekGeri** (`destek.js:228`) üye: "çözüldü mü" cevabı
- **destekAktar** (`destek.js:235`) üye: talebi ekibe aktar
- **destekTalep** (`destek.js:264`) üye: kendi talebini kapatır ya da yeniden açar
- **girisMaili** (`index.js:241`) Giriş bağlantısı maili: Firebase'in kendi gönderdiği mail (firebaseapp.com) Hotmail/Outlook'a çoğu zaman düşmüyor. Bağlantıyı Firebase üretir, maili Brevo kulistr.com adresinden gönderir. Kötüye…
- **girisKoduAl** (`index.js:274`) Giriş kodu: girişli cihazdan 6 haneli kod al, başka cihaza (iPhone ana ekran uygulaması gibi) yazıp gir iPhone'da ana ekrandaki Kulis, Safari/Chrome'dan ayrı çalışıyor; Google ve mail girişi…
- **girisKoduKullan** (`index.js:288`)
- **epostaKoduGonder** (`index.js:376`)
- **epostaKoduGir** (`index.js:428`)
- **appleSiteGir** (`index.js:506`)
- **bitenEslesmeler** (`index.js:562`) Kişinin eski, silinmiş eşleşmelerini kapatır (uygulama açılışında günde bir): karşılıklı beğeni var, sohbet yok -> bekleme + beğeniler silinir
- **eslesmeBitir** (`index.js:578`) Sohbet silme (eşleşme sohbetleri): bekleme kaydı + aradaki bütün beğeniler (anonim dahil) silinir, sonra sohbet belgesi silinir. Mesajları sohbetTemizle sohbetArsiv'e taşır (sohbet geçmişi…
- **anonBegen** (`index.js:598`) Keşfet'te anonim itirafa sağa kaydırma: beğeni yazara bildirim olarak gider. Yazarın kimliği beğenene asla dönmez, kendiliğinden eşleşme olmaz.
- **anonTanidik** (`index.js:629`) 23 Aralık 2026: eskiden sohbetin olan kişilerin anonim itiraf numaraları dönüyordu; tek bir mesaj isteği atmak yazarı bulmaya yetiyordu. Artık hep boş döner (eski sürümler çağırmaya devam ettiği…
- **eslesYas** (`index.js:679`) Eşleş kartları ve "Seni beğenenler" için toplu kontrol: kişiler (uids) ve anonim itiraflar (pids). Anonim itirafın sahibi asla dönmez.
- **anonBegenTara** (`index.js:697`) Eski anonim beğenileri "Seni beğenenler"e taşır (uygulama açılışında, günde bir). Eşleşme açmaz: yazar isterse geri beğenir.
- **anonGeriBegen** (`index.js:726`) Anonim itirafını beğenen birini geri beğenme: beğeni gerçekten varsa eşleşme ve sohbet açılır
- **adminFmDinleyen** (`index.js:749`) Yönetici paneli: kimin kaç anonim itirafı var (anonOwners istemciye kapalı; sadece sayı döner) Kulis FM: şu an kaç kişi dinliyor (sadece yöneticiler). Üyeler fmDinle/{uid}/{cihaz} kaydını dinlerken…
- **fmYayin** (`index.js:798`)
- **fmSohbetYaz** (`index.js:839`)
- **fmSohbetSil** (`index.js:871`) Moderatör / yönetici: tek mesajı sil, bir kişinin bütün mesajlarını sil ya da sohbeti tamamen temizle
- **fmTepki** (`index.js:891`)
- **fmSustur** (`index.js:914`) Moderatör / yönetici: bir kişiyi sohbetten sustur (dk dakika; 0 = susturmayı kaldır). Yönetici susturulamaz.
- **adminAnonSayilari** (`index.js:927`)
- **mailDeneme** (`index.js:942`) Yönetici: kendi adresine deneme maili (koşullara bakmadan)
- **mailPanel** (`index.js:1041`) Yönetici paneli: mail durumu, otomatik mail anahtarları ve "bana örnek gönder"
- **erisimKaydi** (`index.js:1219`)
- **anonimItiraf** (`index.js:1297`)
- **anonimYorum** (`index.js:1335`) Anonim yorum (11 Aralık 2026) Yorumu sunucu yazar: herkese "Anonim" görünür (uid: "anon"), gerçek yazan sadece anonCmOwners/{cid} içinde durur (istemciye kapalı; şikâyet/ban için yönetici panelinden…
- **icerikKaldir** (`index.js:1435`)
- **sikayetOzet** (`index.js:1514`) Şikâyet kartı: şikâyet edilen üyenin son 30 günde attığı mesaj isteği sayısı. Sadece sayı döner, sohbetlerin içeriği ve kiminle olduğu dönmez.
- **misafirOlay** (`index.js:1543`)
- **huniHesap** (`index.js:1709`)
- **etkGecmis** (`index.js:1819`) Bir kerelik geçmiş sayımı. Yönetici paneli Etkileşim sekmesi ilk açılışta çağırır; tekrar çağrılırsa aynı sonucu yeniden yazar (çift saymaz).
- **sehirSay** (`index.js:1881`)
- **misafirAkis** (`index.js:1931`)
- **turnAl** (`index.js:2034`) Arama aktarma sunucusu (TURN) TURN bilgisi herkese açık ayar belgesinden değil, buradan verilir: sadece doğrulanmış, banlı olmayan, karşı tarafla açık sohbeti olan ve engellenmemiş kişiye, arama…
- **perdeFoto** (`index.js:2071`)
- **banla** (`index.js:2119`)
- **kayitKontrol** (`index.js:2149`) kayda başlayan kişi: banlı biri mi (yeniden.js). Hata olursa kayıt durmaz.
- **banKaldir** (`index.js:2168`)
- **hesapAskiya** (`index.js:2229`)
- **hesapAc** (`index.js:2248`)
- **sahneDurum** (`index.js:2281`)
- **sahneRolTak** (`index.js:2334`) Açtığı rollerden birini profiline takar (rol: null ise çıkarır). Sadece sahneDurum'un açık saydığı roller takılabilir.
- **alkisVer** (`index.js:2346`) Hediye alkış artık profilden değil itiraflardan gönderiliyor (15 Aralık 2026). Eski sürümler için kapalı tutulur.
- **itirafAlkis** (`index.js:2355`)
- **alkisSirasi** (`index.js:2416`)
- **adminBildirimAyar** (`index.js:2532`) Panel: ayarları oku / kaydet. Okumayı bütün ekip yapabilir, değiştirmeyi sadece site sahibi.
- **duyuruGonder** (`index.js:2712`) Yöneticiden duyuru (toplu bildirim) Sadece yönetici. "deneme": yalnızca gönderene; "herkes": bütün üyelere. Her kişiye bir bildirim kaydı yazılır, telefona gönderimi bildirimTelefona yapar (kişinin…
- **duyuruAcildi** (`index.js:2794`) Duyuru açılma sayacı Duyuru bildirimine dokunan ya da maildeki "Kulis'i aç" linkine basan kişi sayılır. Kişi başı kanal başına bir kez. Kimin açtığı panelde gösterilmez, sadece toplam sayı tutulur.
- **kelimeYakala** (`index.js:2809`) Yasaklı kelime sayacı Bir üyenin yazısı yasaklı bir kelimeye takılınca o kelimenin günlük sayısı bir artar (kişi başı kelime başı günde bir kez). Yazının kendisi ve kimin yazdığı tutulmaz.
- **anonimSoru** (`index.js:2828`) Anonim soru linki kulistr.com/?soru=takmaad: üye olmayan biri de o kişiye anonim soru sorabilir. Soran kişinin kimliği tutulmaz; kötüye kullanıma karşı IP'nin tek yönlü özeti ile saatlik sınır…
- **oneCikar** (`index.js:2892`)
- **superBegen** (`index.js:2910`)
- **dogrulamaFoto** (`index.js:2967`) Selfie ile profil doğrulama Kullanıcı uygulama içinden o an çekilmiş bir selfie gönderir (v/{uid}/...). Selfie herkese açık olmaz; moderatör, selfie ile kişinin perde arkasındaki fotoğrafını yan…
- **gifAra** (`index.js:2997`) GIF arama (GIPHY) Anahtar GitHub secret'ından (GIPHY_KEY) yüklemede functions/.env'e yazılır. Beta anahtar saatte 100 istekle sınırlı: sonuçlar Firestore'da önbelleğe alınır (arama 6 saat, popüler 1…
- **gorevDurum** (`index.js:3039`)
- **adminGorevDurum** (`index.js:3109`) Yönetici: Kurucu görevleri tablosu Sadece yönetici. Her üyenin 6 görevden kaçını bitirdiği, hangilerinin eksik olduğu ve Premium'u hak edip etmediği. Sadece okur; üyenin kaydına bir şey yazmaz (gün…
- **adminBildirimDurum** (`index.js:3132`) Yönetici: kimin telefon bildirimi açık Sadece yönetici. Her üye için: bildirim kaydı var mı, hangi cihaz türleri. Token'ların kendisi gönderilmez.
- **itirafOzet** (`index.js:3155`) Büyüme ve tutundurma (Aralık 2026) İtiraf cevap linki sayfası: linke gelen (üye olmayan) kişiye itirafın metnini gösterir. Sadece adı görünen, gizlenmemiş itiraflar; yazarın kimliği yerine sadece…
- **tanitimTik** (`index.js:3332`) Üye "Takip et"e bastı ya da mağazaya puana gitti (veya "zaten yaptım" dedi): o konuda bir daha bildirim gitmez
- **adminAppCheck** (`index.js:3377`) Yönetici: App Check durumu ve zorunluluk anahtarı { zorla: true/false } gelirse ayarı değiştirir. Her durumda son 7 günün sayılarını döner.
- **astroSor** (`index.js:3472`)
- **astroEk** (`index.js:3511`)
- **astroCevap** (`index.js:3530`)
- **seriKurtar** (`index.js:3609`)
- **adminMesajSayilari** (`uye-denetim.js:63`)
- **adminKaynakKalan** (`uye-denetim.js:71`)
- **adminKarsilik** (`uye-denetim.js:112`)
- **adminUyeFoto** (`uye-denetim.js:119`)

## Dışarıdan açılan adresler

- **mailKapat** (`index.js:958`) Maildeki "bu mailleri bir daha gönderme" linki: imza doğruysa e-posta bildirimlerini kapatır. k=haber: sadece Kulis Saati davet maillerini kapatır, mesaj ve eşleşme mailleri devam eder. GET (linke…
- **verifyPurchase** (`index.js:1260`)
- **verifyProduct** (`index.js:2932`)
