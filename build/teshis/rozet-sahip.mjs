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
p.docs.forEach(d => { const v = d.data(), ua = String(v.ua || ""); console.log("ROZET cihaz", (ua.match(/OS (\d+_\d+)/)?.[1] || "") + " " + (ua.match(/Version\/[\d.]+/)?.[0] || ""), ua.startsWith("kulis-app") ? "uygulama" : "tarayici", ua.match(/Android|iPhone|iPad|Windows|Mac/)?.[0] || "?", "voip:" + !!v.voip, tr(v.ts || v.at)); });
const benim = new Map(p.docs.map(d => [d.id, d.data()]));
const us = await db.collection("users").get(); let sira = 0, on9 = 0, coklu = new Map();
for (const u of us.docs) {
  const [q, r] = await Promise.all([db.collection(`users/${u.id}/push`).get(), db.doc(`users/${u.id}/senkron/rozet`).get()]);
  const rz = r.data() || {}; if (rz.n === 19) on9++;
  q.docs.forEach(d => coklu.set(d.id, (coklu.get(d.id) || 0) + 1));
  if (u.id === uid) continue;
  const ortak = q.docs.filter(d => benim.has(d.id)); if (!ortak.length) continue;
  sira++; for (const d of ortak) { const v = d.data(); const m = benim.get(d.id), k = x => (String(x.ua || "").startsWith("kulis-app") ? "UYGULAMA " : "TARAYICI ") + (String(x.ua || "").match(/OS (\d+_\d+)/)?.[1] || "") + " " + (String(x.ua || "").match(/Version\/[\d.]+/)?.[0] || ""), ud = u.data();
    console.log("ROZET ortak ayrinti", sira, "bende:", k(m), tr(m.ts || m.at), "| onda:", k(v), "| hesap acilis", tr(ud.createdAt), "son giris", tr(ud.lastSeen), "| ondaki cihaz sayisi", q.size, q.docs.map(x => k(x.data()) + tr(x.data().ts)).join(" ; "));
    console.log("ROZET ortak cihaz: baska hesap", sira, "yonetici:" + uids.includes(u.id), String(v.ua || "").match(/Android|iPhone|iPad|Windows|Mac/)?.[0], "kayit", tr(v.ts || v.at), "sayi", rz.n, rz.k, tr(rz.ts)); }
}
console.log("ROZET sayisi 19 olan hesap", on9, "| iki hesapta kayitli cihaz", [...coklu.values()].filter(x => x > 1).length, "/", coklu.size);
process.exit(0);
