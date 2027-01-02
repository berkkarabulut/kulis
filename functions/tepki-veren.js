"use strict";
// İtirafa tepki verenler (2 Ocak 2027). Berk: "itiraflara tepki verenleri herkes görebilsin, Instagram'daki gibi", "eskileri de buna çevir, hepsi açık olsun".
// - posts/{pid}.tv = [{u, k}] : son tepki veren en fazla 6 kişi. Akıştaki satır bunu okur, ayrıca sunucuya sormaz. Alanı sadece sunucu yazar (kurallarda üyeye kapalı).
// - tepkiVerenler({pid}) : bütün liste, yeniden eskiye. Engelleşenler, askıdaki ve banlı hesaplar çıkmaz.
// - Anonim itirafta yazan kendi itirafına tepki verdiyse ne satıra ne listeye girer, yoksa kendini ele verir. Yazanı bilinmiyorsa hiç ad verilmez.
//   Bu yüzden tepki kayıtları siteden de okunamaz: kişi kurallarda sadece kendi tepkisini okur.
// - Eski itiraflar: build/teshis/tepki-veren-kur.mjs bir kez doldurur.
// Test: tests/sunucu/tepki-veren.cjs
const SATIR = 6, LISTE = 300;
const TUR = ["begen", "bende", "saril", "yok", "guldum", "sevindim"];
const sirali = docs => docs.filter(d => TUR.includes(d.data().k)).sort((a, b) => b.updateTime.toMillis() - a.updateTime.toMillis()).map(d => ({ u: d.id, k: d.data().k }));
// Yazanın kimliği: adlı itirafta null (gizlenecek kimse yok), anonimde sahibi, bulunamazsa undefined
async function gizliYazan(db, oku, pid, p) {
  if (!p.anon && p.uid && p.uid !== "anon") return null;
  const o = await oku(db.doc(`anonOwners/${pid}`)); return o.exists ? o.data().uid : undefined;
}
// Satırı baştan hesaplar. sadece = bu kişinin tepkisi değişti (bütün tepkileri okumamak için)
async function satirYaz(db, pid, sadece) {
  const ref = db.doc(`posts/${pid}`);
  return db.runTransaction(async tx => {
    const oku = r => tx.get(r), p = await oku(ref); if (!p.exists) return false;
    const y = await gizliYazan(db, oku, pid, p.data()), eski = Array.isArray(p.data().tv) ? p.data().tv : null;
    let l = null;
    if (y === undefined) l = [];
    else if (sadece && eski) {
      const t = await oku(ref.collection("reactions").doc(sadece));
      const var1 = eski.some(x => x.u === sadece), kalan = eski.filter(x => x.u !== sadece);
      if (t.exists && TUR.includes(t.data().k)) l = sadece === y ? kalan : [{ u: sadece, k: t.data().k }, ...kalan];
      else if (!var1) l = eski;
      else if (eski.length < SATIR) l = kalan; // satır dolu değildi: dışarıda bekleyen yok
    }
    if (!l) l = sirali((await oku(ref.collection("reactions").limit(LISTE))).docs).filter(x => x.u !== y);
    l = l.slice(0, SATIR);
    if (JSON.stringify((eski || []).map(x => [x.u, x.k])) === JSON.stringify(l.map(x => [x.u, x.k]))) return false;
    tx.update(ref, { tv: l }); return true;
  });
}
module.exports = ({ db, onCallK, HttpsError, logger, banAktif }) => ({
  // burada istenir: teşhis işi bu dosyayı firebase-functions olmadan açıyor
  tepkiSatiri: require("firebase-functions/v2/firestore").onDocumentWritten("posts/{pid}/reactions/{uid}", async event => {
    const k = s => (s && s.exists ? s.data().k : null);
    if (k(event.data.before) === k(event.data.after)) return;
    await satirYaz(db, event.params.pid, event.params.uid);
  }),
  tepkiVerenler: onCallK("tepkiVerenler", { enforceAppCheck: false, maxInstances: 5 }, async req => {
    const a = req.auth; if (!a || !a.token.email_verified) throw new HttpsError("unauthenticated", "giris");
    const pid = String((req.data && req.data.pid) || ""); if (!/^[A-Za-z0-9]{2,40}$/.test(pid)) throw new HttpsError("invalid-argument", "pid");
    const ref = db.doc(`posts/${pid}`), ben = a.uid;
    const [p, t, bl, en] = await Promise.all([ref.get(), ref.collection("reactions").limit(LISTE).get(), db.collection(`users/${ben}/blocks`).select().get(), db.collection(`users/${ben}/engelleyen`).select().get()]);
    if (!p.exists) throw new HttpsError("not-found", "yok");
    const y = await gizliYazan(db, r => r.get(), pid, p.data()); if (y === undefined) return { l: [] };
    const yok = new Set([...bl.docs, ...en.docs].map(x => x.id)); if (y) yok.add(y);
    let l = sirali(t.docs).filter(x => !yok.has(x.u));
    if (l.length) {
      const [as, bs] = await Promise.all(["askida", "bans"].map(c => db.getAll(...l.map(x => db.doc(`${c}/${x.u}`)))));
      l = l.filter((x, i) => !as[i].exists && !banAktif(bs[i]));
    }
    return { l: l.map(x => [x.u, x.k]) };
  }),
});
module.exports.satirYaz = satirYaz;
