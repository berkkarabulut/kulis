// Sadece site sahibine tek bir deneme bildirimi bırakır (24 Aralık 2026, Berk istedi). Gerçek yoldan gider: bildirimTelefona telefona yollar, simgedeki sayı 1 artar.
// Kişisel bilgi yazmaz. Sahip, yöneticiler arasından e-postasının özetiyle (sha256) bulunur; tek eşleşme yoksa hiçbir şey yapmaz.
import admin from "firebase-admin";
import { createHash } from "node:crypto";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore(), OZET = "5e9116226d2fd567ad138b9d270fa4d5944408622c1ee4d5a87c702ea9aa6d53";
const uids = (await db.doc("config/admins").get()).data()?.uids || [], hedef = [];
for (const u of uids) { const e = (await db.doc(`users/${u}/private/info`).get()).data()?.email; if (e && createHash("sha256").update(String(e).trim().toLowerCase()).digest("hex") === OZET) hedef.push(u); }
if (hedef.length !== 1) { console.log("YAPILMADI: eşleşen hesap sayısı", hedef.length); process.exit(1); }
const uid = hedef[0], rozet = async () => { const d = await db.doc(`users/${uid}/senkron/rozet`).get(); return d.exists ? `${d.data().n} (${d.data().k})` : "kayıt yok"; };
const p = await db.collection(`users/${uid}/push`).get();
console.log("Bildirimi açık cihazlar:", p.docs.map(d => { const ua = String(d.data().ua || ""); return (ua.startsWith("kulis-app") ? "uygulama " : "tarayıcı ") + (ua.match(/Android|iPhone|iPad|Windows|Mac/)?.[0] || "?"); }).join(", ") || "yok");
console.log("Önce simgedeki sayı:", await rozet());
await db.collection(`users/${uid}/notifs`).add({ type: "deneme", text: "Deneme bildirimi: simgenin üstünde sayı görünüyorsa çalışıyor.", go: null, ts: admin.firestore.FieldValue.serverTimestamp(), read: false });
console.log("Bildirim bırakıldı:", new Date().toISOString());
for (let i = 0; i < 4; i++) { await new Promise(r => setTimeout(r, 6000)); console.log("Sonra simgedeki sayı:", await rozet()); }
process.exit(0);
