// Son üyelerde bildirim neden kapalı: sadece sayılar. Hiçbir şey yazmaz, kişisel bilgi basmaz.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore(), ms = t => t && t.toMillis ? t.toMillis() : +t || 0, gun = t => new Date(t + 3 * 36e5).toISOString().slice(0, 10);
const us = (await db.collection("users").get()).docs.filter(d => !d.get("guest") && ms(d.get("createdAt"))).sort((a, b) => ms(b.get("createdAt")) - ms(a.get("createdAt")));
const oku = async d => {
  const [p, c, a] = await Promise.all([db.collection(`users/${d.id}/push`).get(), db.doc(`users/${d.id}/private/cihaz`).get(), db.collection("accessLogs").where("uid", "==", d.id).select("ts").get()]);
  const l = Object.entries((c.exists && c.data().l) || {}).sort((x, y) => x[1] - y[1]).map(x => x[0]);
  const uyg = l.find(x => /_uyg$/.test(x)), yer = uyg || l.find(x => /_ana$/.test(x)) || l[l.length - 1] || "bilinmiyor";
  return { acik: !p.empty, yer, gunSay: new Set(a.docs.map(x => gun(ms(x.get("ts"))))).size, t: ms(d.get("createdAt")) };
};
const hepsi = []; for (let i = 0; i < us.length; i += 25) hepsi.push(...await Promise.all(us.slice(i, i + 25).map(oku)));
const tablo = (ad, l) => {
  const y = (b, f) => { console.log(`\n${ad} · ${b}`); const o = {}; l.forEach(x => { const k = f(x); (o[k] ||= [0, 0]); o[k][0]++; if (x.acik) o[k][1]++; }); Object.entries(o).sort((a, b) => b[1][0] - a[1][0]).forEach(([k, v]) => console.log(`  ${k}: ${v[0]} üye, açık ${v[1]} (%${Math.round(100 * v[1] / v[0])})`)); };
  console.log(`\n=== ${ad}: ${l.length} üye, açık ${l.filter(x => x.acik).length}, ${gun(Math.min(...l.map(x => x.t)))} → ${gun(Math.max(...l.map(x => x.t)))}`);
  y("nereden giriyor", x => x.yer); y("kaç ayrı gün girdi", x => x.gunSay >= 3 ? "3+ gün" : x.gunSay + " gün"); y("yer + gün", x => x.yer + (x.gunSay >= 2 ? " / geri gelen" : " / tek gün")); y("üye olduğu gün", x => gun(x.t));
};
tablo("SON 100", hepsi.slice(0, 100)); tablo("ÖNCEKİLER", hepsi.slice(100));
// Android uygulaması: telefonun sürümüne göre (12 ve altında telefon ayrıca izin sormaz)
{ const o = {}; let n = 0;
  await Promise.all(us.slice(0, 100).map(async (d, i) => { const h = hepsi[i]; if (h.yer !== "android_uyg") return; n++;
    const a = await db.collection("accessLogs").where("uid", "==", d.id).select("ua", "ts").get();
    const s = a.docs.sort((x, y) => ms(y.get("ts")) - ms(x.get("ts"))).map(x => String(x.get("ua") || "")).filter(x => /; wv\)/.test(x)).map(x => (x.match(/Android (\d+)/) || [])[1]).find(Boolean);
    const k = !s ? "?" : +s <= 12 ? "12 ve altı" : "13 ve üstü"; (o[k] ||= [0, 0]); o[k][0]++; if (h.acik) o[k][1]++; }));
  console.log(`\n=== SÜRÜM (son 100, android uygulaması ${n})`); for (const [k, v] of Object.entries(o)) console.log(`  Android ${k}: ${v[0]} üye, açık ${v[1]}`); }

{ const d = (await db.doc("istatistik/" + gun(Date.now())).get()).data() || {}; console.log("\n=== SAYAÇ " + ["bldGor","bldAc","bldRed","bldSonra","bldMagaza"].map(k => k + ":" + (d[k + "_t"] || 0)).join(" "));
  const c = Date.parse("2026-12-26T09:27:00Z"), y = hepsi.filter(x => x.t >= c); console.log("=== CANLIDAN SONRA üye " + y.length + ", açık " + y.filter(x => x.acik).length); }

{ const c = Date.parse("2026-12-26T09:27:00Z"), a = await db.collection("accessLogs").where("ts", ">=", new Date(c)).get(), m = new Map();
  a.docs.forEach(x => { const u = x.get("uid"), o = m.get(u) || { t: 0, son: 0, act: new Set() }; const t = ms(x.get("ts")); o.t = o.t ? Math.min(o.t, t) : t; o.son = Math.max(o.son, t); o.act.add(x.get("act")); m.set(u, o) });
  const h = new Map(us.map((d, i) => [d.id, hepsi[i]])), say = {}; for (const [u, o] of m) { const x = h.get(u); const k = (x ? x.yer + (x.acik ? " açık" : " KAPALI") : "?") + (o.act.has("giris") ? " giriş" : " (açık sayfa)"); say[k] = (say[k] || 0) + 1 }
  console.log("=== YAYINDAN BERİ giren üye " + m.size + " " + JSON.stringify(say));
  const g = gun(Date.now()); const tk = await db.collection("istatistik/" + g + "/tekil").where("ts", ">=", c).get(), o = {}; tk.docs.forEach(x => { const k = x.id.replace(/_[^_]+$/, ""); o[k] = (o[k] || 0) + 1 }); console.log("=== YAYINDAN BERİ tekil sayaçlar " + JSON.stringify(o)); }
