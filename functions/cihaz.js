"use strict";
// Bir telefonun bildirimi tek hesaba gider (1 Ocak 2027). Berk: simgedeki sayı takılı kalıyor. Hesaptan çıkınca telefonun kaydı (users/{uid}/push/{anahtar}) silinmiyordu:
// telefon sonra başka hesaba girse bile eski hesabın bildirimi ve okunmamış sayısı o telefona düşmeye devam ediyordu.
// cihazSahip/{anahtar} { uid, ts }: telefon şu an hangi hesapta. Sadece sunucu okur ve yazar (kuralı yok = kapalı).
// - cihazGeldi: telefon bir hesaba kaydoldu → önceki hesaptaki kaydı kalkar, iPhone'un simgesine yeni hesabın sayısı yazılır.
// - cihazGitti: kayıt silindi (çıkış, bildirimi kapatma) → iPhone'un simgesindeki sayı kalkar.
// Eski kayıtlar bir kerelik build/teshis/cihaz-sahip-kur.mjs ile işlendi. Test: tests/sunucu/cihaz.cjs
const { onDocumentCreated, onDocumentDeleted } = require("firebase-functions/v2/firestore");
module.exports = ({ db, admin, FV, logger }) => {
  const sahipRef = t => db.doc(`cihazSahip/${t}`), kayitRef = (u, t) => db.doc(`users/${u}/push/${t}`);
  const iphone = d => { const ua = String((d && d.ua) || ""); return ua.startsWith("kulis-app") && !/Android/i.test(ua); };
  const an = d => { const t = d.get("ts"); return t && t.toMillis ? t.toMillis() : 0; };
  // yazısı olmayan sessiz düzeltme (rozetDuzelt ile aynı)
  async function simge(token, n) {
    await admin.messaging().sendEachForMulticast({ tokens: [token], apns: { headers: { "apns-push-type": "alert", "apns-priority": "5", "apns-collapse-id": "rozet", "apns-expiration": String(Math.floor(Date.now() / 1000) + 86400) }, payload: { aps: { badge: Math.max(0, Math.min(999, Number(n) || 0)) } } } });
  }
  const simgeYaz = (t, n) => simge(t, n).catch(e => logger.warn("cihaz", { err: String(e && e.message).slice(0, 160) }));
  // Olaylar sırasız gelebilir: karar o anki kayıtlara göre verilir, iki hesapta birden duruyorsa en son yenilenen kalır.
  async function geldi(uid, token) {
    const r = await db.runTransaction(async tx => {
      const [ben, s] = await Promise.all([tx.get(kayitRef(uid, token)), tx.get(sahipRef(token))]);
      if (!ben.exists) return null;
      const eski = s.exists ? s.get("uid") : null;
      if (eski && eski !== uid) {
        const o = await tx.get(kayitRef(eski, token));
        if (o.exists && an(o) > an(ben)) { tx.delete(ben.ref); return { devir: false }; }
        if (o.exists) tx.delete(o.ref);
      }
      tx.set(sahipRef(token), { uid, ts: FV.serverTimestamp() });
      return { devir: !!eski && eski !== uid, sayi: iphone(ben.data()) };
    });
    if (r && r.sayi) { const d = await db.doc(`users/${uid}/senkron/rozet`).get(); await simgeYaz(token, d.exists ? d.get("n") : 0); }
    if (r && r.devir) logger.info("cihaz-devir", { uid });
  }
  async function gitti(uid, token, veri) {
    const bos = await db.runTransaction(async tx => {
      const [ben, s] = await Promise.all([tx.get(kayitRef(uid, token)), tx.get(sahipRef(token))]);
      if (ben.exists || (s.exists && s.get("uid") !== uid)) return false; // yeniden girdi ya da telefon artık başka hesapta
      if (s.exists) tx.delete(s.ref);
      return true;
    });
    if (bos && iphone(veri)) await simgeYaz(token, 0);
  }
  return { geldi, gitti, ex: {
    cihazGeldi: onDocumentCreated({ document: "users/{uid}/push/{token}", retry: false }, ev => geldi(ev.params.uid, ev.params.token)),
    cihazGitti: onDocumentDeleted({ document: "users/{uid}/push/{token}", retry: false }, ev => gitti(ev.params.uid, ev.params.token, ev.data && ev.data.data())) } };
};
