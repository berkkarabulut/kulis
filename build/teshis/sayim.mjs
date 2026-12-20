// Veri sağlam mı? (21 Aralık 2026) Sadece okur ve sayar; kişisel bilgi, metin yazdırmaz.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore();
const gun = t => { const d = new Date((t && t.toMillis ? t.toMillis() : +t || 0) + 3 * 3600e3); return d.toISOString().slice(0, 10); };
async function gunGun(ad, q, alan) {
  const s = await q.get(); const say = {};
  s.docs.forEach(d => { const v = d.get(alan); const g = v ? gun(v) : "tarihsiz"; say[g] = (say[g] || 0) + 1; });
  console.log(`\n== ${ad}: toplam ${s.size}`);
  Object.keys(say).sort().forEach(g => console.log(`  ${g}: ${say[g]}`));
  return s;
}
await gunGun("İtiraflar (posts)", db.collection("posts"), "ts").catch(e => console.log("posts hata", e.message));
await gunGun("Silinen hesaplar (silinenler)", db.collection("silinenler"), "ts").catch(e => console.log("silinenler hata", e.message));
const u = await db.collection("users").count().get(); console.log(`\n== Üye belgesi: ${u.data().count}`);
const c = await db.collection("chats").count().get(); console.log(`== Sohbet: ${c.data().count}`);
const m = await db.collectionGroup("messages").count().get(); console.log(`== Mesaj (hepsi): ${m.data().count}`);
const son = await db.collectionGroup("messages").where("ts", ">=", new Date(Date.now() - 3 * 864e5)).get();
const say = {}; son.docs.forEach(d => { const g = gun(d.get("ts")) + " " + String(new Date(d.get("ts").toMillis() + 3 * 3600e3).getUTCHours()).padStart(2, "0"); say[g] = (say[g] || 0) + 1 });
console.log("\n== Son 3 gün mesaj, saat saat (TR):"); Object.keys(say).sort().forEach(k => console.log("  " + k + ": " + say[k]));
const yr = await db.collectionGroup("comments").count().get().catch(() => null); if (yr) console.log(`\n== Yorum (hepsi): ${yr.data().count}`);
