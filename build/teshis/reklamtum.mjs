// 16 Aralık'tan beri gün gün, reklam linki başına gelen / kayıt açan / üye. Sadece sayı.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore(), S = 36e5, tr = t => new Date(t + 3 * S), gun = t => tr(t).toISOString().slice(0, 10), P = (...a) => console.log("R", ...a);
const bas = new Date("2026-12-16T00:00:00+03:00").getTime();
const us = (await db.collection("users").where("createdAt", ">=", new Date(bas)).get()).docs.filter(d => !d.get("guest"));
const kay = {}; for (let i = 0; i < us.length; i += 200) (await db.getAll(...us.slice(i, i + 200).map(u => db.doc(`users/${u.id}/private/info`)))).forEach(d => { kay[d.ref.parent.parent.id] = d.exists ? d.data().k || "" : ""; });
const T = {}; const ek = (r, f, n = 1) => { (T[r] ||= {})[f] = (T[r][f] || 0) + n; };
for (let t = bas; t <= Date.now(); t += 24 * S) { const g = gun(t), K = {};
  (await db.collection(`istatistik/${g}/tekil`).get()).docs.forEach(d => { const j = d.id.lastIndexOf("_"); (K[d.id.slice(j + 1)] ||= {})[d.id.slice(0, j)] = 1; });
  const o = {}; Object.values(K).forEach(k => { const z = Object.keys(k).find(x => /^k_r/.test(x)); if (!z) return; const r = z.slice(2); (o[r] ||= [0, 0, 0, 0])[0]++; ek(r, "gelen"); if (k.kayitAc) { o[r][1]++; ek(r, "kayit"); } });
  us.forEach(u => { if (gun(u.get("createdAt").toMillis()) !== g) return; const r = kay[u.id]; if (!/^r\d+$/.test(r)) return; o[r] ||= [0, 0, 0, 0]; o[r][2]++; ek(r, "uye"); if (u.get("g") === "Kadın") { o[r][3]++; ek(r, "kadin"); } });
  P(g, "[gelen,kayıt,üye,kadın]", JSON.stringify(o)); }
for (const [r, v] of Object.entries(T)) P("TOPLAM", r, JSON.stringify(v));
process.exit(0);
