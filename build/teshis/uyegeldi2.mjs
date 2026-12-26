// Saat 10:30-13:40 arası: reklamdan gelenin 4 saniye kalma oranı ve yeni kurulumlar, gün gün. Sadece sayı.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore(), S = 36e5, tr = t => new Date(t + 3 * S), gun = t => tr(t).toISOString().slice(0, 10), saat = t => tr(t).getUTCHours() + tr(t).getUTCMinutes() / 60, simdi = Date.now();
for (let i = 7; i >= 0; i--) {
  const g = gun(simdi - i * 24 * S), t = (await db.collection(`istatistik/${g}/tekil`).get()).docs.map(d => { const j = d.id.lastIndexOf("_"); return { a: d.id.slice(0, j), c: d.id.slice(j + 1), s: d.get("ts") || 0 }; });
  const K = {}; t.forEach(x => (K[x.c] ||= {})[x.a] = x.s);
  const o = [];
  for (const [a, b] of [[8, 13.7], [0, 24]]) {
    const r = Object.values(K).filter(k => { const z = Object.keys(k).find(x => /^k_r/.test(x)); return z && saat(k[z]) >= a && saat(k[z]) < b; });
    o.push(`${a}-${b} reklam ${r.length} şehir ${r.filter(k => k.sehir).length} duvar ${r.filter(k => k.duvar).length} kayıt ${r.filter(k => k.kayitAc).length}`);
  }
  const ku = Object.values(K).filter(k => k.uygKurulum || k.iosKurulum).map(k => (k.uygKurulum ? "A" : "i") + tr(k.uygKurulum || k.iosKurulum).toISOString().slice(11, 16)).sort((x, y) => x.slice(1) < y.slice(1) ? -1 : 1);
  console.log("G", g, o.join(" || "), "\n   kurulum:", ku.join(" "));
}
