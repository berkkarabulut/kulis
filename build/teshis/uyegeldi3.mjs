// Kayda basıp bitirmeyenler ve hata akışı. Kimlik, ad, yazı yazdırmaz.
import admin from "firebase-admin";
import { getDatabaseWithUrl } from "firebase-admin/database";
import fs from "node:fs";
const url = (fs.readFileSync("functions/index.js", "utf8").match(/https:\/\/[a-z0-9.-]+firebasedatabase\.app/) || fs.readFileSync("functions/denetim.js", "utf8").match(/https:\/\/[a-z0-9.-]+firebasedatabase\.app/) || [])[0];
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore(), S = 36e5, tr = t => new Date(t + 3 * S), gun = t => tr(t).toISOString().slice(0, 10), P = (...a) => console.log("R", ...a), sa = t => tr(t).toISOString().slice(11, 16);
for (const i of [1, 0]) {
  const g = gun(Date.now() - i * 24 * S), K = {};
  (await db.collection(`istatistik/${g}/tekil`).get()).docs.forEach(d => { const j = d.id.lastIndexOf("_"); (K[d.id.slice(j + 1)] ||= []).push([d.id.slice(0, j), d.get("ts") || 0]); });
  const l = Object.values(K).map(x => x.sort((a, b) => a[1] - b[1])).filter(x => x.some(y => /^(kayitAc|gTik|aTik|kodIste|obHata|obAdim)/.test(y[0]))).sort((a, b) => a[0][1] - b[0][1]);
  P("==", g, "kayda dokunan", l.length, "bitiren", l.filter(x => x.some(y => y[0] === "obBitti")).length);
  l.filter(x => !x.some(y => y[0] === "obBitti") || x.some(y => /Hata/.test(y[0]))).forEach(x => P(sa(x[0][1]), x.filter(y => !/^(sehir|misafir$|uygActi|iosActi|playBant|playTanit|igPop|rkGor|puanPop)/.test(y[0])).map(y => y[0] + "+" + Math.round((y[1] - x[0][1]) / 1000)).join(" ")));
}
try { const s = await getDatabaseWithUrl(url).ref("denetim/akis").orderByChild("ts").startAt(Date.now() - 48 * S).get(), o = {}; let n = 0; s.forEach(c => { const v = c.val(); n++; if (v.t === "sorun") { const k = gun(v.ts).slice(8) + " " + sa(v.ts).slice(0, 2) + "h " + v.k + " " + String(v.x || "").slice(0, 40); o[k] = (o[k] || 0) + 1; } }); P("akış satırı", n); Object.entries(o).sort().forEach(([k, v]) => P("sorun", v + "x", k)); } catch (e) { P("akış okunamadı", String(e && e.message).slice(0, 120)); }
const dn = await db.collection("denetim").orderBy("ts", "desc").limit(400).get(); const o = {}; dn.docs.forEach(d => { const k = d.get("k"); if (/hata|temiz/i.test(k)) o[k] = (o[k] || 0) + 1; }); P("denetim", JSON.stringify(o));
process.exit(0);
