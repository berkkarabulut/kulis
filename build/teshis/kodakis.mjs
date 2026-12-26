// Bugün 20:30'dan beri kayda dokunan herkesin adım adım yolu. Kimlik, ad, e-posta yazdırmaz.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore(), S = 36e5, tr = t => new Date(t + 3 * S), gun = t => tr(t).toISOString().slice(0, 10), sa = t => tr(t).toISOString().slice(11, 16), P = (...a) => console.log("R", ...a), simdi = Date.now();
const bas = new Date(gun(simdi) + "T00:00:00+03:00").getTime(), K = {};
(await db.collection(`istatistik/${gun(simdi)}/tekil`).get()).docs.forEach(d => { const j = d.id.lastIndexOf("_"); (K[d.id.slice(j + 1)] ||= []).push([d.id.slice(0, j), d.get("ts") || 0]); });
const l = Object.values(K).map(x => x.sort((a, b) => a[1] - b[1])).filter(x => x.some(y => /^(kayitAc|gTik|aTik|kod|obHata|obAdim)/.test(y[0]) && y[1] > bas + 20.5 * S));
l.sort((a, b) => a[0][1] - b[0][1]).forEach(x => P(sa(x[0][1]), x.filter(y => !/^(sehir|misafir$|uygActi|iosActi|playBant|playTanit|igPop|rkGor|puanPop)/.test(y[0])).map(y => y[0] + "@" + sa(y[1])).join(" ")));
const d = (await db.doc("istatistik/" + gun(simdi)).get()).data() || {}; for (const [k, v] of Object.entries(d)) if (/^kod|posta|mail/i.test(k)) P("gün", k, JSON.stringify(v));
P("simdi", sa(simdi));
process.exit(0);
