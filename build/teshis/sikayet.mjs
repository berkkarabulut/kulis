// Şikâyetlerin yapısı: hangi tür, hangi durum, hangi alanlar dolu. Sadece okur; metin, isim ve kimlik yazmaz.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore();
const s = await db.collection("reports").orderBy("ts", "desc").limit(40).get();
console.log("SIK toplam", s.size);
for (const d of s.docs) { const v = d.data(), k = String(v.key || ""), t = k.split(":")[0];
  let canli = "-"; try { if (t === "p") canli = (await db.doc("posts/" + k.split(":")[1]).get()).exists ? "yayında" : "yok"; if (t === "c") canli = v.cid ? ((await db.doc(`posts/${k.split(":")[1]}/comments/${v.cid}`).get()).exists ? "yayında" : "yok") : "cid yok" } catch (e) { canli = "?" }
  console.log("SIK", v.ts && v.ts.toDate ? v.ts.toDate().toISOString().slice(0, 16) : "?", t, v.status, "|", v.reason, "| önizleme:", String(v.preview || "").split(":")[0], String(v.preview || "").length, /\?/.test(String(v.preview || "").slice(0, 12)) ? "KİM=?" : "", "| hedef:", v.target ? "var" : "YOK", "| cid:", v.cid ? "var" : "-", "| mesaj:", (v.msgs || []).length, "| içerik:", canli) }
