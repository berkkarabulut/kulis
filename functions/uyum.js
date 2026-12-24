// Kişiye özel uyum (24 Aralık 2026, Berk: "herkesle aynı mı cidden uyumum? çok daha gerçekçi yapalım").
// İki kişinin doğum tarihinden Ay, Venüs ve Mars burçları bulunur, aralarındaki açıya bakılır. Doğum saati herkeste olmadığı için öğlen 12:00 alınır.
// DOĞUM TARİHİ VE GEZEGEN BURÇLARI KİMSEYE GİTMEZ: siteye sadece 4'er adımlı tek bir puan ve varsa öne çıkan tek yön döner.
const ACI = [84, 44, 78, 36, 92, 40, 66]; // aynı burç, komşu, altmışlık, kare, üçgen, 150 derece, karşıt
const CEP = new Map(), EN_COK = 3000;
module.exports = ({ astroUtc, logger }) => {
  function burclar(b) {
    if (!b || !+b.y || !+b.m || !+b.d) return null;
    const k = `${+b.y}-${+b.m}-${+b.d}`; if (CEP.has(k)) return CEP.get(k);
    let v = null;
    try {
      const A = require("astronomy-engine"), t = astroUtc(+b.y, +b.m, +b.d, 12, 0), no = x => Math.floor((((x % 360) + 360) % 360) / 30), g = c => no(A.Ecliptic(A.GeoVector(c, t, true)).elon);
      v = { gunes: no(A.SunPosition(t).elon), ay: no(A.EclipticGeoMoon(t).lon), venus: g("Venus"), mars: g("Mars") };
    } catch (e) { logger.warn("uyum", String(e && e.message).slice(0, 120)); }
    if (CEP.size >= EN_COK) CEP.clear(); CEP.set(k, v); return v;
  }
  const ac = (x, y) => { const d = Math.abs(x - y); return ACI[d > 6 ? 12 - d : d]; };
  // Döner: [puan, yön]; yön "duygu" | "cekim" | "". İki taraftan da aynı sonuç çıkar.
  return function gok(b1, b2) {
    const x = burclar(b1), y = burclar(b2); if (!x || !y) return null;
    const duygu = ac(x.ay, y.ay) * .5 + (ac(x.gunes, y.ay) + ac(x.ay, y.gunes)) * .25;
    const cekim = (ac(x.venus, y.mars) + ac(x.mars, y.venus)) * .35 + ac(x.venus, y.venus) * .3;
    return [Math.round((duygu + cekim) / 8) * 4, Math.max(duygu, cekim) < 74 ? "" : duygu >= cekim ? "duygu" : "cekim"];
  };
};
