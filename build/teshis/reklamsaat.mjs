// Son 6 günde saat saat reklam tıklaması ve yeni üye (sadece sayı, kişisel bilgi yazmaz, hiçbir şeyi değiştirmez)
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore(), TR = 3 * 36e5, simdi = Date.now();
const gun = t => new Date(t + TR).toISOString().slice(0, 10), saat = t => new Date(t + TR).getUTCHours(), dk = t => { const d = new Date(t + TR); return d.getUTCHours() * 60 + d.getUTCMinutes(); };
const lim = dk(simdi), hh = t => new Date(t + TR).toISOString().slice(11, 16);
console.log("RS simdi", hh(simdi));
const yon = new Set(((await db.doc("config/admins").get()).data()?.uids) || []);
const us = (await db.collection("users").where("createdAt", ">=", admin.firestore.Timestamp.fromMillis(simdi - 7 * 864e5)).get()).docs.filter(d => !yon.has(d.id) && !d.get("guest"));
const ks = {}; for (const d of us) ks[d.id] = ((await db.doc("adminPrivate/" + d.id).get()).data() || {}).k || "";
for (let i = 5; i >= 0; i--) {
  const g = gun(simdi - i * 864e5);
  const t = (await db.collection(`istatistik/${g}/tekil`).get()).docs.map(d => ({ a: d.id.split("_").slice(0, -1).join("_"), ts: d.data().ts })).filter(x => x.ts);
  const rek = t.filter(x => /^k_r\d+$/.test(x.a)), son = Math.max(0, ...rek.map(x => x.ts));
  const h = Array(24).fill(0); rek.forEach(x => h[saat(x.ts)]++);
  const kod = {}, kodE = {}; rek.forEach(x => { kod[x.a] = (kod[x.a] || 0) + 1; if (dk(x.ts) <= lim) kodE[x.a] = (kodE[x.a] || 0) + 1; });
  const mis = t.filter(x => x.a === "misafir");
  const u = us.map(d => ({ ts: d.get("createdAt").toMillis(), g: d.get("g"), k: ks[d.id] })).filter(x => gun(x.ts) === g), e = u.filter(x => dk(x.ts) <= lim);
  const oz = l => `${l.length} (K${l.filter(x => x.g === "Kadın").length} E${l.filter(x => x.g === "Erkek").length} reklam${l.filter(x => /^r\d+$/.test(x.k)).length})`;
  console.log("RS", g, "| tıklama bu saate kadar", JSON.stringify(kodE), "gün", JSON.stringify(kod), "son", son ? hh(son) : "-", "| misafir bu saate kadar", mis.filter(x => dk(x.ts) <= lim).length, "gün", mis.length, "| üye bu saate kadar", oz(e), "gün", oz(u));
  console.log("RS   saat saat reklam:", h.join(" "));
}
