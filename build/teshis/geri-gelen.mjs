// Salt okunur: N gün hiç girmeyip bugün dönen ve N gündür hâlâ girmeyen üye sayısı (Türkiye günü). Sadece sayı yazar.
// Kaynak: users/{uid}/private/gorev.gunler (27 Kasım 2026'dan beri her giriş günü) + accessLogs + lastSeen + gizliSon. Ekip, misafir, resmi hesap ve silinmeyi bekleyenler girmez.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d", databaseURL: "https://kulis-1647d-default-rtdb.europe-west1.firebasedatabase.app" });
const db = admin.firestore(), G = 864e5, gun = t => new Date(t + 3 * 36e5).toISOString().slice(0, 10), ms = v => v && v.toMillis ? v.toMillis() : +v || 0;
const no = g => Date.parse(g) / G, bugun = no(gun(Date.now()));
const ekip = new Set(); for (const b of ["admins", "mods"]) ((await db.doc("config/" + b).get()).get("uids") || []).forEach(u => ekip.add(u));
const bekle = new Set((await db.collection("ayrilis").select("tur").get()).docs.filter(d => d.get("tur") === "bekle").map(d => d.id));
let gz = {}; try { gz = (await admin.database().ref("gizliSon").get()).val() || {}; } catch (e) { console.log("GERI gizliSon okunamadı", String(e.code || "hata")); }
const us = (await db.collection("users").select("createdAt", "lastSeen", "guest", "resmi", "g").get()).docs.filter(d => !d.get("guest") && !d.get("resmi") && d.id !== "kulismoderator" && !ekip.has(d.id) && !bekle.has(d.id) && ms(d.get("createdAt")));
const M = new Map(us.map(d => [d.id, { g: d.get("g"), kay: no(gun(ms(d.get("createdAt")))), s: new Set() }]));
for (const d of us) { const m = M.get(d.id); m.s.add(m.kay); for (const t of [ms(d.get("lastSeen")), +gz[d.id] || 0]) if (t) m.s.add(no(gun(t))); }
let bos = 0;
for (let i = 0; i < us.length; i += 200) { const l = us.slice(i, i + 200); (await db.getAll(...l.map(u => db.doc(`users/${u.id}/private/gorev`)), { fieldMask: ["gunler"] })).forEach((s, j) => { const a = s.exists && s.get("gunler"); if (!Array.isArray(a)) return void bos++; a.filter(x => /^\d{4}-\d\d-\d\d$/.test(x)).forEach(x => M.get(l[j].id).s.add(no(x))); }); }
let log = 0; for (const d of (await db.collection("accessLogs").select("uid", "ts").get()).docs) { const m = M.get(d.get("uid")), t = ms(d.get("ts")); if (m && t) { m.s.add(no(gun(t))); log++; } }
// dün: son tamamlanmış gün; ara = iki giriş arasındaki boş gün sayısı
const ara = (m, D) => { if (!m.s.has(D)) return -1; let e = -1; for (const x of m.s) if (x < D && x > e) e = x; return e < 0 ? -1 : D - e - 1; };
const L = [...M.values()], son = m => Math.max(...m.s);
console.log("GERI saat", new Date(Date.now() + 3 * 36e5).toISOString().slice(0, 16), "| üye", L.length, "| gün listesi olmayan", bos, "| erişim kaydı", log, "| silinmeyi bekleyen", bekle.size);
console.log("GERI bugün giren", L.filter(m => m.s.has(bugun)).length, "| bugün üye olan", L.filter(m => m.kay === bugun).length);
const cins = l => `kadın ${l.filter(m => m.g === "k").length} erkek ${l.filter(m => m.g === "e").length}`;
for (const n of [3, 5, 7, 10, 14, 20, 30]) { const d = L.filter(m => ara(m, bugun) >= n), y = L.filter(m => bugun - son(m) - 1 >= n); console.log(`GERI ${n}+ gün boş | bugün dönen ${d.length} (${cins(d)}) | hâlâ yok ${y.length} (${cins(y)}) | o kadar eski üye ${L.filter(m => bugun - m.kay - 1 >= n).length}`); }
for (let D = bugun - 13; D <= bugun; D++) console.log("GERI gün", new Date(D * G).toISOString().slice(0, 10), "giren", L.filter(m => m.s.has(D)).length, "| 7+ sonrası dönen", L.filter(m => ara(m, D) >= 7).length, "| 10+ sonrası dönen", L.filter(m => ara(m, D) >= 10).length);
// Girenler hep yeni üye mi: girenlerin üyelik yaşı, bugün ve önceki 7 günün ortalaması
const YAS = [[0, 0, "o gün üye olan"], [1, 2, "1-2 günlük"], [3, 6, "3-6 günlük"], [7, 13, "7-13 günlük"], [14, 29, "14-29 günlük"], [30, 999, "30+ günlük"]];
for (const [a, b, ad] of YAS) { const gir = D => L.filter(m => m.s.has(D) && D - m.kay >= a && D - m.kay <= b).length, var_ = L.filter(m => bugun - m.kay >= a && bugun - m.kay <= b).length; let t = 0; for (let i = 1; i <= 7; i++) t += gir(bugun - i); console.log("GERI yaş", ad, "| bugün giren", gir(bugun), "/ toplam", var_, "| dün giren", gir(bugun - 1), "| önceki 7 gün ort", (t / 7).toFixed(1)); }
const H = L.filter(m => bugun - m.kay >= 7); console.log("GERI 7+ günlük üye", H.length, "| son 7 günde en az 1 giren", H.filter(m => bugun - son(m) < 7).length, "| son 7 günde 7+ gün aradan dönen ayrı kişi", L.filter(m => [0, 1, 2, 3, 4, 5, 6].some(i => ara(m, bugun - i) >= 7)).length);
// Kayıt gününe göre: o gün üye olanlardan sonraki her gün kaçı girdi (25 Aralık 2026'dan beri)
const B0 = no("2026-12-25"), ad = D => new Date(D * G).toISOString().slice(5, 10);
for (let K = B0; K <= bugun; K++) { const k = L.filter(m => m.kay === K), o = []; for (let D = K; D <= bugun; D++) o.push(ad(D) + ":" + k.filter(m => m.s.has(D)).length); console.log("GERI kayıt", ad(K), "| üye", k.length, "| sonra hiç girmeyen", k.filter(m => son(m) === K).length, "| giren", o.join(" ")); }
const Y = L.filter(m => m.kay >= B0), E2 = Y.filter(m => m.kay < bugun); for (let D = B0; D <= bugun; D++) { const t = Y.filter(m => m.kay < D); console.log("GERI toplu", ad(D), "| o güne kadar üye", t.length, "| giren", t.filter(m => m.s.has(D)).length, "| o gün üye olan", Y.filter(m => m.kay === D).length); }
console.log("GERI özet | 25'inden beri üye", Y.length, "| bugünden önce", E2.length, "| kayıt gününden sonra hiç girmeyen", E2.filter(m => son(m) === m.kay).length, "| her gün giren", E2.filter(m => { for (let D = m.kay; D < bugun; D++) if (!m.s.has(D)) return false; return true; }).length, "| dün ya da bugün giren", E2.filter(m => m.s.has(bugun) || m.s.has(bugun - 1)).length);
for (let n = 1; n <= 7; n++) { const t = Y.filter(m => m.kay + n < bugun); console.log("GERI tutma", n, ". gün | bakılan", t.length, "| giren", t.filter(m => m.s.has(m.kay + n)).length); }
process.exit(0); // gizliSon bağlantısı açık kalınca iş bitmiyor
