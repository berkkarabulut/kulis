// Bir kerelik (23 Aralık 2026): eski engeller için users/{engellenen}/engelleyen/{engelleyen} aynasını yazar (yenilerini engelAynasi işlevi yazar).
// Tekrar çalıştırmak zararsızdır. Hiçbir şey silmez, kimlik yazdırmaz.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore();
const s = await db.collectionGroup("blocks").get(); let yazildi = 0, vardi = 0, atla = 0;
for (const d of s.docs) { const m = d.ref.path.match(/^users\/([^/]+)\/blocks\/([^/]+)$/); if (!m || m[1] === m[2]) { atla++; continue }
  const [a, b, ay] = await Promise.all([db.doc(`users/${m[1]}`).get(), db.doc(`users/${m[2]}`).get(), db.doc(`users/${m[2]}/engelleyen/${m[1]}`).get()]);
  if (!a.exists || !b.exists) { atla++; continue } if (ay.exists) { vardi++; continue }
  await ay.ref.set({ ts: d.get("ts") || admin.firestore.FieldValue.serverTimestamp() }); yazildi++ }
console.log("ENGEL toplam", s.size, "| yazıldı", yazildi, "| zaten vardı", vardi, "| silinmiş hesap", atla);
