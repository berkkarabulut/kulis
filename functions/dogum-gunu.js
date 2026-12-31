// ---------------- Doğum günü kutlaması (31 Aralık 2026) ----------------
// Berk: "doğum günü olanlara doğum günü olduğu gün mail, bildirim ve siteye girdiğinde de bu görsel çıkacak". Ekran: src/js/i2-dogum-gunu.js.
// Her sabah 10:00 (Türkiye). 2 Ocak 2027'de başlar: tarihini uydurup 1 Ocak seçenler olabilir. 29 Şubat doğumlular artık yıl değilse 28 Şubat'ta.
// Bildirim: her üyeye yılda bir ("Kulis duyuruları"nı kapatana uygulama içinde kalır, telefona gitmez). O gün 10:00'daki Astrolog masası bildirimi ona gitmez (index.js astroMasa).
// Mail: seri maillerinin şartlarıyla (mailleri ya da haber maillerini kapatana, ekibe, doğrulanmamış adrese gitmez), yılda bir.
// Kim aldı: tanitim/{uid}.dogum = yıl (bildirim), mailDurum/{uid}.dogum<yıl> (mail). Durdurmak için: config/genel.dogumGunu = false.
// Test: tests/sunucu/dogum-gunu.cjs
const BAS = +process.env.DOGUM_BAS_TEST || Date.parse("2027-01-02T00:00:00+03:00");
const simdiOku = () => +process.env.DOGUM_SIMDI_TEST || Date.now();
const trGun = t => new Date(t + 3 * 36e5);
function bugunMu(b, t) {
  if (!b || !b.d || !b.m || t < BAS) return false;
  const x = trGun(t), y = x.getUTCFullYear();
  let d = +b.d;
  if (+b.m === 2 && d === 29 && new Date(Date.UTC(y, 1, 29)).getUTCMonth() !== 1) d = 28;
  return x.getUTCMonth() + 1 === +b.m && x.getUTCDate() === d;
}
async function bugunDoganlar(db) {
  const t = simdiOku();
  if (t < BAS) return [];
  const us = await db.collection("users").select("n", "guest", "askida", "resmi").get(), l = us.docs.filter(u => !u.get("guest") && !u.get("askida") && !u.get("resmi")), cik = [];
  for (let i = 0; i < l.length; i += 300) {
    const p = l.slice(i, i + 300), inf = await db.getAll(...p.map(u => db.doc(`users/${u.id}/private/info`)), { fieldMask: ["b"] });
    p.forEach((u, j) => { if (inf[j].exists && bugunMu(inf[j].get("b"), t)) cik.push({ uid: u.id, n: String(u.get("n") || "") }); });
  }
  return cik;
}
const METIN = "Şşş, dilek vakti. Kulis'te bir mum yaktık, gel üfle.";
const MAIL = {
  konu: "Doğum günün kutlu olsun", on: "Kulis'te senin için bir mum yaktık.", buton: "Mumu üfle", link: "https://kulistr.com/?src=mail-dogum",
  alt: "Bu maili bugün doğum günün olduğu için gönderdik. Yılda bir kez gider.",
  metin: "Doğum gününü unutmadık. Kulis'te senin için bir mum yaktık, üflemesi sende.\nDileğini içinden söyle, biz bile duymayalım.\nNice yaşlara. Kulis ekibi"
};
module.exports = ({ db, FV, logger, onSchedule, onRequest, banli, mailAyari, otoAcik, seriGonder, ekipSeti }) => ({
  dogumGunu: onSchedule({ schedule: "0 10 * * *", timeZone: "Europe/Istanbul", region: "europe-west1", timeoutSeconds: 540, maxInstances: 1 }, async () => {
    if ((await db.doc("config/genel").get().catch(() => null))?.data()?.dogumGunu === false) return;
    const l = await bugunDoganlar(db), yil = trGun(simdiOku()).getUTCFullYear(), gitti = { bildirim: 0, mail: 0 };
    if (!l.length) { logger.info("dogumGunu", gitti); return; }
    const m = process.env.FUNCTIONS_EMULATOR || process.env.FIRESTORE_EMULATOR_HOST ? null : await mailAyari().catch(() => null), ek = m && otoAcik(m, "seri") ? await ekipSeti() : null;
    let kota = false;
    for (const u of l) {
      try {
        if (await banli(u.uid)) continue;
        const ref = db.doc(`tanitim/${u.uid}`);
        // önce işaretle: hata olursa iki kez gitmesin
        const ilk = await db.runTransaction(async tx => { const d = await tx.get(ref); if (d.exists && d.get("dogum") === yil) return false; tx.set(ref, { dogum: yil }, { merge: true }); return true; });
        if (ilk) { await db.collection(`users/${u.uid}/notifs`).add({ type: "dogum", text: METIN, go: null, ts: FV.serverTimestamp(), read: false }); gitti.bildirim++; }
        if (ek && !kota) {
          const r = await seriGonder(m, u.uid, "dogum" + yil, null, ek, { ...MAIL, baslik: u.n ? `İyi ki doğdun, ${u.n}` : "İyi ki doğdun" });
          if (r === "kota") kota = true; else if (r === true) gitti.mail++;
        }
      } catch (e) { logger.warn("dogumGunu", { uid: u.uid, err: String(e && e.message) }); }
    }
    logger.info("dogumGunu", gitti);
  }),
  dogumGorsel: onRequest({ region: "europe-west1", maxInstances: 3 }, (req, res) => {
    if (req.method !== "GET" && req.method !== "HEAD") return res.status(405).send("");
    res.set("content-type", "text/html; charset=utf-8").set("cache-control", "public, max-age=3600").set("referrer-policy", "no-referrer").set("x-content-type-options", "nosniff").send(require("./dogum-gorsel.js").SAYFA);
  })
});
Object.assign(module.exports, { bugunMu, bugunDoganlar, METIN, MAIL });
