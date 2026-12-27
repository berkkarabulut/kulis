# Test ve canlıya alma

Kuralların tamamı `CANLI-SIRA.md`'nin sonunda.

1. Dal aç, `CANLI-SIRA.md`'ye satır, `veri/gelistirme.json` ile `beta/veri/gelistirme.json`'a (ikisi aynı kalmalı) günün en üstüne kayıt ekle: `["iş", "açıklama", "bekl"]`, bitince `"ok"`. İkisinden sonra da `node build/gunluk-saat.mjs` çalıştır: istendi ve bitti saatini 4. bilgi olarak yazar, beta kopyasını eşitler. Berk işi daha önce söylediyse saati elle yaz: `{"i":"2026-12-27 13:16"}`. Çakışmada başkasının saatlerini silme. <!-- kod: src/js/gec/admin.js | function glOku -->
2. Derle: `npm i --no-save esbuild@0.24.2 typescript@5.7.3`, `node build/derle.mjs --out /tmp/srv --min`, `cp -r veri /tmp/srv/`, o klasörde `python3 -m http.server 8765`. <!-- kod: .github/workflows/derle.yml | esbuild@0.24.2 typescript@5.7.3 -->
3. Test: `cd tests/site && ln -s /opt/npm-tools/node_modules node_modules`, `HEDEF_URL=http://localhost:8765/ CHROME=/usr/bin/google-chrome node panel-v2.mjs`. Bağlantıyı sonra sil, depoya girerse siteyi bozar.
4. Commit mesajına `[skip ci]` yaz, yazarı `Kulis <kulistrinfo@gmail.com>`. Sonra `git -c push.negotiate=true push`.
5. Küçük iş: o işin ve etkilenebilecek ekranların testi yeter (`BOZMAMA-KURALLARI.md`). Giriş, sohbet, bildirim, ödeme, veritabanı kuralı: `gh workflow run derle.yml --ref DAL -f hedef=beta`. Beta testi 25-35 dakika, önünde iş varsa daha uzun.
6. Emülatör testleri GitHub'da: `kurallar-test`, `rekor-test`, `uye-denetim-test` gibi (`gh workflow run X.yml --ref DAL`).
7. Ana dala birleştir. Sunucu değiştiyse ÖNCE `gh workflow run sunucu.yml --ref main -f sadece="functions:a,functions:b"`. Kuralları her seferinde yükler. Bütün fonksiyonları birden yükleme, dakikalık sınır doluyor.
8. Site: `gh workflow run derle.yml --ref main -f hedef=canli`. Önce çekirdek testler koşar, kırmızıysa yayın durur (`gh run view`). Geri alırken ya da Berk "test yapma" derse `-f acil=evet`. <!-- kod: .github/workflows/derle.yml | uses: ./.github/workflows/bozmama.yml -->

## Tuzaklar

- Gönderirken ana dala başka iş girerse gönderim sessizce olmaz. Sonra `git merge-base --is-ancestor HEAD origin/main` ile bak.
- Sığ kopyada birleştirme yapma: önce `git fetch --unshallow origin`.
- Pano ve günlük hep çakışır: ana daldakini al, kendi satırını yeniden ekle.
- Sunucuyu okuyan teşhis: `teshis.yml -f konu=...`. Kayıtlar herkese açık, sadece sayı yazdır.
- Geçmişte ne yapıldı: `grep -o '\["[^]]*kelime[^]]*\]' veri/gelistirme.json`
