# Yönetim paneli

İki panel var: Klasik Panel (eskisi) ve Detay Görünümlü Pano (V2). Logoya (simge ya da yazı, arada en çok 1 saniye) 5 kez dokununca en son kullanılan açılır, üstteki buton öbürüne geçirir. İkisi aynı üye listesini okur, eklenen şey ikisinde de çalışmalı. V1 28 Aralık 2026'da kalktı; ekranlarının kodu (yonetim-yeni.html) panonun içinde çalıştığı için duruyor. <!-- kod: src/js/gec/yonetim-yeni.js | const YP_AD_PANO -->

## Kim online sayılır

- "Şu an sitede": son 5 dakikada sinyal bırakan üye. Ekip, misafir ve resmi hesap sayılmaz. <!-- kod: src/js/gec/yonetim-yeni.html | const CANLI_MS=5*60e3 --> <!-- kod: src/js/gec/admin.js | const ONLINE_MS=5*60e3 -->
- Sinyal: site açılınca 4 saniye sonra, ekrandayken 2 dakikada bir, arka plandan dönünce. Ayarlar geç yüklenirse bekler, atlanmaz. <!-- kod: src/js/38-perde.js | setTimeout(tch,4000) --> <!-- kod: src/js/38-perde.js | if(!document.hidden)tch()},120e3) -->
- "Son görülmemi göster"i kapatan üye de panelde görünür, yanında "gizli" yazar (27 Aralık 2026 kuralı). Saati `gizliSon/{uid}`'de durur, sadece yönetici okur, diğer üyeler göremez. <!-- kod: firebase/database.rules.json | "gizliSon": { -->
- Gizleyenin hangi ekranda olduğu tutulmaz, gizlilik metninde söz verildi. <!-- kod: src/js/h2-nerede.js | songor===false)return "" -->
- Üye yazdı ama online değilse: yazıp çıkmıştır (5 dakikada düşer) ya da uygulaması eski sürümdedir.
- Sohbetin üstündeki "çevrimiçi" yazısı ayrıdır: anlık bağlantıdan gelir, panelin 5 dakikasıyla aynı olmak zorunda değil. <!-- kod: src/kulis-db.js | m.ref(d, "durum/" + KDB.uid) -->
- Pano açıkken üye listesi 15 saniyede bir, günlük sayaçlar 5 dakikada bir tazelenir.
- Rekor (aynı anda en çok üye) sunucuda ölçülür, gizleyenler de sayılır. <!-- kod: functions/rekor.js | await gizliSon(simdi - PENCERE) -->

## Sayılar ne demek

- Yeni üye: seçilen tarihte hesabı açılan. Giren üye: seçilen sürede en az bir kez giren.
- Mesajlaşan üye: en az bir mesaj gönderen. Birden çok gün seçilince her gün ayrı sayılır (3 gün yazan 3 eder). Ekip de sayılır.
- Eşleşme: iki üyenin Eşleş'te birbirini beğenip sohbetin açılması. Mesaj isteği: hiç konuşmadığı birine gönderilen istek.
- Geri dönenler (2 Ocak 2027): V2'de kendi ekranı, Klasik Panel'de Rakamlar > Geri dönenler sekmesi. İlk ekranda sadece soru ve düz cevap durur, tablolar soruya dokununca açılır (Berk: "çok karman çorman"). Cümleler iki panelde ortak: `gdOzet`. "7+ gün" o kadar tam gün hiç girmeyip dönen demek. Bir şey yapan: itiraf, mesaj, istek, yorum, tepki, beğeni, oyun, arama, selfie, hikâye, astrolog sorusu. Silinmeyi bekleyenler sayılmaz. "Ne yaptılar" kişi sayısıdır, satırlar toplanmaz. Son 24 saatte "giren", o arada hareketi görünen üyedir. Seçilen günden beri gelenler üye olduğu güne bakar. Sonuç 30 dakika saklanır, biten gün bir daha hesaplanmaz. <!-- kod: functions/donen-uye.js | const YAPAN = -->
- Sitede geçen süre tahmindir: hareketler arası en fazla 10 dakikaysa arası sitede geçmiş sayılır, sessizce okuyanı eksik sayar. Ortalamayı çok duranlar şişirir, "tipik süre"ye bak (27 Aralık - 1 Ocak: ortalama 54-87, ortadaki 14-26 dakika). <!-- kod: functions/donen-uye.js | ARA = 10 * 6e4 -->
- Siteyi açan ziyaretçi: üye girişi yapmadan açan cihaz, seçilen sürede bir kez sayılır.
- Reklam linkinden üye: `?k=` kodlu linkle gelip üye olan.
- Kendi Instagram'ımız (`ig`): profildeki linkten gelen. Linkte `?k=` yok, Instagram'ın eklediği `utm_content=link_in_bio` işaretinden tanınır (1 Ocak 2027'den beri, öncesi sayılmadı). Reklam kodu varsa o geçerlidir. <!-- kod: src/js/01-giris.js | link_in_bio -->
- Gün hep Türkiye saatiyle başlar.
- Yaş ortalaması panelde yok: `gh workflow run teshis.yml --ref main -f konu=yas` sayar (kadın, erkek, yaş grupları). Ekip, misafir ve resmi hesap girmez. Kayıtta tarih çarkı 12 Mart 1997'de hazır gelir, dokunmadan geçen o tarihte kalır. (31 Aralık 2026 sabahından beri tarih boş geliyor, üye kendisi seçiyor.) <!-- kod: build/teshis/yas.mjs | çarka dokunmayan (12.3.1997) -->

## Hatalar ekranı

- "Bir üyenin mesajı gitmedi" ve "Bir üyenin yorumu gitmedi": sunucu yazıyı geri çevirmiş, sebebi yanında yazar. Üyenin ne yazdığı kayda girmez. <!-- kod: src/js/e8-mesaj-kuyrugu.js | reportError("Bir üyenin mesajı gitmedi. Sebep: " --> <!-- kod: src/js/21-itiraf-detay.js | reportError("Bir üyenin yorumu gitmedi. Sebep: " -->
- Karşı taraf engellediyse bu arıza değildir, kayıt düşmez (27 Aralık 2026 kuralı). <!-- kod: src/js/e8-mesaj-kuyrugu.js | R.engelleyen.has(c.u) --> <!-- kod: src/js/21-itiraf-detay.js | R.engelleyen.has(p.uid) -->
- Peş peşe yazıp 8 saniye kuralına takılan yorum panele düşmez, üye "biraz yavaş ol" uyarısını görür (31 Aralık 2026). Daha eski kayıtta "8 saniye geçmemiş" yazıyorsa arıza değildir. <!-- kod: src/js/21-itiraf-detay.js | if(hizli)return "" -->
- "Bir kişi üye olamadı": kayıt son adımda açılmamış, sebebi yanında yazar, denediği ad yazmaz. Sunucu kabul etmediyse kişi takma ad adımına döner. <!-- kod: src/js/38-perde.js | Bir kişi üye olamadı. Sebep: -->
- Panelden silinen hata tamamen kaybolmaz: türü, saati, telefon türü ("Android 14 uygulama" gibi) ve site sürümü 7 gün daha denetim akışında durur, günlük hata denetimi oradan okur. Telefonun modeli ve hatanın metni silinince gider. <!-- kod: functions/denetim.js | c: telefonTuru(h.ua) --> <!-- kod: build/teshis/hata-denetim.mjs | son 24 sa telefon: -->
- Giriş yapamayan misafirin hatası (Google, Apple, e-posta kodu) canlı akışta sebebi ve telefon türüyle yazar, 7 gün durur. Sebep hata kodudur; e-posta, adres, numara sunucuda ayıklanır, kim olduğu yazmaz. Hata denetimi de okur ("giriş yapamayan" satırları). Eski panelde canlı akış yok, orada sadece sayısı görünür. Kişinin penceresini kendisi kapatması ya da Google'ın izin ekranında İptal'e basması (auth/user-cancelled) hata sayılmaz. <!-- kod: src/js/38-perde.js | r.hata!=="auth/user-cancelled" --> Apple'ın hata numarası kayıtta tam yazar. Test: `tests/site/giris-hata-sebep.mjs`, `tests/sunucu/denetim.cjs` <!-- kod: functions/index.js | const girisNedeni = --> <!-- kod: src/js/41-misafir.js | function girisNeden(e) -->
- "itiraf reddedildi": sunucu itirafı iki denemede de almamış. Kayıtta sebep kodu, uzunluk ve son itiraftan geçen dakika yazar; üyenin adı, burcu, cinsiyeti, yaşı ve yazdığı yazmaz. Hata metnini yazdıran teşhisler, telefonda açık kalan eski sürümün gönderdiği üye bilgisini ayıklar, çünkü iş kayıtları herkese açık. Test: `tests/site/hata-gizli.mjs` <!-- kod: src/js/29-itiraf-et.js | kayda üyenin adı, burcu, cinsiyeti, yaşı ve yazdığı girmez --> <!-- kod: build/teshis/hata-denetim.mjs | yazar=.* -->
- "Belli değil" yazıyorsa sunucu kuralına bakılır, bulunan sebep `mesajRedNeden` ya da `yorumRedNeden` içine eklenir. <!-- kod: src/js/21-itiraf-detay.js | async function yorumRedNeden( -->

## Şikâyet ve destek

- Şikâyet, Bize anlat ve canlı destek ayrı ekranlar. Üçünün kapananı tek ekranda: Kapananlar. Şikâyete dokununca pencere açılır, üç panel ve moderatör aynı pencereyi kullanır. <!-- kod: src/js/gec/karar.js | function krAc(rid) -->
- Uyarmak ya da banlamak şikâyeti kendiliğinden kapatır. İçerik silmek kapatmaz: "banlansın mı?" diye sorar, çarpıya basılırsa listede "Silindi, karar bekliyor" yazar. <!-- kod: src/js/gec/karar.js | function krBanSor(rid,seb) -->
- "Sorun yok": şikâyet edene "aykırı bir durum bulamadık" gider. Hata bildirimlerinde basma. Diğer bütün kapanışlarda "gerekeni yaptık" gider, verilen ceza söylenmez. <!-- kod: functions/karar.js | const SONUC = -->
- "Manuel kapat": nasıl çözüldüğü seçilir, ekip notu ve üyeye giden metin hazır gelir. Haber verme kapatılırsa bildirim gitmez.
- Hazır metinler: ban ve uyarı `KR_SEB`, manuel kapatma `KR_NAS`, canlı destek kapatma `KR_DNAS` (gec/karar.js), silinen içerik `KAL_METIN` (e12-kaldirma-sebebi.js). İmzayı sunucu ekler.
- Mesaj silmek iki kişinin konuşmasını kapatmaz, istenirse silme penceresinden kapatılır. O zaman şikâyet eden onu engellemiş gibi olur. <!-- kod: functions/index.js | şikâyet eden onu engellemiş gibi olur -->
- Aktarılan işi herkes görmeye devam eder, seçilen kişiye bildirim gider. Canlı desteğin ekip notları `destekEkip/{uid}` içinde durur, üye okuyamaz. <!-- kod: functions/karar.js | if (is === "aktar") -->
- Yazışma açılınca ekranın tamamı onun: panelin başlığı, sekmeleri, alt menüsü gizlenir, ‹ ile dönülür. Bilgi kutusu kısa durur, "Tamamını gör" itirafın tamamını, sebebini ve asistan konuşmasını açar. Eskiyi okurken gelen mesaj yerinden oynatmaz, "Yeni mesaj" butonu çıkar. <!-- kod: src/js/gec/hazir-cevap.js | function hzBoy() --> Test: `tests/site/hazir-cevap.mjs`
- Kaldırılan içeriğine itiraz eden üyenin yazışmasında, destek balonundan yazanda da son 7 günde bir yazısı kaldırıldıysa, yazdığı, sebebi ve kaldırılma saati görünür (iki panel). Yazı üyenin bildiriminden, uzunsa denetim kaydından (90 gün, en fazla 500 harf) okunur. Anonim yazıyı sadece yönetici görür, moderatöre "açılamıyor" yazar. Çocuk güvenliği sebebinde yazı, fotoğrafta fotoğraf gösterilmez. <!-- kod: functions/karar.js | if (is === "kalan") --> <!-- kod: src/js/gec/karar.js | function krKalIc(uid,th) --> Test: `tests/site/karar.mjs`, `tests/sunucu/karar.cjs`
- Uyarı alan ya da içeriği silinen üye bildirimdeki "Desteğe yaz"dan yazınca asistana uğramadan ekibe düşer. Anonim yazısı silinen üyenin o yazının sahibi olduğu moderatöre söylenmez, yönetici yazışmada görür. <!-- kod: functions/destek.js | bildirimdeki "Desteğe yaz"dan yazdı -->
- Üyeye sorulan sorunun cevabı şikâyetin içine düşer, canlı desteğe karışmaz. <!-- kod: functions/karar.js | ex.sikayetCevap = -->
- Üye şikâyete ya da Bize anlat'a görüntü eklediyse şikâyet penceresinde "Eklediği görüntüler" başlığında çıkar, dokununca büyür. <!-- kod: src/js/gec/karar.js | Eklediği görüntüler -->
- "Bize anlat"tan gelen her yazı otomatik "Acil" görünür.
- "Bize anlat"ta üye kişiyi seçmediyse sunucu kendisi bulur: eklediği görüntüdeki yazıyı üyenin kendi sohbetleriyle (sildikleri dahil) karşılaştırır, görüntü yoksa yazısında geçen ada bakar. Görüntü kendi sunucumuzda okunur, dışarı gitmez, ücreti yok. Üye ne kişi ne görüntü eklediyse form göndermeden bir kere "Kiminle ilgili?" diye sorar, listede sildiği sohbetlerdeki kişiler de çıkar; ikinci basışta seçmeden de gider. Emin değilse kişiyi seçmez, "Kişiyi seç" penceresinde son yazıştıklarını önerir. Ceza kendiliğinden verilmez. <!-- kod: functions/anlat-kisi.js | function kesinMi(p) -->
- Seçilen kişi yanlışsa "Üyeler" başlığının altındaki "Kişiyi değiştir" ile düzeltilir, kimin değiştirdiği geçmişte yazar. Yazışması kanıt olarak ekli kayıtta kişi değişmez. Kapanmış kayıt önce yeniden açılır. <!-- kod: src/js/gec/karar.js | const krDegisir=r -->
- Destek yazısını önce asistan cevaplar, 5 cevaptan sonra "Sorunun çözüldü mü?" sorar, çözülmediyse canlı desteğe düşer. Acil ve taciz konuları beklemez.
- Asistanın cevapladıkları (`asist`): asistana yazan her üye, sorusu ve aldığı cevap; kişi kişi, 30 gün. "Yeni" cihaza göre sayılır (ekranı son açışından sonrası). "Doğru cevabı yaz" asistanın bilgisine ekler. Övgü ve öneriyi sunucu işaretler (`durum`: ovgu, oneri). <!-- kod: src/js/gec/asistan-cevap.js | function asistCevapHTML -->
- Asistanın bilgisi `functions/destek-bilgi.js`, davranışı `functions/destek.js` içinde (`talimat`). Değişince `destek-ai-test.yml` koşar, `destekSor` ve `destekBilgi` yüklenir. Gerçek soruları okumak için kayıt şifreli çekilir, depoya üye cümlesi yazılmaz. <!-- kod: functions/destek.js | function talimat(liste, n) -->
- Destek adı: her ekip üyesinin kendi adı var, üye mesajın üstünde onu görür. Canlı destek > Destek adları ekranından seçilir (moderatör sadece kendininkini, yönetici herkesinkini). Adı olmayana ilk cevabında sorulur. Hazır cevaptaki `{isim}` de bu ad. Adların kime ait olduğu depoya yazılmaz. <!-- kod: src/js/gec/hazir-cevap.js | function cdAdlarHTML() -->
- Üyenin destek yazısında yasaklı kelime süzgeci yok: kendisine ne yazıldığını anlatabilsin (28 Aralık 2026). <!-- kod: src/js/e2-destek.js | Destekte yasaklı kelime süzgeci yok -->
- Şehirler ekranında yurt dışı: ülke IP'den bulunur, ama telefonun saati Türkiye'deyse yurt dışı sayılmaz ("VPN ya da yanlış konum"). Otomatik testler ve botlar sayılmaz. "Üye olan": kaydı biten ve o dönemde hiç Türkiye'den girmemiş cihaz. <!-- kod: functions/konum.js | function konumAdi -->
- Şehirler ekranının altında "Üyelerin seçtiği şehir": üyenin profilinde kendi seçtiği, gizleyenler dahil. Şehre dokununca o şehri seçen üyeler, üyeye dokununca kartı açılır (iki panelde de). Üstteki ziyaretçi sayısı IP tahminidir, ikisi karışmaz. Klasik Panel'de Reklam ve kayıt'ın en altında. <!-- kod: src/kulis-db.js | async sehirListe -->
- "Ülkesi belli değil": 27 Aralık 2026'dan önceki kayıtlar ve eski sürümler. O kayıtların çoğu bizim testler ve botlardı; sadece açıp hiçbir şey yapmayan sayılmaz. Bir kez bile Türkiye'den giren cihaz kendi iline yazılır. Kayıtlar duruyor, silinmedi. <!-- kod: functions/konum.js | function sehirTopla -->
- Üye listesindeki kutu (iki panel): gerçek fotoğraf yüklediyse o, yoksa seçtiği avatar, o da yoksa sitedeki baş harf kutusu. Gerçek fotoğraf denetim için gösterilir (Berk, 28 Aralık 2026): sadece ekranda duran satırlar sorulur, görülen üyeler denetim kaydına yönetici başına günde tek satır yazılır, kayıt yazılamazsa fotoğraf gelmez; koşullarda üyeye "bakışlar kayda geçer" sözü var. Büyüğü karttaki "Fotoğrafını gör"de. <!-- kod: functions/denetim.js | async function listeBak --> Test: `tests/site/panel-avatar.mjs` <!-- kod: src/js/gec/yonetim-yeni.js | function uyeKutu(u,belge) -->
- "X itiraf" (iki panelde üye satırı ve kartı): yayındaki bütün itirafları, sunucu sayar, 10 dakikada bir tazelenir. Anonim olanlar ayrıca yazar. "…" sayılıyor, "?" alınamadı demek. 28 Aralık 2026'dan önce takma adla yazılanlar akıştaki son 150 itiraftan sayılıyordu, eski itirafı olan üye "0 itiraf" görünüyordu; mesajlaşmasına bakıp kilit kaçağı sanma. <!-- kod: src/js/gec/yonetim-yeni.js | const itSay= -->
- İtiraf katları (iki panel): Kulis'in kendi duyuruları (`resmi`) sayılmaz. 1., 100., 500., 1000., 2000. ... itirafı kim yazmış, ne yazmış. Kat dolunca itirafın kimliği ve saati bir kez kaydedilir, eski itiraflar silinse de değişmez; yazı saklanmaz, itirafın kendisinden okunur. Silinen "silinmiş", hesabını silenin itirafı "gizli" yazar. Anonimin yazanı ekibe de dönmez. Katın özeti 24 saat sonra bir kez sayılır. <!-- kod: functions/itiraf-kat.js | onbellek/itirafKat --> Test: `tests/site/itiraf-kat.mjs`, `tests/sunucu/itiraf-kat.cjs` <!-- kod: src/js/gec/admin.js | const itKatYazi= -->
- Üye arama kutusu (iki panel): yazarken kutu yeniden çizilmez, çevresi yenilenir; kutu silinip yeniden çizilirse telefonda klavye kapanıp açılır, ekran seker. Liste kısalınca sayfa boyu korunur. Çarpı hepsini siler, klavye açık kalır. Test: `tests/site/panel-ara.mjs` <!-- kod: src/js/gec/admin.js | function admAraKoru(el,html) --> <!-- kod: src/js/gec/yonetim-yeni.html | id="uAraX" -->
- Yönetici eklemeyi ve çıkarmayı sadece site sahibi yapar. Yönetici, moderatör ekleyip çıkarabilir. <!-- kod: src/js/gec/admin.js | Yönetici eklemeyi ve çıkarmayı sadece site sahibi yapar -->

## Üye hikâyeleri (2 Ocak 2027)

- İki panelde de Hikâyeler ekranının üstünde: yayındaki bütün üye hikâyeleri, yazıları, kaç kişinin gördüğü. Resme dokununca üyenin gördüğü gibi açılır. <!-- kod: src/js/gec/admin.js | function hkUyeHTML( -->
- Şikâyet, Şikâyetler ekranına "Hikâyesi" diye düşer. 3 ayrı kişi şikâyet edince hikâye kendiliğinden gizlenir; "Sorun yok" denince geri açılır ve bir daha kendiliğinden gizlenmez. <!-- kod: functions/kare.js | n >= GIZLE && !s.get("tamam") -->
- Şikâyetli hikâye süresi dolsa da ekip bakana kadar (en fazla 30 gün) panelde durur.
- Ekip silince üyeye haber gider, kimin sildiği Denetim'e yazılır. Şikâyet edenin kim olduğu bu ekranda görünmez, Şikâyetler ekranındadır.
- Yazılar paylaşılırken küfür ve iletişim bilgisi süzgecinden geçer. Kalemle çizilen yazıyı süzgeç okuyamaz, listede "Kalemle çizim var" yazar.

## Premium hediyesi ve Premiumlar (2 Ocak 2027)

- Yönetici bir üyeye 1 ile 12 ay arası Premium hediye eder. "Hediye et" butonu iki panelde de üye satırlarında, V2'de üye kartında, Kurucu görevleri'nde (hak eden etmeyen herkes) ve Premiumlar'da. Banlıda buton çıkmaz, sunucu da kabul etmez. Moderatör hediye edemez. <!-- kod: src/js/gec/premium-hediye.js | const phBtn= --> <!-- kod: functions/premium-hediye.js | if (banAktif(ban)) -->
- Açılış dönemi sürerken hediye bekler (`premiumBanka`, hediyeden gelen kısmı `hediye` alanında), açılış dönemi kapatılınca kendiliğinden başlar ve üyeye haber gider. Açılış dönemi kapalıysa hemen başlar, süren Premium'un üstüne eklenir. Ay 365/12 günden hesaplanır: 1 ay 30, 12 ay 365 gün. <!-- kod: functions/premium-hediye.js | const gunYaz = --> <!-- kod: functions/index.js | Sana hediye ettiğimiz Premium başladı -->
- Üyeye giden yazı pencerede hazır gelir, değiştirilebilir, bildirim kapatılabilir. Aynı istek iki kez gelirse hediye bir kez yazılır. Denetim kaydına "Premium hediye etti" düşer. <!-- kod: src/js/gec/premium-hediye.js | const phMetin= -->
- Premiumlar ekranı (`premium`): hediye edilen, davetten kazanan ve satın alanlar; kaç ay, kim verdi, ne zaman bitiyor. <!-- kod: functions/premium-hediye.js | ex.adminPremiumlar = -->
- Kurucu görevlerini bitirene 1 ay Premium kendiliğinden yazılır, kişi başı bir kez (`premiumHediye/gorev_{uid}`, veren `gorev`). Bu iş çıkmadan bitirmiş olana siteyi ilk açışında yazılır; bitirdikten sonra elle hediye almışsa yazılmaz. <!-- kod: functions/premium-hediye.js | const gorevOdul = --> Test: `tests/site/premium-hediye.mjs`, `tests/sunucu/premium-hediye.cjs`
- Hediyesi, davet ya da görev günü olan üye satın alınca günleri silinmez, aldığı paketin arkasına eklenir. Paket bitince kalan günler Kulis Tam olarak sürer. `paketUntil` mağazadan alınan paketin, `until` toplamın bitişidir. <!-- kod: functions/premium-sure.js | function magazadanSonra --> Test: `tests/sunucu/premium-sure.cjs`

## Kulis FM: kim dinliyor

- İsimli liste: girişli ve Kulis'e bağlı dinleyenler. "Radyoya toplam X bağlantı" radyo sunucusunun kendi sayısı, ikisi tutmayabilir. <!-- kod: src/js/b7-fm-kim.js | function fmKimListe -->
- Aradaki fark: ekranı kapalı üye, girişsiz dinleyen, radyo linkini direkt açan, kopmuş bağlantı. <!-- kod: src/js/c7-fm-sarki.js | tanesinin adı kesin değil -->
- "Ekranı kapalı, dinliyor olabilir": Durdur'a basmadan bağlantısı kopan üye. Sadece yönetici görür, 90 dakikada düşer, isimsiz bağlantı sayısını geçmez. Kesin değildir, uygulamayı kapatmış da olabilir. <!-- kod: src/js/b7-fm-kim.js | function fmKimKopuk -->

## Admin modu (31 Aralık 2026)

- Yönetici Profilim'in üstündeki Admin anahtarıyla "Kulis Admini - Ad" hesabına geçer. Moderatörde ve üyede anahtar yoktur, sunucu da kabul etmez. <!-- kod: src/js/j1-admin-modu.js | const amMi= --> <!-- kod: functions/admin-modu.js | const adminMi = -->
- Açıkken yorum ve Kulis FM mesajı o adla gider. İtiraf, tepki, alkış, özel mesaj ve Eşleş kapalıdır, "Admin'i kapat" uyarısı çıkar. Profile bakınca iz düşmez. <!-- kod: src/js/j1-admin-modu.js | const AM_NOT= -->
- Üye adminin şahsi takma adını göremez: yazıda uid yazmaz, sadece herkese açık kimlik ve ad durur. Adlar `adminKimlik/{uid}`'de, üye okuyamaz, depoya yazılmaz. Canlı destekteki destek adı ayrıdır, değişmez. <!-- kod: functions/admin-modu.js | tx.set(ref, { id }, { merge: true }) -->
- Üye admin adına dokununca sadece adı görür. Yönetici ban, uyarı, silinen, şikâyet sayılarını, ban sebeplerini ve son 8 işlemi de görür. <!-- kod: src/js/j1-admin-modu.js | function amPencere(id,n) -->
- Sayılar denetim kaydından gelir ama kalıcıdır (`adminSayac`), 90 günde silinmez. Sayım 24 Aralık 2026'da başlar, öncesi yok. <!-- kod: functions/admin-sayac.js | const TUR = -->
- Akış duyurusu: `config/duyuru`, aynı anda tek duyuru, 1, 3 ya da 7 gün. Üye çarpıyla gizler, yönetici herkesten kaldırır. Telefona bildirim kapalı gelir, açılırsa Gönderilenler'e de düşer. <!-- kod: functions/admin-modu.js | akisDuyuru: onCallK( -->
- Test: `tests/site/admin-modu.mjs`, `tests/sunucu/admin-modu.cjs`. <!-- kod: build/teshis/admin-sayac-kur.mjs | const { sayaca, TUR } -->

## Paylaşım takvimi (1 Ocak 2027)

- Hangi gün hangi Reels, hikâye ve post var, dokununca oynar. İki panelde aynı çizim. Sadece yöneticiler görür. <!-- kod: src/js/gec/paylasim.js | function ptHTML -->
- Saatler plandan gelir, Instagram'dan okunmaz. Panel paylaşımın gerçekten çıktığını bilmez. <!-- kod: src/js/gec/paylasim.js | gerçekten çıkıp çıkmadığını -->
- Liste `pazarlama/takvim.json`. Dosyalar depoya konmaz (herkese açık), Google deposunda `paylasim/` altında durur; adresini sadece `adminPaylasim` verir. <!-- kod: functions/paylasim-takvim.js | paylasim/takvim.json -->
- **Kural (Berk, 1 Ocak 2027): bundan sonra ne paylaşılacaksa orada gözükür.** Sitede gidecek bildirim ve görseller de girer. Takvime girmeyen paylaşım işi bitmiş sayılmaz.
- Astrolog masası ve Kulis Saati bildirimleri kendiliğinden gelir, metni gönderen kodun listesinden okunur, bir hafta ilerisi görünür. Ayardan kapatılınca takvimden de kalkar. <!-- kod: functions/paylasim-takvim.js | function bildirimler -->
- Tek seferlik bildirim, duyuru ya da site görseli elle girer: `t` bildirim, `b` başlık, `y` metin, `kime`, görseli varsa `d` ve `k`.
- **Yeni Reels, hikâye ya da post planlanınca, günü değişince ya da iptal olunca takvim de güncellenir:**
  1. `pazarlama/takvim.json`'a satır: `g` gün, `s` saat, `t` reels / hikaye / post, `b` ad, `y` paylaşım yazısı, `d` dosyalar, `k` kapak, `ig` Instagram kodu. Dosyası hazır değilse ya da o saat boşsa `bos:1`. `guncel` tarihini değiştir.
  2. Video 720 piksel genişlik, crf 27, `+faststart`; görsel 1080 webp, kapak 300-360 webp. Ad: `20270106-1230-reels.mp4`, `20270106-1230-reels-k.webp`.
  3. `node build/paylasim-kilitle.mjs KAYNAK GEÇİCİ/dosya`, `GEÇİCİ`yi ayrı, geçmişsiz bir dala gönder, `gh workflow run paylasim-yukle.yml --ref main -f is=yukle -f dal=DAL`, bitince dalı sil (oturum silmeye izin vermezse kalabilir, içindekiler kilitli). <!-- kod: build/paylasim-kilitle.mjs | publicEncrypt -->
  4. Liste ana daldayken `gh workflow run paylasim-yukle.yml --ref main -f is=takvim`. Sadece saat ya da ad değiştiyse tek bu adım yeter. Site derlemesi gerekmez. <!-- kod: build/paylasim-yukle.mjs | Takvim yazıldı -->
