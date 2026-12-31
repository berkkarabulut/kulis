// Salt okunur: 31 Aralık 2026 20:30 yılbaşı bildirimi gitti mi, kaç kişiye. Sadece sayı yazdırır.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" }); const db = admin.firestore();
for (let i = 0; i < 40; i++) {
  const d = await db.doc("tanitim/_yilbasi20261231").get();
  if (d.exists && d.get("gitti") != null) { console.log("SAYI gitti", d.get("gitti"), "saat", new Date(d.get("ts") + 3 * 36e5).toISOString().slice(11, 19)); await new Promise(r => setTimeout(r, 15000)); process.exit(0) }
  if (i % 4 === 0) console.log(new Date(Date.now() + 3 * 36e5).toISOString().slice(11, 19), d.exists ? "gönderiliyor" : "henüz yok");
  await new Promise(r => setTimeout(r, 12000));
}
console.log("GİTMEDİ"); process.exit(1);
