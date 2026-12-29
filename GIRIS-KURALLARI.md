# Kulis giriş kuralları

Giriş (Google, Apple, e-posta kodu) Kulis'in temel taşıdır. Girişte çıkan bir hata doğrudan üye kaybıdır. Bu dosyadaki kurallar her giriş değişikliğinde geçerlidir.

## 0. Girişte hata istemiyoruz (Berk, 26 Aralık 2026)
Berk: "girişlerde problem çıkmayacak bundan sonra", "bir şeyi yaparken her şeyi bozuyorsun". Bu bölüm bütün sohbetlerde, her giriş ve her uygulama paketi işinde geçerlidir.

1. **Basılmadan çıkmaz.** Google, Apple ve e-posta kodu, değişen her ortamda (site, Android paketi, iPhone paketi) gerçekten basılarak denenir. Basılıp denenmemiş paket mağazaya gitmez. Acele de olsa atlanmaz.
2. **Bir şey düzeltilirken yanındakiler de denenir.** Google düzeltildiyse Apple, e-posta kodu ve bildirim de aynı pakette kontrol edilir. 26 Aralık'ta Google'ı düzelten ilk paket Apple girişini de düşürmüştü, testte yakalandı.
3. **Test kırmızıysa ya da hiç koşmadıysa yayın durur.** Komutlar test düşünce yayını başlatmayacak şekilde (`&&`) bağlanır. "Koşmadı" ile "geçti" aynı şey değildir.
4. **"Çalışıyor" demek için ortam sayılır.** Hangi ortam denendi, hangisi denenmedi açıkça yazılır.
5. **Yayından sonra sayıya telefon türüne göre bakılır.** Toplam oran iyi görünürken tek bir uygulama ölü olabilir. Hata defterinin boş olması hata yok demek değildir: giriş yapmamış kişinin hatası oraya yazılmaz.

## Hedef: kayıt oranı en az %90
- "Google ile giriş"e basanların en az %90'ı üye olmalı (60 kişi basarsa en az 54 kayıt).
- Ölçü: Firestore `istatistik/<gün>` belgesinde `gTik_t` (bastı) ve `gOk_t` (girdi). E-posta kodu için `kodGitti_t` (kod gitti) ve `kodGirdi_t` (kodla girdi).
- Bu oran günlük kontrol edilir. %90'ın altına düşerse kök sebep bulunana kadar iş kapanmaz.
- Örnek: 19-21 Ara 2026'da Android'de 60 basıştan sadece 18'i girebildi (%30).

## 1. Kimse girişte takılıp kalmaz
- Uygulamada (Android/iPhone) Google girişi patlarsa kişi hata yazısıyla bırakılmaz. Doğrudan "E-posta ile giriş" ekranına geçer.
- Uygulamada Google penceresi "kapandı" diye dönerse de e-posta ekranına geçer (telefon gerçek hatayı bazen "kişi kapattı" diye bildiriyor).
- iPhone uygulamasında Apple girişi patlarsa da kişi e-posta ekranına geçer (29 Ara 2026). Vazgeçerse, internet yoksa ya da mail başka yöntemle kayıtlıysa geçmez. Test: `tests/site/giris-hata-sebep.mjs`
- Google'ın izin ekranında İptal'e basan hata sayılmaz, Türkçe yazı görür.
- Web tarayıcıda kişi pencereyi kendisi kapattıysa hiçbir şey gösterilmez.
- Test: `tests/site/google-hata-eposta.mjs`

## 2. Giriş testi nasıl yapılır (her giriş değişikliğinde, eksiksiz)
"Tamam" demeden önce aşağıdakilerin hepsi tek tek yapılır. Biri yapılamadıysa günlükte "denenmedi: <hangisi>" diye açıkça yazılır, "çalışıyor" denmez.

1. **Sıfırdan yeni üye gibi:** Hiç girişi olmayan bir tarayıcıda kulistr.com açılır, kayıt sonuna kadar götürülür (takma ad, cinsiyet, doğum tarihi, onaylar, ilk ekran).
2. **Her giriş kapısı ayrı ayrı denenir:** misafir duvarındaki "Google ile devam et", "Ücretsiz katıl", karşılama ekranındaki "Google ile giriş", "E-posta ile giriş", "Giriş kodum var", Instagram/Facebook uygulama içi tarayıcısından gelen kişi.
3. **Her ortam ayrı denenir:** Android uygulama (Play'den inen sürüm), iPhone uygulama, telefon tarayıcısı, bilgisayar tarayıcısı.
4. **Hata yolları da denenir:** Google penceresinin kapanması, hata vermesi, internetin kesilmesi, yanlış kod, süresi dolmuş kod, kodun spam'e düşmesi.
5. **Giriş bittikten sonraki ekran kontrol edilir:** Üst üste binen pencere olmamalı (örnek: 21 Ara 2026'da "Kulis'te neler yeni" ile "Sözleşmelerimizi güncelledik" üst üste çıkıyordu). En az 3 ekran boyutunda bakılır (360, 412, 1280 piksel).
6. **Emülatör ve senaryo testi yetmez.** Play Store'dan inen uygulamayı Google kendi anahtarıyla imzalar, emülatördeki sürüm ise bizim yükleme anahtarımızla imzalıdır. Google girişi bu imzaya bağlıdır. Android girişi Play'den indirilmiş sürümde, gerçek telefonda denenmeden kapanmaz.
7. **Canlıya çıktıktan sonra sayılara bakılır:** Bir sonraki gün `gTik_t` ve `gOk_t` karşılaştırılır. Oran düzelmediyse iş kapanmaz.
8. **Çerez kutusuna dokunmadan ve küçük telefonda denenir:** İlk kez gelen kişide ekranın altında çerez kutusu durur. Kutuya basmadan kayıt sonuna kadar gidilir, 360×640 boyutunda da denenir. Test: `tests/site/detayli.mjs` 1c.

## 3. İmza izleri
- Firebase'deki Android uygulamasında (com.kulistr.app) Play Console'daki **bütün** SHA-1 izleri kayıtlı olmalı: yükleme anahtarı, Play uygulama imzalama anahtarı (klasik ve kuantum sonrası) ve önceki Play imzalama anahtarı.
- Kontrol: Play Console → Google Play ile korunanlar → Uygulama imzalama → "Tüm sertifika parmak izlerini kopyala → SHA-1" listesi ile Firebase → Proje ayarları → Kulis Android → SHA sertifika parmak izleri birebir karşılaştırılır.
- Play'de imza anahtarı değişirse aynı gün Firebase'e yeni SHA-1 eklenir.
- 21 Ara 2026 itibarıyla kayıtlı olması gereken izler: `91:37:FA…`, `92:5E:6C…`, `4F:CF:86…` (Play) ve `5C:F0:0F…` (yükleme anahtarı).

## Hatalardan alınan dersler
- 19 Ara 2026: Android'de Google girişine "No credentials available" düzeltmesi yapıldı. Sadece emülatörde ve senaryo testinde denendi, Play sürümünde denenmedi. Gerçek kullanıcılarda giriş patlamaya devam etti (Play yorumu, 20 Ara). Kural 2.6 bu yüzden var.
- 21 Ara 2026: Kök sebep, Play'in 3 imza izinden 2'sinin Firebase'de olmamasıydı. Bu yüzden ~40 kişi Google'la giremedi. Kural 3 bu yüzden var.
- 21 Ara 2026: Patlayanların bir kısmı hata kaydına bile düşmedi (telefon "kişi kapattı" dedi, ekranda hiçbir şey çıkmadı). Kural 1'in ikinci maddesi bu yüzden var.
- 21 Ara 2026: Çerez kutusuna basmadan "Ücretsiz katıl"a dokunan kişi "Kod gönder" butonunu göremiyordu, kutu üstünü kapatıyordu. Testler çerezi baştan kabul etmiş sayarak başladığı için bu hata görülmedi. Kural 2.8 bu yüzden var.

- 26 Ara 2026: iPhone uygulamasında "Google ile" butonu 1.0'dan beri ölüydü: basınca hiçbir şey olmuyor, hata da yazılmıyordu. İlk açılışta basan 8 kişinin 8'i giremedi. Sebep: derlemede Google parçası `cap sync`'ten önce ekleniyordu, `cap sync` Podfile'ı baştan yazıp siliyordu. Kimse pakette butona basmamıştı. Kural 4 bu yüzden var.

## 4. iPhone paketi
- Google parçası asıl eklentinin yerine değil yanına eklenir. Sadece `/Google` yazılınca eklentinin tamamı paketten düşüyor (26 Ara 2026, Apple'a gitmeden testte yakalandı).
- Sayfa Safari'de açılıyorsa giriş çalışıyor sayılmaz: uygulamaya dönmez.
- Her derlemede simülatörde "Google ile kaydol"a gerçekten basılır (`tests/ios/google.swift`), telefonun google.com sorusu çıkmazsa derleme durur, Apple'a gitmez.
- Google girişi çalışan ilk paket 1.3, tarayıcı kimliği `KulisIOS/12`. Daha eski pakette Google'a basan doğrudan e-posta koduna geçer (`iosGoogleYok`, kulis-db.js).
- Giriş oranı telefon türüne göre ayrı bakılır (iosKurulum olanlarda gTik ve gOk). Toplam oran iyi görünürken tek bir uygulama ölü olabilir.
- Test: `tests/site/kayit-sonu.mjs`, `tests/site/google-hata-eposta.mjs`

## Liste sınırları (21 Aralık 2026 dersi)
Üye sayısı 200'ü geçince admin panelinde eski üyelerin adları kod gibi görünmeye başladı, toplam üye 200'de takıldı, Keşfet'te en eski üyeler kayboldu. Sebep: üye listesi en yeni 200 kayıtla sınırlıydı ve testler hep 200'den az üyeyle yapılıyordu.
- Bir listeye `limit(...)` koyan her değişiklikte "kayıt sayısı bu sınırı geçince ne olur" sorusu cevaplanır ve test edilir.
- Sayım (toplam üye vb.) hiçbir zaman sınırlı bir listenin uzunluğundan yapılmaz; sunucudan sayılır.
- İsim, profil gibi bilgiler sınırlı listede yoksa tek tek sunucudan getirilir; kimlik kodu kullanıcıya gösterilmez.
