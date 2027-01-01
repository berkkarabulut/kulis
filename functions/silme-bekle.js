"use strict";
// Hesap silmede 90 gün bekleme (27 Aralık 2026). İstek (Berk): "yeniden geldiklerinde aynı seri nolarıyla devam etsinler, eski konuşmaları dursun", "90 gün beklesin".
// - Üye "Hesabımı sil" deyince hesap askıya alma altyapısıyla herkesten gizlenir, silineceği gün yazılır. Aynı hesapla girerse hesapAc her şeyi geri açar (uid aynı kalır).
// - Süre dolunca burası kalıcı siler. Yaptığı, sitedeki KDB.deleteEverything ile aynı; users/{uid} silinince hesapDosyaTemizle gerisini toplar (dosyalar, arşiv süresi, silinenler kaydı, giriş kaydı).
// - "Beklemeden kalıcı sil" diyenin yolu değişmedi: deleteEverything hemen çalışır.
// Kayıtlar: ayrilis/{uid} {tur:"bekle", neden, not, ist, sil} (yönetici okur) · users/{uid}/private/silme {sil} (sahibi okur, dönüş ekranı için). İkisini de sadece sunucu yazar.
// Test: tests/sunucu/askida.cjs
const GUN = 864e5, BEKLE_GUN = 90, NOT_GUN = 30, TUR_BASI = 15;
const NEDENLER = ["ara", "bildirim", "rahatsiz", "gizlilik", "kimse", "hata", "yeni", "baska"];
module.exports = ({ db, admin, FV, FTS, logger, selfieSil }) => {
  const SB = { BEKLE_GUN };
  SB.iste = async (uid, d) => {
    const sil = FTS.fromMillis(Date.now() + BEKLE_GUN * GUN), neden = NEDENLER.includes(d && d.neden) ? d.neden : "baska";
    await db.doc(`ayrilis/${uid}`).set({ tur: "bekle", neden, not: String((d && d.not) || "").replace(/\s+/g, " ").trim().slice(0, 500), ts: FV.serverTimestamp(), ist: FV.serverTimestamp(), sil });
    await db.doc(`users/${uid}/private/silme`).set({ sil });
    return sil.toMillis();
  };
  // hesap yeniden açıldı: silme iptal, yazdığı açıklama da gider
  SB.vazgec = async uid => {
    await db.doc(`users/${uid}/private/silme`).delete().catch(() => {});
    return db.runTransaction(async tx => {
      const r = db.doc(`ayrilis/${uid}`), a = await tx.get(r);
      if (!a.exists || a.get("tur") !== "bekle") return false;
      tx.set(r, { tur: "dondu", neden: a.get("neden") || "", ts: a.get("ts") || null, don: FV.serverTimestamp() });
      return true;
    });
  };
  const sorguSil = async q => { for (;;) { const s = await q.limit(300).get(); if (s.empty) return; const b = db.batch(); s.docs.forEach(d => b.delete(d.ref)); await b.commit(); if (s.size < 300) return; } };
  SB.kaliciSil = async uid => {
    const uRef = db.doc(`users/${uid}`), aRef = db.doc(`ayrilis/${uid}`);
    // aynı anda "geri aç" diyen kişinin hesabı silinmesin: karar tek işlemde verilir, sonra hesapAc reddeder
    const u = await db.runTransaction(async tx => {
      const [us, a] = await Promise.all([tx.get(uRef), tx.get(aRef)]);
      if (!a.exists || !["bekle", "sil"].includes(a.get("tur")) || (a.get("tur") === "sil" && !a.get("ist"))) return null;
      if (!us.exists) { tx.delete(aRef); return null; }
      if (us.get("askida") !== true || !a.get("sil") || a.get("sil").toMillis() > Date.now()) return null;
      tx.update(aRef, { tur: "sil", ts: FV.serverTimestamp() });
      return us.data();
    });
    if (!u) return false;
    await sorguSil(db.collection("posts").where("uid", "==", uid));
    if (selfieSil) await selfieSil(uid); // avatar selfie'leri
    await sorguSil(db.collection("likes").where("from", "==", uid));
    await sorguSil(db.collection("chats").where("members", "array-contains", uid)); // sohbetTemizle mesajları arşive taşır
    await sorguSil(db.collection("perde").where("members", "array-contains", uid));
    for (const ad of ["anon", "anonCm", "push", "notifs", "blocks", "kayit", "kaydir", "sohbetAyar"]) await sorguSil(db.collection(`users/${uid}/${ad}`));
    await Promise.all([`users/${uid}/settings/main`, `users/${uid}/gizli/foto`, `users/${uid}/private/silme`, `askida/${uid}`].map(p => db.doc(p).delete()));
    if (u.n) { const n = db.doc(`nicks/${String(u.n).toLocaleLowerCase("tr")}`), nd = await n.get(); if (nd.exists && (!nd.get("uid") || nd.get("uid") === uid)) await n.delete(); }
    await db.doc(`users/${uid}/private/info`).delete();
    await uRef.delete();
    return true;
  };
  // günde bir: süresi dolanlar silinir, 30 günü geçen açıklama metni kalkar (silme ekranında öyle yazıyor)
  SB.temizle = async (simdi = Date.now()) => {
    const say = { silindi: 0, not: 0 };
    const l = await db.collection("ayrilis").where("tur", "in", ["bekle", "sil"]).get();
    for (const d of l.docs) {
      const ist = d.get("ist"), sil = d.get("sil"); if (!ist || !sil) continue;
      if (sil.toMillis() <= simdi) { if (say.silindi < TUR_BASI) try { if (await SB.kaliciSil(d.id)) say.silindi++; } catch (e) { logger.error("silme-bekle", { uid: d.id, err: String(e && e.message) }); } }
      else if (d.get("not") && ist.toMillis() < simdi - NOT_GUN * GUN) { await d.ref.update({ not: "" }); say.not++; }
    }
    return say;
  };
  return SB;
};
