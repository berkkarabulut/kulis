// Panel şablonu için (21 Ara 2026): Kulis açıldığından beri her gün için sadece sayılar, JSON satırı olarak.
// Yeni üye (kadın/erkek, ekip hariç), ziyaretçi, kayıt adımları, mesajlaşan, eşleşme, astrolog. Kişisel bilgi yok.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore();
const ms = x => x && x.toMillis ? x.toMillis() : 0;
const gun = t => new Date(t + 3 * 36e5).toISOString().slice(0, 10);
const ekip = new Set([...(((await db.doc("config/admins").get()).data() || {}).uids || []), ...(((await db.doc("config/mods").get()).data() || {}).uids || [])]);
const G = {};
const g = k => G[k] || (G[k] = { y: 0, k: 0, e: 0 });
const us = await db.collection("users").select("createdAt", "guest", "g").get();
for (const d of us.docs) { if (d.get("guest") || ekip.has(d.id)) continue; const t = ms(d.get("createdAt")); if (!t) continue; const o = g(gun(t)); o.y++; if (d.get("g") === "Kadın") o.k++; else if (d.get("g") === "Erkek") o.e++; }
const ist = await db.collection("istatistik").get();
const v = (x, a) => x[a + "_t"] != null ? x[a + "_t"] : (x[a] || 0);
for (const d of ist.docs) {
  if (!/^\d{4}-\d\d-\d\d$/.test(d.id)) continue; const x = d.data(), o = g(d.id);
  Object.assign(o, { z: v(x, "misafir"), ka: v(x, "kayitAc"), ki: v(x, "kodIste"), kg: v(x, "kodGirdi"), gt: v(x, "gTik"), go: v(x, "gOk"),
    mk: Math.max(0, (x.e_mk || 0) + (x.g_mk || 0)), es: (x.e_esles || 0) + (x.g_esles || 0), is: (x.e_istek || 0) + (x.g_istek || 0), pe: (x.e_perde || 0) + (x.g_perde || 0), ku: v(x, "uygKurulum") });
}
const ar = (await db.collection("astroArsiv").get()).docs.map(d => d.data());
for (const x of ar) { const t = ms(x.ts); if (t) { const o = g(gun(t)); o.as = (o.as || 0) + 1; } if (x.cevap && ms(x.cevap.ts)) { const o = g(gun(ms(x.cevap.ts))); o.ac = (o.ac || 0) + 1; } if (x.ek && ms(x.ek.ts)) { const o = g(gun(ms(x.ek.ts))); o.ae = (o.ae || 0) + 1; } if (x.ekCevap && ms(x.ekCevap.ts)) { const o = g(gun(ms(x.ekCevap.ts))); o.ac = (o.ac || 0) + 1; } }
const out = {}; Object.keys(G).sort().forEach(k => { if (k >= "2026-11-01") out[k] = G[k]; });
console.log("SERI " + JSON.stringify(out));
