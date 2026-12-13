// Eşleşme teşhisi (sadece okur): yöneticinin (Berk) eşleşme geçmişi — "silinen eşleşme geri geldi" sorunu için.
// Takma ad ve tarih dışında kişisel bilgi yazdırmaz.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore();
const t = x => x && x.toMillis ? new Date(x.toMillis() + 3 * 36e5).toISOString().slice(0, 16).replace("T", " ") : "-";
const ben = (await admin.auth().getUserByEmail("berkordr2@gmail.com")).uid;
const ad = async u => { const d = await db.doc(`users/${u}`).get(); return d.exists ? (d.get("n") || "?") : "(silinmiş)"; };
console.log("ESLESBITIS (bekleme kayıtları):");
for (const d of (await db.collection("eslesBitis").where("members", "array-contains", ben).get()).docs) {
  const o = d.get("members").find(m => m !== ben); console.log(" ", await ad(o), "| silen:", d.get("by") === ben ? "ben" : "o", "| kayıt:", t(d.get("ts")), "| bitiş:", t(d.get("until")));
}
console.log("SOHBETLER (şu an var olan):");
const sohbet = new Map();
for (const d of (await db.collection("chats").where("members", "array-contains", ben).get()).docs) {
  const o = d.get("members").find(m => m !== ben); sohbet.set(o, d);
  const n = await ad(o); if (!/çiğdem|ciğdem|cigdem|kumsal/i.test(n) && !d.get("match")) continue;
  console.log(" ", n, "| match:", !!d.get("match"), "| durum:", d.get("status"), "| from:", d.get("from") || "-", "| son:", t(d.get("lastAt")), "| oluşma:", t(d.createTime));
}
console.log("ÇİĞDEM / KUMSAL ayrıntı:");
const us = (await db.collection("users").get()).docs.filter(d => /çiğdem|ciğdem|cigdem|kumsal/i.test(d.get("n") || ""));
for (const u of us) {
  const o = u.id, cid = ben < o ? ben + "_" + o : o + "_" + ben;
  const l1 = await db.doc(`likes/${ben}_${o}`).get(), l2 = await db.doc(`likes/${o}_${ben}`).get();
  const eb = await db.doc(`eslesBitis/${cid}`).get();
  let msgs = []; for (const sub of await db.doc(`chats/${cid}`).listCollections()) { const q = await sub.orderBy("ts", "asc").limit(1).get().catch(() => null); const z = await sub.orderBy("ts", "desc").limit(1).get().catch(() => null); const c = await sub.count().get().catch(() => null); msgs.push(`${sub.id}: ${c ? c.data().count : "?"} adet, ilk ${q && q.docs[0] ? t(q.docs[0].get("ts")) : "-"}, son ${z && z.docs[0] ? t(z.docs[0].get("ts")) : "-"}`); }
  console.log(" -", u.get("n"), "| sohbet belgesi:", sohbet.has(o) ? "VAR (match " + !!sohbet.get(o).get("match") + ", oluşma " + t(sohbet.get(o).createTime) + ")" : "YOK",
    "| beğeni ben→o:", l1.exists ? t(l1.get("ts")) : "yok", "| o→ben:", l2.exists ? t(l2.get("ts")) : "yok", "| bekleme:", eb.exists ? "VAR bitiş " + t(eb.get("until")) : "YOK", "| mesajlar:", msgs.join(" ; ") || "yok");
}
