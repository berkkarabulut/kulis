// Simgedeki sayı neden takılı: SADECE OKUR. Site sahibinin hesabındaki sayı ile okunmamışları karşılaştırır. Ad, metin, kimlik yazmaz.
import admin from "firebase-admin";
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore(), OZET = "5e9116226d2fd567ad138b9d270fa4d5944408622c1ee4d5a87c702ea9aa6d53";
const tr = t => t ? new Date(t.toMillis() + 108e5).toISOString().slice(5, 19) : "-";
const uids = (await db.doc("config/admins").get()).data()?.uids || [], hedef = [];
for (const u of uids) { const e = (await db.doc(`users/${u}/private/info`).get()).data()?.email; if (e && createHash("sha256").update(String(e).trim().toLowerCase()).digest("hex") === OZET) hedef.push(u); }
if (hedef.length !== 1) { console.log("eşleşen hesap sayısı", hedef.length); process.exit(1); }
const uid = hedef[0]; console.log("::add-mask::" + uid); writeFileSync("/tmp/uid", uid);
const z = (await db.doc(`users/${uid}/senkron/rozet`).get()).data() || {};
console.log("ROZET hesapta", z.n, z.k, tr(z.ts));
const a = (await db.doc(`users/${uid}/senkron/ana`).get()).data() || {};
console.log("ROZET zil son", a.zil ? new Date(a.zil + 108e5).toISOString().slice(5, 19) : "-");
const p = await db.collection(`users/${uid}/push`).get();
p.docs.forEach(d => { const v = d.data(), ua = String(v.ua || ""); console.log("ROZET cihaz", ua.startsWith("kulis-app") ? "uygulama" : "tarayici", ua.match(/Android|iPhone|iPad|Windows|Mac/)?.[0] || "?", "voip:" + !!v.voip, tr(v.ts || v.at)); });
const n = await db.collection(`users/${uid}/notifs`).orderBy("ts", "desc").limit(60).get(), say = {};
n.docs.forEach(d => { const v = d.data(), k = (v.type || "?") + (v.read ? " okundu" : " OKUNMADI"); say[k] = (say[k] || 0) + 1; });
console.log("ROZET son 60 bildirim", JSON.stringify(say));
n.docs.filter(d => !d.data().read).forEach(d => console.log("ROZET okunmamis", d.data().type, tr(d.data().ts)));
process.exit(0);
