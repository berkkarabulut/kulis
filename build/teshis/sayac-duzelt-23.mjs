// Bir kerelik: 23 Aralık arşiv denemesinin mesaj isteği sayacına eklediği 1 geri alınır. İkinci kez çalışırsa dokunmaz.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" }); const db = admin.firestore(), r = db.doc("istatistik/2026-12-23");
console.log("SAYAC", await db.runTransaction(async tx => { const v = (await tx.get(r)).data() || {}, s = (v.sa && v.sa.istek) || {}, k = Object.keys(s).find(x => Number(x) === 10);
  if (v.arsivDeneme) return "zaten düzeltilmiş, istek: " + v.e_istek; if (!(v.e_istek >= 1) || !k || !(s[k] >= 1)) return "beklenen kayıt yok: " + v.e_istek + " " + JSON.stringify(s);
  tx.set(r, { e_istek: v.e_istek - 1, sa: { istek: { [k]: s[k] - 1 } }, arsivDeneme: true }, { merge: true }); return `istek ${v.e_istek} -> ${v.e_istek - 1}, saat ${k}: ${s[k]} -> ${s[k] - 1}`; }));
const us = (await db.collection("users").select().get()).docs; let onay = 0; for (let i = 0; i < us.length; i += 200) (await db.getAll(...us.slice(i, i + 200).map(u => db.doc(`users/${u.id}/private/onay_2026-12-23`)))).forEach(d => { if (d.exists) onay++; });
console.log("SAYAC yeni sözleşmeyi onaylayan:", onay, "/", us.length, "| saklanan sohbet:", (await db.collection("sohbetArsiv").count().get()).data().count);
