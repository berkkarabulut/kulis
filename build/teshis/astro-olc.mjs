// (2 Ocak 2027) Gemini'nin astrolog taslağı ekibin eski cevaplarına benziyor mu. Eski soruları Gemini'ye yeniden yazdırır, çıkanı verilen cevapla ölçer.
// Hiçbir şey kaydetmez, üyeye gitmez. Soru ve cevap YAZDIRILMAZ (kayıtlar herkese açık), sadece sayı. Kendi cevabı örnek olarak verilmez.
import admin from "firebase-admin"; import { createRequire } from "node:module";
const D = createRequire(import.meta.url)("../../functions/astro-taslak.js")({ db: {}, FV: {}, logger: console })._dene, KEY = process.env.GEMINI_KEY, KAC = Number(process.env.KAC || 12);
if (!KEY) { console.log("GEMINI_KEY yok"); process.exit(1) }
admin.initializeApp({ projectId: "kulis-1647d" });
const hepsi = (await admin.firestore().collection("astro").get()).docs.map(d => ({ id: d.id, ...d.data() })).filter(x => x.cevap && x.cevap.t && x.cevap.t.length >= 900 && !D.acilMi(x.metin) && x.cevap.ts.toMillis() < Date.UTC(2027, 0, 2, 9)).sort((a, b) => b.cevap.ts.toMillis() - a.cevap.ts.toMillis());
const adim = Math.max(1, Math.floor(hepsi.length / KAC)), sec = hepsi.filter((_, i) => i % adim === 0).slice(0, KAC), ort = l => l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0, y = (n, b = 1) => n.toFixed(b);
const govde = (t, n) => D.diz(t, n).split("\n\n").slice(1, -1);
const olc = (t, n) => { const p = govde(t, n), g = p.join(" "), c = g.split(/[.!?…]+\s/).filter(Boolean), w = g.split(/\s+/), say = r => (g.match(r) || []).length; return { harf: g.length, paragraf: p.length, cumle: w.length / c.length, farkli: new Set(w.map(z => z.toLocaleLowerCase("tr"))).size / w.length * 100, gok: say(/Güneş|\bAy['’ ]|Yükselen|Venüs|Mars|Merkür|Jüpiter|Satürn/g), samimi: say(/\b(bak|açık konuşayım|şöyle düşün|açıkçası|aslında)\b/gi), soru: say(/\?/g) } };
const sor = async t => { for (const m of ["gemini-3.8-flash", "gemini-3.7-flash", "gemini-3-flash-preview", "gemini-3.1-flash-lite"]) try { const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, { method: "POST", signal: AbortSignal.timeout(45e3), headers: { "content-type": "application/json", "x-goog-api-key": KEY }, body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: t }] }] }) }); const s = /\d+/.exec((await r.json()).candidates?.[0]?.content?.parts?.map(p => p.text || "").join("") || ""); if (r.ok && s && +s[0] >= 1 && +s[0] <= 10) return +s[0] } catch {} return null };
const puan = (a, b) => sor(`İki metin var. Konuları farklı olabilir, konuya bakma. Sadece üsluba bak: cümle kuruşu, sıcaklık, hitap, paragraf akışı. Aynı kişinin elinden çıkmış gibi mi? 1 (hiç) ile 10 (kesin aynı kişi) arası TEK SAYI yaz.\n\nMETİN 1:\n${a}\n\nMETİN 2:\n${b}`);
console.log(`Uygun eski cevap: ${hepsi.length}, denenen: ${sec.length}`);
const E = [], G = [], pg = [], pk = [], model = {}; let yok = 0;
for (const [i, x] of sec.entries()) {
  const r = await D.yaz({ ...x, cevap: null, ek: null }, [], D.ornekSec(hepsi.filter(h => h.id !== x.id), x), KEY, D.MODELLER, "", 15e3);
  if (!r.t) { yok++; continue } model[r.m] = (model[r.m] || 0) + 1; E.push(olc(x.cevap.t, x.n)); G.push(olc(r.t, x.n));
  const m = t => D.adsiz(D.gizle(govde(t, x.n).join("\n\n"))), dg = sec[(i + 1) % sec.length]; // kıyas: ekibin iki ayrı cevabı birbirine kaç puan benziyor
  const a = await puan(m(x.cevap.t), m(r.t)), b = await puan(m(x.cevap.t), D.adsiz(D.gizle(govde(dg.cevap.t, dg.n).join("\n\n")))); if (a) pg.push(a); if (b) pk.push(b);
  console.log(`${i + 1}. ${r.m} | harf ${E.at(-1).harf} → ${G.at(-1).harf} | paragraf ${E.at(-1).paragraf} → ${G.at(-1).paragraf} | üslup ${a ?? "-"} (kendi aramızda ${b ?? "-"})`);
}
console.log("Yazamadığı:", yok, "| modeller:", JSON.stringify(model)); console.log("ORTALAMA (bizim → Gemini)");
for (const [k, ad] of [["harf", "Uzunluk, harf"], ["paragraf", "Paragraf"], ["cumle", "Cümle başına kelime"], ["farkli", "Farklı kelime yüzdesi"], ["gok", "Gezegen adı geçme"], ["samimi", "Samimi geçiş sözü"], ["soru", "Soru cümlesi"]]) console.log(`${ad}: ${y(ort(E.map(o => o[k])))} → ${y(ort(G.map(o => o[k])))}`);
console.log(`Üslup benzerliği 10 üzerinden: Gemini ile bizim cevap ${y(ort(pg))} (${pg.length}), bizim iki ayrı cevap kendi arasında ${y(ort(pk))} (${pk.length})`);
