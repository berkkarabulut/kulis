// Yönetim paneli > Paylaşım takvimi (1 Ocak 2027, Berk): hangi gün hangi Reels, hikâye ve post var. Sadece yöneticiler.
// Liste ve dosyalar Google deposunda "paylasim/" altında durur; site kuralları orayı kimseye açmaz. Adresler tahmin edilemez ve sadece buradan döner,
// çünkü listede daha paylaşılmamış videolar da var. Dolduran: .github/workflows/paylasim-yukle.yml
// Sitede giden bildirimler de aynı takvimde (Berk, 1 Ocak 2027). Metinler gönderen kodun kendi listesinden okunur, burada ikinci kopyası yok.
// Ayardan kapatılan bildirim takvimde de çıkmaz. Daha eski günlerin tek seferlik bildirimleri pazarlama/takvim.json'dadır.
const BAS = "2027-01-01", G = 864e5, gunu = t => new Date(t + 3 * 36e5).toISOString().slice(0, 10);
function bildirimler({ KS_METIN, KS_OZEL, KS_ATLA, AM_METIN }, c, son, simdi) {
  const l = [], bit = [son || "", gunu(simdi + 7 * G)].sort()[1];
  for (let t = Date.parse(BAS + "T12:00:00+03:00"); gunu(t) <= bit; t += G) {
    const g = gunu(t), n = +g.slice(8), o = KS_OZEL[g];
    if (c.astroMasa !== false) l.push({ g, s: "10:00", t: "bildirim", b: "Astrolog masası", y: AM_METIN[n % AM_METIN.length], kime: "Bildirimi açık olanlara" });
    if (c.kulisSaati !== false && !KS_ATLA.includes(g)) l.push({ g, s: "21:00", t: "bildirim", b: o ? o.bas : "Kulis Saati", y: o ? o.text : KS_METIN[n % KS_METIN.length], kime: "Bildirimi açık olanlara", soru: 1 });
  }
  return l;
}
// Herkese değil, durumuna göre üyeye giden düzenli bildirimler: [saat, ad, kime, haftanın günü (0 pazar) ya da boş]
const duzen = c => [
  c.dogumGunu !== false && ["10:00", "İyi ki doğdun", "O gün doğum günü olana"],
  ["10:00", "Haftanın itirafı", "O haftanın en çok ilgi gören itirafını yazana", 1],
  ["Gün batımı", "Gökyüzü sorusu açıldı", "Herkese, sadece site içinde, şehrinde güneş batınca"],
  c.yeniUyeSeri !== false && ["18:30", "Instagram ya da puanlama", "Sırası gelen üyeye, kişi başı günde en fazla bir tane"],
  ["19:40", "Sen yokken", "2 ile 6 gündür girmeyene"],
  ["20:00", "Perde hatırlatması", "Perde isteği bekleyene"],
  ["20:10", "Seri bu gece bitiyor", "En az 3 günlük serisi olup o gün yazmayana"],
].filter(Boolean);
module.exports = ({ db, onCallK, HttpsError, logger, rolesOf, kova, metin }) => ({
  adminPaylasim: onCallK("adminPaylasim", { enforceAppCheck: false, maxInstances: 2 }, async req => {
    const me = req.auth && req.auth.uid;
    if (!me) throw new HttpsError("unauthenticated", "giris");
    if (!(await rolesOf(me)).admin) throw new HttpsError("permission-denied", "yetki");
    const [d, c] = await Promise.all([
      kova().file("paylasim/takvim.json").download().then(x => JSON.parse(x[0].toString())).catch(e => { if (e && e.code === 404) return {}; logger.warn("adminPaylasim", String(e && e.message).slice(0, 160)); throw new HttpsError("unavailable", "okunamadi"); }),
      db.doc("config/genel").get().then(x => (x.exists && x.data()) || {}).catch(() => ({}))]);
    const l = Array.isArray(d.l) ? d.l : [];
    return { guncel: d.guncel || null, bas: BAS, duzen: duzen(c), l: l.concat(bildirimler(metin, c, l.length ? l[l.length - 1].g : "", Date.now())) };
  }),
});
module.exports.bildirimler = bildirimler;
