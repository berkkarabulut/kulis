// Astrolog sayıları (21 Ara 2026): gün gün gelen soru, ek soru, cevaplanan, bekleyen, ortalama cevap süresi. Sadece sayı yazar.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore();
const ms = x => x && x.toMillis ? x.toMillis() : 0;
const gun = t => new Date(t + 3 * 36e5).toISOString().slice(0, 10);
const l = (await db.collection("astroArsiv").get()).docs.map(d => d.data());
const G = {};
const g = k => G[k] || (G[k] = { soru: 0, ek: 0, cevap: 0, ekCevap: 0, sure: [], kadin: 0, erkek: 0, konu: {} });
for (const x of l) {
  const t = ms(x.ts); if (!t) continue;
  const o = g(gun(t)); o.soru++; if (x.g === "Kadın") o.kadin++; else if (x.g === "Erkek") o.erkek++;
  if (x.konu) o.konu[x.konu] = (o.konu[x.konu] || 0) + 1;
  if (x.ek && ms(x.ek.ts)) g(gun(ms(x.ek.ts))).ek++;
  if (x.cevap && ms(x.cevap.ts)) { const c = g(gun(ms(x.cevap.ts))); c.cevap++; c.sure.push((ms(x.cevap.ts) - t) / 6e4); }
  if (x.ekCevap && ms(x.ekCevap.ts)) g(gun(ms(x.ekCevap.ts))).ekCevap++;
}
const bek = (await db.collection("astro").where("durum", "==", "bekl").get()).size;
console.log("toplam soru (arşiv):", l.length, "| şu an bekleyen:", bek);
for (const k of Object.keys(G).sort().slice(-10)) {
  const o = G[k], s = o.sure.sort((a, b) => a - b), med = s.length ? Math.round(s[Math.floor(s.length / 2)]) : null;
  console.log("GUN", k, JSON.stringify({ soru: o.soru, ek: o.ek, cevap: o.cevap, ekCevap: o.ekCevap, kadin: o.kadin, erkek: o.erkek, ortaSureDk: med, konu: o.konu }));
}
