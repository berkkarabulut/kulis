"use strict";
// İtirafını silen üye (27 Aralık 2026). İstek (Berk): "itiraf atıp silen ve mesajlaşanlar var, onları engelle".
// itirafDurum/{uid} belgesi VARSA kişi itiraf yazmış ama yayında itirafı kalmamış demektir. O zaman eşleşemez, istek atamaz, istek alamaz, mesaj yazamaz
// (kurallar: kilitsiz()). Yeni itiraf yazınca belge kalkar. Belge yoksa herkes serbest: burası çalışmazsa kimse yanlışlıkla kilitlenmez.
// GİZLİLİK: belgeyi sadece sahibi okur. Başkası görebilseydi kilidin kalktığı an yazılan anonim itirafın kime ait olduğu anlaşılırdı.
// Hiç yazmamış ya da hesabını silip aynı hesapla dönmüş üye (31 Aralık 2026, Berk: "hala itiraf olmadan konuşabiliyorlar"): belgesine hic:true, listede l yerine y.
// Eskiden onu sadece ekran tutuyordu; silinen eski itirafın izini gören ekran kapıyı açmıştı. y'deki üye beğenemez, istek atamaz, mesaj yazamaz, isteği kabul edemez, arayamaz;
// ama başkalarına görünür ve ona istek gelir (Berk, 27 Aralık). _liste.y hiç yoksa bu kısım kapalıdır (ilk kurulum: build/teshis/itiraf-kilit-kur.mjs). Ekip kilitlenmez.
// Test: tests/sunucu/itiraf-durum.cjs
const { onDocumentCreated, onDocumentDeleted } = require("firebase-functions/v2/firestore");
const { ITIRAF_CAT } = require("./kare.js"); // avatar selfie'si (cat "selfie") itiraf sayılmaz, kilidi açmaz
module.exports = ({ db, FV, logger }) => {
  const uidMi = u => typeof u === "string" && /^[A-Za-z0-9]{10,64}$/.test(u);
  const ref = uid => db.doc(`itirafDurum/${uid}`), LISTE = db.doc("itirafDurum/_liste"); // _liste.l: {uid: true}, kurallar bunu okur; kişinin belgesi ekranı içindir
  const kilitli = async uid => { const d = await ref(uid).get(); return d.exists && !d.get("hic"); }; // yazıp silmiş
  const yazamaz = async uid => (await ref(uid).get()).exists; // yazıp silmiş ya da hiç yazmamış
  // kilitli üyelerin listesi: eslesYas her çağrıda 300 kişiye tek tek bakmasın diye 30 sn bellekte durur
  let liste = null, an = 0;
  async function kilitliler() {
    if (!liste || Date.now() - an > 30e3) { liste = new Set(Object.keys((await LISTE.get()).get("l") || {})); an = Date.now(); }
    return liste;
  }
  const kaldir = (tx, uid) => { tx.delete(ref(uid)); tx.set(LISTE, { l: { [uid]: FV.delete() }, y: { [uid]: FV.delete() } }, { merge: true }); };
  const ekipMi = async uid => (await db.getAll(...["admins", "mods", "moderators"].map(k => db.doc("config/" + k)))).some(d => d.exists && (d.get("uids") || []).includes(uid));
  // yeni: hesap yeni açıldı ya da ekipten çıktı; yayında itirafı yoksa hic kilidi yazılır (yazıp silmiş kilidi varsa ona dokunulmaz).
  // Yayında itirafı var mı diye baştan sayar. İşlem içinde okur: silme ile yeni itiraf üst üste gelirse son durum yazılır.
  async function yenile(uid, yeni) {
    if (!uidMi(uid)) return;
    const ekip = await ekipMi(uid);
    await db.runTransaction(async tx => {
      const [u, adli, anon, simdi, li] = await Promise.all([tx.get(db.doc(`users/${uid}`)), tx.get(db.collection("posts").where("uid", "==", uid).where("cat", "in", ITIRAF_CAT).limit(1)), tx.get(db.collection("anonOwners").where("uid", "==", uid).select()), tx.get(ref(uid)), tx.get(LISTE)]);
      let var_ = !adli.empty;
      for (let i = 0; i < anon.docs.length && !var_; i += 100) var_ = (await tx.getAll(...anon.docs.slice(i, i + 100).map(d => db.doc(`posts/${d.id}`)))).some(d => d.exists);
      const acik = !u.exists || u.get("guest") || u.get("resmi") || ekip || var_, hicAcik = !!li.get("y");
      if (acik) { if (simdi.exists) kaldir(tx, uid); return; }
      // askıdayken itirafı kalmadıysa da hic yazılır: hesabını geri açınca itirafsız mesaj atamasın
      if (yeni || u.get("askida")) { if (hicAcik && !simdi.exists) { tx.set(ref(uid), { ts: FV.serverTimestamp(), hic: true }); tx.set(LISTE, { y: { [uid]: true } }, { merge: true }); } return; }
      if (!simdi.exists || simdi.get("hic")) { tx.set(ref(uid), { ts: FV.serverTimestamp() }); tx.set(LISTE, { l: { [uid]: true }, ...(hicAcik ? { y: { [uid]: FV.delete() } } : {}) }, { merge: true }); }
    });
  }
  const sahibi = async ev => {
    const p = ev.data && ev.data.data(); if (!p || p.cat === "selfie") return null;
    if (!p.anon) return p.uid;
    const o = await db.doc(`anonOwners/${ev.params.pid}`).get(); return o.exists ? o.get("uid") : null;
  };
  // yarıda kalırsa yeniden denenir (en fazla 1 saat): kilit açılmadan kalmasın
  const eski = ev => { if (Date.now() - Date.parse(ev.time) <= 36e5) return false; logger.error("itirafDurum-vazgec", { id: ev.id }); return true; };
  const is = async ev => { if (!eski(ev)) await yenile(await sahibi(ev)); };
  // ekip listesi değişince: ekibe giren açılır, çıkan itirafı yoksa kilitlenir
  const ekipDegisti = async ev => { const l = d => (d && d.exists && d.get("uids")) || [], a = l(ev.data.before), b = l(ev.data.after); for (const u of new Set([...a, ...b])) if (a.includes(u) !== b.includes(u)) await yenile(u, true); };
  // hesap silindi: kayıt kalkar. Aynı hesapla hemen yeniden üye olduysa yeni hesabın kilidi durur
  const sil = async uid => { if (uidMi(uid)) await yenile(uid, true); };
  return { kilitli, yazamaz, kilitliler, yenile, ekipDegisti, sil, ex: {
    itirafKilitYeni: onDocumentCreated({ document: "users/{uid}", retry: true }, async ev => { if (!eski(ev)) await yenile(ev.params.uid, true); }),
    itirafKilitAc: onDocumentCreated({ document: "posts/{pid}", retry: true }, is),
    itirafKilitSil: onDocumentDeleted({ document: "posts/{pid}", retry: true }, is) } };
};
