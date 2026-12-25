// Açılışta depo takılması: hangi telefon, ne sıklıkta (sadece okur; üye adı yazmaz)
import admin from "firebase-admin"; import { createHash } from "node:crypto";
admin.initializeApp({ projectId: "kulis-1647d" }); const db = admin.firestore();
const kim = u => createHash("sha1").update("k" + (u || "")).digest("hex").slice(0, 5);
const ts = v => v.ts && v.ts.toDate ? v.ts.toDate() : new Date(0);
const tr = d => new Date(+d + 108e5).toISOString().slice(5, 16);
const s = await db.collection("errors").orderBy("ts", "desc").limit(400).get();
const cihaz = ua => { const m = ua.match(/Android ([\d.]+); ([^;)]+?)(?: Build[^;)]*)?[;)]/), c = ua.match(/Chrome\/([\d.]+)/), i = ua.match(/OS ([\d_]+)/); return m ? `A${m[1]} ${m[2]} wv${/; wv\)/.test(ua) ? 1 : 0} C${c ? c[1] : "?"}` : i ? "iOS " + i[1] : ua.slice(0, 60); };
let n = 0; const kisi = {};
s.docs.forEach(d => { const v = d.data(); if (!/^(depo|bekci)$/.test(v.where || "")) return; n++; const k = kim(v.uid); kisi[k] = (kisi[k] || 0) + 1; console.log("DEPO", tr(ts(v)), k, v.where, v.v || "", cihaz(String(v.ua || "")), "|", String(v.msg).slice(0, 400)); });
console.log("DEPO toplam", n, "kişi", Object.keys(kisi).length, JSON.stringify(kisi), "hata kaydı aralığı", tr(ts(s.docs[s.size - 1].data())));
const alan = {}; s.docs.slice(0, 1).forEach(d => console.log("DEPO alanlar", Object.keys(d.data()).join(",")));
for (const c of ["posts", "users", "chats", "announcements"]) { try { console.log("DEPO boyut", c, (await db.collection(c).count().get()).data().count); } catch (e) { console.log("DEPO", c, e.message); } }
const p = await db.collection("posts").orderBy("ts", "desc").limit(200).get().catch(() => null); if (p) console.log("DEPO ort gönderi baytı", Math.round(p.docs.reduce((a, d) => a + JSON.stringify(d.data()).length, 0) / p.size));
const u = await db.collection("users").limit(400).get(); const b = u.docs.map(d => JSON.stringify(d.data()).length).sort((a, b) => b - a); console.log("DEPO üye baytı toplam", b.reduce((a, x) => a + x, 0), "en büyük", b.slice(0, 5).join(","));
