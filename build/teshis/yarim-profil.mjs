// Girişi başarıp profili olmayanlar: cihaz kayıtlarıyla (zamanı aynı) eşleştirip nerede kaldıklarını sayar. Sadece okur, kimlik yazdırmaz.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore(), G = 864e5, now = Date.now(), sinir = now - 6 * G, sa = t => new Date(t + 108e5).toISOString().slice(5, 16);
const C = {};
for (let i = 0; i < 8; i++) { const g = new Date(now + 108e5 - i * G).toISOString().slice(0, 10); for (const d of (await db.collection(`istatistik/${g}/tekil`).get()).docs) { const k = d.id.lastIndexOf("_"), a = d.id.slice(0, k), c = d.id.slice(k + 1); if (/^kw|^sehir/.test(a)) continue; const t = d.data().ts || 0; const o = C[c] || (C[c] = {}); if (!o[a] || t < o[a]) o[a] = t; } }
const L = Object.entries(C), silinen = new Set(); let s; const P = [], T = { var: 0, yok: 0 };
do { const r = await admin.auth().listUsers(1000, s); s = r.pageToken; for (const u of r.users) { const c = Date.parse(u.metadata.creationTime); if (!(c > sinir)) continue; const v = (await db.doc(`users/${u.uid}`).get()).exists; T[v ? "var" : "yok"]++; P.push({ v, c, son: Date.parse(u.metadata.lastSignInTime || 0), yen: Date.parse(u.metadata.lastRefreshTime || 0), p: ((u.providerData[0] || {}).providerId || "kod").replace(".com", ""), dis: u.disabled }); } } while (s);
console.log("YP toplam", JSON.stringify(T));
for (const v of [false, true]) { const o = {}; for (const x of P.filter(x => x.v === v)) {
  const ad = { google: "gOk", apple: "aOk", kod: "kodGirdi", password: "kodGirdi" }[x.p] || "gOk"; let en = null, f = 25e3;
  for (const [c, m] of L) { if (m[ad] && Math.abs(m[ad] - x.c) < f) { f = Math.abs(m[ad] - x.c); en = m; } }
  const ort = !en ? "eslesmedi" : en.uygActi ? "android" : en.iosActi ? "iphone" : en.webview ? "webview" : "web";
  const yer = !en ? "" : en.obBitti ? "obBitti" : en.obAdim4 ? "adim4" : en.obAdim3 ? "adim3" : en.obAdim2 ? "adim2" : en.obAdim1 ? "adim1" : en.obAdim0 ? "adim0" : "HİÇ EKRAN YOK";
  if (!v) console.log("YP tek", sa(x.c), x.p, ort, yer, "ayniOturumDk", x.yen ? Math.round((x.yen - x.c) / 6e4) : "-", "tekrarGiris", x.son - x.c > 6e4 ? "evet" : "hayir", en ? Object.keys(en).filter(a => !/^k_/.test(a)).sort((a, b) => en[a] - en[b]).map(a => a + "+" + Math.round((en[a] - x.c) / 1e3)).join(" ") : "");
  const k = [x.p, ort, yer].join(" "); o[k] = (o[k] || 0) + 1; } console.log("YP", v ? "PROFİLİ VAR" : "PROFİLİ YOK", JSON.stringify(o)); }
const sl = await db.collection("silinenler").get().catch(() => null); if (sl) console.log("YP silinenler son6gun", sl.docs.filter(d => { const t = d.get("ts"); return (t && t.toMillis ? t.toMillis() : +t || 0) > sinir; }).length);
// kim bunlar: test/inceleme hesabı mı, hesabını silen mi
{ const crypto = await import("node:crypto"), D = {}; s = undefined; const sd = sl ? sl.docs.map(d => ({ id: d.id, ...d.data() })) : [];
  console.log("YP silinen kayıt alanları", sd[0] ? Object.keys(sd[0]).join() : "-");
  do { const r = await admin.auth().listUsers(1000, s); s = r.pageToken; for (const u of r.users) { const c = Date.parse(u.metadata.creationTime); if (!(c > sinir)) continue; if ((await db.doc(`users/${u.uid}`).get()).exists) continue;
    const e = (u.email || "").toLowerCase(), alan = e.split("@")[1] || "-", tur = /cloudtestlab|google\.com$|apple\.com$/.test(alan) ? alan : /gmail|hotmail|outlook|icloud|yahoo|yandex/.test(alan) ? "normal" : "diger";
    const sil = sd.some(x => [x.id, x.uid].includes(u.uid) || x.id === crypto.createHash("sha256").update(u.uid).digest("hex").slice(0, 40));
    const alt = (await db.doc(`users/${u.uid}`).listCollections()).map(x => x.id).sort().join("+");
    const ban = (await db.doc(`bans/${u.uid}`).get()).exists;
    const k = [sa(c).slice(0, 5), ((u.providerData[0] || {}).providerId || "kod"), tur, sil ? "SİLİNDİ" : "", ban ? "BAN" : "", "alt:" + (alt || "yok"), /(test|robot|bot)\b|[0-9]{5,}@/.test(e) ? "adı-teste-benziyor" : "", u.disabled ? "kapali" : ""].join(" "); D[k] = (D[k] || 0) + 1; } } while (s);
  Object.entries(D).sort().forEach(x => console.log("YP kim", x[1], x[0])); }
