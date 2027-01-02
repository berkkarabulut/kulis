// Eski itirafların "tepki verenler" satırını bir kez doldurur (2 Ocak 2027, Berk: "eskileri de buna çevir, hepsi açık olsun"). Tekrar çalıştırmak zararsız: değişmeyen itirafa yazmaz. Sadece sayı yazar.
import admin from "firebase-admin"; import { createRequire } from "node:module"; admin.initializeApp({ projectId: "kulis-1647d" }); const db = admin.firestore();
const { satirYaz } = createRequire(import.meta.url)("../../functions/tepki-veren.js"), bak = process.env.BAK === "1";
const P = (await db.collection("posts").select("r", "tv").get()).docs.filter(d => Object.values(d.get("r") || {}).some(n => +n > 0) || (d.get("tv") || []).length);
let yaz = 0, hata = 0; if (!bak) for (let i = 0; i < P.length; i += 15) await Promise.all(P.slice(i, i + 15).map(d => satirYaz(db, d.id).then(x => { if (x) yaz++ }).catch(e => { hata++; if (hata < 4) console.log("TEPKIV hata", String(e.message).slice(0, 160)) })));
const S = (await db.collection("posts").select("r", "tv", "anon").get()).docs, T = S.filter(d => Object.values(d.get("r") || {}).some(n => +n > 0));
// anonim itirafın yazanı kendi satırında mı
const A = S.filter(d => d.get("anon") && (d.get("tv") || []).length); let ele = 0; for (let i = 0; i < A.length; i += 200) { const o = await db.getAll(...A.slice(i, i + 200).map(d => db.doc(`anonOwners/${d.id}`))); o.forEach((x, j) => { if (!x.exists || A[i + j].get("tv").some(t => t.u === x.get("uid"))) ele++ }) }
console.log("TEPKIV tepkili itiraf", T.length, "| satırı dolu", T.filter(d => (d.get("tv") || []).length).length, "| şimdi yazılan", yaz, "| hata", hata, "| anonimde yazanı görünen", ele);
process.exit(hata || ele ? 1 : 0);
