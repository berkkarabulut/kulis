// iPhone widget'ı için herkese açık özet (21 Ara 2026).
// Sadece toplam sayılar döner: bugün ve son 7 günde kaç kadın/erkek üye oldu, toplam üye, canlı destekte bekleyen talep.
// İsim, uid, e-posta gibi kişisel hiçbir şey yok. Sonuç 5 dakika bellekte tutulur, her istek veritabanını okumaz.
const ONBELLEK_MS = 5 * 60 * 1000;
let son = null; // { at, veri }

// Türkiye gününün başlangıcı (UTC+3, yaz saati yok)
const trGunBasi = (t) => { const d = new Date(t + 3 * 36e5); d.setUTCHours(0, 0, 0, 0); return d.getTime() - 3 * 36e5; };

function cinsSay(docs, bas) {
  const o = { e: 0, k: 0, n: 0 };
  for (const d of docs) {
    if (d.get("guest")) continue;
    const c = d.get("createdAt"), t = c && c.toMillis ? c.toMillis() : 0;
    if (t < bas) continue;
    o.n++;
    const g = d.get("g");
    if (g === "Erkek") o.e++; else if (g === "Kadın") o.k++;
  }
  return o;
}

async function ozetHesapla({ db, FTS }, simdi) {
  const bugun = trGunBasi(simdi), hafta = bugun - 6 * 864e5; // bugün dahil son 7 Türkiye günü
  const [us, toplam, destek] = await Promise.all([
    db.collection("users").where("createdAt", ">=", FTS.fromMillis(hafta)).select("createdAt", "guest", "g").limit(5000).get(),
    db.collection("users").count().get(),
    db.collection("ekip").where("durum", "==", "bekl").count().get()
  ]);
  return {
    at: new Date(simdi).toISOString(),
    bugun: cinsSay(us.docs, bugun),
    hafta: cinsSay(us.docs, hafta),
    toplam: toplam.data().count,
    destek: destek.data().count
  };
}

const kur = ({ db, FTS, onRequest, logger }) => ({
  widgetOzet: onRequest({ maxInstances: 2, memory: "256MiB", cors: false }, async (req, res) => {
    if (req.method !== "GET") { res.status(405).send("yalnizca GET"); return; }
    try {
      const simdi = Date.now();
      if (!son || simdi - son.at > ONBELLEK_MS) son = { at: simdi, veri: await ozetHesapla({ db, FTS }, simdi) };
      res.set("Cache-Control", "public, max-age=300");
      res.json(son.veri);
    } catch (e) {
      logger.error("widgetOzet", e);
      res.status(500).json({ hata: "okunamadi" });
    }
  })
});
kur.test = { ozetHesapla, trGunBasi, cinsSay };
module.exports = kur;
