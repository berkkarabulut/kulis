// Uygulamayı kaç kişi kurdu (sadece sayı okur, hiçbir şeyi değiştirmez)
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore();
const s = await db.collection("istatistik").get(); let top = 0, topT = 0;
for (const d of s.docs) { const v = d.data(); if (!/^\d{4}-\d{2}-\d{2}$/.test(d.id)) continue; const k = Object.keys(v).filter(x => /^uyg|^aps|^playTik/i.test(x)); if (k.length) console.log("GUN", d.id, k.map(x => x + "=" + JSON.stringify(v[x])).join(" ")); top += +v.uygKurulum || 0; topT += +v.uygKurulum_t || 0 }
console.log("TOPLAM uygKurulum", top, "tekil", topT);
const ekip = new Set((await db.doc("config/admins").get()).data()?.uids || []);
const c = await db.collectionGroup("private").get(); const say = {}, sayE = {}; let ikisi = 0, herhangi = 0, herhangiE = 0; const gun = {};
for (const d of c.docs) { if (d.id !== "cihaz") continue; const uid = d.ref.parent.parent.id, l = d.data().l || {}; const e = ekip.has(uid);
  for (const k of Object.keys(l)) { say[k] = (say[k] || 0) + 1; if (e) sayE[k] = (sayE[k] || 0) + 1 }
  if (l.ios_uyg && l.android_uyg) ikisi++; if (l.ios_uyg || l.android_uyg) { herhangi++; if (e) herhangiE++ } }
console.log("UYE cihaz (en az bir kez giren hesap):", JSON.stringify(say)); console.log("bunun ekip olanı:", JSON.stringify(sayE)); console.log("uygulamaya giren hesap:", herhangi, "ekip:", herhangiE, "iki uygulamaya da giren:", ikisi);
console.log("toplam üye:", (await db.collection("users").count().get()).data().count, "saat:", new Date(Date.now() + 3 * 36e5).toISOString().slice(0, 16));
