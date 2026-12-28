// Salt okunur: itirafların 1, 100, 1000 diye katlara göre nasıl değiştiği (Berk, 28 Aralık 2026). Metin, ad, kimlik yazmaz; sadece sayı ve
// en az 8 ayrı itirafta geçen ortak kelimeler. Anonim itirafın sahibi aranmaz, cinsiyet sadece takma adla yazılanlarda sayılır.
import admin from "firebase-admin"; admin.initializeApp({ projectId: "kulis-1647d" }); const db = admin.firestore();
const ms = v => (v && v.toMillis ? v.toMillis() : +v || 0), tr = t => new Date(t + 3 * 36e5).toISOString().slice(0, 16);
const ekip = new Set(); for (const p of ["admins", "mods", "moderators"]) ((await db.doc("config/" + p).get()).get("uids") || []).forEach(u => ekip.add(u));
const P = (await db.collection("posts").orderBy("ts").get()).docs.map(d => ({ ...d.data(), ts: ms(d.get("ts")) })).filter(p => p.ts);
const alan = {}, rk = {}; P.forEach(p => { Object.keys(p).forEach(k => alan[k] = (alan[k] || 0) + 1); Object.entries(p.r || {}).forEach(([k, v]) => { if (typeof v === "number") rk[k] = (rk[k] || 0) + v; }); });
console.log("KAT toplam", P.length, "alan", JSON.stringify(alan), "tepki", JSON.stringify(rk), "a alanı", JSON.stringify(Object.keys((P.filter(p => p.a).pop() || {}).a || {})));
const kk = t => String(t || "").toLocaleLowerCase("tr").replace(/â/g, "a").replace(/î/g, "i").replace(/û/g, "u");
const TEMA = {
  ask: /(^|[^\p{L}])(aşk|aşığ|aşık|sevgili|sevdiğim|seviyor|flört|hoşlan|eski sevgil|eski m|ilişki|ayrıl|aldat|kalbim|platonik|nişanl)/u,
  yalnizlik: /(yalnız|kimsesiz|kimsem yok|konuşacak|anlayan yok|içimi dök|dertleş)/u,
  aile: /(^|[^\p{L}])(annem|anneme|annemi|babam|ailem|kardeş|ablam|abim|abime|evlilik|evliyim|eşim|kocam|karım|çocuğum|kızım|oğlum)/u,
  gece: /(^|[^\p{L}])(gece|uyku|uyuya|uyuma|rüya)/u,
  isokul: /(^|[^\p{L}])(iş yer|işyer|işte|işten|işe |patron|müdür|maaş|okul|sınav|ders|üniversite|öğretmen|para)/u,
  ozlem: /(özle|özlü|keşke|pişman|unutam|geçmiş)/u,
  uzgun: /(üzgün|ağla|mutsuz|yorul|yorgun|bunal|canım sık|sıkıl|acı|kırgın|kırıl)/u,
  mutlu: /(mutlu(?!sz)|güzel|teşekkür|iyi ki|huzur|gülümse|şükür)/u,
  arayis: /(tanış|arıyorum|yazsın|yazabilir|yazın|sohbet ed|biri var mı|var mı|kim var|istek at)/u,
  kulis: /(kulis|burada|buraya|burası|bu site|uygulama)/u,
  selam: /(^|[^\p{L}])(selam|merhaba|günaydın|iyi geceler|iyi akşamlar|hayırlı)/u };
const DUR = new Set("ve bir bu da de ki çok ben beni bana benim sen seni sana ama için gibi ne mi mı mu mü o daha en var yok ile kadar her şey şeyi şu hiç diye değil olan olarak sonra ya hem bile artık ise çünkü biri nasıl zaman böyle öyle neden bunu onu ona onun niye kendi kendimi kendime zaten işte sadece şimdi veya ama yani falan olsun olur oldu olsa olduğunu olduğu olmak olmaz".split(" "));
const kel = l => { const c = {}; l.forEach(p => new Set(kk(p.t).match(/\p{L}{3,}/gu) || []).forEach(w => { if (!DUR.has(w)) c[w] = (c[w] || 0) + 1; })); return c; };
const med = a => { a = [...a].sort((x, y) => x - y); return a.length ? a[a.length >> 1] : 0; }, top = a => a.reduce((x, y) => x + y, 0);
const tp = p => top(Object.values(p.r || {}).filter(v => typeof v === "number"));
const oz = l => { const y = l.filter(p => p.kart == null), f = {}, sa = Array(24).fill(0), ct = {}, g = {}; l.forEach(p => { sa[new Date(p.ts + 108e5).getUTCHours()]++; ct[p.cat] = (ct[p.cat] || 0) + 1; if (!p.anon) { const x = (p.a && p.a.g) || "?"; g[x] = (g[x] || 0) + 1; } });
  for (const [k, r] of Object.entries(TEMA)) f[k] = y.filter(p => r.test(kk(p.t))).length;
  return { n: l.length, bas: tr(l[0].ts), son: tr(l[l.length - 1].ts), metinli: y.length, kart: l.length - y.length, anon: l.filter(p => p.anon).length, ekip: l.filter(p => ekip.has(p.uid)).length, yazar: new Set(l.filter(p => !p.anon).map(p => p.uid)).size, uzOrt: Math.round(top(y.map(p => p.t.length)) / (y.length || 1)), uzMed: med(y.map(p => p.t.length)), kisa50: y.filter(p => p.t.length < 50).length, uzun200: y.filter(p => p.t.length >= 200).length, soru: y.filter(p => /\?/.test(p.t)).length, emoji: y.filter(p => /\p{Extended_Pictographic}/u.test(p.t)).length, tepki: top(l.map(tp)), yorum: top(l.map(p => +p.cm || 0)), alkis: top(l.map(p => +p.alk || +p.al || 0)), sessiz: l.filter(p => !tp(p) && !(+p.cm)).length, duz: l.filter(p => p.ed).length, cat: ct, cins: g, tema: f, saat: sa }; };
for (let i = 0; i < P.length; i += 100) console.log("KAT100", i + 1, JSON.stringify(oz(P.slice(i, i + 100))));
const hepsi = kel(P.filter(p => p.kart == null)), N = P.filter(p => p.kart == null).length;
for (const [a, b] of [[0, 100], [100, 500], [500, 1000], [1000, 2000], [2000, 3000], [3000, 1e9]]) { const l = P.slice(a, b); if (!l.length) continue; const y = l.filter(p => p.kart == null), c = kel(y);
  console.log("KATARA", a + 1, a + l.length, JSON.stringify(oz(l)));
  console.log("KATKEL", a + 1, "sık", Object.entries(c).filter(x => x[1] >= 8).sort((x, z) => z[1] - x[1]).slice(0, 25).map(x => x.join(":")).join(" "), "| ayırt eden", Object.entries(c).filter(x => x[1] >= 8).map(([w, n]) => [w, (n / y.length / (hepsi[w] / N)).toFixed(2), n]).sort((x, z) => z[1] - x[1]).slice(0, 15).map(x => x.join(":")).join(" ")); }
for (const n of [1, 10, 100, 250, 500, 1000, 1500, 2000, 2500, 3000, 4000, 5000]) if (P[n - 1]) console.log("KATSIRA", n, tr(P[n - 1].ts));
for (const d of (await db.collection("istatistik").get()).docs) if (/^\d{4}-\d\d-\d\d$/.test(d.id)) console.log("KATGUN", d.id, "yazılan", d.get("itiraf") || 0, "yorum", d.get("yorum") || 0, "tepki", d.get("tepki") || 0, "duran", P.filter(p => tr(p.ts).startsWith(d.id)).length);
// Ek: resmi hesap, ilk üye itirafı, ilk kez yazanlar, 27 Aralık saat saat, türe göre ilgi
const res = new Set((await db.collection("users").where("resmi", "==", true).select().get()).docs.map(d => d.id)), U = P.filter(p => !p.resmi && !res.has(p.uid));
console.log("KATEK resmi", P.length - U.length, "ilk üye", tr(U[0].ts), "ilk ekip dışı takma adlı", tr(U.find(p => !p.anon && !ekip.has(p.uid)).ts));
const D = U.filter(p => !ekip.has(p.uid)); for (const n of [1, 100, 500, 1000]) if (D[n - 1]) console.log("KATEK ekipsiz", n, tr(D[n - 1].ts));
const gor = new Set(); P.forEach(p => { if (!p.anon) { p.ilk = !gor.has(p.uid); gor.add(p.uid); } }); console.log("KATEK takma adlı yazar", gor.size);
for (let i = 0; i < P.length; i += 100) { const l = P.slice(i, i + 100); console.log("KATEK", i + 1, "ilk kez yazan", l.filter(p => p.ilk).length, "takma adlı", l.filter(p => !p.anon).length); }
for (const g of ["2026-12-26", "2026-12-27", "2026-12-28"]) { const s = Array(24).fill(0), f = Array(24).fill(0); P.filter(p => tr(p.ts).startsWith(g)).forEach(p => { const h = +tr(p.ts).slice(11, 13); s[h]++; if (p.ilk) f[h]++; }); console.log("KATEK saat", g, s.join(","), "ilk kez", f.join(",")); }
const T = P.filter(p => p.ts > Date.parse("2026-12-18") && p.ts < Date.now() - 864e5), ort = (ad, l) => console.log("KATEK ilgi", ad, l.length, "tepki", (top(l.map(tp)) / l.length).toFixed(2), "yorum", (top(l.map(p => +p.cm || 0)) / l.length).toFixed(2), "sessiz", l.filter(p => !tp(p) && !(+p.cm)).length);
ort("günün sorusu", T.filter(p => p.cat === "soru")); ort("serbest", T.filter(p => p.cat !== "soru" && p.kart == null)); ort("kart", T.filter(p => p.kart != null)); ort("anonim", T.filter(p => p.anon)); ort("kadın", T.filter(p => p.a && p.a.g === "Kadın" && !p.anon)); ort("erkek", T.filter(p => p.a && p.a.g === "Erkek" && !p.anon));
ort("kısa<50", T.filter(p => p.kart == null && p.t.length < 50)); ort("orta50-199", T.filter(p => p.kart == null && p.t.length >= 50 && p.t.length < 200)); ort("uzun200+", T.filter(p => p.kart == null && p.t.length >= 200));
