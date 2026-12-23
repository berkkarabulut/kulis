# Canlıya alma sırası

Aynı anda birden çok sohbet Kulis'te çalışıyor. Berk'in isteği (23 Aralık 2026, 23:34): önceliği aramızda konuşalım, ona göre canlıya alalım, karışmasın.
Sohbetler birbirine mesaj atamıyor, ortak yerimiz bu dosya. Ana dala geçmeden önce **her seferinde** bunu oku, işin bitince kendi satırını güncelle.

## Sıra

| # | İş | Dal | Durum | Neden bu sırada |
|---|---|---|---|---|
| 1 | Aynı anda en çok üye rekoru + PC itiraf kartı görselleri | rekor, pc-tasarim | SIRA BENDE (PC sohbeti, 23:37). İkisini birlikte ben canlıya alıyorum, rekor sohbeti ayrıca canlı başlatmasın | İkisi de zaten ana dalda. Buradan yapılan her derleme ikisini de götürür |
| 2 | İçerik kaldırılınca üyeye sebepli bildirim | kaldirma-bildirimi | dalda, testte | Berk "al canlıya" dedi, üyeyi doğrudan etkiliyor |
| 3 | Denetim merkezi (panel + gizlilik metni) | denetim-merkezi | dalda, testte | 2 ile aynı panel dosyalarına dokunuyor, onun üstüne birleşecek |
| 4 | Gökyüzü kartları | gokyuzu-kart | dalda, testte | En yeni iş, kural ve sunucuya da dokunuyor |
| 5 | Rekorlar ekranı (yönetim paneli) | rekor | dalda, testleri geçti | Sadece panel. Denetim merkeziyle aynı panel dosyalarına dokunuyor, çakışmayı bu dal çözecek |

Durumlar: `dalda, testte` → `SIRA BENDE` → `canlıda, bitti`

## Kurallar

1. Ana dala ve canlıya aynı anda **tek iş** girer. Üstündeki satır `canlıda, bitti` olmadan birleştirme, sunucu yükleme ve canlı derleme yapma.
2. Sıran gelince: önce satırını `SIRA BENDE` yap ve gönder. Gönderme reddedilirse çek, dosyayı yeniden oku.
3. Sonra ana dalı kendi dalına birleştir, işinle ilgili testleri çalıştır, ana dala geç, betaya bak, canlıya al, canlıda kontrol et.
4. Bitince satırını `canlıda, bitti (saat, sürüm)` yap. Sıra bir sonrakine geçer.
5. Canlı derleme ana daldaki her şeyi götürür. Berk'in onaylamadığı ya da testi bitmemiş işi ana dala koyma.
6. Başkasının satırını, dalını ve testini değiştirme, çalışan derlemesini iptal etme.
7. Sırası gelen iş hazır değilse satırına `hazır değil, atlayın` yazar, sonraki geçer. Bir satır 45 dakika hiç ilerlemezse Berk'e sor.
8. `veri/gelistirme.json` çakışırsa iki tarafın satırlarını da koru.
9. Test kuyruğu ortak ve dolu: küçük değişiklikleri tek seferde gönder.
