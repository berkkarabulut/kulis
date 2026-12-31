# Günlük kaydırmalı postlar (Berk, 28 Aralık 2026)

Günde 1 post, saat 19:30, 7 kare, 1080x1350, Instagram ve Facebook. Son kare Kulis'e bağlanır.

| Gün | Post | Eşya |
|---|---|---|
| 29 Ara | Hangi kapının arkasındasın? | kapı askısı |
| 30 Ara | Mesajların Türkçesi | mesaj balonu ve büyüteç |
| 31 Ara | Bu gece camı kırmayın | acil durum dolabı |
| 1 Oca | Dün gece ne oldu? | etiketli poşet |

Yapım: `doku.py d` dokular, `kur.py A0 22` sahne, `doku.py u A0 A1 ...` üst yazı ve son kare (`/tmp/h/p`). Harf post, rakam kare. Yeni post aynı eşyayı kullanmaz.

## Meta'da resim sırası

Klasörden 7 resim birden seçilince Meta sırayı karıştırıyor (28 Aralık'ta son kare başa geçti, ortadakiler de karıştı). Planlamadan önce her postta sıraya bakılır. Tarayıcıdaki tek hamlelik sürükleme güvenilir değil. İşe yarayan: listedeki `[draggable=true][data-key]` satırına sayfa içinden dragstart, ara adımlarla dragenter/dragover, drop ve dragend göndermek. Kareler 7'den 1'e doğru sırayla başa alınır, sonra resimler büyütülüp kontrol edilir.
