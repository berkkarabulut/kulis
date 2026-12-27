// Geliştirme günlüğüne saat yazar. Günlüğe iş ekleyince ve durumunu değiştirince çalıştır: node build/gunluk-saat.mjs
// 4. bilgi: {i:"2026-12-27 13:16", b:"2026-12-27 13:40"} (i istendi, b bitti ya da vazgeçildi). Sadece eksik olanı şu anki saatle doldurur,
// yazılmış saate dokunmaz. Berk işi daha önce söylediyse i'yi elle yaz. Eski günler tahminle doldurulmaz: sadece bugün ve dünün işleri.
// b:"" bitiş saati bilinmiyor demek, doldurulmaz.
// Sonra veri/gelistirme.json'u beta/veri/ altına kopyalar (ikisi aynı kalmalı).
import fs from "node:fs";
const Y = "veri/gelistirme.json", tr = t => new Date(t + 3 * 36e5).toISOString().slice(0, 16).replace("T", " ");
const simdi = tr(Date.now()), dun = tr(Date.now() - 864e5).slice(0, 10), d = JSON.parse(fs.readFileSync(Y, "utf8")), yeni = [];
for (const g of d.gunler) for (const m of g.m) {
  if (m.length < 3 || m.length > 4 || (m[3] && (typeof m[3] !== "object" || Array.isArray(m[3])))) { console.error("Kayıt bozuk: " + g.g + " " + m[0]); process.exit(1) }
  const x = m[3] || {}, once = JSON.stringify(x), yakin = g.g >= dun;
  if (m[2] === "bekl") { delete x.b; if (!x.i && yakin) x.i = simdi } else if (!("b" in x) && (yakin || x.i)) x.b = simdi;
  if (JSON.stringify(x) !== once) { yeni.push(m[0].slice(0, 70) + " " + JSON.stringify(x)); m[3] = x }
}
if (yeni.length) { d.guncel = simdi.slice(0, 10); fs.writeFileSync(Y, JSON.stringify(d)) }
fs.copyFileSync(Y, "beta/" + Y);
console.log(yeni.length ? yeni.join("\n") : "Eksik saat yok");
