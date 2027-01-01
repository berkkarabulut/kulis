// Yönetim paneli > Paylaşım takvimi (1 Ocak 2027, Berk): hangi gün hangi Reels, hikâye ve post var. Sadece yöneticiler.
// Liste ve dosyalar Google deposunda "paylasim/" altında durur; site kuralları orayı kimseye açmaz. Adresler tahmin edilemez ve sadece buradan döner,
// çünkü listede daha paylaşılmamış videolar da var. Dolduran: .github/workflows/paylasim-yukle.yml
module.exports = ({ onCallK, HttpsError, logger, rolesOf, kova }) => ({
  adminPaylasim: onCallK("adminPaylasim", { enforceAppCheck: false, maxInstances: 2 }, async req => {
    const me = req.auth && req.auth.uid;
    if (!me) throw new HttpsError("unauthenticated", "giris");
    if (!(await rolesOf(me)).admin) throw new HttpsError("permission-denied", "yetki");
    try { const d = JSON.parse((await kova().file("paylasim/takvim.json").download())[0].toString()); return { guncel: d.guncel || null, l: Array.isArray(d.l) ? d.l : [] }; }
    catch (e) { if (e && e.code === 404) return { guncel: null, l: [] }; logger.warn("adminPaylasim", String(e && e.message).slice(0, 160)); throw new HttpsError("unavailable", "okunamadi"); }
  }),
});
