// Kulis Ekibi yazışması + kişiye duyuru teşhisi: son mesajlar, alıcının telefon token'ı, bildirim kaydı. Kişisel bilgi yazmaz (uid kısaltılır, metin yazılmaz).
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore();
const k = (u) => String(u || "").slice(0, 6) + "…";
const iso = (t) => t?.toDate?.().toISOString() || "-";
const tok = async (u) => { const p = await db.collection(`users/${u}/push`).get(); return `${p.size}(${p.docs.map(d => (d.data().ua || "").match(/Android|iPhone|Windows|Mac/)?.[0] || "?").join(",")})`; };

const th = await db.collection("ekip").orderBy("lastAt", "desc").limit(8).get();
console.log(`Kulis Ekibi yazışmaları (son ${th.size}):`);
for (const t of th.docs) {
  const v = t.data();
  const ms = await db.collection(`ekip/${t.id}/m`).orderBy("ts", "desc").limit(3).get();
  console.log(` alıcı ${k(t.id)} token:${await tok(t.id)} son:${iso(v.lastAt)} sonEkip:${v.lastStaff} kullanıcıOkumadı:${v.userUnread}`);
  ms.docs.forEach(m => { const x = m.data(); console.log(`   ${iso(x.ts)} ekip:${x.staff} rol:${x.role || "-"} uzunluk:${String(x.t || "").length}`); });
}

const d = await db.collection("duyurular").orderBy("ts", "desc").limit(6).get();
console.log("Son duyurular (alıcı tarafı):");
for (const x of d.docs) {
  const v = x.data();
  let ek = "";
  if (v.hedef) {
    const n = await db.collection(`users/${v.hedef}/notifs`).where("type", "==", "duyuru").orderBy("ts", "desc").limit(1).get().catch(e => ({ hata: e.message }));
    ek = ` alıcı ${k(v.hedef)} token:${await tok(v.hedef)} alıcıdaSonDuyuruKaydı:${n.hata ? "sorgu-hata" : (n.docs[0] ? iso(n.docs[0].data().ts) + " okundu:" + n.docs[0].data().read : "YOK")} mail:${v.mail || "-"}`;
  }
  console.log(` ${iso(v.ts)} kanal:${v.kanal || "-"} kişi:${v.kisi}${ek}`);
}
