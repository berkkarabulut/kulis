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
  p.forEach((u, j) => { const b = inf[j].get("b"), d = dg[j].exists ? dg[j].data() : null; let h = null; try { h = harita(b, d) } catch (e) {} P.set(u.id, { id: u.id, s: u.get("s"), g: u.get("g"), i: u.get("ilgi") || [], n: u.get("niyet") || [], b, h, saat: !!(d && d.saat), sh: sh[j].exists ? sh[j].get("il") : "", sarki: !!u.get("sarki"), ls: u.get("lastSeen") ? u.get("lastSeen").toMillis() : 0, saatler: new Array(24).fill(0), yazi: 0, beg: new Set() }) }) }
const say = (ad, fn, l = [...P.values()]) => `${ad} %${Math.round(l.filter(fn).length / l.length * 100)}`, aktif = [...P.values()].filter(x => Date.now() - x.ls < 7 * 864e5);
for (const [t, l] of [["herkes", [...P.values()]], ["son 7 gün giren", aktif]]) console.log("UYUM doluluk", t, l.length, "|", [["doğum tarihi", x => x.h], ["doğum saati", x => x.saat], ["şehir", x => x.sh], ["ilgi alanı", x => x.i.length], ["niyet", x => x.n.length], ["şarkı", x => x.sarki]].map(([a, fn]) => say(a, fn, l)).join(" | "));
// etkileşimler: herkesin zaten gördüğü hareketler (adlı itiraf, yorum, tepki). Anonim itirafın sahibi kullanılmaz.
const DUR = new Set("bir ve bu da de ne çok için gibi daha ama ben sen o mi mı var yok kadar her şey ile ki en ya olan hiç ise diye sonra bana beni benim seni sana biri kendi değil artık bile hep şu onu ona olsun oldu olur gün".split(" "));
const kel = t => String(t || "").toLocaleLowerCase("tr").match(/[a-zçğıöşü]{4,}/g)?.filter(w => !DUR.has(w)).map(w => w.slice(0, 6)) || [];
for (const u of P.values()) Object.assign(u, { tur: {}, uz: [], kelime: new Map(), yz: new Set(), iz: [], cm: 0, sohb: [] });
const saatEkle = (u, ms) => { const h = new Date(ms + 3 * 36e5).getUTCHours(); u.hareket = (u.hareket || 0) + 1; for (const [k, w] of [[0, 1], [1, .6], [23, .6], [2, .2], [22, .2]]) u.saatler[(h + k) % 24] += w };
const yazar = new Map(), metin = (u, t) => { u.uz.push(String(t || "").length); new Set(kel(t)).forEach(w => u.kelime.set(w, 1)) };
for (const d of (await db.collection("posts").select("uid", "ts", "t").get()).docs) { const u = P.get(d.get("uid")), t = d.get("ts"); if (!u || !t) continue; yazar.set(d.id, d.get("uid")); u.yazi++; saatEkle(u, t.toMillis()); metin(u, d.get("t")) }
const RD = (await db.collectionGroup("reactions").get()).docs; let tsVar = 0;
for (const d of RD) { const u = P.get(d.id), x = d.data(), pid = d.ref.parent.parent.id; if (!u) continue; u.beg.add(pid); u.tur[x.k] = (u.tur[x.k] || 0) + 1; const t = x.ts && x.ts.toMillis ? x.ts.toMillis() : d.createTime.toMillis(); tsVar++; saatEkle(u, t); const y = yazar.get(pid); if (y && y !== d.id) u.iz.push([y, t]) }
const CD = (await db.collectionGroup("comments").get()).docs; for (const d of CD) { const x = d.data(), u = P.get(x.uid); if (!u || !x.ts) continue; u.cm++; saatEkle(u, x.ts.toMillis()); metin(u, x.t); const y = yazar.get(d.ref.parent.parent.id); if (y && y !== x.uid) u.iz.push([y, x.ts.toMillis(), 1]) }
const DF = new Map(); for (const u of P.values()) for (const w of u.kelime.keys()) DF.set(w, (DF.get(w) || 0) + 1);
const IDF = w => { const n = DF.get(w); return n < 2 || n > P.size * .2 ? 0 : Math.log(P.size / n) };
for (const u of P.values()) { u.boy = Math.sqrt([...u.kelime.keys()].reduce((t, w) => t + IDF(w) ** 2, 0)); u.uzun = u.uz.length ? [...u.uz].sort((a, b) => a - b)[Math.floor(u.uz.length / 2)] : 0 }
console.log("UYUM etkileşim tepki", RD.length, "yorum", CD.length, "|", say("5+ tepki", x => x.beg.size >= 5, aktif), "|", say("8+ hareket", x => x.hareket >= 8, aktif), "|", say("yazısı olan (5+ kelime)", x => x.kelime.size >= 5, aktif), "|", say("2+ yorum", x => x.cm >= 2, aktif));
const kos = (a, b) => { let t = 0, x = 0, y = 0; for (let i = 0; i < a.length; i++) { t += a[i] * b[i]; x += a[i] ** 2; y += b[i] ** 2 } return x && y ? t / Math.sqrt(x * y) * 100 : null };
const pay = b => b && +b.y ? +b.y + (+b.m || 1) / 12 : null;
const TUR = ["begen", "bende", "saril", "yok", "guldum", "sevindim"], dok = u => TUR.reduce((t, k) => t + (u.tur[k] || 0), 0);
const izSay = (x, y, son) => x.iz.filter(z => z[0] === y.id && z[1] < son).reduce((t, z) => t + (z[2] ? 2 : 1), 0);
const hesap = (x, y, son = Infinity) => { const g = gok(x.b, y.b), b = burc(x.s, y.s), i = ilgi(x.i, y.i), n = niyet(x.n, y.n), v = yeni(x.h, y.h); let ort2 = null; if (x.beg.size >= 5 && y.beg.size >= 5) { let o = 0; for (const k of x.beg) if (y.beg.has(k)) o++; ort2 = o / Math.sqrt(x.beg.size * y.beg.size) * 100 }
  return { simdiki: b == null ? null : Math.max(12, Math.min(97, Math.round(ort([[b, 40], [g ? g[0] : 60, 35], [i, 15], [n, 10]])))), burc: b, gok: g && g[0], ilgi: i, niyet: n, ...(v || {}), yeniGok: v ? v.sohbet * .35 + v.duygu * .3 + v.cekim * .2 + v.guven * .15 : null, saat: x.hareket >= 8 && y.hareket >= 8 ? kos(x.saatler, y.saatler) : null, tepki: ort2, tepkiHuyu: dok(x) >= 5 && dok(y) >= 5 ? kos(TUR.map(k => x.tur[k] || 0), TUR.map(k => y.tur[k] || 0)) : null,
    kelime: x.kelime.size >= 5 && y.kelime.size >= 5 && x.boy && y.boy ? [...x.kelime.keys()].filter(w => y.kelime.has(w)).reduce((t, w) => t + IDF(w) ** 2, 0) / x.boy / y.boy * 100 : null,
    uzunluk: x.uz.length >= 2 && y.uz.length >= 2 ? 100 * Math.exp(-Math.abs(Math.log((x.uzun + 10) / (y.uzun + 10)))) : null,
    izIki: Math.min(6, izSay(x, y, son)) + Math.min(6, izSay(y, x, son)), izKarsi: Math.min(izSay(x, y, son), izSay(y, x, son), 6),
    hareketDengesi: x.hareket && y.hareket ? 100 * Math.min(x.hareket, y.hareket) / Math.max(x.hareket, y.hareket) : null, ikisiAktif: Math.sqrt((x.hareket || 0) * (y.hareket || 0)), yasYakin: pay(x.b) && pay(y.b) ? 100 - Math.min(100, Math.abs(pay(x.b) - pay(y.b)) * 5) : null, sehir: x.sh && y.sh ? (x.sh === y.sh ? 100 : 0) : null } };
// önerilen hesap: soru yok, etkileşim ağırlıklı
const ara = (v, l) => { if (v <= l[0][0]) return l[0][1]; for (let i = 1; i < l.length; i++) if (v <= l[i][0]) { const [x0, y0] = l[i - 1], [x1, y1] = l[i]; return y0 + (v - x0) / (x1 - x0) * (y1 - y0) } return l.at(-1)[1] };
const oneri = h => { const L = []; if (h.burc != null) L.push([h.burc * .5 + (h.gok ?? 60) * .5, 30]);
  L.push([h.saat == null ? 50 : ara(h.saat, [[10, 28], [35, 45], [57, 60], [75, 76], [90, 92]]), 20]);
  const z = h.tepki == null ? null : ara(h.tepki, [[0, 45], [3, 60], [8, 80], [15, 96]]); L.push([z == null ? (h.ilgi == null ? 50 : (50 * 3 + h.ilgi) / 4) : h.ilgi == null ? z : (z * 3 + h.ilgi) / 4, 25]);
  L.push([ara(h.izIki, [[0, 45], [1, 62], [3, 78], [6, 90], [12, 98]]), 15]); L.push([h.niyet ?? 50, 10]); return ort(L) };
{ const eski = hesap; globalThis.hesap2 = (x, y, s) => { const h = eski(x, y, s); h.oneri = oneri(h); return h } }
// dağılım: aktif kadın-erkek çiftleri
const K = aktif.filter(x => x.g === "Kadın" && x.h), E = aktif.filter(x => x.g === "Erkek" && x.h), yz = (l, q) => { const s = [...l].sort((a, b) => a - b); return s.length ? Math.round(s[Math.min(s.length - 1, Math.floor(s.length * q))]) : null };
const D = {}; let yeni20 = [], yeniUst = []; let ilk20 = [], ilk10 = []; for (const x of [...K, ...E]) { const l = (x.g === "Kadın" ? E : K).map(y => hesap2(x, y)); l.forEach(h => { for (const k in h) if (h[k] != null) (D[k] ||= []).push(h[k]) }); const s = l.map(h => h.simdiki).filter(v => v != null).sort((a, b) => b - a); ilk20.push(new Set(s.slice(0, 20)).size); ilk10.push(s[9] || 0); const q = l.map(h => h.oneri).sort((a, b) => b - a); yeni20.push(new Set(q.slice(0, 20).map(v => Math.round(v * 1.6))).size); yeniUst.push(q[0]) }
console.log("UYUM öneri ham dağılım", [.01, .05, .25, .5, .75, .9, .95, .99, .999].map(q => "%" + q * 100 + "=" + [...D.oneri].sort((a, b) => a - b)[Math.floor(D.oneri.length * q)].toFixed(1)).join(" "), "| üyenin en yükseği ortanca", yz(yeniUst, .5), "| ilk 20de farklı", yz(yeni20, .5));
console.log("UYUM aktif kadın", K.length, "erkek", E.length, "| bir üyenin listesinde ilk 20 kişide farklı yüzde sayısı (ortanca)", yz(ilk20, .5), "| 10. sıradaki yüzde (ortanca)", yz(ilk10, .5));
for (const k in D) console.log("UYUM dağılım", k.padEnd(9), "çift", D[k].length, "| %5", yz(D[k], .05), "%25", yz(D[k], .25), "orta", yz(D[k], .5), "%75", yz(D[k], .75), "%95", yz(D[k], .95), "| 80 üstü %" + Math.round(D[k].filter(v => v >= 80).length / D[k].length * 100), "40 altı %" + Math.round(D[k].filter(v => v < 40).length / D[k].length * 100));
// sohbetler: kadın-erkek, açık, ekip hariç
const C = (await db.collection("chats").select("members", "status", "n", "match", "reqBy").get()).docs.map(d => ({ ...d.data(), acildi: d.createTime.toMillis() })).filter(c => c.members && c.members.length === 2 && c.members.every(u => P.has(u) && !ekip.has(u)) && P.get(c.members[0]).g !== P.get(c.members[1]).g);
const ac = C.filter(c => c.status === "open"); console.log("UYUM sohbet açık", ac.length, "| cevap bekleyen istek", C.length - ac.length, "| mesaj sayısı ortanca", yz(ac.map(c => c.n || 0), .5), "%75", yz(ac.map(c => c.n || 0), .75), "| 50+ mesaj", ac.filter(c => c.n >= 50).length);
const sira = l => { const s = l.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]), r = []; for (let i = 0; i < s.length;) { let j = i; while (j < s.length && s[j][0] === s[i][0]) j++; for (let k = i; k < j; k++) r[s[k][1]] = (i + j - 1) / 2; i = j } return r };
const kor = (a, b) => { const x = sira(a), y = sira(b), m = (a.length - 1) / 2; let t = 0, p = 0, q = 0; x.forEach((v, i) => { t += (v - m) * (y[i] - m); p += (v - m) ** 2; q += (y[i] - m) ** 2 }); return p && q ? t / Math.sqrt(p * q) : 0 };
const cift = ac.map(c => ({ n: c.n || 0, h: hesap2(P.get(c.members[0]), P.get(c.members[1]), c.acildi) })), tum = C.map(c => ({ a: c.status === "open" ? 1 : 0, h: hesap2(P.get(c.members[0]), P.get(c.members[1]), c.acildi) }));
for (const k of Object.keys(D)) { const l = cift.filter(c => c.h[k] != null).sort((a, b) => a.h[k] - b.h[k]), t = Math.floor(l.length / 3); if (l.length < 30) { console.log("UYUM bağ", k, "az veri", l.length); continue } const r = kor(l.map(x => x.h[k]), l.map(x => x.n)), A3 = l.slice(0, t), U3 = l.slice(-t), uz = x => Math.round(x.filter(c => c.n >= 50).length / x.length * 100), q = tum.filter(c => c.h[k] != null);
  console.log("UYUM bağ", k.padEnd(9), "sohbet", l.length, "| ilişki", r.toFixed(2), "(şans sınırı ±" + (1.96 / Math.sqrt(l.length)).toFixed(2) + ") | düşük üçte birde 50+ mesaj %" + uz(A3), "ortanca", yz(A3.map(x => x.n), .5), "| yüksekte %" + uz(U3), "ortanca", yz(U3.map(x => x.n), .5), "| kabul ilişkisi", kor(q.map(x => x.h[k]), q.map(x => x.a)).toFixed(2), "n", q.length) }

{ // sadece son yarı ve beşte birlik dilimler
  for (const [ad, k] of [["eski", "simdiki"], ["yeni", "oneri"]]) { const l = cift.filter(c => c.h[k] != null).sort((a, b) => a.h[k] - b.h[k]), t = Math.floor(l.length / 5); console.log("UYUM beşte bir", ad, [0, 1, 2, 3, 4].map(i => { const d = l.slice(i * t, i === 4 ? undefined : (i + 1) * t); return `%${Math.round(d.filter(c => c.n >= 50).length / d.length * 100)} (ortanca ${yz(d.map(c => c.n), .5)})` }).join(" → ")) }
}
