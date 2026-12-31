// Salt okunur: reddedilen anonim itiraf sonradan akışa düştü mü. Üye bilgisi yazmaz, sadece saat ve evet/hayır.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore();
const s = await db.collection("errors").orderBy("ts", "desc").limit(20).get();
for (const d of s.docs) { const v = d.data(); if (v.where !== "itiraf") continue; const t = v.ts.toMillis();
  const a = await db.collection("anonOwners").where("uid", "==", v.uid).get(); const y = a.docs.map(x => x.data().ts.toMillis()).filter(x => Math.abs(x - t) < 36e5);
  console.log("H31 red", v.ts.toDate().toISOString().slice(11, 19), "| aynı kişinin o saatteki anonim itirafı:", y.map(x => new Date(x).toISOString().slice(11, 19)).join() || "yok"); }
process.exit(0);
