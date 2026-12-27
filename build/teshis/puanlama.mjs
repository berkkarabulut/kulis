// Salt okunur: puanlama bildirimi kime gitti, metin kadına ve erkeğe doğru mu ayrıldı (sadece sayı; kişi bilgisi yazdırmaz)
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" }); const db = admin.firestore();
const bas = Date.UTC(2026, 11, 26, 12, 0), c = {}, ek = (k, n = 1) => c[k] = (c[k] || 0) + n;
const ds = (await db.collection("tanitim").get()).docs.filter(d => !d.id.startsWith("_"));
for (const d of ds) {
  const x = d.data(), u = await db.doc("users/" + d.id).get(), g = u.get("g") || "bos";
  if (x.puanTik) ek(`magazaya giden ya da puan verdim diyen (${g})`);
  if (x.kapali) ek(`duyuru kapali (${g})`);
  if (!(x.pSon >= bas)) continue;
  ek(`puan bildirimi (${g})`);
  if (x.puanTik) ek(`bildirim alip magazaya giden (${g})`);
  const ns = await db.collection(`users/${d.id}/notifs`).where("type", "==", "puan").get();
  for (const n of ns.docs) { const t = n.get("ts"); if (t && t.toMillis() >= bas) ek(`METIN ${g} | okundu=${!!n.get("read")} | ${n.get("text")}`); }
}
console.log("yeniUyeSeri ayari:", (await db.doc("config/genel").get()).get("yeniUyeSeri"));
for (const k of Object.keys(c).sort()) console.log("PUAN", c[k], k);
