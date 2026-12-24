// Bir kerelik (24 Aralık 2026): eskiden en az 2 farklı kadının engellediği üyeler de "dikkat" listesine düşsün.
// Kararı sunucu verir (functions/kadin.js): burada sadece bir engel belgesine işaret konur, engelAynasi yeniden çalışır. Kimlik yazdırmaz, tekrar çalıştırmak zararsızdır.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore(), kim = {};
for (const d of (await db.collectionGroup("blocks").get()).docs) { const m = d.ref.path.match(/^users\/([^/]+)\/blocks\/([^/]+)$/); if (m && m[1] !== m[2]) (kim[m[2]] = kim[m[2]] || []).push([m[1], d.ref]) }
let aday = 0;
for (const [u, l] of Object.entries(kim)) { if (l.length < 2 || !(await db.doc(`users/${u}`).get()).exists) continue;
  const k = []; for (const [a, r] of l) { const x = await db.doc(`users/${a}`).get(); if (x.exists && x.get("g") === "Kadın") k.push(r) }
  if (k.length >= 2) { aday++; await k[0].update({ tara: Date.now() }) } }
await new Promise(r => setTimeout(r, 25000));
const s = await db.collection("reports").where("dikkat", "==", true).get();
console.log("DİKKAT engellenen üye", Object.keys(kim).length, "| en az 2 kadının engellediği", aday, "| listedeki", s.size, "| açık", s.docs.filter(d => d.get("status") === "bekliyor").length);
