// Etkileşimden uyum (1 Ocak 2027). Site sahibi: "kimseye bir şey sormadan mevcut etkileşimleri ile yapabiliriz", burçlar da sayılır.
// Her gece 05:20'de herkesin zaten gördüğü hareketlerden kişi başı küçük bir iz çıkarılır: adlı itiraf, adlı yorum, tepki.
// KULLANILMAYANLAR: özel mesaj, anonim itirafın ve anonim yorumun sahibi, Eşleş'teki beğeni ve kaydırma, profile bakanlar.
// İzler uyumIz/p0, p1... belgelerinde tek metin olarak durur (kural yok: siteden kimse okuyamaz). Silinen hesap ertesi gece düşer.
// İki kişi sorulunca siteye sadece 5'er adımlı puanlar gider: s saatler, z aynı itiraflara tepki, i birbirinin adlı itirafına tepki ve yorum, k ikisi de yaptıysa 1.
// Ağırlıklar ve son yüzde sitede: src/js/04b-uyum-kisi.js. Ölçüm: build/teshis/uyum-olc.mjs. Elle kurma: build/teshis/uyum-iz-kur.mjs. Test: tests/sunucu/uyum-iz.cjs
const PARCA = 100, TEPKI_EN = 200, KISI_EN = 60, TAZE = 30 * 60e3;
const ara = (v, l) => { if (v <= l[0][0]) return l[0][1]; for (let i = 1; i < l.length; i++) if (v <= l[i][0]) { const [a, b] = l[i - 1], [c, d] = l[i]; return b + (v - a) / (c - a) * (d - b); } return l[l.length - 1][1]; };
const SAAT = [[10, 28], [35, 45], [57, 60], [75, 76], [90, 92]], TEPKI = [[0, 45], [3, 60], [8, 80], [15, 96]], ILGI = [[0, 45], [1, 62], [3, 78], [6, 90], [12, 98]];
const bes = v => Math.round(v / 5) * 5;
function puan(a, b, x, y) { // a, b: kimlikler; x, y: izler (yoksa undefined)
  const bos = { s: null, z: null, i: null, k: 0 }; if (!x || !y) return bos;
  let s = null, z = null;
  if (x.n >= 8 && y.n >= 8) { let t = 0, p = 0, q = 0; for (let i = 0; i < 24; i++) { t += x.h[i] * y.h[i]; p += x.h[i] ** 2; q += y.h[i] ** 2; } if (p && q) s = bes(ara(t / Math.sqrt(p * q) * 100, SAAT)); }
  if (x.t.length >= 5 && y.t.length >= 5) { const K = new Set(y.t); z = bes(ara(x.t.filter(p => K.has(p)).length / Math.sqrt(x.t.length * y.t.length) * 100, TEPKI)); }
  const ab = Math.min(6, x.i[b] || 0), ba = Math.min(6, y.i[a] || 0);
  return { s, z, i: ab + ba ? bes(ara(ab + ba, ILGI)) : null, k: ab && ba ? 1 : 0 };
}
module.exports = ({ db, FV, logger, onSchedule }) => {
  async function kur() {
    const P = new Map((await db.collection("users").select().get()).docs.map(d => [d.id, { h: new Array(24).fill(0), n: 0, t: [], i: {} }])), yazar = new Map();
    const saat = (u, ms) => { const h = new Date(ms + 3 * 36e5).getUTCHours(); u.n++; for (const [k, w] of [[0, 1], [1, .6], [23, .6], [2, .2], [22, .2]]) u.h[(h + k) % 24] += w; };
    const ilgi = (u, kim, pid, n) => { const y = yazar.get(pid); if (y && y !== kim) u.i[y] = Math.min(9, (u.i[y] || 0) + n); };
    for (const d of (await db.collection("posts").select("uid", "anon", "ts").get()).docs) { const u = P.get(d.get("uid")), t = d.get("ts"); if (!u || d.get("anon")) continue; yazar.set(d.id, d.get("uid")); if (t && t.toMillis) saat(u, t.toMillis()); }
    for (const d of (await db.collectionGroup("reactions").select().get()).docs) { const u = P.get(d.id), p = d.ref.parent.parent; if (!u || !p || p.parent.id !== "posts") continue; const t = d.createTime.toMillis(); saat(u, t); u.t.push([t, p.id.slice(0, 8)]); ilgi(u, d.id, p.id, 1); }
    for (const d of (await db.collectionGroup("comments").select("uid", "anon", "ts").get()).docs) { const k = d.get("uid"), u = P.get(k), p = d.ref.parent.parent, t = d.get("ts"); if (!u || d.get("anon") || !p || p.parent.id !== "posts") continue; if (t && t.toMillis) saat(u, t.toMillis()); ilgi(u, k, p.id, 2); }
    const l = [...P].filter(([, u]) => u.n).map(([k, u]) => [k, { h: u.h.map(x => Math.round(x * 10)), n: u.n, t: u.t.sort((a, b) => b[0] - a[0]).slice(0, TEPKI_EN).map(x => x[1]), i: Object.fromEntries(Object.entries(u.i).sort((a, b) => b[1] - a[1]).slice(0, KISI_EN)) }]);
    const adet = Math.max(1, Math.ceil(l.length / PARCA)), eski = (await db.collection("uyumIz").select().get()).docs.map(d => d.id), b = db.batch();
    for (let i = 0; i < adet; i++) b.set(db.doc(`uyumIz/p${i}`), { v: JSON.stringify(Object.fromEntries(l.slice(i * PARCA, (i + 1) * PARCA))), ts: FV.serverTimestamp() });
    for (const x of eski) if (!(+x.slice(1) < adet)) b.delete(db.doc(`uyumIz/${x}`));
    await b.commit(); BEL = null; logger.info("uyumIz", { kisi: l.length, parca: adet }); return l.length;
  }
  // Bellekte yarım saat durur, aynı anda gelen istekler tek okumayı bekler. Okunamazsa ya da hiç kurulmadıysa null: site eski hesaba döner.
  let BEL = null;
  async function oku() {
    if (BEL && Date.now() - BEL.at < TAZE) return BEL.p;
    const p = db.collection("uyumIz").get().then(s => s.empty ? null : Object.assign(Object.create(null), ...s.docs.map(d => JSON.parse(d.get("v"))))).catch(e => { logger.warn("uyumIz", { err: String(e && e.message).slice(0, 120) }); BEL = null; return null; });
    BEL = { at: Date.now(), p }; return p;
  }
  return { kur, puan, oku, ex: { uyumIzKur: onSchedule({ schedule: "20 5 * * *", timeZone: "Europe/Istanbul", region: "europe-west1", timeoutSeconds: 540, memory: "512MiB", maxInstances: 1 }, async () => { await kur(); }) } };
};
module.exports.puan = puan;
