# Kulis: önce burayı oku

**Her güncellemede önce `BOZMAMA-KURALLARI.md` okunur ve uygulanır.** Bir şeyi yaparken başka şey bozulmaz. Küçük iş, acele iş fark etmez.

**Bildiğimiz şeyi koddan tekrar çıkarma.** Soru ya da iş gelince sıra şu:

1. Aşağıdan konunun dosyasını aç ya da ara: `grep -rin "kelime" bilgi/`
2. Cevap orada yazıyorsa oradan söyle. Koda ve eski sohbetlere girme.
3. Yoksa `grep -i "kelime" bilgi/harita.md` ile dosyayı bul, önce başındaki açıklamayı oku (`head -c 2500`). Büyük dosyayı baştan sona açma.
4. Koddan öğrendiğini aynı işte ilgili nota tek satır ekle, sonuna dayandığı yeri yaz: `<!-- kod: dosya | kodda geçen metin -->`
5. Bir davranışı değiştiren iş, notunu da aynı gönderimde değiştirir. `node build/bilgi.mjs` eskiyen notları söyler. `bilgi/ESKIYEN.md` varsa oradakilere güvenme, koddan doğrula.

| Soru | Dosya |
|---|---|
| Panelde bu sayı ne, kim online sayılıyor, şikâyeti kapatınca ne gider | `bilgi/panel.md` |
| Premium: paketler, sınırlar, satın alma, satışı açma | `bilgi/premium.md` |
| Üye ne yapabilir: itiraf, eşleşme, mesaj, perde, ayarlar | `bilgi/uyeler.md` |
| Hangi bildirim ya da mail ne zaman, kime gider | `bilgi/bildirim-mail.md` |
| Nasıl test edilir, canlıya nasıl alınır, bilinen tuzaklar | `bilgi/canliya-alma.md` |
| Hangi iş hangi dosyada (koddan üretilir, sadece ara) | `bilgi/harita.md` |
| Sunucudaki işler ve saatleri (koddan üretilir) | `bilgi/sunucu-isleri.md` |
| Panelin ekranları (koddan üretilir) | `bilgi/panel-ekranlari.md` |
| Güncelleme başka şeyi bozmasın: yayından önce, sonra | `BOZMAMA-KURALLARI.md` |
| **Reels, hikâye, post ya da site bildirimi planlandı, değişti, iptal oldu: panelin Paylaşım takvimine de girer** | `bilgi/panel.md`, "Paylaşım takvimi" |
| Giriş ve kayıt kuralları | `GIRIS-KURALLARI.md` |
| Sohbet kuralları | `SOHBET-KURALLARI.md` |
| Mail kuralları | `MAIL-KURALLARI.md` |
| Şu an kim neye dokunuyor | `CANLI-SIRA.md` |

**İtiraf, takma ad, sıra ya da gün sorulursa siteye girme:** gizli depo `kulis-kayit`, kuralları kendi `CLAUDE.md`'sinde. Resmi yazıda istenen dosya da oradan çıkar.

Bu depo herkese açık: notlara şifre, anahtar, üye bilgisi, gerçek ad ve kötüye kullanılabilecek güvenlik sınırı yazılmaz.
