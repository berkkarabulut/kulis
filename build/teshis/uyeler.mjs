// Son 21 günde her gün kaç yeni üye katıldı (sadece sayı, kişisel bilgi yazdırmaz). Türkiye saatine göre gün.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore();
const bas = Date.now() - 21 * 864e5;
const s = await db.collection("users").where("createdAt", ">=", admin.firestore.Timestamp.fromMillis(bas)).get();
const yon = new Set(((await db.doc("config/admins").get()).data()?.uids) || []);
const gun = ms => new Date(ms + 3 * 3600e3).toISOString().slice(0, 10);
const say = {};
for (let t = bas; t <= Date.now(); t += 864e5) say[gun(t)] = 0;
let yonetici = 0;
for (const d of s.docs) { if (yon.has(d.id)) { yonetici++; continue; } const c = d.get("createdAt"); if (c && c.toMillis) say[gun(c.toMillis())] = (say[gun(c.toMillis())] || 0) + 1; }
console.log("toplam üye (tüm zamanlar):", (await db.collection("users").count().get()).data().count);
console.log("son 21 günde katılan (yöneticiler hariç):", s.size - yonetici);
for (const [g, n] of Object.entries(say)) console.log("GUN", g, n);
