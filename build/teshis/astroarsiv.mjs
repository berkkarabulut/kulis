// (20 Aralık 2026) Bir kerelik: arşiv kurulmadan önce sorulmuş Kulis Astroloğu soru ve cevaplarını astroArsiv/{id} içine kopyalar.
// Arşivde zaten olan kayda dokunmaz. Kişisel bilgi yazdırmaz, sadece sayı yazar. Tekrar çalıştırmak güvenlidir.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore();
const DEL = admin.firestore.Timestamp.fromMillis(Date.now() + 730 * 864e5);
const l = await db.collection("astro").get();
let yeni = 0, vardi = 0;
for (const d of l.docs) {
  const ref = db.doc(`astroArsiv/${d.id}`);
  if ((await ref.get()).exists) { vardi++; continue; }
  const x = Object.assign({}, d.data()); delete x.bakan; delete x.okundu;
  await ref.set(Object.assign(x, { del: DEL, sonradanKopya: true }));
  yeni++;
}
const top = (await db.collection("astroArsiv").count().get()).data().count;
console.log(`astro: ${l.size} soru | arşive yeni kopyalanan: ${yeni} | zaten arşivde: ${vardi} | arşivde toplam: ${top}`);
