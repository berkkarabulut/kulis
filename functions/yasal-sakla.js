// Yasal saklama (24 Aralık 2026). İstek (Berk): "hesaplar silinirse mesajları 2 yıl tutalım, şikâyet etmeden de dava açabilir."
// - Hesap silinince sohbetlerin kopyası (sohbetArsiv) yok edilmez, "sil" tarihi yazılır: hesabın silinmesinden 2 yıl sonra gider.
// - Şikâyete karışmış ya da banlı üyenin adı, e-postası ve doğum tarihi yasalSakla/{uid} belgesinde 2 yıl durur.
// - Şikâyete karışmamış üyenin adı ve e-postası bugünkü gibi hemen silinir.
// - Reşit olmadığı için kapatılan hesabın verisi saklanmaz (gizlilik metni, 18 yaş altı). Başka bir şikâyete karıştıysa kanıt olarak durur.
// - sohbetArsiv ve yasalSakla kurallarda tanımlı değil: üye de yönetici paneli de okuyamaz, sadece sunucudan bakılır.
// - Yasal metin onayı (hangi sürüm, ne zaman) onaySakla/{uid} belgesinde 2 yıl durur (27 Aralık 2026). Ad yazılmaz; hak iddia edenle eşleşsin diye
//   e-postanın özeti (posta.adresOzet) tutulur. Reşit olmadığı için kapatılanınki saklanmaz. Kurallarda tanımlı değil, siteden okunamaz.
// - m/{uid}/ dosyaları hesapla birlikte hemen silinmez: arşivleme bitmeden silinirse fotoğraf kaybolur. 2 gün sonra, sohbeti kalmadıysa silinir.
const { adresOzet } = require("./posta.js");
const GUN = 864e5, SAKLA_GUN = 730, MEDYA_GUN = 2;
module.exports = ({ db, admin, FV, FTS, logger, BUCKET, arsivYokEt, onDocumentDeleted }) => {
  const ex = {}, YS = { ex };
  const uidMi = u => /^[A-Za-z0-9]{10,40}$/.test(String(u || ""));
  // otomatik kontrolün "sorun yok" diye kapanan kaydı şikâyet sayılmaz
  YS.sikayetli = async uid => {
    const R = db.collection("reports");
    const [h, e, a, b] = await Promise.all([R.where("target", "==", uid).get(), R.where("by", "==", uid).limit(1).get(), R.where("key", "==", "u:" + uid).get(), db.doc(`bans/${uid}`).get()]);
    return b.exists || !e.empty || [...h.docs, ...a.docs].some(d => !(d.get("ekip") && (d.get("status") === "yoksayildi" || d.get("dikkat"))));// "dikkat": engellenme sayısı, şikâyet değildir (kadin.js)
  };
  const YAS = /reşit|18 yaş/i;
  YS.yasKucuk = async uid => {
    const b = await db.doc(`bans/${uid}`).get();
    if (!b.exists || !YAS.test(String(b.get("reason") || ""))) return false;
    const R = db.collection("reports"), [h, e, a] = await Promise.all([R.where("target", "==", uid).get(), R.where("by", "==", uid).limit(1).get(), R.where("key", "==", "u:" + uid).get()]);
    return e.empty && ![...h.docs, ...a.docs].some(d => !YAS.test(String(d.get("reason") || "")) && !(d.get("ekip") && (d.get("status") === "yoksayildi" || d.get("dikkat"))));
  };
  // arşivin silineceği gün: ilk silinen hesaptan 2 yıl sonra. Sonraki silme süreyi uzatmaz.
  YS.arsivSure = async ref => {
    const s0 = await ref.get();
    if (!s0.exists) return false;
    for (const u of (s0.get("members") || []).filter(uidMi)) if (!(await db.doc(`users/${u}`).get()).exists && await YS.yasKucuk(u)) { await arsivYokEt(ref); return false; }
    return sureYaz(ref);
  };
  const sureYaz = ref => db.runTransaction(async tx => {
    const s = await tx.get(ref);
    if (!s.exists || s.get("sil")) return false;
    const us = await Promise.all((s.get("members") || []).filter(uidMi).map(u => tx.get(db.doc(`users/${u}`))));
    if (!us.some(u => !u.exists)) return false;
    tx.update(ref, { sil: FTS.fromMillis(Date.now() + SAKLA_GUN * GUN) });
    return true;
  });
  // hesap silinince: arşivlerin tarihi, medya sırası, gerekiyorsa takma ad
  YS.hesapSilindi = async (uid, u) => {
    await db.doc(`medyaTemizle/${uid}`).set({ sil: FTS.fromMillis(Date.now() + MEDYA_GUN * GUN) });
    const sa = await db.collection("sohbetArsiv").where("members", "array-contains", uid).get();
    for (const d of sa.docs) await YS.arsivSure(d.ref);
    if (await YS.sikayetli(uid) && !(await YS.yasKucuk(uid))) await db.doc(`yasalSakla/${uid}`).set({ takmaAd: (u && u.n) || "", uyelik: (u && u.createdAt) || null, sil: FTS.fromMillis(Date.now() + SAKLA_GUN * GUN) }, { merge: true });
  };
  // onay kayıtları silinmeden hemen önce çağrılır (hesapDosyaTemizle)
  YS.onaySakla = async (uid, belgeler) => {
    if (!uidMi(uid) || !belgeler.length || await YS.yasKucuk(uid)) return;
    const o = (await db.getAll(...belgeler)).filter(d => d.exists).map(d => ({ surum: String(d.get("surum") || d.id.slice(5)), ts: d.get("ts") || null, yol: d.get("yol") || "" }));
    if (o.length) await db.doc(`onaySakla/${uid}`).set({ onay: FV.arrayUnion(...o), sil: FTS.fromMillis(Date.now() + SAKLA_GUN * GUN) }, { merge: true });
  };
  ex.kimlikSakla = onDocumentDeleted({ document: "users/{uid}/private/info", retry: true }, async event => {
    const uid = event.params.uid, p = (event.data && event.data.data()) || {};
    if (!uidMi(uid) || await YS.yasKucuk(uid)) return;
    // onay kaydı kimin olduğu bilinmeden işe yaramaz: e-postanın kendisi değil özeti yazılır
    if (p.email) await db.doc(`onaySakla/${uid}`).set({ eposta: adresOzet(p.email), sil: FTS.fromMillis(Date.now() + SAKLA_GUN * GUN) }, { merge: true });
    if (!(await YS.sikayetli(uid))) return;
    const v = { silindi: FTS.fromMillis(Date.parse(event.time) || Date.now()), sil: FTS.fromMillis(Date.now() + SAKLA_GUN * GUN) };
    for (const k of ["ad", "soyad", "email", "b"]) if (p[k] != null) v[k] = p[k];
    await db.doc(`yasalSakla/${uid}`).set(v, { merge: true });
    logger.info("kimlikSakla", { uid });
  });
  // süresi dolanlar: günde bir
  YS.temizle = async (simdi = Date.now()) => {
    const t = FTS.fromMillis(simdi), say = { arsiv: 0, kimlik: 0, medya: 0, onay: 0 };
    for (const d of (await db.collection("sohbetArsiv").where("sil", "<=", t).limit(200).get()).docs) { await arsivYokEt(d.ref); say.arsiv++; }
    for (const d of (await db.collection("yasalSakla").where("sil", "<=", t).limit(200).get()).docs) { await d.ref.delete(); say.kimlik++; }
    for (const d of (await db.collection("onaySakla").where("sil", "<=", t).limit(300).get()).docs) { await d.ref.delete(); say.onay++; }
    for (const d of (await db.collection("medyaTemizle").where("sil", "<=", t).limit(100).get()).docs) {
      const uid = d.id, ic = db.collection("sohbetArsiv").where("members", "array-contains", uid);
      const [c, a] = await Promise.all([db.collection("chats").where("members", "array-contains", uid).limit(1).get(), ic.get()]);
      // sohbeti duruyor ya da taşınması bitmemiş: yarın yeniden bakılır
      if (!uidMi(uid) || !c.empty || a.docs.some(x => typeof x.get("mesaj") !== "number")) { await d.ref.update({ sil: FTS.fromMillis(simdi + GUN) }); continue; }
      await admin.storage().bucket(BUCKET).deleteFiles({ prefix: `m/${uid}/`, force: true });
      await d.ref.delete(); say.medya++;
    }
    return say;
  };
  return YS;
};
