// Sohbet penceresi: yeni mesaj gelince eskiler ekrandan düşmüyor, kopukluktan sonra konuşmada delik kalmıyor (22 Aralık 2026).
// kulis-db.js'teki pencereDusen işlevini 4.000 rastgele konuşmada dener: art arda mesaj, toplu mesaj, cihaz kopyasına düşme, uzun kopukluk.
import { readFileSync } from "node:fs";
const k = readFileSync(new URL("../../src/kulis-db.js", import.meta.url), "utf8"), i = k.indexOf("function pencereDusen("), f = new Function(k.slice(i, k.indexOf("\n}\n", i) + 2) + "; return pencereDusen")();
let tohum = 7; const r = m => (tohum = (tohum * 1103515245 + 12345) % 2147483648) % m; let delik = 0, dusme = 0, kontrol = 0, korunan = 0;
for (let t = 0; t < 4000; t++) {
  const n = 10, S = Array.from({ length: 5 + r(30) }, (_, i) => ({ id: "m" + i, ts: i * 10 })); let taban = [], once = null, ilk = 0;
  for (let a = 0; a < 40; a++) {
    const x = r(100), ekle = x < 60 ? 1 : x < 80 ? r(6) : x < 90 ? r(40) : 0; for (let j = 0; j < ekle; j++) S.push({ id: "m" + S.length, ts: S.length * 10 });
    const sunucu = r(100) >= 25, son = sunucu ? S.slice(-n) : S.slice(0, Math.max(1, S.length - r(4))).slice(-n), d = f(taban, son, n, sunucu), L = d.concat(son); if (sunucu) taban = L; kontrol++;
    const bas = S.findIndex(m => m.id === L[0].id); if (L.some((m, q) => S[bas + q].id !== m.id)) delik++;
    if (sunucu) { const yeni = once === null ? 0 : S.length - once; if (once !== null && yeni < n && S.length - L.length > ilk) dusme++; if (d.length) korunan++; once = S.length; ilk = S.length - L.length }
  }
}
const ok = !delik && !dusme && korunan > 1000; console.log(`${ok ? "✅" : "❌"} ${kontrol} ekran: ${delik} delik, ${dusme} haksız düşme, ${korunan} kez eski mesaj korundu`); process.exit(ok ? 0 : 1);
