// Salt okunur, SADECE SAYI: davet koduyla kayıt olmaya çalışan var mı, soru/davet/paylaşım sayaçlarının adları.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" }); const db = admin.firestore();
const us = (await db.collection("users").select().get()).docs; let ref = 0, k = 0; for (let i = 0; i < us.length; i += 200) (await db.getAll(...us.slice(i, i + 200).map(d => db.doc(`users/${d.id}/private/info`)), { fieldMask: ["ref", "k"] })).forEach(d => { if (d.get("ref")) ref++; if (d.get("k")) k++ });
console.log("LINK2 kayıtta davet kodu olan " + ref + ", reklam/kaynak kodu olan " + k);
const T = {}, ilk = {}; (await db.collection("istatistik").get()).docs.forEach(d => { for (const [a, v] of Object.entries(d.data())) if (typeof v === "number" && /soru|davet|payla|link|ref/i.test(a)) { T[a] = (T[a] || 0) + v; ilk[a] = ilk[a] || d.id.slice(0, 20) } });
console.log("LINK2 sayaç " + JSON.stringify(T)); console.log("LINK2 ilk " + JSON.stringify(ilk).slice(0, 600)); process.exit(0);
