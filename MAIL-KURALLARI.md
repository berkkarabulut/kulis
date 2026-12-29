# Kulis mail kuralları (sabit)

20 Aralık 2026'da Berk'in isteğiyle sabitlendi, aynı gece ekip toplantısıyla genişletildi: **Kulis'ten giden her mail bu kurallara uyar.**
Kuralların çoğu `functions/posta.js` içinde kod olarak kontrol edilir; kurala uymayan mail gönderilmez, hata verir.
Testler: `tests/sunucu/posta.cjs` ("Mail kuralları testi"), `tests/sunucu/hatirlat.cjs`, canlı IP testi `.github/workflows/kod-ip-test.yml`.

## Gönderen ve yol

1. Her mail tek bir yerden gider: `functions/posta.js` içindeki `postaGonder`. Başka yoldan mail atılmaz.
2. Gönderen her zaman **"Kulis" <Bildirim@kulistr.com>**, cevap adresi info@kulistr.com.
3. Yol Hostinger (info@kulistr.com hesabı, Bildirim@ onun takma adı). **Brevo yedeği sadece işlem maillerinde** (giriş kodu, giriş bağlantısı) devreye girer. Bildirim ve toplu mail Hostinger reddederse durur, Brevo'ya kaçmaz.
4. kulistr.com DNS'inde SPF, DKIM, DMARC açık kalır. DMARC raporları dmarc@kulistr.com'a (info@'nun takma adı) gelir. Google Postmaster'da şikâyet oranı izlenir (%0,3'ün altında kalmalı). Raporlar 2-3 hafta temiz gelirse DMARC `p=quarantine`'e çıkarılır; raporlara bakmadan asla `p=reject` yapılmaz.

## Tasarım

5. Bütün mailler tek şablondan çıkar (`posta.kalip`): koyu Kulis tasarımı (Berk sade beyaz tasarımı istemedi). Koyu renkler ters dönmesin diye color-scheme ve bgcolor; buton tablo hücresi (Outlook'ta da düzgün).
6. Her mailde gelen kutusu önizleme satırı olur; o da konu gibi sade yazılır.
7. Hem HTML hem düz yazı. Resim yok, takip pikseli yok. Mail 60 KB'ı geçmez.
8. Linkler sadece kulistr.com, Kulis'in sunucu fonksiyonları ve Google Play. Kısaltılmış link ve başka site yok.
9. Gövde yazısı 16px, alt yazı en az 13px. "Bir daha gönderme" linki ayrı satırda, parmakla basılacak büyüklükte.
10. Giriş kodu boşluksuz tek parça yazılır (basılı tutunca tamamı seçilir).
11. Metinlerde "düğme" yazılmaz (buton). Devrik ya da yapay cümle yok.

## Konu satırı

12. En fazla 80 karakter. Emoji yok (otomatik silinir), "!!!" yok (teke iner), BÜYÜK HARFLE bağırma yok ("KULİS" hariç).
13. Spam kelimeleri yok: bedava, ücretsiz, kazan, acele, son şans, tıkla, hemen al, indirim, kampanya, para kazan, garanti.
14. **Gizlilik:** bildirim maillerinin konusu ve önizlemesi sade: "Kulis'te yeni bildirimin var". Mesaj, yorum, beğeni gibi ayrıntı sadece mailin içinde. Kimin yazdığı ve ne yazdığı hiçbir mailde yazmaz.

## Mail türleri

15. **İşlem mailleri** (giriş kodu, giriş bağlantısı): kişinin kendi isteğiyle gider. Çıkış linki olmaz, "Auto-Submitted" başlığı olur. Ölü adrese de gider (kişi kendisi istedi).
    **Hesap kararı maili** (24 Aralık 2026, Berk'in onayıyla): hesabı süresiz kapatılana sebebi bir kez gider. Çıkış linki yoktur (kapatılacak abonelik yok), "Auto-Submitted" başlığı olur; Brevo'ya kaçmaz, ölü adrese gitmez. Konusu ve önizlemesi sade: "Kulis hesabınız hakkında". Kimin banladığı ve kimin şikâyet ettiği yazmaz. Süreli banda mail gitmez, sebep giriş ekranında yazar.
16. **Diğer bütün mailler**: tek tıkla çıkış linki ve List-Unsubscribe başlığı olur. Link tıklanınca önce "Emin misin?" sayfası açılır, kapatma POST ile olur (Outlook'un link tarayıcısı mailleri kendi kendine kapatamaz). Gmail/Yahoo'nun tek tık çıkışı doğrudan çalışır. mailto ile gelen çıkış istekleri de işlenir.
17. Bildirim maili: kişi başı günde en fazla 1, o an sitedeyse gitmez.
18. Kulis Saati daveti: **haftada 3 gün** (pazartesi, çarşamba, cuma 20:30). Üst üste 8 davete gelmeyene 2 hafta gitmez.
19. Hoş geldin serisi: profil açıldıktan 1 saat sonra 1 mail, 3. gün hâlâ itiraf yoksa 1 mail daha. Kadınlara gizliliği öne çıkaran metin.
20. Geri çağırma: 14 gündür girmeyene 1 mail, 30 gün sonra hâlâ girmediyse son 1 mail.
21. Android uygulaması maili: telefonundan tarayıcıyla girip uygulamayı kurmayana tek seferlik.
22. Kayıt hatırlatma kişi başı bir kez. Hesabını silene gitmez. Kod isteyip hiç girmeyene (adres doğrulanmamış) sadece büyük sağlayıcılara (Gmail, Hotmail, Outlook, Live, iCloud, Yahoo, Yandex) gider.
23. "Haber" mailleri (Kulis Saati, hoş geldin, geri çağırma, Android) birlikte kapatılır; mesaj ve eşleşme mailleri ayrı kapatılır.
24. Banlıya, doğrulanmamış adrese, ekip ve inceleme hesaplarına otomatik mail gitmez. Tek istisna hesap kararı maili (15. madde).

## Geri dönen mailler

25. info@ kutusu saatte bir okunur. Kesin hata (adres yok) bir kez, geçici hata üst üste 3 kez gelirse adres "ölü" işaretlenir; ölü adrese işlem maili dışında hiçbir şey gitmez. İşlenen raporlar "Kulis-Otomatik", DMARC raporları "DMARC" klasörüne taşınır.

## Miktar ve güvenlik

26. **Son 24 saatte** en fazla 900 mail (Hostinger 1000'e bakar, gece yarısı sıfırlanmaz). Otomatik ve toplu mailler en fazla 400. Üyelerin giriş kodu için ayrı pay durur, başka hiçbir mail onu harcayamaz (`functions/posta.js`, `kotaKur`).
27. Toplu mailler arka arkaya basılmaz: her mailden sonra 1 saniye beklenir, "Precedence: bulk" eklenir. Seri ve hatırlatma turları en fazla 40 kişi.
28. Giriş kodu: aynı adrese saatte en fazla 4, aynı IP'den saatte en fazla 10, bütün sitede saatlik sınır var ve **üye olanla olmayanın sınırı ayrıdır** (`functions/kod-sinir.js`): uydurma adresler üyelerin girişini kapatamaz. IP, istemcinin değiştiremediği son X-Forwarded-For değerinden alınır.
29. Giriş kodu kayıtları 15 gün sonra kendiliğinden silinir (Firestore TTL, alan `sil`).
30. Limit aşmak için mailler başka kutulara bölünmez. Satın alınmış ya da dışarıdan alınmış listeye mail atılmaz. Konuya "Re:/Fwd:" gibi hile konmaz.

## Yeni mail eklerken

31. `postaGonder` (ya da `mailGonder`) ile gönder, `tur` yaz, işlem maili değilse `kapat` linki ver, toplu ise `toplu: true` ver, önizleme için `on` yaz.
32. Yeni mail canlıya çıkmadan önce kendine deneme gönderilir; Gmail, Outlook ve Hotmail'de nereye düştüğüne bakılır.
