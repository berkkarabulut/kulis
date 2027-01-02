# Premium (2 Ocak 2027)

- Satış tek anahtarla açılır: panelde "Açılış dönemi" kapatılınca (`config/genel.acilis: false`). O an sunucu `satisBas` yazar, biriken günleri hesaba geçirir, `itirafDurum/_liste.snr` ile istek ve beğeni sınırını açar. Anahtar geri açılırsa bütün sınırlar kalkar. <!-- kod: functions/index.js | satisBas: Date.now() -->
- Paketler Silver ve Gold, haftalık ve aylık. İçeride Gold'un adı `tam` (hediye, davet, görev günleri de `tam`). Ürünler ve fiyatlar: `src/js/39-premium-google-play-odemesi.js`, `51-kredi.js`, `capacitor/ios-kaynak/urunler.py`, `build/play-urunler.mjs`. <!-- kod: functions/premium-odeme.js | const tierOf = -->
- Sınırlar `functions/premium-hak.js` başında: sohbet ayda 3 / günde 10, beğeni günde 3 / 10, astrolog ayda 1 / ayda 1 / haftada 1, sohbet başına 30 mesaj. Gold sınırsız. <!-- kod: functions/premium-hak.js | const SINIR = -->
- 30 mesaj kuralı sohbet belgesine bakar: `n - n0`, `pu` (sınırsız süresi), `pm` (kim fotoğraf ve ses atabilir). Üçünü de `sohbetHak` yazar. Mesaj kuralı okuma sınırına yakın, oraya yeni belge okutma. <!-- kod: firebase/firestore.rules | chatAfter().get('pu', 0) -->
- Uygulama alımı kendisi kapatmaz: önce sunucu doğrular, sonra iPhone'da site kapatır, Android'de sunucu onaylar. Yarım kalan alım uygulama açılınca işlenir. <!-- kod: src/js/39-premium-google-play-odemesi.js | async function playRestore( -->
- Deneme hesabı `users/{uid}/private/deneme {acik:true}`: açılış döneminde de ücretsiz üye gibi görür, deneme alımı (Apple sandbox, Google test) sadece onda geçer. Mağaza inceleme hesabı girince kendiliğinden olur. <!-- kod: functions/premium-odeme.js | async function denemeMi( -->
- Google yenilemeleri 30 dakikada bir sorulur (mektupAc içinden), Apple `appleBildirim`'e yazar.
- Uyumlu kişiler'de ücretsiz üyeye ad ve avatar sayfaya yazılmaz; ama listeyi telefon hesaplar, kodu kurcalayan bulabilir. <!-- kod: src/js/06-esles-itirafla-kaydirmali-eslesme.js | function uyumPuslu( -->
- Google, `purchases.products` gibi eski uçların bir kısmını 31 Ağustos 2027'de kapatıyor (developer.android.com, play-developer-apis-deprecations). Yazdan önce bakılacak.

Test: `tests/sunucu/premium-satis.cjs`, `tests/sunucu/premium-sure.cjs`, `tests/site/premium-satis.mjs`, `firebase/test/kurallar.test.mjs`
