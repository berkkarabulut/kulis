# Kulis sohbet kuralları (kalite standardı)

20 Aralık 2026'da Berk'in isteğiyle sabitlendi: **Kulis'te sohbet WhatsApp ve Telegram kadar akıcı olmalı, onlarla birebir aynı hissettirmeli.**
Sohbete dokunan her değişiklik (mesaj listesi, sohbet ekranı, gönderme, bildirim, oyun, ek, arama) bu kurallara göre yapılır ve test edilir.
Bir kural bozuluyorsa değişiklik canlıya çıkmaz. Yeni bir şey eklerken "WhatsApp'ta/Telegram'da bu nasıl çalışıyor?" diye bakılır, öyle yapılır.

## 1. Hiçbir mesaj kaybolmaz

1. Gönder'e basılan her mesaj ya karşıya ulaşır ya da ekranda **"Gönderilemedi · Tekrar dene · Sil"** olarak kalır. Sessizce kaybolan mesaj olmaz.
2. Art arda hızlı yazılan mesajların hepsi gider, yazıldığı sırayla gider, hiçbiri iki kez gitmez (`src/kulis-db.js` mesaj kuyruğu; sunucunun 1 sn hız sınırına takılan mesaj sırada bekler, gerekirse tekrar denenir).
3. Bağlantı yokken yazılan mesajlar ekranda saat simgesiyle görünür, bağlantı gelince kendiliğinden gider.
4. Sayfa ya da uygulama kapanırsa sırada bekleyen mesaj cihazda saklanır, açılınca geri gelir.
5. Kullanıcıların sohbet geçmişi buluttan asla silinmez.

## 1b. Hız (telefon hızında ölçülür: işlemci 4 kat yavaşlatılmış, 600 mesajlık sohbet)

- Sohbet son 50 mesajla açılır, son mesaj 1,5 sn içinde ekranda (cihazdaki kopyadan ikinci açılış 1 sn). Ekranda aynı anda en fazla ~60 mesaj çizilir.
- Yukarı kaydırınca 50'şer eski mesaj gelir, okunan yer kaymaz, en başa kadar inilebilir.
- Yazarken her harf ekrana 100 ms içinde düşer, karşıdan mesaj yağarken bile. Gelen değişiklik yazmayı kesmez.
- Bir değişiklikte ekranın yeniden hesaplanması 120 ms altında.
- Sohbet açıkken başka pencere (ana ekrana ekle vb.) araya girmez; sohbetten çıkınca gösterilir.

## 2. Mesajın durumu her an belli

6. Saat simgesi: daha sunucuya ulaşmadı. ✓: ulaştı. Mavi ✓✓: karşı taraf gördü.
7. Durum işareti mesajın saatinin yanında durur, balonun boyunu değiştirmez.

## 3. Anında ve akıcı

8. Gönder'e basınca mesaj **anında** ekranda olur, sunucu beklenmez.
9. Gönderince klavye kapanmaz, yazı kutusu boşalır, liste en alta iner.
10. Yazı kutusuna gönderilen yazı geri gelmez (iPhone klavyesinin öneri/düzeltme geri yazması dahil).
11. Gelen mesaj, "yazıyor…", çevrimiçi değişince ekran baştan çizilmez; yazı kutusu, odak ve okunan yer korunur.
12. Yukarıda eski mesaj okurken yeni mesaj ya da fotoğraf gelince ekran kaymaz; altta "aşağı in" butonu ve yeni mesaj sayısı çıkar.
13. Fotoğraf, GIF, ses yüklenirken yer önceden ayrılır, balon zıplamaz.

## 4. Sohbeti açınca eksik yok

14. Sohbet açılınca son mesajlar eksiksiz görünür. Liste önce cihazdaki kopyadan gelir, sunucu 3 sn'de cevap vermezse bağlantı kendiliğinden tazelenir.
15. Uygulamaya ya da sekmeye geri dönünce bağlantı beklenmeden tazelenir, yeni mesajlar hemen gelir.
16. Sohbetin içindeyken o sohbetten bildirim gelmez.

## 5. Taslak

17. Yazıp göndermediğin mesaj o cihazda taslak olarak kalır, listede "Taslak: …" görünür.
18. Gönderilen mesaj taslakta kalmaz.

## Test

Sohbete dokunan her değişiklik en az şu testlerden geçer (hepsi gerçek güvenlik kurallarıyla, Firebase emülatöründe ya da demo kipinde, iPhone, dar Android ve bilgisayar ekranında):

- `tests/site/sohbet-hiz.mjs`: hız şartları (yukarıdaki 1b).
- `tests/site/mesaj-kuyrugu.mjs`: art arda mesaj, bağlantı kopukken mesaj, gidemeyen mesaj (Tekrar dene / Sil), sayfa kapanınca kaybolmama, klavye geri yazma, taslak, kapalıyken gelen mesajların eksiksiz görünmesi.
- `tests/site/whatsapp.mjs`: liste (saat, okunmamış sayısı, tik, yazıyor, taslak), sohbet (tikler, okunmamış ayracı, aşağı in, alıntı, bağlantı, emoji).
- `tests/site/sohbet-kayma.mjs`: fotoğraf/GIF gelince ekranın kare kare kaymaması.
- `tests/site/sohbet-ekleri.mjs`, `sohbet-oyun.mjs`, `mesaj-istekleri.mjs`: ekler, oyunlar, istekler.

Yeni bir sohbet özelliği eklenince bu listeye testi de eklenir.
