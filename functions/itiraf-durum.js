"use strict";
// İtirafını silen üye (27 Aralık 2026). İstek (Berk): "itiraf atıp silen ve mesajlaşanlar var, onları engelle".
// itirafDurum/{uid} belgesi VARSA kişi itiraf yazmış ama yayında itirafı kalmamış demektir. O zaman eşleşemez, istek atamaz, istek alamaz, mesaj yazamaz
// (kurallar: kilitli()). Yeni itiraf yazınca belge kalkar. Belge yoksa herkes serbest: burası çalışmazsa kimse yanlışlıkla kilitlenmez.
// GİZLİLİK: belgeyi sadece sahibi okur. Başkası görebilseydi kilidin kalktığı an yazılan anonim itirafın kime ait olduğu anlaşılırdı.
// Hiç itiraf yazmamış üyeye belge yazılmaz, onun kapısı sitede (src/js/96-itiraf-kapisi.js). Ekip kilitlenmez.
// Test: tests/sunucu/itiraf-durum.cjs
const { onDocumentCreated, onDocumentDeleted } = require("firebase-functions/v2/firestore");
module.exports = ({ db, FV, logger }) => {
  const uidMi = u => typeof u === "string" && /^[A-Za-z0-9]{10,64}$/.test(u);
  const ref = uid => db.doc(`itirafDurum/${uid}`);
  const kilitli = async uid => (await ref(uid).get()).exists;
  // kilitli üyelerin listesi: eslesYas her çağrıda 300 kişiye tek tek bakmasın diye 30 sn bellekte durur
  let liste = null, an = 0;
  async function kilitliler() {
    if (!liste || Date.now() - an > 30e3) { liste = new Set((await db.collection("itirafDurum").select().get()).docs.map(d => d.id)); an = Date.now(); }
    return liste;
  }
  const ekipMi = async uid => (await db.getAll(...["admins", "mods", "moderators"].map(k => db.doc("config/" + k)))).some(d => d.exists && (d.get("uids") || []).includes(uid));
  // Yayında itirafı var mı diye baştan sayar. İşlem içinde okur: silme ile yeni itiraf üst üste gelirse son durum yazılır.
  async function yenile(uid) {
    if (!uidMi(uid)) return;
    const ekip = await ekipMi(uid);
    await db.runTransaction(async tx => {
      const [u, adli, anon, simdi] = await Promise.all([tx.get(db.doc(`users/${uid}`)), tx.get(db.collection("posts").where("uid", "==", uid).limit(1)), tx.get(db.collection(`users/${uid}/anon`)), tx.get(ref(uid))]);
      let var_ = !adli.empty;
      for (let i = 0; i < anon.docs.length && !var_; i += 100) var_ = (await tx.getAll(...anon.docs.slice(i, i + 100).map(d => db.doc(`posts/${d.id}`)))).some(d => d.exists);
      const kilit = u.exists && !u.get("guest") && !u.get("askida") && !ekip && !var_;
      if (kilit && !simdi.exists) tx.set(ref(uid), { ts: FV.serverTimestamp() });
      else if (!kilit && simdi.exists) tx.delete(ref(uid));
    });
  }
  const sahibi = async ev => {
    const p = ev.data && ev.data.data(); if (!p) return null;
    if (!p.anon) return p.uid;
    const o = await db.doc(`anonOwners/${ev.params.pid}`).get(); return o.exists ? o.get("uid") : null;
  };
  // yarıda kalırsa yeniden denenir (en fazla 1 saat): kilit açılmadan kalmasın
  const is = async ev => { if (Date.now() - Date.parse(ev.time) > 36e5) { logger.error("itirafDurum-vazgec", { id: ev.id }); return; } await yenile(await sahibi(ev)); };
  return { kilitli, kilitliler, yenile, sil: uid => ref(uid).delete(), ex: {
    itirafKilitAc: onDocumentCreated({ document: "posts/{pid}", retry: true }, is),
    itirafKilitSil: onDocumentDeleted({ document: "posts/{pid}", retry: true }, is) } };
};
