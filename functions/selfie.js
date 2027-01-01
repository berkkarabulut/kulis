"use strict";
// Avatar selfie'si (1 Ocak 2027). Berk: "selfie gibi çekip akışta paylaşabilirler", "gönderi olarak ve hikaye olarak paylaşabilsinler".
// selfie/{id}: {uid, tur "g" gönderi | "h" hikâye, kod, m yazı, a yazan özeti, b beğeni, ts, bitis (sadece hikâye, 24 saat)}. Resim saklanmaz: kod, herkesin telefonunda yeniden çizilir.
// İtirafların içine bilerek konmadı: itiraf şartını açmaz; itiraf sayısına, rekorlara, katlara ve Eşleş'e karışmaz; eski uygulama sürümü görmez.
// Yazmayı sadece burası yapar (günde 3, küfür süzgeci, ban). Silmeyi sahibi ya da moderatör yapar (kurallar). Günlük sayı selfieSay/{uid}: silip yeniden atmak hakkı geri vermez.
// Test: tests/sunucu/selfie.cjs
const { onDocumentDeleted } = require("firebase-functions/v2/firestore");
// kod: sürüm.poz.ifade.mekân.filtre.x.y.z.ayna.avatar
const KOD = /^1\.\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,2}\.-?\d{1,3}\.\d{1,3}\.\d{2,3}\.[01]\.y[a-z0-9]{40,90}$/;
const GUNLUK = 3;
const gecerli = kod => { if (typeof kod !== "string" || !KOD.test(kod)) return false; const [, , , , , x, y, z] = kod.split(".").map(Number); return Math.abs(x) <= 170 && y <= 210 && z >= 72 && z <= 200; };
module.exports = ({ db, FV, FTS, logger, onCallK, HttpsError, banli }) => {
  const gun = () => new Date(Date.now() + 3 * 36e5).toISOString().slice(0, 10); // Türkiye günü
  const sil = async uid => { for (;;) { const s = await db.collection("selfie").where("uid", "==", uid).limit(200).get(); if (s.empty) break; const b = db.batch(); s.docs.forEach(d => b.delete(d.ref)); await b.commit(); } await db.doc(`selfieSay/${uid}`).delete(); };
  const suresiBiten = async () => { const s = await db.collection("selfie").where("bitis", "<", new Date()).limit(300).get(); await Promise.all(s.docs.map(d => d.ref.delete().catch(() => {}))); return s.size; };
  return { gecerli, sil, suresiBiten, ex: {
    selfiePaylas: onCallK("selfiePaylas", { enforceAppCheck: false, maxInstances: 5 }, async req => {
      const au = req.auth; if (!au || !au.token.email_verified) throw new HttpsError("unauthenticated", "giris");
      const uid = au.uid, d = req.data || {}, tur = d.tur === "h" ? "h" : d.tur === "g" ? "g" : null, m = String(d.m == null ? "" : d.m).replace(/\s+/g, " ").trim();
      if (!tur) throw new HttpsError("invalid-argument", "tur");
      if (!gecerli(d.kod)) throw new HttpsError("invalid-argument", "kod");
      if (m.length > 120) throw new HttpsError("invalid-argument", "uzunluk");
      const [ban, aski, u, mod] = await Promise.all([banli(uid), db.doc(`askida/${uid}`).get(), db.doc(`users/${uid}`).get(), db.doc("config/moderation").get()]);
      if (ban || aski.exists) throw new HttpsError("permission-denied", "ban");
      if (!u.exists || u.get("guest")) throw new HttpsError("failed-precondition", "profil");
      const re = mod.exists ? mod.get("re") : "";
      if (m && re && new RegExp(re, "s").test(m.toLocaleLowerCase("tr"))) throw new HttpsError("permission-denied", "kelime");
      const ref = db.collection("selfie").doc(), say = db.doc(`selfieSay/${uid}`), g = gun(), x = u.data();
      const kalan = await db.runTransaction(async tx => {
        const s = await tx.get(say), n = s.exists && s.get("g") === g ? +s.get("n") || 0 : 0;
        if (n >= GUNLUK) throw new HttpsError("resource-exhausted", "gunluk");
        tx.set(say, { g, n: n + 1 });
        tx.set(ref, { uid, tur, kod: d.kod, m, a: { n: String(x.n || "").slice(0, 20), g: x.g || null, s: x.s || null }, b: 0, ts: FV.serverTimestamp(), ...(tur === "h" ? { bitis: FTS.fromMillis(Date.now() + 864e5) } : {}) });
        return GUNLUK - n - 1;
      });
      return { id: ref.id, kalan };
    }),
    // selfie gidince beğenileri ve görenleri de gider
    selfieTemizle: onDocumentDeleted("selfie/{id}", async ev => { const id = ev.params.id;
      await Promise.all([db.recursiveDelete(db.collection(`selfie/${id}/b`)), db.recursiveDelete(db.collection(`hikayeGor/${id}/k`))]).catch(e => logger.warn("selfieTemizle", String(e && e.message))); }),
  } };
};
