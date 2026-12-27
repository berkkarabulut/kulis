<!-- Bu dosya koddan üretilir (node build/bilgi.mjs), elle değiştirme. -->

# Sunucudaki işler

Saatler Türkiye saatidir.

## Saatli çalışanlar

- **mailOtomatik** · pazartesi, çarşamba, cuma 20:30 (`index.js:1028`)
- **senYokken** · her gün 19:40 (`index.js:1587`) Sen yokken: geri çağırma Her akşam 19:40 (Türkiye): 2-6 gündür girmeyen ve okumadığı bildirimi olan ya da akışta yeni itiraf birikmiş kişilere tek bir hatırlatma gider. Aynı kişiye en fazla 5 günde bir. Ayarlardan "Hatırlatmalar" kapatılabilir; sessiz saatlere uyar.
- **mektupAc** · 30 dakikada bir (`index.js:2406`) Geleceğe mektup: açılış bildirimi (13 Aralık 2026) mektupSaati/{uid_mid}: açılış zamanı gelen mektuplar için sahibine bildirim gider, takvim kaydı silinir.
- **haftaninItirafi** · pazartesi 10:00 (`index.js:3132`) Haftanın itirafı: her pazartesi 10:00'da son 7 günün en çok tepki alan itirafı seçilir. Yazarı Kadın ise "İtiraf Kraliçesi", Erkek ise "İtiraf Kralı" unvanı alır; config/haftanin'e yazılır, yazara haber gider.
- **kulisSaati** · her gün 21:00 (`index.js:3150`)
- **astroMasa** · her gün 10:00 (`index.js:3167`)
- **yeniUyeSeri** · her gün 18:30 (`index.js:3229`)
- **reelsDuyuru** · sadece 25.12 tarihinde 09:00 (`index.js:3276`)
- **perdeHatirlat** · her gün 20:00 (`index.js:3306`) Perde hatırlatması (her akşam 20:00): - 24 saattir cevaplanmamış perde isteği: karşı tarafa bir kez "perde sırası sende" - 3 günden eski, en az 30 mesajlı ama perdesi hiç açılmamış sohbet: iki tarafa bir kez "perdeyi açmaya ne dersiniz?"
- **seriHatirlat** · her gün 20:10 (`index.js:3601`) Akşam hatırlatması: dün sayılmış (seri canlı) ama bugün henüz tamamlanmamış, en az 3 günlük serilerde bugün yazmamış tarafa tek bildirim. Ayarlardaki "hatırlatmalar" kapalıysa ya da sessiz saatteyse gitmez.
- **kayitHatirlat** · 30 dakikada bir (`index.js:3697`)
- **mailGunluk** · her gün 19:10 (`index.js:3811`)
- **geriDonenler** · saatte bir (`index.js:3825`) Geri dönen mailler (20 Aralık 2026) Hostinger'ın "teslim edilemedi" mailleri info@kulistr.com'a düşer. Saatte bir info@ kutusu (IMAP) okunur: - teslim edilemedi raporu: kesin hata (5.x.x, adres yok) -> adres ölü; geçici hata (4.x.x ya da kutu dolu 5.2.2) -> 3 kez olunca ölü. Ölü adrese işlem maili (giriş kodu) dışında hiçbir şey gitmez (posta.js adresOlu). - "unsubscribe" konulu mail (List-Unsubscribe mailto):…
- **kadinSor** · her gün 14:00 (`kadin.js:60`) Her gün 14:00: 3 gün önce kapanan kişi şikâyetleri. Üye banlandıysa sorulmaz. Kilit ekranında konu belli olmaz.
- **kadinDuyuru** · sadece 25.12 tarihinde 19:30 (`kadin.js:81`)

## Veritabanında bir şey değişince kendiliğinden çalışan

- **dnItiraf** (`denetim.js:56`) İtiraf
- **dnItirafSil** (`denetim.js:61`)
- **dnYorumSil** (`denetim.js:75`) Yorum
- **dnTepki** (`denetim.js:92`)
- **dnBegeni** (`denetim.js:93`)
- **dnArama** (`denetim.js:94`)
- **dnHata** (`denetim.js:95`)
- **dnMesajSil** (`denetim.js:97`) Ekibin sildiği sohbet mesajı: içeriği ve kiminle konuşulduğu yazılmaz
- **dnTakma** (`denetim.js:104`) Takma ad (üyelikte alınan ilk ad sayılmaz)
- **dnDuyuru** (`denetim.js:112`) Duyuru
- **dnHikaye** (`denetim.js:117`)
- **dnRozet** (`denetim.js:123`) Rozet: selfie kararı ve elle verilen/alınan rozet users.dg üzerinden değil, karar belgesinden
- **dnFotoSil** (`denetim.js:129`) Perde arkası fotoğrafı ekip silerse
- **dnAyar** (`denetim.js:137`)
- **destekMesajDurum** (`destek.js:285`) yazışma durumu: üye yazınca "bekliyor", ekip yazınca "cevaplandı"
- **destekKapandi** (`destek.js:307`) talep kapandı: üyeye haber
- **fotoTara** (`icerik-denetim.js:57`)
- **fotoKarar** (`icerik-denetim.js:60`) Ekip "sorun yok" ya da "gerekeni yaptım" deyip kapatınca fotoğraf yeniden görünür. Kaldırıldıysa dosya zaten silinir. Yeniden açılırsa yine gizlenir.
- **rozetDuzelt** (`index.js:111`) Site sayıyı değiştirdi (üye okudu): iPhone uygulamasının simgesindeki sayı sessizce düzelir. Yazısı olmadığı için ekranda bildirim çıkmaz. Android'de sayı bekleyen bildirimlerden gelir (site…
- **fmYetkiSahip** (`index.js:781`)
- **fmYetkiYonetici** (`index.js:782`)
- **bildirimTelefona** (`index.js:1092`) Telefona bildirim
- **mesajBildirimi** (`index.js:1137`)
- **aramaBildirimi** (`index.js:1175`) Gelen arama bildirimi
- **engelAynasi** (`index.js:1385`) Engel (23 Aralık 2026) users/{engelleyen}/blocks/{engellenen} belgesinin aynası: users/{engellenen}/engelleyen/{engelleyen}. Site bununla, engelleyenin itiraf ve yorumlarını engellenene göstermez.…
- **sikayetSonucu** (`index.js:1395`) Şikâyet sonucu Yönetici/moderatör bir şikâyeti sonuçlandırınca şikâyet eden kişiye kısa bir bildirim gider (kimin ne yaptığı söylenmez).
- **tepkiRekoru** (`index.js:1547`)
- **anonimYorumBildirimi** (`index.js:1562`) Anonim itirafa yorum gelince sahibine bildirim. Tarayıcı anonim itirafın sahibini bilmediği (bilmemesi gerektiği) için bu bildirimi sunucu bırakır; sahibin kim olduğu yorumu yazana hiçbir şekilde…
- **etkSohbet** (`index.js:1788`)
- **etkPerde** (`index.js:1794`)
- **etkArama** (`index.js:1803`)
- **davetOdulu** (`index.js:1950`)
- **premiumBankaUygula** (`index.js:2004`) Açılış dönemi kapanınca biriken Premium günlerini hesaplara ekle
- **ekipMesaji** (`index.js:2424`) Kulis Ekibi mesajı Ekipten (yönetici/moderatör) kullanıcıya mesaj gelince telefonuna bildirim gönder
- **adminSikayet** (`index.js:2465`)
- **adminAstro** (`index.js:2475`)
- **adminEkipMesaji** (`index.js:2485`)
- **adminSatinAlma** (`index.js:2491`)
- **adminBan** (`index.js:2496`)
- **mesajDosyaTemizle** (`index.js:2541`) moderatör bildirilen fotoğraflı/sesli mesajı kaldırınca dosyası da silinir
- **sohbetTemizle** (`index.js:2570`)
- **perdeDosyaTemizle** (`index.js:2605`) perde fotoğrafı değişince ya da kaldırılınca eskisi silinir
- **hesapDosyaTemizle** (`index.js:2618`) hesap silinince kullanıcının bütün dosyaları silinir
- **tekGorunumTemizle** (`index.js:2660`) Tek görünümlük fotoğraf açılınca (img alanı kalkınca) dosyası depodan silinir; kimse tekrar açamaz
- **hikayeTemizle** (`index.js:2667`) Hikâye silinince (elle ya da süresi dolunca) dosyası ve görenler listesi de silinir
- **dogrulamaSonuc** (`index.js:2948`)
- **sohbetSeri** (`index.js:3557`)
- **istekRed** (`kadin.js:23`)
- **kimlikSakla** (`yasal-sakla.js:47`)

## Sitenin çağırdığı

- **destekSor** (`destek.js:167`) üye: asistana soru
- **destekBilgi** (`destek.js:222`) destek penceresi: sık sorulanlar listesi (misafir de görür; asistanla aynı bilgi)
- **destekGeri** (`destek.js:228`) üye: "çözüldü mü" cevabı
- **destekAktar** (`destek.js:235`) üye: talebi ekibe aktar
- **destekTalep** (`destek.js:264`) üye: kendi talebini kapatır ya da yeniden açar
- **girisMaili** (`index.js:235`) Giriş bağlantısı maili: Firebase'in kendi gönderdiği mail (firebaseapp.com) Hotmail/Outlook'a çoğu zaman düşmüyor. Bağlantıyı Firebase üretir, maili Brevo kulistr.com adresinden gönderir. Kötüye…
- **girisKoduAl** (`index.js:268`) Giriş kodu: girişli cihazdan 6 haneli kod al, başka cihaza (iPhone ana ekran uygulaması gibi) yazıp gir iPhone'da ana ekrandaki Kulis, Safari/Chrome'dan ayrı çalışıyor; Google ve mail girişi…
- **girisKoduKullan** (`index.js:282`)
- **epostaKoduGonder** (`index.js:370`)
- **epostaKoduGir** (`index.js:421`)
- **appleSiteGir** (`index.js:499`)
- **bitenEslesmeler** (`index.js:555`) Kişinin eski, silinmiş eşleşmelerini kapatır (uygulama açılışında günde bir): karşılıklı beğeni var, sohbet yok -> bekleme + beğeniler silinir
- **eslesmeBitir** (`index.js:571`) Sohbet silme (eşleşme sohbetleri): bekleme kaydı + aradaki bütün beğeniler (anonim dahil) silinir, sonra sohbet belgesi silinir. Mesajları sohbetTemizle sohbetArsiv'e taşır (sohbet geçmişi…
- **anonBegen** (`index.js:591`) Keşfet'te anonim itirafa sağa kaydırma: beğeni yazara bildirim olarak gider. Yazarın kimliği beğenene asla dönmez, kendiliğinden eşleşme olmaz.
- **anonTanidik** (`index.js:622`) 23 Aralık 2026: eskiden sohbetin olan kişilerin anonim itiraf numaraları dönüyordu; tek bir mesaj isteği atmak yazarı bulmaya yetiyordu. Artık hep boş döner (eski sürümler çağırmaya devam ettiği…
- **eslesYas** (`index.js:672`) Eşleş kartları ve "Seni beğenenler" için toplu kontrol: kişiler (uids) ve anonim itiraflar (pids). Anonim itirafın sahibi asla dönmez.
- **anonBegenTara** (`index.js:690`) Eski anonim beğenileri "Seni beğenenler"e taşır (uygulama açılışında, günde bir). Eşleşme açmaz: yazar isterse geri beğenir.
- **anonGeriBegen** (`index.js:719`) Anonim itirafını beğenen birini geri beğenme: beğeni gerçekten varsa eşleşme ve sohbet açılır
- **adminFmDinleyen** (`index.js:742`) Yönetici paneli: kimin kaç anonim itirafı var (anonOwners istemciye kapalı; sadece sayı döner) Kulis FM: şu an kaç kişi dinliyor (sadece yöneticiler). Üyeler fmDinle/{uid}/{cihaz} kaydını dinlerken…
- **fmYayin** (`index.js:791`)
- **fmSohbetYaz** (`index.js:832`)
- **fmSohbetSil** (`index.js:864`) Moderatör / yönetici: tek mesajı sil, bir kişinin bütün mesajlarını sil ya da sohbeti tamamen temizle
- **fmTepki** (`index.js:884`)
- **fmSustur** (`index.js:907`) Moderatör / yönetici: bir kişiyi sohbetten sustur (dk dakika; 0 = susturmayı kaldır). Yönetici susturulamaz.
- **adminAnonSayilari** (`index.js:920`)
- **mailDeneme** (`index.js:935`) Yönetici: kendi adresine deneme maili (koşullara bakmadan)
- **mailPanel** (`index.js:1034`) Yönetici paneli: mail durumu, otomatik mail anahtarları ve "bana örnek gönder"
- **erisimKaydi** (`index.js:1212`)
- **anonimItiraf** (`index.js:1289`)
- **anonimYorum** (`index.js:1327`) Anonim yorum (11 Aralık 2026) Yorumu sunucu yazar: herkese "Anonim" görünür (uid: "anon"), gerçek yazan sadece anonCmOwners/{cid} içinde durur (istemciye kapalı; şikâyet/ban için yönetici panelinden…
- **icerikKaldir** (`index.js:1427`)
- **sikayetOzet** (`index.js:1506`) Şikâyet kartı: şikâyet edilen üyenin son 30 günde attığı mesaj isteği sayısı. Sadece sayı döner, sohbetlerin içeriği ve kiminle olduğu dönmez.
- **misafirOlay** (`index.js:1535`)
- **huniHesap** (`index.js:1700`)
- **etkGecmis** (`index.js:1809`) Bir kerelik geçmiş sayımı. Yönetici paneli Etkileşim sekmesi ilk açılışta çağırır; tekrar çağrılırsa aynı sonucu yeniden yazar (çift saymaz).
- **sehirSay** (`index.js:1871`)
- **misafirAkis** (`index.js:1921`)
- **turnAl** (`index.js:2024`) Arama aktarma sunucusu (TURN) TURN bilgisi herkese açık ayar belgesinden değil, buradan verilir: sadece doğrulanmış, banlı olmayan, karşı tarafla açık sohbeti olan ve engellenmemiş kişiye, arama…
- **perdeFoto** (`index.js:2061`)
- **banla** (`index.js:2108`)
- **banKaldir** (`index.js:2148`)
- **hesapAskiya** (`index.js:2208`)
- **hesapAc** (`index.js:2225`)
- **sahneDurum** (`index.js:2252`)
- **sahneRolTak** (`index.js:2305`) Açtığı rollerden birini profiline takar (rol: null ise çıkarır). Sadece sahneDurum'un açık saydığı roller takılabilir.
- **alkisVer** (`index.js:2317`) Hediye alkış artık profilden değil itiraflardan gönderiliyor (15 Aralık 2026). Eski sürümler için kapalı tutulur.
- **itirafAlkis** (`index.js:2326`)
- **alkisSirasi** (`index.js:2387`)
- **adminBildirimAyar** (`index.js:2503`) Panel: ayarları oku / kaydet. Okumayı bütün ekip yapabilir, değiştirmeyi sadece site sahibi.
- **duyuruGonder** (`index.js:2676`) Yöneticiden duyuru (toplu bildirim) Sadece yönetici. "deneme": yalnızca gönderene; "herkes": bütün üyelere. Her kişiye bir bildirim kaydı yazılır, telefona gönderimi bildirimTelefona yapar (kişinin…
- **duyuruAcildi** (`index.js:2758`) Duyuru açılma sayacı Duyuru bildirimine dokunan ya da maildeki "Kulis'i aç" linkine basan kişi sayılır. Kişi başı kanal başına bir kez. Kimin açtığı panelde gösterilmez, sadece toplam sayı tutulur.
- **kelimeYakala** (`index.js:2773`) Yasaklı kelime sayacı Bir üyenin yazısı yasaklı bir kelimeye takılınca o kelimenin günlük sayısı bir artar (kişi başı kelime başı günde bir kez). Yazının kendisi ve kimin yazdığı tutulmaz.
- **anonimSoru** (`index.js:2792`) Anonim soru linki kulistr.com/?soru=takmaad: üye olmayan biri de o kişiye anonim soru sorabilir. Soran kişinin kimliği tutulmaz; kötüye kullanıma karşı IP'nin tek yönlü özeti ile saatlik sınır…
- **oneCikar** (`index.js:2856`)
- **superBegen** (`index.js:2874`)
- **dogrulamaFoto** (`index.js:2931`) Selfie ile profil doğrulama Kullanıcı uygulama içinden o an çekilmiş bir selfie gönderir (v/{uid}/...). Selfie herkese açık olmaz; moderatör, selfie ile kişinin perde arkasındaki fotoğrafını yan…
- **gifAra** (`index.js:2961`) GIF arama (GIPHY) Anahtar GitHub secret'ından (GIPHY_KEY) yüklemede functions/.env'e yazılır. Beta anahtar saatte 100 istekle sınırlı: sonuçlar Firestore'da önbelleğe alınır (arama 6 saat, popüler 1…
- **gorevDurum** (`index.js:3003`)
- **adminGorevDurum** (`index.js:3073`) Yönetici: Kurucu görevleri tablosu Sadece yönetici. Her üyenin 6 görevden kaçını bitirdiği, hangilerinin eksik olduğu ve Premium'u hak edip etmediği. Sadece okur; üyenin kaydına bir şey yazmaz (gün…
- **adminBildirimDurum** (`index.js:3096`) Yönetici: kimin telefon bildirimi açık Sadece yönetici. Her üye için: bildirim kaydı var mı, hangi cihaz türleri. Token'ların kendisi gönderilmez.
- **itirafOzet** (`index.js:3119`) Büyüme ve tutundurma (Aralık 2026) İtiraf cevap linki sayfası: linke gelen (üye olmayan) kişiye itirafın metnini gösterir. Sadece adı görünen, gizlenmemiş itiraflar; yazarın kimliği yerine sadece…
- **tanitimTik** (`index.js:3296`) Üye "Takip et"e bastı ya da mağazaya puana gitti (veya "zaten yaptım" dedi): o konuda bir daha bildirim gitmez
- **adminAppCheck** (`index.js:3341`) Yönetici: App Check durumu ve zorunluluk anahtarı { zorla: true/false } gelirse ayarı değiştirir. Her durumda son 7 günün sayılarını döner.
- **astroSor** (`index.js:3436`)
- **astroEk** (`index.js:3475`)
- **astroCevap** (`index.js:3494`)
- **seriKurtar** (`index.js:3573`)
- **adminMesajSayilari** (`uye-denetim.js:63`)
- **adminKaynakKalan** (`uye-denetim.js:71`)
- **adminKarsilik** (`uye-denetim.js:112`)
- **adminUyeFoto** (`uye-denetim.js:119`)

## Dışarıdan açılan adresler

- **mailKapat** (`index.js:951`) Maildeki "bu mailleri bir daha gönderme" linki: imza doğruysa e-posta bildirimlerini kapatır. k=haber: sadece Kulis Saati davet maillerini kapatır, mesaj ve eşleşme mailleri devam eder. GET (linke…
- **verifyPurchase** (`index.js:1252`)
- **verifyProduct** (`index.js:2896`)
