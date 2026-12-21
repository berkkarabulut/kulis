// Cihaz dağılımı (21 Ara 2026): üyelerin bildirim kayıtları ve hata kayıtlarındaki tarayıcı bilgisinden kim ne kullanıyor. Sadece sayı.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore();
const ekip = new Set([...(((await db.doc("config/admins").get()).data() || {}).uids || []), ...(((await db.doc("config/mods").get()).data() || {}).uids || [])]);
const us = (await db.collection("users").select("guest").get()).docs.filter(d => !d.get("guest") && !ekip.has(d.id));
const tur = ua => { ua = String(ua || ""); const app = /^kulis-app|; wv\)/.test(ua);
  if (/iPhone|iPad/.test(ua)) return app ? "iPhone uygulaması" : "iPhone tarayıcı";
  if (/Android/.test(ua)) return app ? "Android uygulaması" : (/Mobile/.test(ua) ? "Android tarayıcı" : "Android tablet");
  return ua ? "Bilgisayar" : null; };
const kim = {}; const ekle = (uid, t) => { if (t) (kim[uid] = kim[uid] || new Set()).add(t); };
await Promise.all(us.map(async u => { (await db.collection(`users/${u.id}/push`).get()).docs.forEach(d => ekle(u.id, tur(d.get("ua")))); }));
const uids = new Set(us.map(u => u.id));
(await db.collection("errors").select("uid", "ua").limit(5000).get()).docs.forEach(d => { if (uids.has(d.get("uid"))) ekle(d.get("uid"), tur(d.get("ua"))); });
const say = {}, kombin = {};
for (const s of Object.values(kim)) { for (const t of s) say[t] = (say[t] || 0) + 1; const k = [...s].sort().join(" + "); kombin[k] = (kombin[k] || 0) + 1; }
console.log("CIHAZ " + JSON.stringify({ uye: us.length, bilinen: Object.keys(kim).length, bilinmeyen: us.length - Object.keys(kim).length, tur: say, kombin }));
