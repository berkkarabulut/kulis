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
const filtre = `resource.type="cloud_run_revision" AND (resource.labels.service_name="misafirolay" OR resource.labels.service_name="misafirakis") AND httpRequest.requestMethod="POST" AND timestamp>="${new Date(Date.now() - GUN * 864e5).toISOString()}"`;
const ham = execFileSync("gcloud", ["logging", "read", filtre, "--project", "kulis-1647d", "--limit", "300000", "--format", "json(timestamp,resource.labels.service_name,httpRequest.remoteIp,httpRequest.userAgent)"], { maxBuffer: 1024 * 1024 * 1024 }).toString();
const hepsi = JSON.parse(ham || "[]").map(x => ({ t: Date.parse(x.timestamp), s: x.resource.labels.service_name, ip: (x.httpRequest || {}).remoteIp || "", ua: (x.httpRequest || {}).userAgent || "" }));
// Test makinesi: HeadlessChrome/Playwright/curl gönderen her IP. Testler telefon taklidi yaparken (iPhone/Android kimliği) de aynı makineden gelir.
const testIp = new Set(hepsi.filter(x => /HeadlessChrome|Playwright|curl\//i.test(x.ua)).map(x => x.ip).filter(Boolean));
const istek = hepsi.filter(x => testIp.has(x.ip) || /HeadlessChrome|Playwright|curl\//i.test(x.ua)).sort((a, b) => a.t - b.t);
console.log("Tüm istek:", hepsi.length, "| test makinesi IP:", testIp.size, "| test isteği (son", GUN, "gün):", istek.length);
const gunler = [...new Set(istek.map(x => gunOf(x.t)))].sort();
const bugun = gunOf(Date.now());
let toplamSil = 0;
for (const g of gunler) {
  const gi = istek.filter(x => gunOf(x.t) === g);
  const tk = await db.collection(`istatistik/${g}/tekil`).get();
  const sil = [], alindi = new Set();
  // Bire bir eşleştirme: her test isteği en yakın zamanlı TEK kayıt alır (misafirAkis: bir misafir + bir sehir kaydı)
  const kayit = tk.docs.map(d => { const ts = (d.data() || {}).ts || 0, i = d.id.lastIndexOf("_"); return { d, ts, alan: i > 0 ? d.id.slice(0, i) : "" }; }).filter(x => x.ts && x.alan);
  for (const x of gi) {
    const turler = x.s === "misafirakis" ? [["misafir"], ["sehir"]] : [null];
    for (const tur of turler) {
      let en = null, fark = 1e9;
      for (const k of kayit) {
        if (alindi.has(k.d.id)) continue;
        const akis = k.alan === "misafir" || k.alan === "sehir";
        if (tur ? !tur.includes(k.alan) : akis) continue;
        const f = k.ts - x.t; if (f < -300 || f > 2500) continue;
        if (Math.abs(f) < fark) { fark = Math.abs(f); en = k; }
      }
      if (en) { alindi.add(en.d.id); sil.push({ ref: en.d.ref, alan: en.alan, ts: en.ts }); }
    }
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
