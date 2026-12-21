// Tahmin ekranı için (21 Ara 2026): her gün kaç üye hangi kaynaktan (reklam linki k=r..) geldi, kaçı geri döndü. Sadece sayı.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore();
const ms = x => x && x.toMillis ? x.toMillis() : 0;
const gun = t => new Date(t + 3 * 36e5).toISOString().slice(0, 10);
const ekip = new Set([...(((await db.doc("config/admins").get()).data() || {}).uids || []), ...(((await db.doc("config/mods").get()).data() || {}).uids || [])]);
const us = await db.collection("users").select("createdAt", "lastSeen", "guest").get();
const G = {};
let gelen2gun = 0, uygun = 0;
await Promise.all(us.docs.map(async d => {
  if (d.get("guest") || ekip.has(d.id)) return;
  const c = ms(d.get("createdAt")), s = ms(d.get("lastSeen")); if (!c) return;
  const p = await db.doc(`users/${d.id}/private/info`).get().catch(() => null), k = p && p.exists ? p.get("k") : null;
  const o = G[gun(c)] || (G[gun(c)] = { r: 0, d: 0, don: 0, n: 0 });
  o.n++; if (typeof k === "string" && /^r\d+$/.test(k)) o.r++; else o.d++;
  if (Date.now() - c > 2 * 864e5) { uygun++; if (s - c > 20 * 36e5) { gelen2gun++; o.don++; } }
}));
console.log("KAYNAK " + JSON.stringify(Object.fromEntries(Object.entries(G).sort())));
console.log("DONUS " + JSON.stringify({ uygun, ertesiGunDonen: gelen2gun }));
