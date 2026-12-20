# Kulis mail kuralları (sabit)

20 Aralık 2026'da Berk'in isteğiyle sabitlendi: **spam'e düşmemek için Kulis'ten giden her mail bu kurallara uyar.**
Kuralların çoğu `functions/posta.js` içinde kod olarak kontrol edilir; kurala uymayan mail gönderilmez, hata verir.
Testi: `tests/sunucu/posta.cjs` (GitHub'da "Mail kuralları testi").

## Gönderen ve yol

1. Her mail tek bir yerden gider: `functions/posta.js` içindeki `postaGonder`. Başka yoldan (doğrudan Brevo, Firebase'in kendi maili vb.) mail atılmaz.
2. Gönderen her zaman aynı: **"Kulis" <Bildirim@kulistr.com>**. Cevap adresi (Reply-To): info@kulistr.com. Biri cevap yazarsa info@'ya düşer.
3. Yol: Hostinger (smtp.hostinger.com, info@kulistr.com hesabı, Bildirim@ onun takma adı). Hostinger hata verirse aynı mail Brevo'dan gider, giriş kodu asla takılmaz.
4. kulistr.com DNS'inde SPF, DKIM ve DMARC açık kalır. DNS'e dokunan her değişiklikten sonra Hostinger > E-postalar > Domain ayarları'nda üçü de yeşil mi bakılır.

## Her mailde

5. Hem HTML hem düz yazı (text) hali olur. Sadece HTML mail gitmez.
6. Mailde resim olmaz, sadece yazı ve tek bir buton. Mail 60 KB'ı geçmez.
7. Linkler sadece kulistr.com, Kulis'in kendi sunucu fonksiyonları ve Google Play'e gider. Kısaltılmış link (bit.ly vb.) ve başka site yok.
8. Mailin altında "Kulis · kulistr.com" ve neden bu maili aldığı yazar.

## Konu satırı

9. En fazla 80 karakter.
10. Emoji yok (otomatik silinir), "!!!" yok (teke iner).
11. BÜYÜK HARFLE bağırma yok (4+ harflik tamamı büyük kelime; "KULİS" hariç).
12. Spam kelimeleri yok: bedava, ücretsiz, kazan, acele, son şans, tıkla, hemen al, indirim, kampanya, para kazan, garanti.

## Mail türleri

13. **İşlem mailleri** (giriş kodu, giriş bağlantısı): kişinin kendi isteğiyle gider. "Bir daha gönderme" linki olmaz, "Auto-Submitted" başlığı olur.
14. **Bildirim, duyuru, Kulis Saati, hatırlatma**: her birinde tek tıkla "bir daha gönderme" linki ve List-Unsubscribe başlığı (Gmail ve Yahoo bunu istiyor) olur. Kapatan kişiye bir daha gitmez.
15. Kişi başı günde en fazla 1 bildirim maili. Telefon bildirimi alan ya da şu an sitede olan kişiye bildirim maili gitmez.
16. Kayıt hatırlatması kişi başı bir kez gider.

## Miktar

17. Günde en fazla 900 mail (Hostinger sınırı 1000). Otomatik ve toplu mailler (Kulis Saati, hatırlatma, herkese duyuru) en fazla 400 harcar; giriş kodları için her gün yer kalır.
18. Toplu mailler arka arkaya basılmaz: her mailden sonra 1 saniye beklenir ve "Precedence: bulk" başlığı eklenir. Hatırlatma bir turda en fazla 40 kişiye gider.
19. Banlı kişiye, doğrulanmamış adrese ve ekip/inceleme hesaplarına otomatik mail gitmez.

## Yeni mail eklerken

20. `postaGonder` ile gönder, `tur` yaz, bildirim türüyse `kapat` linki ver, toplu ise `toplu: true` ver.
21. Yeni mail canlıya çıkmadan önce kendine deneme gönderilir; Gmail, Outlook ve Hotmail'de gelen kutusuna düştüğüne bakılır.
