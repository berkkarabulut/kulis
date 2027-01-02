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
// Dün 12:00'den şimdiye: giren, üye olan, bir şey yapan (itiraf, mesaj, yorum, tepki, Eşleş beğenisi). Mesajın sadece yazanı ve saati okunur, içeriği okunmaz.
const S0 = Date.now(), OG = (bugun - 1) * G + 9 * 36e5, GB = bugun * G - 3 * 36e5, kay = new Map(us.map(d => [d.id, ms(d.get("createdAt"))])), giris = new Map(), is = { itiraf: [], mesaj: [], yorum: [], tepki: [], begeni: [] };
const gekle = (u, t) => { if (M.has(u) && t) { if (!giris.has(u)) giris.set(u, []); giris.get(u).push(t); } };
for (const d of (await db.collection("accessLogs").select("uid", "ts").get()).docs) gekle(d.get("uid"), ms(d.get("ts")));
for (const d of us) { gekle(d.id, ms(d.get("lastSeen"))); gekle(d.id, +gz[d.id] || 0); }
const topla = async (ad, q, f) => { try { for (const d of (await q.get()).docs) { const [u, t] = f(d); if (M.has(u) && t >= GB - 2 * G) { is[ad].push([u, t]); gekle(u, t); } } } catch (e) { console.log("AKTIF okunamadı", ad, String(e.code || "hata")); } };
const sahip = new Map((await db.collection("anonOwners").select("uid").get()).docs.map(d => [d.id, d.get("uid")]));
await topla("itiraf", db.collection("posts").select("uid", "ts"), d => [d.get("uid") || sahip.get(d.id), ms(d.get("ts"))]);
await topla("mesaj", db.collectionGroup("messages").select("uid", "ts", "mod"), d => [d.get("mod") ? "" : d.get("uid"), ms(d.get("ts"))]);
await topla("yorum", db.collectionGroup("comments").select("uid", "ts"), d => [d.get("uid"), ms(d.get("ts"))]);
await topla("tepki", db.collectionGroup("reactions").select(), d => [d.id, d.createTime.toMillis()]);
await topla("begeni", db.collection("likes").select("from", "ts"), d => [d.get("from"), ms(d.get("ts"))]);
const rapor = (ad, kume, bas) => { const o = {}, hep = new Set(); for (const k in is) { const x = new Set(is[k].filter(([u, t]) => kume.has(u) && t >= bas && t <= S0).map(x => x[0])); o[k] = x.size; x.forEach(u => hep.add(u)); } console.log("AKTIF", ad, "| kişi", kume.size, "| bir şey yapan", hep.size, "| sadece bakan", kume.size - hep.size, JSON.stringify(o)); };
const sec = f => new Set([...M].filter(([u, m]) => f(u, m)).map(x => x[0])), girdi = (u, a, b = S0) => (giris.get(u) || []).some(t => t >= a && t <= b);
console.log("AKTIF saat", new Date(S0 + 3 * 36e5).toISOString().slice(0, 16), "pencere", new Date(OG + 3 * 36e5).toISOString().slice(0, 16));
rapor("25 Aralık - 1 Ocak üyesi, bugün giren", sec((u, m) => m.kay >= B0 && m.kay < bugun && m.s.has(bugun)), GB);
rapor("bugün giren herkes", sec((u, m) => m.s.has(bugun)), GB);
rapor("dün 12'den beri giren herkes", sec(u => girdi(u, OG)), OG);
rapor("dün 12'den beri giren, 25 Aralık öncesi üye", sec((u, m) => girdi(u, OG) && m.kay < B0), OG);
rapor("dün 12'den beri giren, 25 Aralık - dün 12 arası üye", sec((u, m) => girdi(u, OG) && m.kay >= B0 && kay.get(u) < OG), OG);
rapor("dün 12'den beri üye olan", sec(u => kay.get(u) >= OG), OG);
for (const [a, b, n] of [[OG, OG + 6 * 36e5, "dün 12-18"], [OG + 6 * 36e5, GB, "dün 18-24"], [GB, GB + 12 * 36e5, "bugün 00-12"], [GB + 12 * 36e5, S0, "bugün 12-şimdi"]]) { const k = [...kay].filter(([, t]) => t >= a && t < b); console.log("AKTIF üye olan", n, k.length, "| en az 2 saat sonra yine görünen", k.filter(([u, t]) => girdi(u, t + 2 * 36e5)).length, "| bu dilimde giren", [...M.keys()].filter(u => girdi(u, a, b)).length); }
process.exit(0); // gizliSon bağlantısı açık kalınca iş bitmiyor
