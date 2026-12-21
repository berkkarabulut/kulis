// Aktif üye sayısı (21 Ara 2026): son 1/3/7/30/365 günde siteye giren üye (lastSeen), ekip ve misafir hariç. Sadece sayı.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore();
const ekip = new Set([...(((await db.doc("config/admins").get()).data() || {}).uids || []), ...(((await db.doc("config/mods").get()).data() || {}).uids || [])]);
const us = await db.collection("users").select("lastSeen", "createdAt", "guest").get();
const ms = x => x && x.toMillis ? x.toMillis() : 0;
const bugunBas = (() => { const d = new Date(Date.now() + 3 * 36e5); d.setUTCHours(0, 0, 0, 0); return d.getTime() - 3 * 36e5; })();
const l = us.docs.filter(d => !d.get("guest") && !ekip.has(d.id)).map(d => Math.max(ms(d.get("lastSeen")), ms(d.get("createdAt"))));
const o = { toplam: l.length };
for (const n of [1, 3, 7, 30, 365]) o["g" + n] = l.filter(t => t >= bugunBas - (n - 1) * 864e5).length;
console.log("AKTIF " + JSON.stringify(o));
