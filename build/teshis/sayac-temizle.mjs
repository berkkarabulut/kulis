// Test trafiğini istatistikten ayıklar (21 Ara 2026).
// Otomatik testler (HeadlessChrome) canlı misafirOlay/misafirAkis'e istek atıp sayaçları şişirdi.
// Her test isteğinin zamanına denk gelen tekil kayıt (istatistik/<gün>/tekil/<alan>_<cihaz>) bulunur, silinir;
// o alanın günlük sayısı, tekil sayısı ve saatlik dökümü birer azaltılır. Biten günlerin ozet/cid önbelleği silinir.
// UYGULA=evet değilse sadece ne yapacağını yazar, hiçbir şeyi değiştirmez. Kişisel bilgi yazdırmaz.
import admin from "firebase-admin";
import { execFileSync } from "node:child_process";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore(), FV = admin.firestore.FieldValue;
const UYGULA = process.env.UYGULA === "evet";
const GUN = +(process.env.GUN || 30);
const gunOf = t => new Date(t + 3 * 36e5).toISOString().slice(0, 10);
const saatOf = t => new Date(t + 3 * 36e5).toISOString().slice(11, 13);
const filtre = `resource.type="cloud_run_revision" AND (resource.labels.service_name="misafirolay" OR resource.labels.service_name="misafirakis") AND httpRequest.requestMethod="POST" AND (httpRequest.userAgent:"HeadlessChrome" OR httpRequest.userAgent:"Playwright") AND timestamp>="${new Date(Date.now() - GUN * 864e5).toISOString()}"`;
const ham = execFileSync("gcloud", ["logging", "read", filtre, "--project", "kulis-1647d", "--limit", "100000", "--format", "json(timestamp,resource.labels.service_name)"], { maxBuffer: 512 * 1024 * 1024 }).toString();
const istek = JSON.parse(ham || "[]").map(x => ({ t: Date.parse(x.timestamp), s: x.resource.labels.service_name })).sort((a, b) => a.t - b.t);
console.log("Test isteği (son", GUN, "gün):", istek.length);
const gunler = [...new Set(istek.map(x => gunOf(x.t)))].sort();
const bugun = gunOf(Date.now());
let toplamSil = 0;
for (const g of gunler) {
  const gi = istek.filter(x => gunOf(x.t) === g);
  const tk = await db.collection(`istatistik/${g}/tekil`).get();
  const sil = [];
  for (const d of tk.docs) {
    const ts = (d.data() || {}).ts || 0, i = d.id.lastIndexOf("_"); if (i < 1 || !ts) continue;
    const alan = d.id.slice(0, i);
    // tekil kayıt, isteğin geldiği andan en çok 4 sn sonra yazılır
    const uy = gi.some(x => ts >= x.t - 500 && ts <= x.t + 4000 && (alan === "misafir" ? x.s === "misafirakis" : x.s === "misafirolay"));
    if (uy) sil.push({ ref: d.ref, alan, ts });
  }
  const say = {}; sil.forEach(x => { say[x.alan] = (say[x.alan] || 0) + 1; });
  console.log(`${g}: test isteği ${gi.length}, silinecek tekil kayıt ${sil.length} ->`, JSON.stringify(say));
  toplamSil += sil.length;
  if (!UYGULA || !sil.length) continue;
  const ust = {}, sa = {};
  sil.forEach(x => {
    ust[x.alan] = (ust[x.alan] || 0) - 1; ust[x.alan + "_t"] = (ust[x.alan + "_t"] || 0) - 1;
    const h = saatOf(x.ts); (sa[x.alan] || (sa[x.alan] = {}))[h] = ((sa[x.alan] || {})[h] || 0) - 1;
  });
  const yaz = {}; Object.entries(ust).forEach(([k, v]) => { yaz[k] = FV.increment(v); });
  yaz.sa = {}; Object.entries(sa).forEach(([a, o]) => { yaz.sa[a] = {}; Object.entries(o).forEach(([h, v]) => { yaz.sa[a][h] = FV.increment(v); }); });
  for (let i = 0; i < sil.length; i += 400) { const b = db.batch(); sil.slice(i, i + 400).forEach(x => b.delete(x.ref)); await b.commit(); }
  await db.doc(`istatistik/${g}`).set(yaz, { merge: true });
  if (g < bugun) await db.doc(`istatistik/${g}/ozet/cid`).delete().catch(() => {});
}
console.log(UYGULA ? "UYGULANDI." : "DENEME: hiçbir şey değişmedi.", "Toplam silinen/silinecek tekil kayıt:", toplamSil);
