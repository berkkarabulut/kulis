"use strict";
// Premium hediyesi (2 Ocak 2027): yönetici panelden bir üyeye 1 ile 12 ay arası Premium hediye eder. Sadece yöneticiler.
// premiumHediye/{id} = { uid, ay, gun, by, ts, nerede, bildirim }. Kaydı ve günleri sadece sunucu yazar, kimse doğrudan okuyamaz.
// id'yi panel üretir: aynı istek iki kez gelirse (çift dokunma, kopan internet) hediye bir kez yazılır.
// Açılış döneminde günler premiumBanka/{uid}'de birikir (gun: toplam, hediye: bunun hediyeden gelen kısmı), satış başlayınca premiumBankaUygula hesaba ekler.
// Açılış dönemi kapalıysa doğrudan users/{uid}/private/premium'a eklenir, süren Premium'un üstüne biner.
// Test: tests/sunucu/premium-hediye.cjs
const GUN = 864e5, ayGun = ay => Math.round(ay * 365 / 12), ms = v => v && v.toMillis ? v.toMillis() : +v || 0;
module.exports = ({ db, FV, onCallK, onDocumentDeleted, HttpsError, logger, rolesOf, banAktif, DN }) => {
  const yonetici = async req => {
    const me = req.auth && req.auth.uid;
    if (!me) throw new HttpsError("unauthenticated", "giris");
    if (!(await rolesOf(me)).admin) throw new HttpsError("permission-denied", "yetki");
    return me;
  };
  const ex = {};
  // Günleri açılış döneminde bankaya, satış açıkken doğrudan hesaba yazar
  const gunYaz = (tx, { g, p, uRef, pRef, bRef, gun }) => {
    if (g.exists && g.data().acilis === true) { tx.set(bRef, { gun: FV.increment(gun), hediye: FV.increment(gun), son: "hediye", updatedAt: FV.serverTimestamp() }, { merge: true }); return "banka"; }
    const e = p.exists ? p.data() : {}, suren = e.active === true && (e.until || 0) > Date.now();
    // süren satın alma ya da davet kaydının paketi değişmez; süresi bitmişse hediye Kulis Tam olarak başlar
    tx.set(pRef, suren ? { until: e.until + gun * GUN, updatedAt: FV.serverTimestamp() }
      : { active: true, until: Date.now() + gun * GUN, productId: "hediye", tier: "tam", state: "HEDIYE", updatedAt: FV.serverTimestamp() }, { merge: true });
    tx.set(uRef, { prem: true }, { merge: true });
    return "hesap";
  };
  // Kurucu görevlerini bitirene 1 ay (gorevDurum çağırır). Kayıt adı sabit olduğu için ikinci kez yazılamaz.
  // eskiTs: görevleri bu iş çıkmadan önce bitirmişse bitirdiği an. O andan sonra ekip elle hediye ettiyse ödülü verilmiş sayılır.
  // by: panelde sebep olarak görünür ("gorev" bitirdi, "eksik" bir görevi eksikti, "ekip" yönetici)
  const gorevOdul = async (uid, eskiTs, by = "gorev") => {
    const hRef = db.doc(`premiumHediye/gorev_${uid}`), uRef = db.doc(`users/${uid}`), pRef = db.doc(`users/${uid}/private/premium`), bRef = db.doc(`premiumBanka/${uid}`), gRef = db.doc(`users/${uid}/private/gorev`), gun = ayGun(1);
    if (eskiTs && (await db.collection("premiumHediye").where("uid", "==", uid).get()).docs.some(d => d.data().by !== "gorev" && ms(d.data().ts) >= ms(eskiTs))) { await gRef.set({ odul: "elle" }, { merge: true }); return "elle"; }
    return db.runTransaction(async tx => {
      const [h, g, u, p, ban] = await tx.getAll(hRef, db.doc("config/genel"), uRef, pRef, db.doc(`bans/${uid}`));
      if (!h.exists) {
        if (!u.exists || u.data().guest || u.data().resmi || banAktif(ban)) return null;
        tx.create(hRef, { uid, ay: 1, gun, by, ts: FV.serverTimestamp(), nerede: gunYaz(tx, { g, p, uRef, pRef, bRef, gun }), bildirim: false });
      }
      tx.set(gRef, { odul: "verildi" }, { merge: true });
      return "verildi";
    });
  };
  // Yönetici: üyeye Premium hediye et
  ex.premiumHediye = onCallK("premiumHediye", { enforceAppCheck: false, maxInstances: 3 }, async (req) => {
    const me = await yonetici(req), d = req.data || {}, uid = d.uid, ay = d.ay, id = d.id;
    if (typeof uid !== "string" || !/^[A-Za-z0-9]{10,40}$/.test(uid)) throw new HttpsError("invalid-argument", "uid");
    if (!Number.isInteger(ay) || ay < 1 || ay > 12) throw new HttpsError("invalid-argument", "ay");
    if (typeof id !== "string" || !/^[a-z0-9]{16,40}$/.test(id)) throw new HttpsError("invalid-argument", "id");
    const metin = typeof d.metin === "string" ? d.metin.trim().slice(0, 500) : "", gun = ayGun(ay);
    const hRef = db.doc(`premiumHediye/${id}`), uRef = db.doc(`users/${uid}`), pRef = db.doc(`users/${uid}/private/premium`), bRef = db.doc(`premiumBanka/${uid}`);
    const r = await db.runTransaction(async tx => {
      const [h, g, u, p, ban] = await tx.getAll(hRef, db.doc("config/genel"), uRef, pRef, db.doc(`bans/${uid}`));
      if (h.exists) {
        if (h.data().uid !== uid || h.data().ay !== ay) throw new HttpsError("already-exists", "id");
        return { nerede: h.data().nerede, zaten: true };
      }
      if (!u.exists || u.data().guest || u.data().resmi) throw new HttpsError("not-found", "uye");
      if (banAktif(ban)) throw new HttpsError("failed-precondition", "ban");
      const nerede = gunYaz(tx, { g, p, uRef, pRef, bRef, gun });
      tx.create(hRef, { uid, ay, gun, by: me, ts: FV.serverTimestamp(), nerede, bildirim: !!metin });
      if (metin) tx.create(db.doc(`users/${uid}/notifs/hediye_${id}`), { type: "hediye", bas: "Kulis'ten sana hediye 🎁", text: metin, tel: `Sana ${ay} ay Kulis Premium hediye ettik. Ayrıntısı Kulis'te.`, go: null, ts: FV.serverTimestamp(), read: false });
      return { nerede, zaten: false, heN: u.data().n || "" };
    });
    if (!r.zaten) {
      await DN.kayit("premiumHediye", { by: me, he: uid, heN: r.heN, id: "ph_" + id, d: [["Süre", `${ay} ay`], ["Üyeye haber", metin ? "Gitti" : "Gitmedi"], ["Metin", metin]] });
      await DN.canli("denetim", "premiumHediye", me);
    }
    return { nerede: r.nerede, zaten: r.zaten };
  });
  // Yönetici: Premium'u olan, bekleyen ya da hediye almış bütün üyeler (panelde Premiumlar ekranı)
  ex.adminPremiumlar = onCallK("adminPremiumlar", { enforceAppCheck: false, timeoutSeconds: 120, maxInstances: 3 }, async (req) => {
    await yonetici(req);
    const [hs, bs, us, g] = await Promise.all([db.collection("premiumHediye").get(), db.collection("premiumBanka").get(), db.collection("users").where("prem", "==", true).select("n").get(), db.doc("config/genel").get()]);
    const M = new Map(), al = uid => M.get(uid) || M.set(uid, { uid, n: "", bekleyen: 0, until: 0, davet: false, satin: false, ay: 0, v: [] }).get(uid);
    hs.docs.forEach(d => { const h = d.data(), x = al(h.uid); x.ay += h.ay; x.v.push({ ay: h.ay, by: h.by, ts: ms(h.ts) }); });
    bs.docs.forEach(d => { const b = d.data(), x = al(d.id); x.bekleyen = b.gun || 0; x.sahne = Math.round((b.sahne || 0) / 7); x.davet = (b.gun || 0) > (b.hediye || 0) + (b.sahne || 0); });
    us.docs.forEach(d => al(d.id));
    const l = [...M.values()], son = [];
    for (let i = 0; i < l.length; i += 150) {
      const p = l.slice(i, i + 150), s = await db.getAll(...p.map(x => db.doc(`users/${x.uid}`)), ...p.map(x => db.doc(`users/${x.uid}/private/premium`)));
      p.forEach((x, j) => {
        const u = s[j], pr = s[p.length + j].exists ? s[p.length + j].data() : {};
        if (!u.exists) return;                                     // hesabını silmiş
        x.n = u.data().n || ""; x.until = pr.active === true ? pr.until || 0 : 0;
        if (/^[a-z0-9]+_/.test(String(pr.productId || ""))) x.satin = true;
        if (pr.productId === "davet" && !x.v.length) x.davet = true;
        x.v.sort((a, b) => b.ts - a.ts);
        if (x.v.length || x.bekleyen > 0 || x.until > 0) son.push(x);
      });
    }
    return { l: son, acilis: g.exists && g.data().acilis === true, ts: Date.now() };
  });
  // Hesap silinince bekleyen günler ve hediye kayıtları da gider
  ex.premiumHediyeSil = onDocumentDeleted("users/{uid}", async (event) => {
    const uid = event.params.uid, s = await db.collection("premiumHediye").where("uid", "==", uid).get();
    await Promise.all([db.doc(`premiumBanka/${uid}`).delete(), db.doc(`sahneGorev/${uid}`).delete(), ...s.docs.map(d => d.ref.delete())]).catch(e => logger.warn("premiumHediyeSil", String(e && e.message).slice(0, 160)));
  });
  return { ex, ayGun, gorevOdul };
};
