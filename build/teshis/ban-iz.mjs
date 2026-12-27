// Bir kez çalışır (27 Aralık 2026): eski banların yeniden üye olma izini yazar (functions/yeniden.js). Başka hiçbir şeyi değiştirmez, sadece sayı yazdırır.
import admin from "firebase-admin"; import { createRequire } from "node:module";
admin.initializeApp({ projectId: "kulis-1647d" }); const db = admin.firestore(), F = admin.firestore;
const Y = createRequire(import.meta.url)("../../functions/yeniden.js")({ db, admin, FV: F.FieldValue, FTS: F.Timestamp, logger: console, adminBildir: async () => {} });
let n = 0, v = 0, h = 0;
for (const d of (await db.collection("bans").get()).docs) {
  const u = d.get("until"); if (u && u.toMillis() <= Date.now()) continue;
  if ((await db.doc(`banIz/${d.id}`).get()).exists) { v++; continue; }
  try { await Y.izYaz(d.id, u || null); n++; } catch (e) { h++; console.log("hata", String(e.code || e.message).slice(0, 80)); }
}
console.log(`BANIZ yazıldı ${n}, zaten vardı ${v}, hata ${h}`);
