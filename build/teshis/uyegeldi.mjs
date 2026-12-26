// Üye neden gelmiyor: son 9 günün aynı saat karşılaştırması. Sadece sayı yazar, hiçbir şey değiştirmez.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore();
const S = 36e5, tr = t => new Date(t + 3 * S), gun = t => tr(t).toISOString().slice(0, 10), saat = t => tr(t).getUTCHours() + tr(t).getUTCMinutes() / 60;
const simdi = Date.now(), ss = saat(simdi), p2 = (a, b) => b ? Math.round(100 * a / b) + "%" : "-";
const gunler = []; for (let i = 8; i >= 0; i--) gunler.push(gun(simdi - i * 24 * S));
const us = (await db.collection("users").where("createdAt", ">=", new Date(gunler[0] + "T00:00:00+03:00")).get()).docs.map(d => ({ id: d.id, ...d.data() })).filter(u => !u.guest && u.createdAt);
const kay = {}; for (let i = 0; i < us.length; i += 200) (await db.getAll(...us.slice(i, i + 200).map(u => db.doc(`users/${u.id}/private/info`)))).forEach(d => { kay[d.ref.parent.parent.id] = d.exists ? d.data().k || "" : ""; });
const pencere = [[0, 6], [6, 11], [11, ss], [0, ss], [ss, 24]];
console.log("şimdi", ss.toFixed(2));
for (const g of gunler) {
  const t = (await db.collection(`istatistik/${g}/tekil`).get()).docs.map(d => { const i = d.id.lastIndexOf("_"); return { a: d.id.slice(0, i), c: d.id.slice(i + 1), s: saat(d.get("ts") || 0) }; });
  const u = us.filter(x => gun(x.createdAt.toMillis()) === g);
  console.log(`== ${g} toplam üye ${u.length} (K ${u.filter(x => x.g === "Kadın").length})`);
  for (const [a, b] of pencere) {
    const w = t.filter(x => x.s >= a && x.s < b), set = f => new Set(w.filter(x => f(x.a)).map(x => x.c)), n = k => set(x => x === k).size;
    const rek = set(x => /^k_r\d+$/.test(x)), ka = new Set(t.filter(x => x.a === "kayitAc").map(x => x.c)), bit = new Set(t.filter(x => x.a === "obBitti").map(x => x.c));
    const ms = set(x => x === "misafir"), org = [...ms].filter(c => !rek.has(c));
    const uu = u.filter(x => { const s = saat(x.createdAt.toMillis()); return s >= a && s < b; });
    console.log(`  ${a}-${(+b).toFixed(1)}: misafir ${ms.size} | reklam ${rek.size}, kayıt açan ${[...rek].filter(c => ka.has(c)).length} (${p2([...rek].filter(c => ka.has(c)).length, rek.size)}), bitiren ${[...rek].filter(c => bit.has(c)).length} | reklamsız ${org.length}, kayıt açan ${org.filter(c => ka.has(c)).length} (${p2(org.filter(c => ka.has(c)).length, org.length)}) | duvar ${n("duvar")} webview ${n("webview")} tarayiciAc ${n("tarayiciAc")} | uyg kurulum A${n("uygKurulum")} i${n("iosKurulum")} | ÜYE ${uu.length} reklamdan ${uu.filter(x => /^r\d+$/.test(kay[x.id])).length}`);
  }
}
const b0 = us.filter(x => gun(x.createdAt.toMillis()) === gunler[8]).sort((a, b) => a.createdAt - b.createdAt);
console.log("bugünküler:", b0.map(x => tr(x.createdAt.toMillis()).toISOString().slice(11, 16) + " " + (x.g || "?")[0]).join(", "));
const er = await db.collection("errors").where("ts", ">=", new Date(simdi - 14 * S)).get(); const E = {};
er.docs.forEach(d => { const k = tr(d.get("ts").toMillis()).toISOString().slice(11, 13) + " " + d.get("where") + " | " + String(d.get("msg")).replace(/[A-Za-z0-9]{20,}/g, "<id>").slice(0, 140); E[k] = (E[k] || 0) + 1; });
console.log("hatalar (14 saat)", er.size); Object.entries(E).sort().forEach(([k, n]) => console.log("  ", n, k));
// bugünkü reklam ziyaretçileri tek tek (kimliksiz)
const t = (await db.collection(`istatistik/${gunler[8]}/tekil`).get()).docs.map(d => { const i = d.id.lastIndexOf("_"); return { a: d.id.slice(0, i), c: d.id.slice(i + 1), s: d.get("ts") || 0 }; });
const kisi = {}; t.forEach(x => (kisi[x.c] ||= []).push(x));
Object.values(kisi).map(l => l.sort((a, b) => a.s - b.s)).filter(l => saat(l[0].s) >= 8 && l.some(x => x.a === "misafir" || /^k_/.test(x.a))).sort((a, b) => a[0].s - b[0].s).forEach(l => console.log("Y", tr(l[0].s).toISOString().slice(11, 16), l.map(x => x.a + "+" + Math.round((x.s - l[0].s) / 1000)).join(" ")));
