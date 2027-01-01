// Salt okunur (1 Ocak 2027): uyum yüzdesi gerçek sohbetlerle ne kadar tutuyor, hangi bilgi ne kadar dolu, yeni hesap nasıl dağılır.
// Ad, kimlik, doğum tarihi, mesaj YAZMAZ ve mesaj okumaz; sohbet belgesindeki mesaj sayısına (n) bakar. Sadece toplam sayı basar.
import admin from "firebase-admin"; import { createRequire } from "node:module";
admin.initializeApp({ projectId: "kulis-1647d" }); const db = admin.firestore(), req = createRequire(import.meta.url), A = req("astronomy-engine");
const utc = (y, m, d, h, k) => new Date(Date.UTC(y, m - 1, d, h - 3, k)), gok = req("../../functions/uyum.js")({ astroUtc: utc, logger: console });
// sitedeki burç puanı aynen alınır
const SG = ["koc", "boga", "ikizler", "yengec", "aslan", "basak", "terazi", "akrep", "yay", "oglak", "kova", "balik"], IX = Object.fromEntries(SG.map((x, i) => [x, i])), AB = [71, 38, 77, 27, 86, 21, 62];
const burc = (a, b) => { const ia = IX[a], ib = IX[b]; if (ia == null || ib == null) return null; let d = Math.abs(ia - ib); if (d > 6) d = 12 - d; const k = ia < ib ? a + b : b + a; let h = 7; for (const c of k) h = (h * 31 + c.charCodeAt(0)) % 1009; return Math.max(11, Math.min(97, AB[d] + (h % 19) - 9)) };
const ES = { sirdas: ["kulak"], kulak: ["sirdas", "pusula"], pusula: ["kulak"] };
const ilgi = (x, y) => { if (!x.length || !y.length) return null; const o = x.filter(i => y.includes(i)).length; return Math.min(98, [34, 64, 82, 92, 98, 98][o] + (o && o === Math.min(x.length, y.length) ? 6 : 0)) };
const niyet = (x, y) => !x.length || !y.length ? null : x.some(i => y.includes(i)) ? 94 : x.some(i => (ES[i] || []).some(j => y.includes(j))) ? 86 : 42;
const ort = l => { const v = l.filter(x => x[0] != null), t = v.reduce((a, x) => a + x[1], 0); return t ? v.reduce((a, x) => a + x[0] * x[1], 0) / t : null };
// yeni gökyüzü: burç değil gerçek derece
const EGRI = [[0, 38, 9], [60, 26, 7], [90, -28, 8], [120, 42, 9], [150, -14, 5], [180, 12, 9]];
const f = (a, b) => { let d = Math.abs(a - b) % 360; if (d > 180) d = 360 - d; return 50 + EGRI.reduce((t, [a0, g, w]) => t + g * Math.exp(-(((d - a0) / w) ** 2)), 0) };
const gl = (b, t) => b === "Sun" ? A.SunPosition(t).elon : b === "Moon" ? A.EclipticGeoMoon(t).lon : A.Ecliptic(A.GeoVector(b, t, true)).elon;
const harita = (b, dg) => { if (!b || !+b.y || !+b.m || !+b.d) return null; const s = dg && /^([01]\d|2[0-3]):[0-5]\d$/.test(dg.saat || "") ? dg.saat.split(":").map(Number) : null, t = utc(+b.y, +b.m, +b.d, s ? s[0] : 12, s ? s[1] : 0);
  return { S: [gl("Sun", t)], K: [gl("Mercury", t)], V: [gl("Venus", t)], M: [gl("Mars", t)], J: [gl("Jupiter", t)], T: [gl("Saturn", t)], A: s ? [gl("Moon", t)] : [1, 7, 12, 17, 23].map(h => gl("Moon", utc(+b.y, +b.m, +b.d, h, 0))) } };
const g2 = (x, y) => { let t = 0; for (const a of x) for (const b of y) t += f(a, b); return t / x.length / y.length };
const yeni = (x, y) => { if (!x || !y) return null; const c = (a, b) => (g2(x[a], y[b]) + g2(x[b], y[a])) / 2; return {
  sohbet: g2(x.K, y.K) * .45 + c("K", "A") * .3 + c("K", "S") * .25, duygu: g2(x.A, y.A) * .45 + c("S", "A") * .4 + c("A", "V") * .15,
  cekim: c("V", "M") * .5 + g2(x.V, y.V) * .25 + c("S", "V") * .25, guven: c("A", "T") * .4 + c("S", "T") * .3 + c("S", "J") * .3 } };
const U = (await db.collection("users").get()).docs, ekip = new Set(["kulismoderator"]);
for (const d of ["admins", "mods", "moderators"]) ((await db.doc("config/" + d).get()).get("uids") || []).forEach(x => ekip.add(x));
const P = new Map(); for (let i = 0; i < U.length; i += 100) { const p = U.slice(i, i + 100), [inf, dg, sh] = await Promise.all(["private/info", "private/dogum"].map(y => db.getAll(...p.map(u => db.doc(`users/${u.id}/${y}`)))).concat([db.getAll(...p.map(u => db.doc(`uyeSehir/${u.id}`)))]));
  p.forEach((u, j) => { const b = inf[j].get("b"), d = dg[j].exists ? dg[j].data() : null; let h = null; try { h = harita(b, d) } catch (e) {} P.set(u.id, { s: u.get("s"), g: u.get("g"), i: u.get("ilgi") || [], n: u.get("niyet") || [], b, h, saat: !!(d && d.saat), sh: sh[j].exists ? sh[j].get("il") : "", sarki: !!u.get("sarki"), ls: u.get("lastSeen") ? u.get("lastSeen").toMillis() : 0, saatler: new Array(24).fill(0), yazi: 0, beg: new Set() }) }) }
const say = (ad, fn, l = [...P.values()]) => `${ad} %${Math.round(l.filter(fn).length / l.length * 100)}`, aktif = [...P.values()].filter(x => Date.now() - x.ls < 7 * 864e5);
for (const [t, l] of [["herkes", [...P.values()]], ["son 7 gün giren", aktif]]) console.log("UYUM doluluk", t, l.length, "|", [["doğum tarihi", x => x.h], ["doğum saati", x => x.saat], ["şehir", x => x.sh], ["ilgi alanı", x => x.i.length], ["niyet", x => x.n.length], ["şarkı", x => x.sarki]].map(([a, fn]) => say(a, fn, l)).join(" | "));
// yazma saatleri ve tepki zevki
for (const d of (await db.collection("posts").select("uid", "ts").get()).docs) { const u = P.get(d.get("uid")), t = d.get("ts"); if (!u || !t) continue; const h = new Date(t.toMillis() + 3 * 36e5).getUTCHours(); u.yazi++; for (const [k, w] of [[0, 1], [1, .6], [23, .6], [2, .2], [22, .2]]) u.saatler[(h + k) % 24] += w }
for (const d of (await db.collectionGroup("reactions").select().get()).docs) { const u = P.get(d.id); if (u) u.beg.add(d.ref.parent.parent.id) }
console.log("UYUM", say("3+ adlı itiraf", x => x.yazi >= 3, aktif), "|", say("10+ tepki vermiş", x => x.beg.size >= 10, aktif));
const kos = (a, b) => { let t = 0, x = 0, y = 0; for (let i = 0; i < a.length; i++) { t += a[i] * b[i]; x += a[i] ** 2; y += b[i] ** 2 } return x && y ? t / Math.sqrt(x * y) * 100 : null };
const pay = b => b && +b.y ? +b.y + (+b.m || 1) / 12 : null;
const hesap = (x, y) => { const g = gok(x.b, y.b), b = burc(x.s, y.s), i = ilgi(x.i, y.i), n = niyet(x.n, y.n), v = yeni(x.h, y.h); let ort2 = null; if (x.beg.size >= 10 && y.beg.size >= 10) { let o = 0; for (const k of x.beg) if (y.beg.has(k)) o++; ort2 = o / Math.sqrt(x.beg.size * y.beg.size) * 100 }
  return { simdiki: b == null ? null : Math.max(12, Math.min(97, Math.round(ort([[b, 40], [g ? g[0] : 60, 35], [i, 15], [n, 10]])))), burc: b, gok: g && g[0], ilgi: i, niyet: n, ...(v || {}), yeniGok: v ? v.sohbet * .35 + v.duygu * .3 + v.cekim * .2 + v.guven * .15 : null, saat: x.yazi >= 3 && y.yazi >= 3 ? kos(x.saatler, y.saatler) : null, tepki: ort2, yasYakin: pay(x.b) && pay(y.b) ? 100 - Math.min(100, Math.abs(pay(x.b) - pay(y.b)) * 5) : null, sehir: x.sh && y.sh ? (x.sh === y.sh ? 100 : 0) : null } };
// dağılım: aktif kadın-erkek çiftleri
const K = aktif.filter(x => x.g === "Kadın" && x.h), E = aktif.filter(x => x.g === "Erkek" && x.h), yz = (l, q) => { const s = [...l].sort((a, b) => a - b); return s.length ? Math.round(s[Math.min(s.length - 1, Math.floor(s.length * q))]) : null };
const D = {}; let ilk20 = [], ilk10 = []; for (const x of [...K, ...E]) { const l = (x.g === "Kadın" ? E : K).map(y => hesap(x, y)); l.forEach(h => { for (const k in h) if (h[k] != null) (D[k] ||= []).push(h[k]) }); const s = l.map(h => h.simdiki).filter(v => v != null).sort((a, b) => b - a); ilk20.push(new Set(s.slice(0, 20)).size); ilk10.push(s[9] || 0) }
console.log("UYUM aktif kadın", K.length, "erkek", E.length, "| bir üyenin listesinde ilk 20 kişide farklı yüzde sayısı (ortanca)", yz(ilk20, .5), "| 10. sıradaki yüzde (ortanca)", yz(ilk10, .5));
for (const k in D) console.log("UYUM dağılım", k.padEnd(9), "çift", D[k].length, "| %5", yz(D[k], .05), "%25", yz(D[k], .25), "orta", yz(D[k], .5), "%75", yz(D[k], .75), "%95", yz(D[k], .95), "| 80 üstü %" + Math.round(D[k].filter(v => v >= 80).length / D[k].length * 100), "40 altı %" + Math.round(D[k].filter(v => v < 40).length / D[k].length * 100));
// sohbetler: kadın-erkek, açık, ekip hariç
const C = (await db.collection("chats").select("members", "status", "n", "match", "reqBy").get()).docs.map(d => d.data()).filter(c => c.members && c.members.length === 2 && c.members.every(u => P.has(u) && !ekip.has(u)) && P.get(c.members[0]).g !== P.get(c.members[1]).g);
const ac = C.filter(c => c.status === "open"); console.log("UYUM sohbet açık", ac.length, "| cevap bekleyen istek", C.length - ac.length, "| mesaj sayısı ortanca", yz(ac.map(c => c.n || 0), .5), "%75", yz(ac.map(c => c.n || 0), .75), "| 50+ mesaj", ac.filter(c => c.n >= 50).length);
const sira = l => { const s = l.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]), r = []; for (let i = 0; i < s.length;) { let j = i; while (j < s.length && s[j][0] === s[i][0]) j++; for (let k = i; k < j; k++) r[s[k][1]] = (i + j - 1) / 2; i = j } return r };
const kor = (a, b) => { const x = sira(a), y = sira(b), m = (a.length - 1) / 2; let t = 0, p = 0, q = 0; x.forEach((v, i) => { t += (v - m) * (y[i] - m); p += (v - m) ** 2; q += (y[i] - m) ** 2 }); return p && q ? t / Math.sqrt(p * q) : 0 };
const cift = ac.map(c => ({ n: c.n || 0, h: hesap(P.get(c.members[0]), P.get(c.members[1])) })), tum = C.map(c => ({ a: c.status === "open" ? 1 : 0, h: hesap(P.get(c.members[0]), P.get(c.members[1])) }));
for (const k of Object.keys(D)) { const l = cift.filter(c => c.h[k] != null).sort((a, b) => a.h[k] - b.h[k]), t = Math.floor(l.length / 3); if (l.length < 30) { console.log("UYUM bağ", k, "az veri", l.length); continue } const r = kor(l.map(x => x.h[k]), l.map(x => x.n)), A3 = l.slice(0, t), U3 = l.slice(-t), uz = x => Math.round(x.filter(c => c.n >= 50).length / x.length * 100), q = tum.filter(c => c.h[k] != null);
  console.log("UYUM bağ", k.padEnd(9), "sohbet", l.length, "| ilişki", r.toFixed(2), "(şans sınırı ±" + (1.96 / Math.sqrt(l.length)).toFixed(2) + ") | düşük üçte birde 50+ mesaj %" + uz(A3), "ortanca", yz(A3.map(x => x.n), .5), "| yüksekte %" + uz(U3), "ortanca", yz(U3.map(x => x.n), .5), "| kabul ilişkisi", kor(q.map(x => x.h[k]), q.map(x => x.a)).toFixed(2), "n", q.length) }
