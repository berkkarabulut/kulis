// Tek seferlik (Berk, 28 Aralık 2026 23:19: "ok kaldır"): "Asistanı eğit" listesindeki 28 eski soru cevaplandı diye işaretlenir. Hiçbir kayıt silinmez.
// Sadece okunup denenmiş olanlar: 28 Aralık 23:21'den sonra gelen soruya dokunmaz.
import admin from "firebase-admin"; admin.initializeApp({ projectId: "kulis-1647d" }); const db = admin.firestore(), SON = 1798489272873;
const l = (await db.collection("destekBilinmeyen").limit(500).get()).docs.filter(d => !d.data().cevaplandi && d.data().son && d.data().son.toMillis() <= SON);
if (l.length > 28) throw new Error("beklenenden çok: " + l.length);
const b = db.batch(); l.forEach(d => b.update(d.ref, { cevaplandi: true })); await b.commit();
console.log("KDT işaretlenen", l.length, "listede kalan", (await db.collection("destekBilinmeyen").limit(500).get()).docs.filter(d => !d.data().cevaplandi).length);
