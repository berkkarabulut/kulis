// Bugünkü ziyaretçi hunisi: istatistik sayaçları (sadece sayı), bugün açılan hesaplar, kod isteyip girmeyenler. Kişisel bilgi yazmaz.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore();
const gun = t => new Date(t + 3 * 36e5).toISOString().slice(0, 10);
for (const g of [gun(Date.now() - 864e5), gun(Date.now())]) {
  const d = (await db.doc("istatistik/" + g).get()).data() || {};
  console.log(`== ${g} ==`);
  Object.keys(d).sort().forEach(k => console.log(`  ${k}: ${typeof d[k] === "object" ? JSON.stringify(d[k]) : d[k]}`));
}
const bas = new Date(new Date(gun(Date.now()) + "T00:00:00+03:00").getTime());
const u = await db.collection("users").where("createdAt", ">=", bas).get();
console.log("Bugün açılan profil:", u.size, u.docs.map(x => `${x.data().g || "?"}`).join(","));
const au = await admin.auth().listUsers(1000);
const bugun = au.users.filter(x => new Date(x.metadata.creationTime) >= bas);
console.log("Bugün açılan giriş hesabı:", bugun.length, "| profili olmayan (kaydı yarım bırakan):", bugun.filter(x => !u.docs.some(d => d.id === x.uid)).length,
  "| yöntem:", JSON.stringify(bugun.reduce((o, x) => { const p = (x.providerData[0] || {}).providerId || "kod"; o[p] = (o[p] || 0) + 1; return o; }, {})));
const k = await db.collection("epostaKod").get();
console.log("Kod isteyip henüz girmeyen (bekleyen kod):", k.size, "| süresi dolmuş:", k.docs.filter(x => x.data().exp < Date.now()).length);
