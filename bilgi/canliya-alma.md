# Test ve canlıya alma

Kuralların tamamı `CANLI-SIRA.md`'nin sonunda.

1. Dal aç, `CANLI-SIRA.md`'ye satır, `veri/gelistirme.json` ile `beta/veri/gelistirme.json`'a (ikisi aynı kalmalı) günün en üstüne kayıt ekle: `["iş", "açıklama", "bekl"]`, bitince `"ok"`. İkisinden sonra da `node build/gunluk-saat.mjs` çalıştır: istendi ve bitti saatini 4. bilgi olarak yazar, beta kopyasını eşitler. Berk işi daha önce söylediyse saati elle yaz: `{"i":"2026-12-27 13:16"}`. Çakışmada başkasının saatlerini silme. <!-- kod: src/js/gec/admin.js | function glOku -->
2. Derle: `npm i --no-save esbuild@0.24.2 typescript@5.7.3`, `node build/derle.mjs --out /tmp/srv --min`, `cp -r veri /tmp/srv/`, o klasörde `python3 -m http.server 8765`. <!-- kod: .github/workflows/derle.yml | esbuild@0.24.2 typescript@5.7.3 -->
3. Test: `cd tests/site && ln -s /opt/npm-tools/node_modules node_modules`, `HEDEF_URL=http://localhost:8765/ CHROME=/usr/bin/google-chrome node panel-v2.mjs`. Bağlantıyı sonra sil, depoya girerse siteyi bozar.
4. Commit mesajına `[skip ci]` yaz, yazarı `Kulis <kulistrinfo@gmail.com>`. Sonra `git -c push.negotiate=true push`.
5. Küçük iş: o işin ve etkilenebilecek ekranların testi yeter (`BOZMAMA-KURALLARI.md`). Giriş, sohbet, bildirim, ödeme, veritabanı kuralı: `gh workflow run derle.yml --ref DAL -f hedef=beta`. 15 ayrı beta var, boş olanı kendiliğinden seçilir, işler birbirini beklemez, 12-15 dakika sürer. Site adresine konmaz, GitHub'ın makinesinde açılır. Dal `functions/`, `firebase/` ya da `src/kulis-db.js`'e dokunuyorsa canlı kilidinin 12 testi de aynı anda koşar (`Kilit / ...`), kendiliğinden. Hepsi yeşil olmadan sunucu yüklenmez, ana dala birleştirilmez. Yeni test `beta.yml`'deki gruplardan birine eklenir. Eski dalda `beta.yml` yoksa önce ana dalı birleştir. Telefon paketi testleri kulistr.com/beta'yı kullanır, onu güncellemek için `-f hedef=beta-adres`. <!-- kod: .github/workflows/derle.yml | derle-beta-${{ needs.numara.outputs.no }} --> <!-- kod: .github/workflows/beta.yml | YENİ TEST BURAYA EKLENİR --> <!-- kod: .github/workflows/derle.yml | needs.numara.outputs.kilit == '1' -->
6. Emülatör testleri GitHub'da: `kurallar-test`, `rekor-test`, `uye-denetim-test` gibi (`gh workflow run X.yml --ref DAL`).
7. Ana dala birleştir. Sunucu değiştiyse ÖNCE `gh workflow run sunucu.yml --ref main -f sadece="functions:a,functions:b"`. Kuralları her seferinde yükler. Bütün fonksiyonları birden yükleme, dakikalık sınır doluyor.
8. Site: `gh workflow run derle.yml --ref main -f hedef=canli`. Önce çekirdek testler koşar, kırmızıysa yayın durur (`gh run view`). Geri alırken ya da Berk "test yapma" derse `-f acil=evet`. <!-- kod: .github/workflows/derle.yml | uses: ./.github/workflows/bozmama.yml -->

## GitHub çökerse: yedek site

- Sitenin kopyası Google'da hazır durur: `https://kulis-yedek.web.app`. Haftada bir, pazartesi 04:17'de kendiliğinden güncellenir. Adres yedeğe çevrilmeden önce ya da istenince elle: `gh workflow run yedek-site.yml --ref main`. Son 5 yayını tutar, Google aramasına kapalıdır. <!-- kod: .github/workflows/yedek-site.yml | cron: "17 1 * * 1" -->
- kulistr.com GitHub'da durur, uygulamalar da orayı açar. GitHub giderse alan adı Hostinger'dan yedeğe çevrilir, önce Firebase'de alan adı eklenir. Yayılması 4 saati bulabilir.

## Tuzaklar

- Gönderirken ana dala başka iş girerse gönderim sessizce olmaz. Sonra `git merge-base --is-ancestor HEAD origin/main` ile bak.
- Sığ kopyada birleştirme yapma: önce `git fetch --unshallow origin`.
- Pano ve günlük hep çakışır: ana daldakini al, kendi satırını yeniden ekle.
- 1-3 Ocak 2027 arası yılbaşı perdesi, 1 Ocak'ta da sahte üyelerin doğum günü ekranı testin ekranını örter. Beta ve yayın kilidi `perde-yok.mjs` ile koşar; testi elle koşarken de `node --import ./perde-yok.mjs TEST.mjs` yaz. <!-- kod: tests/site/perde-yok.mjs | yy-2027 -->
- Testte Google kapalı, yazılar makinenin kendi yazı tipiyle çizilir ve GitHub'da daha geniş çıkar. Boy ölçen test önce `tests/site/yazi/` içindeki Figtree'yi yükler. <!-- kod: tests/site/akis-sira.mjs | async function yaziTipi -->
- Sunucuyu okuyan teşhis: `teshis.yml -f konu=...`. Kayıtlar herkese açık, sadece sayı yazdır.
- Geçmişte ne yapıldı: `grep -o '\["[^]]*kelime[^]]*\]' veri/gelistirme.json`
- Veritabanı kuralı istek başına en fazla 10 belge okuyabilir. Aşılınca istek rastgele, ara sıra reddedilir; aynı belge için `exists` ve `get` ayrı sayılabiliyor. Kurala okuma ekleyen iş `kurallar.test.mjs` içindeki "Okuma sınırı" denemelerini geçmeli. <!-- kod: firebase/test/kurallar.test.mjs | Okuma sınırı -->
- `set({ l: {} }, { merge: true })` dolu bir haritayı boşaltır. Belge yoksa `create` kullan.
- Ana dala `functions/` ya da `firebase/` değiştiren bir şey gönderirken commit mesajına `[skip ci]` yaz. Yazılmazsa `sunucu.yml` kendiliğinden bütün fonksiyonları birden yükler ve Google sınırına takılır (31 Aralık 08:06, 60 kadar fonksiyon). Takılan fonksiyon bir önceki sürümle çalışmayı sürdürür; hangisi takılmış: `teshis.yml -f konu=fonksiyon`. <!-- kod: .github/workflows/sunucu.yml | "functions/**" -->
