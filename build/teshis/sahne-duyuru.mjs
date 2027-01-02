// Kulis Sahne Görevleri duyurusu: functions/sahne-gorev.js duyur. IS=say kaç kişiye gideceğini sayar (varsayılan), IS=gonder gönderir. SADECE SAYI yazar.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" }); const is = process.env.IS === "gonder" ? "gonder" : "say", r = admin.firestore().collection("sahneDuyuru").doc();
await r.set({ is, ts: Date.now() }); let d = {};
for (let i = 0; i < 130; i++) { await new Promise(s => setTimeout(s, 4000)); d = (await r.get()).data(); if (d.bitti) break }
console.log("SAHNE " + is + " " + JSON.stringify(d.hata ? { hata: d.hata } : d.sonuc || { bitmedi: true })); process.exit(d.bitti && !d.hata ? 0 : 1);
