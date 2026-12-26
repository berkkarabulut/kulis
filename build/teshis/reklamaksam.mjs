// Bu akşam: 18:05'ten beri reklamdan gelen, kalan, kayıt açan, üye olan; önceki günlerin aynı saatiyle karşılaştırma. Sadece sayı.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore(), S = 36e5, tr = t => new Date(t + 3 * S), gun = t => tr(t).toISOString().slice(0, 10), P = (...a) => console.log("R", ...a), simdi = Date.now();
const bas0 = new Date(gun(simdi) + "T00:00:00+03:00").getTime(), G0 = bas0 - 5 * 24 * S;
const us = (await db.collection("users").where("createdAt", ">=", new Date(G0)).get()).docs.filter(d => !d.get("guest")).map(d => ({ id: d.id, t: d.get("createdAt").toMillis(), g: d.get("g") }));
const kay = {}; for (let i = 0; i < us.length; i += 200) (await db.getAll(...us.slice(i, i + 200).map(u => db.doc(`users/${u.id}/private/info`)))).forEach(d => { kay[d.ref.parent.parent.id] = d.exists ? d.data().k || "" : ""; });
const sf = simdi - bas0;
for (let n = 5; n >= 0; n--) { const b = bas0 - n * 24 * S, g = gun(b + S), K = {};
  (await db.collection(`istatistik/${g}/tekil`).get()).docs.forEach(d => { const j = d.id.lastIndexOf("_"); (K[d.id.slice(j + 1)] ||= {})[d.id.slice(0, j)] = d.get("ts") || 0; });
  for (const [ad, a, e] of [["18:05-şimdi", b + 18.08 * S, b + sf], ["00-18:05", b, b + 18.08 * S]]) {
    const o = {}, say = { hepsi: 0, kayitAc: 0, obBitti: 0 };
    Object.values(K).forEach(k => { const ilk = Math.min(...Object.values(k).filter(x => x)); if (ilk >= a && ilk < e) { say.hepsi++; if (k.kayitAc) say.kayitAc++; if (k.obBitti) say.obBitti++; }
      const z = Object.keys(k).find(x => /^k_r/.test(x)); if (!z || k[z] < a || k[z] >= e) return; const q = o[z.slice(2)] ||= { gelen: 0, kalan: 0, web: 0, kayit: 0, kod: 0 }; q.gelen++; if (k.sehir) q.kalan++; if (k.webview) q.web++; if (k.kayitAc) q.kayit++; if (k.kodIste) q.kod++; });
    const u = us.filter(x => x.t >= a && x.t < e), r = u.filter(x => /^r\d+$/.test(kay[x.id])), c = l => `${l.length}(K${l.filter(x => x.g === "Kadın").length})`;
    P(g, ad, "ziyaretçi", JSON.stringify(say), "üye", c(u), "reklam üye", c(r), JSON.stringify(r.reduce((m, x) => (m[kay[x.id]] = (m[kay[x.id]] || 0) + 1, m), {})), "| link", JSON.stringify(o)); } }
P("bugün 17:00 sonrası üyeler", us.filter(x => x.t > bas0 + 17 * S).map(x => tr(x.t).toISOString().slice(11, 16) + (x.g || "?")[0] + (kay[x.id] ? ":" + kay[x.id] : "")).sort().join(" "));
const d = (await db.doc("istatistik/" + gun(simdi)).get()).data() || {}, sa = d.sa || {};
for (const k of ["misafir_t", "webview", "duvar", "kayitAc", "gTik", "gOk", "gHata", "aTik", "aOk", "kodIste", "kodGitti", "kodHata", "kodGirdi", "obAdim1", "obBitti", "obHata", "uygKurulum", "iosKurulum"]) if (sa[k]) P("saat", k, JSON.stringify(Object.fromEntries(Object.entries(sa[k]).sort().filter(([h]) => h >= "14"))));
const er = (await db.collection("errors").get()).docs.map(x => x.data()).filter(x => x.ts && x.ts.toMillis && x.ts.toMillis() > bas0 + 17.8 * S), E = {}; er.forEach(x => { const k = x.where + " | " + String(x.msg || "").replace(/[A-Za-z0-9]{20,}/g, "<id>").replace(/https?:\/\/\S+/g, "<url>").replace(/[“"].*?[”"]/g, "<yazı>").slice(0, 100); E[k] = (E[k] || 0) + 1; }); P("17:50'den beri hata", JSON.stringify(E));
process.exit(0);
