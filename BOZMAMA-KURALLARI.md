# Bozmama kuralı

Berk, 27 Aralık 2026: "her güncellemede bir kural koy, başka şeyleri bozmama kuralı. yapılan her güncelleme başka şeyleri bozmaya başladı son zamanlarda."

Her güncellemede geçerli: site, panel, sunucu, kural, uygulama paketi. Küçük iş, acele iş ayrımı yok.

## Başlamadan
1. **Dokunduğun yeri başka kim kullanıyor, bul.** Değiştireceğin her fonksiyon, stil sınıfı, veri alanı için `grep -rn "ad" src functions firebase`. Çıkan ekranları panodaki satırına yaz: `Etkilenebilir: ...`. "Yok" yazacaksan aramış ol.
2. **Sadece istenen şeyi değiştir.** Yanında gördüğün başka şeyi düzeltme, ayrı iş olarak yaz.
3. **Ortak parçaya dokunmadan çözülüyorsa öyle çöz.** Ortak stil ya da ortak fonksiyon değişecekse onu kullanan bütün ekranlar denenir.

## Yayından önce
4. **Yeni şeyin testi kadar eskinin testi de koşar.** 1. maddede çıkan her ekranın `tests/` altındaki testi çalışır. Testi yoksa önce o ekranın bugünkü hâlini tutan kısa bir test yazılır, sonra değişiklik yapılır.
5. **Önce ve sonra ekran görüntüsü.** Görünüm değiştiyse etkilenen ekranlar telefon, iPhone ve bilgisayar boyunda yan yana karşılaştırılır. İstenmeyen fark varsa çıkmaz.
6. **Kırmızı test gevşetilmez.** Test, sırf yayın geçsin diye silinmez, atlanmaz, beklentisi değiştirilmez. Davranış bilerek değiştiyse sebebi günlüğe yazılır.
7. **Kilit:** canlı yayın başlayınca `.github/workflows/bozmama.yml` çekirdek testleri koşar: açılış, giriş, kayıt, akış, sohbet, mesaj istekleri, paneller. Biri kırmızıysa yayın kendiliğinden durur, site eski hâlinde kalır.
8. **Kilit iki durumda atlanır** (`-f acil=evet`): Berk o iş için açıkça "test yapma" dediyse ya da bozuk bir yayın geri alınıyorsa. Başka hiçbir sebep geçerli değil.
9. **Sunucu ve kural:** önce eski sitenin yeni sunucuyla çalıştığından emin ol. Telefonunda eski sürüm açık olan üye var. Emülatörün yakalamadığı sınırlar (kural uzunluğu gibi) canlı motorda salt okunur denenir.

## Yayından sonra
10. **İş yayınla bitmez.** Uzun canlı testin sonucu beklenir, hata kayıtlarına bakılır. Pano satırı ondan sonra "bitti" olur.
11. **Bir şey bozulduysa:** 10 dakikada düzelmiyorsa kendi değişikliğini geri al, sonra sakin kafayla düzelt.
12. **Bozulan her şey teste girer.** Eski kodda kırmızı, düzeltmede yeşil yanan bir test yazılır. Çekirdek bir yerse `bozmama.yml` listesine eklenir. Aynı hata ikinci kez çıkmaz.
13. **Rapor dürüst olur.** Berk'e neyin denendiği ve neyin denenemediği yazılır. "Hiçbir şey bozulmadı" ancak etkilenen her ekran denendiyse yazılır.
14. **Sunucuya dokunan iş kilidin testlerini kendi betasında geçer.** Dal `functions/`, `firebase/` ya da `src/kulis-db.js`'e dokunuyorsa beta, canlı kilidinin 12 testini de kendiliğinden koşar (`Kilit / ...`). Oradaki kırmızı o işindir: sunucu yüklenmeden, ana dala birleşmeden düzeltilir. Beta koşmayan küçük işte sunucu yüklenmeden önce `gh workflow run bozmama.yml --ref DAL` koşar, 7-8 dakika sürer. (27 Aralık: hesap silme betada yeşil geçti, `hizli-acilis` ancak yayında kırmızı yandı, bir saat kimse yayın yapamadı.)

## Neden bu kural
- 24 Aralık: küfür filtresi güncellendi, 25 dakika kimse itiraf atamadı.
- 25 Aralık: takılan akışı düzelten iş, yavaş telefonları da takılmış sanıp yeniledi.
- 26 Aralık: iPhone'da Google'ı düzelten ilk paket Apple girişini düşürdü (testte yakalandı).
- 27 Aralık'a kadar canlı testler site çıktıktan sonra koşuyordu, sonucu yaklaşık 40 dakikada geliyordu.
