// Günde 4 kez hata denetimi (27 Aralık 2026, Berk: "günde 4 kere hata kayıtlarını denetle, bundan sonra görevin"). Sadece okur, hiçbir şeyi değiştirmez.
// Deponun iş kayıtları HERKESE AÇIK: burada sadece TOPLAM yazılır. Üye adı, kimliği (kısaltması bile), kişinin hareketi, mesaj ya da itiraf metni YAZDIRILMAZ.
// Kaynak 1: Firestore errors (panelden silinince gider). Kaynak 2: denetim/akis (hatanın türü, saati, telefon türü ve site sürümü; 7 gün durur, panelden silinse de kalır).
import admin from "firebase-admin"; import { createRequire } from "node:module";
admin.initializeApp({ projectId: "kulis-1647d", databaseURL: "https://kulis-1647d-default-rtdb.europe-west1.firebasedatabase.app" });
const db = admin.firestore(), simdi = Date.now(), SA = 36e5, tr = t => new Date(t + 108e5).toISOString().slice(5, 16).replace("T", " ");
// yazar=...: 28 Aralık 2026'dan önceki site sürümü reddedilen itirafın kaydına üyenin bilgisini de yazıyordu, telefonunda eski sürüm açık olan yine gönderebilir
const temiz = s => String(s || "").replace(/\s*yazar=.*/s, "").replace(/https?:\/\/\S+/g, "<adres>").replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "<eposta>").replace(/[A-Za-z0-9_-]{18,}/g, "<kimlik>").replace(/\s+/g, " ").trim();
const cihaz = createRequire(import.meta.url)("../../functions/telefon-turu.js");
const model = ua => (/Android [\d.]+; ([^;)]+?)(?: Build[^;)]*)?[;)]/.exec(ua) || [])[1] || "";
const say = l => Object.entries(l.reduce((o, k) => (k && (o[k] = (o[k] || 0) + 1), o), {})).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, n]) => k + (n > 1 ? " ×" + n : "")).join(", ");
const pen = (l, a, b = 0) => l.filter(x => x.t > simdi - a * SA && x.t <= simdi - b * SA), kk = l => `${l.length}/${new Set(l.map(x => x.u)).size}`;

const s = await db.collection("errors").orderBy("ts", "desc").limit(1000).get();
const l = s.docs.map(d => { const v = d.data(), ua = String(v.ua || ""); return { t: v.ts?.toMillis?.() || 0, u: v.uid || "?", w: String(v.where || ""), m: temiz(v.msg), v: String(v.v || "-"), c: cihaz(ua), md: model(ua) }; });
console.log(`HATA zaman ${tr(simdi)} | panelde duran kayıt ${l.length}${l.length ? " | en eskisi " + tr(l[l.length - 1].t) : ""}`);
console.log(`HATA panel (kayıt/kişi): son 8 saat ${kk(pen(l, 8))} | son 24 saat ${kk(pen(l, 24))} | önceki 24 saat ${kk(pen(l, 48, 24))}`);
const gr = {}; for (const x of l) { const g = x.w + " | " + x.m.replace(/\d+/g, "#").slice(0, 140); (gr[g] = gr[g] || []).push(x); }
for (const [, x] of Object.entries(gr).sort((a, b) => b[1][0].t - a[1][0].t)) { if (x[0].t < simdi - 72 * SA) continue; const p = pen(x, 72);
  console.log(`HATA tür ${x[x.length - 1].t > simdi - 8 * SA ? "[YENİ] " : ""}${x[0].w} | son 8 sa ${kk(pen(x, 8))} | son 24 sa ${kk(pen(x, 24))} | önceki 24 sa ${kk(pen(x, 48, 24))} | ilk ${tr(x[x.length - 1].t)} | son ${tr(x[0].t)} | ${say(p.map(y => y.c))} | ${say(p.map(y => y.md))} | sürüm ${say(p.map(y => y.v))}`);
  for (const m of [...new Set(p.map(y => y.m))].slice(0, 3)) console.log(`HATA   metin: ${m.slice(0, 330)}`); }

const a = Object.values((await admin.database().ref("denetim/akis").get()).val() || {}).filter(x => x.k === "hata").map(x => ({ t: x.ts, u: x.u || "?", w: temiz(x.x).slice(0, 60) || "?", c: x.c ? temiz(x.c).slice(0, 40) + (x.v ? " (sürüm " + temiz(x.v).slice(0, 20) + ")" : "") : "yazmıyor" })), g2 = {};
for (const x of a) (g2[x.w] = g2[x.w] || []).push(x);
console.log(`HATA hepsi, panelden silinenler dahil (kayıt/kişi): son 8 saat ${kk(pen(a, 8))} | son 24 saat ${kk(pen(a, 24))} | önceki 24 saat ${kk(pen(a, 48, 24))} | 7 gün ${kk(a)}`);
for (const [w, x] of Object.entries(g2).sort((p, q) => pen(q[1], 24).length - pen(p[1], 24).length)) console.log(`HATA geçmiş ${w} | son 8 sa ${kk(pen(x, 8))} | son 24 sa ${kk(pen(x, 24))} | önceki 24 sa ${kk(pen(x, 48, 24))} | ondan önceki ${kk(pen(x, 72, 48))} | 7 gün ${kk(x)} | son 24 sa telefon: ${say(pen(x, 24).map(y => y.c)) || "yok"}`);

// Giriş yapamayan misafirler (28 Aralık 2026): Google, Apple ve e-posta kodu hatasının sebebi. Sebebi sunucu zaten temizleyip yazar.
const gir = Object.values((await admin.database().ref("denetim/akis").orderByChild("t").equalTo("sorun").get()).val() || {}).filter(x => /^m_(g|a|kod)Hata$/.test(x.k)).map(x => ({ t: x.ts, k: { m_gHata: "Google", m_aHata: "Apple", m_kodHata: "e-posta kodu" }[x.k], x: String(x.x || "sebep yazmıyor").replace(/https?:\/\/\S+|\S+@\S+/g, "…").slice(0, 80), c: x.c || "telefon yazmıyor" }));
console.log(`HATA giriş yapamayan (kayıt): son 8 saat ${pen(gir, 8).length} | son 24 saat ${pen(gir, 24).length} | önceki 24 saat ${pen(gir, 48, 24).length} | 7 gün ${gir.length}`);
{ const g3 = {}; for (const x of pen(gir, 24)) { const a3 = x.k + " | " + x.x; (g3[a3] = g3[a3] || []).push(x); } for (const [a3, x] of Object.entries(g3).sort((p, q) => q[1].length - p[1].length).slice(0, 15)) console.log(`HATA giriş ${a3} | son 24 sa ${x.length} | son ${tr(Math.max(...x.map(y => y.t)))} | ${say(x.map(y => y.c))}`); }

const al = await db.collection("alarm").get().catch(() => ({ docs: [] })); let calan = 0;
al.docs.forEach(d => { const v = d.data(); if (v.son > simdi - 24 * SA) { calan++; console.log(`HATA alarm ${d.id.replace(/_.*/, "")} çaldı, ${tr(v.son)}${v.kapali ? " SİTE HÂLÂ KAPALI GÖRÜNÜYOR" : ""}`); } }); if (!calan) console.log("HATA alarm son 24 saatte çalmadı");
const u = await db.collection("users").where("lastSeen", ">", new Date(simdi - 24 * SA)).count().get().catch(() => null); if (u) console.log("HATA son 24 saatte giren üye", u.data().count);
for (const [ad, adres] of [["site", "https://kulistr.com/?denetim=" + simdi], ["itiraf sayfaları", "https://kulistr.com/itiraf/"]]) { const t0 = Date.now();
  try { const r = await fetch(adres, { signal: AbortSignal.timeout(15000) }), h = await r.text(); console.log(`HATA ${ad} ${r.status} ${Date.now() - t0} ms${ad === "site" ? " sürüm " + ((/name="kulis-ver" content="([^"]+)"/.exec(h) || [])[1] || "YOK") : ""}`); } catch (e) { console.log(`HATA ${ad} AÇILMADI ${String(e && e.message).slice(0, 80)}`); } }
process.exit(0);
