// "Bize anlat"ta kiminle ilgili olduğunu seçmeyen üyenin kimden bahsettiğini bulur (29 Aralık 2026).
// İstek (Berk): "bana anlatta gelen şikayette ilgili kişi direkt çıkmıyor biz seçiyoruz, otomatik gelsin."
// - Eklediği ekran görüntüsündeki yazı BURADA okunur (tesseract, dışarıya hiçbir yere gitmez, ücreti yok) ve sadece yazan üyenin KENDİ sohbetleriyle (sildikleri dahil) karşılaştırılır.
// - Emin olunca reports/{rid}.target yazılır; oto = { y: "gor" | "yazi", n: uyuşan mesaj }. Emin değilse sadece aday (son yazıştıkları) yazılır, kararı ekip verir.
// - Sohbetteki mesajlar şikâyete KOPYALANMAZ, kayda da yazılmaz: sadece kim olduğu. Ceza kendiliğinden verilmez.
// - anlatKisi: yeni kayıtta. anlatKisiBul: panel eski ya da yarım kalmış kaydı açınca. yazidan: üye ekibin sorusuna adla cevap verince (karar.js).
const { onDocumentCreated } = require("firebase-functions/v2/firestore");
const path = require("path");
const SOHBET = 30, MESAJ = 150, ADAY = 8;
const duz = s => String(s || "").toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i").replace(/[^a-z0-9]+/g, " ").trim();
const bitisik = s => duz(s).replace(/ /g, "");
// günlük dilde de geçen takma adlar: yazıda geçmesi o kişiyi anlattığı anlamına gelmez, sadece önerilir
const SIRADAN = new Set("gece gunduz hayat sevgi yalniz kimse birisi adam erkek kadin insan deli arkadas sevgilim canim askim guzel gizli anonim yabanci sessiz mutlu mutsuz dost deniz gunes umut hayal kader zaman sabah aksam bugun mesaj sohbet kulis fotograf israrla tehdit rahatsiz".split(" "));

// yazıda adı kelime olarak geçenler
function adiGecen(metin, l) { const m = ` ${duz(metin)} `; return l.filter(x => { const a = duz(x.n); return a.length >= 4 && m.includes(` ${a} `); }); }
// l: [{u, n, m: [mesaj metinleri]}] → puana göre sıralı [{u, say, ust, puan}]
function gorPuan(okunan, l) {
  const m = bitisik(okunan), parca = new Set(); for (let i = 0; i + 4 <= m.length; i++) parca.add(m.slice(i, i + 4));
  const bas = ` ${String(okunan || "").split("\f").flatMap(x => x.split("\n").map(duz).filter(Boolean).slice(0, 3)).join(" ")} `;
  return l.map(x => {
    let say = 0, agir = 0;
    for (const k of new Set((x.m || []).map(t => bitisik(t).slice(0, 200)))) {
      if (k.length < 8) continue; let v = 0; const n = k.length - 3; for (let i = 0; i < n; i++) if (parca.has(k.slice(i, i + 4))) v++;
      if (v / n >= 0.75) { say++; agir += Math.min(60, k.length); }
    }
    const a = duz(x.n), ust = a.length >= 3 && bas.includes(` ${a} `);
    return { u: x.u, say, ust, agir, puan: agir + (ust ? 25 : 0) };
  }).sort((a, b) => b.puan - a.puan);
}
// Yanlış kişiyi suçlamamak için: en az üç mesaj uyuşacak ya da üstteki ad da tutacak, ikinciye en az iki kat fark olacak
function kesinMi(p) { const [a, b] = p; return !!a && a.agir >= 20 && (a.say >= 3 || (a.say >= 1 && a.ust)) && a.puan >= 2 * (b ? b.puan : 0); }

// görüntülerdeki yazı. Paket ağır: sadece burada, gerekince yüklenir
async function oku(resimler) {
  const { createWorker } = require("tesseract.js"), yer = path.join(path.dirname(require.resolve("@tesseract.js-data/tur/package.json")), "4.0.0_best_int");
  const w = await createWorker("tur", 1, { langPath: yer, gzip: true, cacheMethod: "none", errorHandler: () => { } });
  // iki ayarla okunur: koyu balon, turuncu balon ve ara tonlu arka planda tek ayar yarısını kaçırıyor. Okumalar \f ile ayrılır.
  try {
    const l = resimler.map(() => []);
    for (const [p, e] of [["11", "0"], ["3", "2"]]) { await w.setParameters({ tessedit_pageseg_mode: p, thresholding_method: e }); for (const [i, b] of resimler.entries()) l[i].push((await w.recognize(b)).data.text || ""); }
    return l.map(x => x.join("\f"));
  }
  finally { await w.terminate().catch(() => { }); }
}

function kur({ db, FV, admin, logger, BUCKET, HttpsError, onCallK, rolesOf, banli }) {
  const EMU = process.env.FUNCTIONS_EMULATOR === "true", ex = {};
  const acik = s => !s || s === "bekliyor" || s === "inceleniyor";
  const uygun = r => !!r && r.konu === "Bize anlat" && /^b:/.test(r.key || "") && !!r.by && !r.target && !r.hedefBy && acik(r.status);
  // sadece üyenin kendi yüklediği görüntü (kural da öyle istiyor)
  const yolu = (u, by) => { const m = /\/o\/([^?]+)/.exec(String(u)); let p = ""; try { p = m ? decodeURIComponent(m[1]) : ""; } catch (e) { } return p.startsWith(`d/${by}/`) && !p.includes("..") ? p : null; };
  async function gorOku(r) {
    const y = (Array.isArray(r.gor) ? r.gor : []).slice(0, 3).map(u => yolu(u, r.by)).filter(Boolean); if (!y.length) return [];
    if (EMU) { const d = await db.doc("_testGor/sonuc").get(); return d.exists && d.get("t") ? [d.get("t")] : []; }
    const k = admin.storage().bucket(BUCKET), l = [];
    for (const p of y) { const [b] = await k.file(p).download(); if (b.length < 12e6) l.push(b); }
    return l.length ? oku(l) : [];
  }
  // yazan üyenin sohbetleri, en son yazışılan başta. Silinenler de sayılır: rahatsız olan üye çoğu zaman önce sohbeti siliyor (sohbetArsiv, şikâyette kanıt için durur)
  async function sohbetleri(by) {
    const an = v => v && v.toMillis ? v.toMillis() : typeof v === "number" ? v : 0;
    const [s, a] = await Promise.all([db.collection("chats").where("members", "array-contains", by).select("members", "lastAt").limit(500).get(), db.collection("sohbetArsiv").where("members", "array-contains", by).select("members", "sonMesaj", "silindi").limit(500).get()]);
    const k = new Map();
    for (const [d, ref, t] of [...s.docs.map(d => [d, d.ref.collection("messages"), an(d.get("lastAt"))]), ...a.docs.map(d => [d, d.ref.collection("m"), an(d.get("sonMesaj")) || an(d.get("silindi"))])]) {
      const u = (d.get("members") || []).find(x => x !== by); if (!u) continue;
      const x = k.get(u) || { u, t: 0, yer: [] }; x.t = Math.max(x.t, t); x.yer.push(ref); k.set(u, x);
    }
    const l = [...k.values()].sort((x, y) => y.t - x.t).slice(0, 100); if (!l.length) return [];
    const uy = await db.getAll(...l.map(x => db.doc(`users/${x.u}`)), { fieldMask: ["n"] });
    return l.map((x, i) => ({ ...x, n: uy[i].exists ? String(uy[i].get("n") || "") : "", var: uy[i].exists })).filter(x => x.var);
  }
  async function yaz(rid, alan) {
    return db.runTransaction(async tx => { const ref = db.doc(`reports/${rid}`), s = await tx.get(ref); if (!s.exists || !uygun(s.data())) return null; tx.update(ref, { ...alan, otoAt: FV.serverTimestamp() }); return alan; });
  }
  const yazidanBul = (metin, l) => { const g = adiGecen(metin, l); return { g, u: g.length === 1 && !SIRADAN.has(duz(g[0].n)) ? g[0].u : null }; };
  // sadece arar, hiçbir şey yazmaz (teşhis de bunu çağırır)
  async function ara(r, rid) {
    const l = await sohbetleri(r.by); let hedef = null, oto = null, once = [];
    if (l.length) {
      let okunan = []; try { okunan = await gorOku(r); } catch (e) { logger.warn("anlatKisi: görüntü okunamadı", { rid, err: String(e && e.message).slice(0, 160) }); }
      if (okunan.some(t => bitisik(t).length >= 12)) {
        const y = l.slice(0, SOHBET); await Promise.all(y.map(async x => { x.m = (await Promise.all(x.yer.slice(0, 5).map(c => c.orderBy("ts", "desc").limit(MESAJ).select("t").get()))).flatMap(q => q.docs.map(d => d.get("t"))).filter(Boolean); }));
        // her görüntü ayrı bakılır: iki görüntü iki ayrı kişiyi gösteriyorsa kendiliğinden seçilmez
        const p = okunan.map(t => gorPuan(t, y)), k = p.filter(kesinMi).map(x => x[0]), tek = new Set(k.map(x => x.u));
        once = [...new Set(p.flatMap(x => x.filter(z => z.puan > 0).slice(0, 3).map(z => z.u)))];
        if (tek.size === 1) { hedef = k[0].u; oto = { y: "gor", n: Math.max(...k.map(x => x.say)) }; }
      }
      const { g, u } = yazidanBul(r.detay, l); once = [...once, ...g.map(x => x.u)];
      if (!hedef && u && !once.some(x => x !== u)) { hedef = u; oto = { y: "yazi", n: 0 }; }
    }
    const aday = [...new Set([...once, ...l.map(x => x.u)])].filter(u => u !== hedef).slice(0, ADAY);
    return { hedef, oto, aday, sohbet: l.length };
  }
  async function bul(rid) {
    const s = await db.doc(`reports/${rid}`).get(), r = s.exists ? s.data() : null; if (!uygun(r)) return null;
    const { hedef, oto, aday, sohbet } = await ara(r, rid), v = await yaz(rid, { aday, ...(hedef ? { target: hedef, oto } : {}) });
    logger.info("anlatKisi", { rid, sohbet, buldu: oto ? oto.y : "yok" });
    return v;
  }
  // ekibin "kim?" sorusuna gelen cevap
  async function yazidan(rid, metin) {
    try { const s = await db.doc(`reports/${rid}`).get(); if (!s.exists || !uygun(s.data())) return null; const { u } = yazidanBul(metin, await sohbetleri(s.get("by"))); return u ? await yaz(rid, { target: u, oto: { y: "yazi", n: 0 } }) : null; }
    catch (e) { logger.warn("anlatKisi-cevap", { rid, err: String(e && e.message).slice(0, 160) }); return null; }
  }
  const AYAR = { memory: "1GiB", timeoutSeconds: 120, maxInstances: 3, concurrency: 1 };
  ex.anlatKisi = onDocumentCreated({ document: "reports/{rid}", ...AYAR }, async ev => { if (uygun(ev.data && ev.data.data())) await bul(ev.params.rid); });
  ex.anlatKisiBul = onCallK("anlatKisiBul", { enforceAppCheck: false, ...AYAR }, async req => {
    const me = req.auth && req.auth.uid; if (!me) throw new HttpsError("unauthenticated", "giris");
    if (!(await rolesOf(me)).mod || await banli(me)) throw new HttpsError("permission-denied", "yetki");
    const rid = String((req.data && req.data.rid) || ""); if (!/^[A-Za-z0-9_-]{1,100}$/.test(rid)) throw new HttpsError("invalid-argument", "rid");
    return (await bul(rid)) || {};
  });
  // formdaki "Kiminle ilgili?" listesi: üyenin yazıştığı kişiler, sildiği sohbetler dahil. Sadece kendi sohbetleri, sadece kimlik döner; mesaj ve silme bilgisi dönmez.
  ex.anlatKisiler = onCallK("anlatKisiler", { enforceAppCheck: false, maxInstances: 5 }, async req => {
    const me = req.auth && req.auth.uid; if (!me) throw new HttpsError("unauthenticated", "giris");
    if (await banli(me)) throw new HttpsError("permission-denied", "ban");
    return { l: (await sohbetleri(me)).slice(0, 24).map(x => x.u) };
  });
  return { ex, yazidan, ara };
}
module.exports = { kur, oku, gorPuan, kesinMi, adiGecen, duz };
