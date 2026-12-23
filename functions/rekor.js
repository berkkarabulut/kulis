// Aynı anda en çok kaç üye sitedeydi (23 Aralık 2026). Kayıt: istatistik/rekor {n, ts}. Panelde Özet'te görünür, sadece yöneticiler okur.
// Kural panelin "şu an sitede" sayısıyla aynı: son 5 dakikada sitede olan üye; ekip, misafir ve resmi hesap sayılmaz.
// Ek zamanlayıcı yok (ücretsiz kalsın diye): üyeler siteye girdikçe, yazdıkça gelen erisimKaydi çağrısının içinde ölçülür.
// Önce tek okumalık kaba sayım yapılır; rekoru geçme ihtimali yoksa üyeler hiç okunmaz.
const PENCERE = 5 * 60e3, ARA = 20e3, TAZE = 10 * 60e3;
module.exports = ({ db, FTS, logger }) => {
  let rekor = -1, okundu = 0, sonOlcum = 0; // bu sunucu kopyasının bildiği rekor
  const ref = db.doc("istatistik/rekor");
  async function olc(simdi = Date.now(), ara = ARA) {
    if (simdi - sonOlcum < ara) return null;
    sonOlcum = simdi;
    try {
      if (rekor < 0 || simdi - okundu > TAZE) { const d = await ref.get(); rekor = (d.exists && d.data().n) || 0; okundu = simdi; }
      const q = db.collection("users").where("lastSeen", ">", FTS.fromMillis(simdi - PENCERE));
      if ((await q.count().get()).data().count <= rekor) return null;
      const [us, a, m] = await Promise.all([q.select("guest", "resmi", "createdAt").get(), db.doc("config/admins").get(), db.doc("config/mods").get()]);
      const ekip = new Set([...((a.exists && a.data().uids) || []), ...((m.exists && m.data().uids) || [])]);
      const n = us.docs.filter(d => !ekip.has(d.id) && !d.get("guest") && !d.get("resmi") && d.get("createdAt")).length;
      if (n <= rekor) return null;
      // iki ölçüm aynı ana denk gelirse büyük olan kalır
      rekor = await db.runTransaction(async tx => {
        const d = await tx.get(ref), eski = (d.exists && d.data().n) || 0;
        if (n > eski) tx.set(ref, { n, ts: simdi });
        return Math.max(n, eski);
      });
      okundu = simdi;
      return rekor === n ? n : null;
    } catch (e) { logger.warn("rekor", String(e && e.message).slice(0, 160)); return null; }
  }
  return { olc };
};
