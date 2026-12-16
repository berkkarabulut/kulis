// Kayıt hatırlatma zamanlayıcısını (kayitHatirlat) beklemeden iki kez çalıştırır, sonra gönderilen sayısını yazar.
// Kişisel bilgi yazdırmaz. Zamanlayıcı her kişiye zaten en fazla bir kez gönderir.
import { execSync } from "node:child_process";
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore();
const isler = execSync("gcloud scheduler jobs list --location europe-west1 --project kulis-1647d --format='value(ID)'").toString().split("\n").filter(x => /kayitHatirlat/i.test(x));
console.log("iş:", isler.join(","));
const say = async () => (await db.collection("hatirlatma").get()).size;
console.log("önce:", await say());
for (let i = 0; i < 2; i++) {
  execSync(`gcloud scheduler jobs run ${isler[0]} --location europe-west1 --project kulis-1647d`);
  let once = await say(), ayni = 0;
  for (let t = 0; t < 30 && ayni < 4; t++) { await new Promise(r => setTimeout(r, 5000)); const n = await say(); ayni = n === once ? ayni + 1 : 0; once = n; }
  console.log(`${i + 1}. çalışmadan sonra:`, once);
}
const h = await db.collection("hatirlatma").get(); const ht = {};
h.docs.forEach(d => { const t = d.get("tur") || "?"; ht[t] = (ht[t] || 0) + 1; });
console.log("SONUÇ gönderilen:", h.size, JSON.stringify(ht));
const s = (await db.doc(`mailSayac/${new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10)}`).get()).data() || {};
console.log("bugünkü mail sayacı:", JSON.stringify(s));
