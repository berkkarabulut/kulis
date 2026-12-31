// Benzer takma ad (31 Aralık 2026, Berk): i ile ı aynı harf sayılır, "efedemir" varken "efedemır" alınamaz.
// adIz/{iz} = { s: {takma ad: uid}, u: [uid] }. iz: takma adın ı harfleri i yapılmış hâli. İçinde i ya da ı olmayan adın kaydı yoktur.
// Sadece sunucu yazar; kural (adBenzer) ve site (KDB.nickFree) okur. Kural çıkmadan önce alınmış benzer adlar durur, ikisi de listede kalır.
// Kayıt her seferinde nicks'in o anki hâlinden yazılır: olaylar sırasız gelse de doğru kalır.
const iz = nick => String(nick).replace(/ı/g, "i");
module.exports = ({ db }) => {
  async function yenile(nick) {
    const z = iz(nick); if (!z.includes("i")) return false;
    const nRef = db.doc(`nicks/${nick}`), zRef = db.doc(`adIz/${z}`);
    await db.runTransaction(async tx => {
      const [n, a] = await Promise.all([tx.get(nRef), tx.get(zRef)]), s = { ...((a.exists && a.data().s) || {}) }, uid = n.exists && n.data().uid;
      if (uid) s[nick] = uid; else delete s[nick];
      if (Object.keys(s).length) tx.set(zRef, { s, u: [...new Set(Object.values(s))] }); else if (a.exists) tx.delete(zRef);
    });
    return true;
  }
  return { iz, yenile };
};
