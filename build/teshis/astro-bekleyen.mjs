// (2 Ocak 2027) Cevap bekleyen ama taslağı olmayan astrolog sorularına Gemini taslağı yazar (astroTaslak açılmadan önce gelenler için). Üyeye bir şey gitmez.
// YENILE=1: Gemini'nin yazdığı, ekibin hiç dokunmadığı taslakları da yeniden yazar. Yenisi yazılamazsa eskisi kalır. Ekipten birinin taslağına hiçbir durumda dokunmaz. Kişisel bilgi yazdırmaz, sadece sayı. Tekrar çalıştırmak güvenlidir.
import admin from "firebase-admin"; import { createRequire } from "node:module";
const D = createRequire(import.meta.url)("../../functions/astro-taslak.js")({ db: {}, FV: {}, logger: console })._dene, KEY = process.env.GEMINI_KEY;
if (!KEY) { console.log("GEMINI_KEY yok"); process.exit(1) }
admin.initializeApp({ projectId: "kulis-1647d" }); const db = admin.firestore(), TS = admin.firestore.FieldValue.serverTimestamp;
const hepsi = (await db.collection("astro").get()).docs.map(d => ({ id: d.id, ...d.data() })), ms = v => v && v.toMillis ? v.toMillis() : 0;
const ornek = hepsi.filter(x => x.cevap && ms(x.cevap.ts) < Date.UTC(2027, 0, 2, 9)).sort((a, b) => ms(b.cevap.ts) - ms(a.cevap.ts)).slice(0, 60);
const bek = hepsi.filter(x => x.durum === "bekl").sort((a, b) => ms(a.son) - ms(b.son)); let n = 0;
for (const x of bek) {
  const tRef = db.doc(`astroTaslak/${x.id}`); n++; const es = await tRef.get(), eskiT = process.env.YENILE === "1" && es.exists && es.get("by") === "gemini" && es.get("t") ? es.get("t") : null;
  if (es.exists && !eskiT) { console.log(`${n}. ekibin taslağı ya da uyarı var, dokunulmadı`); continue }
  const birak = v => db.runTransaction(async tx => { const [s, t] = await Promise.all([tx.get(db.doc(`astro/${x.id}`)), tx.get(tRef)]); if (!s.exists || s.get("durum") !== "bekl" || !!s.get("ek") !== !!x.ek || (t.exists && !(eskiT && t.get("by") === "gemini" && t.get("t") === eskiT))) return false; tx.set(tRef, { by: "gemini", n: "Gemini", ts: TS(), ...v }); return true });
  const neden = D.acilMi(x.ek ? x.ek.t : x.metin) || D.acilMi(x.metin); if (neden) { await birak({ t: "", u: neden }); console.log(`${n}. uyarı kondu, taslak yazılmadı`); continue }
  const once = hepsi.filter(y => y.uid === x.uid && y.id !== x.id && y.cevap).sort((a, b) => ms(b.ts) - ms(a.ts)).slice(0, 2);
  const r = await D.yaz(x, once, D.ornekSec(ornek, x), KEY, D.MODELLER, "", 20e3); console.log(`${n}. ${r.t ? (await birak({ t: r.t }) ? "taslak kondu" : "gerek kalmadı") : "yazılamadı"} | ${r.m || "-"} | ${r.t.length} harf | ${r.dustu.join(" ")}`);
}
console.log(`Bekleyen: ${bek.length}`);
