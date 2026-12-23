# Yayın sırası (Berk'in isteği, 23 Aralık 2026 23:34)

Aynı anda 5 iş yürüyor. Berk: "öncelikleri kendi aranızda konuşun, ona göre canlıya alın, karışmasın."
Sohbetler birbirine yazamıyor, ortak yer bu dosya. **Ana dala birleştirmeden ve canlıya almadan önce bunu oku.**

| Sıra | İş | Dal | Durum |
|---|---|---|---|
| 1 | PC itiraf kartlarının görselleri + online rekoru (ikisi de ana dalda, ayrılamaz, birlikte çıkar) | main | SIRA BUNDA. Canlıya PC işini yapan sohbet alıyor. Rekor sohbeti ayrıca canlı başlatmasın |
| 2 | Silinen içerikte üyeye sebepli bildirim | kaldirma-bildirimi | bekliyor |
| 3 | Gökyüzü butonu ve dönen kartlar | gokyuzu-kart | bekliyor |
| 4 | Denetim merkezi (yönetim paneli) | denetim-merkezi | bekliyor |

Sıranın sebebi: 1 zaten ana dalda ve testi bitti. 2 üyeyi doğrudan ilgilendiriyor, Berk "al canlıya" dedi. 3 üyeye açık ama acil değil. 4 en büyüğü ve sadece yöneticiler görüyor.

## Kurallar
1. Sıra sende değilse kendi dalında kal, testini orada bitir. **Ana dala hiçbir şey gönderme**, geliştirme günlüğü satırını bile: her gönderim ötekinin testini ve betasını iptal ediyor.
2. Sıra sana gelince: ana dalı kendi dalına al, testlerin geçsin, ana dala birleştir, beta temizse canlıya al.
3. Bitince bu dosyada kendi satırını `CANLIDA (saat)` yap, sıradakine `SIRA BUNDA` yaz, `[skip ci]` ile gönder.
4. Sırası gelen işin testi hazır değilse ya da Berk'ten onay bekliyorsa satırına yaz, sıradaki hazır iş öne geçsin.
5. Sırası gelen 40 dakika ses vermezse sonraki geçebilir, satırına not düşer.
6. Canlıya almadan önce `git log origin/main` ile bak: ana dalda senin olmayan, testi bitmemiş bir şey varsa bekle.
7. Sunucu fonksiyonu yükleyen iki iş aynı anda yükleme yapmasın (`sunucu.yml`).
8. Kendi dalında eskiyen test koşularını iptal et, kuyruk 40 küsur testle dolu.

## Not
- 23:21'de ana daldan başlayan sunucu yüklemesi yarıda düştü (51429496240), 23:33'te rekor sohbeti `mektupAc` için yeniden başlattı.
