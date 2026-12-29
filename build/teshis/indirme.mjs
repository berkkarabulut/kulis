// Uygulama kurulum sayıları gün gün (sadece okur, sadece sayı yazar)
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore();
const s = await db.collection("istatistik").get(); const t = {};
const K = ["iosKurulum", "iosActi", "uygKurulum", "uygActi"];
s.docs.filter(d => d.id >= "2026-12-19").sort((a, b) => a.id < b.id ? -1 : 1).forEach(d => { const x = d.data(); console.log("GUN", d.id, K.map(k => { t[k] = (t[k] || 0) + (Number(x[k]) || 0); return k + "=" + (x[k] ?? 0); }).join(" ")); });
console.log("TOPLAM", JSON.stringify(t));
