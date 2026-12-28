// Salt okunur: son 2 saatte Bize anlat/şikâyet gönderimi ulaştı mı. Ad, kimlik, metin yazmaz.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore(), T = admin.firestore.Timestamp, bas = T.fromMillis(Date.now() - 2 * 36e5), sa = t => t && t.toMillis ? new Date(t.toMillis() + 3 * 36e5).toISOString().slice(11, 19) : "?";
const ekip = new Set((await db.doc("config/admins").get()).get("uids") || []);
const r = await db.collection("reports").where("ts", ">=", bas).get();
console.log("RPR adet", r.size); r.docs.forEach(d => { const x = d.data(); console.log("RPR", sa(x.ts), "| konu", x.konu || "-", "| tür", String(x.key).split(":")[0], "| durum", x.status, "| gönderen", ekip.has(x.by) ? "ekip" : "üye", "| hedef", x.target ? ekip.has(x.target) ? "ekip" : "üye" : "yok", "| detay boyu", (x.detay || "").length, "| mesaj", (x.msgs || []).length); });
const h = await db.collection("errors").where("ts", ">=", bas).get();
console.log("HTA adet", h.size); h.docs.forEach(d => { const x = d.data(), m = String(x.m || x.msg || x.message || "").replace(/[A-Za-z0-9]{18,}/g, "<id>").replace(/"[^"]*"/g, "<..>").slice(0, 160); if (/ikayet|report|permission|anlat|kd/i.test(m)) console.log("HTA", sa(x.ts), ekip.has(x.uid) ? "ekip" : "üye", Object.keys(x).join(","), m); });
