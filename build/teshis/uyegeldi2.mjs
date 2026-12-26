// Reklam reklam: gelen, 4 saniyeden uzun kalan, kayıt ekranını açan, üye olan. Dün 13:40'tan beri + bu sabah. Sadece sayı.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore(), S = 36e5, tr = t => new Date(t + 3 * S), gun = t => tr(t).toISOString().slice(0, 10), simdi = Date.now();
const us = (await db.collection("users").where("createdAt", ">=", new Date(simdi - 40 * S)).get()).docs.filter(d => !d.get("guest"));
const kay = {}; (us.length ? await db.getAll(...us.map(u => db.doc(`users/${u.id}/private/info`))) : []).forEach(d => { kay[d.ref.parent.parent.id] = d.exists ? d.data().k || "" : ""; });
const bas = new Date(gun(simdi) + "T00:00:00+03:00").getTime();
const T = {}; for (const g of [gun(simdi - 24 * S), gun(simdi)]) (await db.collection(`istatistik/${g}/tekil`).get()).docs.forEach(d => { const j = d.id.lastIndexOf("_"), c = g + d.id.slice(j + 1); (T[c] ||= {})[d.id.slice(0, j)] = d.get("ts") || 0; });
for (const [ad, a, b] of [["dün 13:40-24", bas - 10.33 * S, bas], ["bugün 00-08", bas, bas + 8 * S], ["bugün 08-14", bas + 8 * S, bas + 14 * S], ["bugün 14-şimdi", bas + 14 * S, simdi], ["DÜN TÜM", bas - 24 * S, bas], ["BUGÜN TÜM", bas, simdi]]) {
  const o = {}; Object.values(T).forEach(k => { const z = Object.keys(k).find(x => /^k_r/.test(x)); if (!z || k[z] < a || k[z] >= b) return; const q = o[z.slice(2)] ||= { gelen: 0, kalan: 0, kayit: 0, uye: 0 }; q.gelen++; if (k.sehir) q.kalan++; if (k.kayitAc) q.kayit++; });
  us.forEach(u => { const t = u.get("createdAt").toMillis(), k = kay[u.id]; if (t >= a && t < b && o[k]) o[k].uye++; });
  console.log("R", ad, JSON.stringify(o));
}
const ku = Object.values(T).filter(k => (k.uygKurulum || k.iosKurulum) > bas + 10 * S).map(k => (k.uygKurulum ? "A" : "i") + tr(k.uygKurulum || k.iosKurulum).toISOString().slice(11, 16)).sort();
console.log("R kurulum 10'dan sonra:", ku.join(" "));
console.log("R son üyeler:", us.map(u => tr(u.get("createdAt").toMillis()).toISOString().slice(5, 16)).sort().slice(-5).join(" , "));

for (const [ad, a, b] of [["dün", bas - 24 * S, bas], ["bugün", bas, simdi]]) { const l = us.filter(u => { const t = u.get("createdAt").toMillis(); return t >= a && t < b; }); const r = l.filter(u => /^r\d+$/.test(kay[u.id])); const c = x => `${x.length} (K ${x.filter(u => u.get("g") === "Kadın").length})`; console.log("R üye", ad, "toplam", c(l), "reklam", c(r), "kaynak", JSON.stringify(r.reduce((o, u) => { const k = kay[u.id] + "/" + String(u.get("g"))[0]; o[k] = (o[k] || 0) + 1; return o; }, {}))); }
