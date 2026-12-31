// Admin modu (31 Aralık 2026, Berk): adminler sitede "Kulis Admini - Ad" olarak yorum yazar, Kulis FM sohbetine yazar, akışa duyuru koyar.
// - Ad ve herkese açık kimlik adminKimlik/{uid} = { ad, id } içinde durur, üye okuyamaz. Yazılarda uid YAZMAZ, sadece id ve ad görünür:
//   üye, adminin şahsi takma adını hiçbir yerden bulamaz. Adlar depoya yazılmaz.
// - Yorum anonim yorum gibi saklanır (uid "anon", sahibi anonCmOwners'ta), üstüne adm: { id, n } eklenir. Eski sürüm "Anonim" gösterir, bozulmaz.
// - Duyuru config/duyuru = { id, m, aid, n, ts, bit }. Aynı anda tek duyuru. Bütün üyeler okur, sadece sunucu yazar (kural izin vermiyor).
// - Sayılar functions/admin-sayac.js. Hepsi sadece yönetici (config/admins, config/mods); moderatör ve üye kullanamaz.
const crypto = require("crypto");
const { onDocumentCreated, onDocumentDeleted } = require("firebase-functions/v2/firestore");
const { sayaca, ayi } = require("./admin-sayac.js");
const BAS = "Kulis Admini", SURE = { 1: 1, 3: 3, 7: 7 }, G = 864e5;
module.exports = ({ db, FV, onCallK, HttpsError, logger, rolesOf, banli, fmRt, FM_SOHBET_MAX, DN }) => {
  const hata = (k, m) => { throw new HttpsError(k, m); };
  const KIM = /^[A-Za-z0-9_-]{1,60}$/;
  const tam = k => k.ad ? `${BAS} - ${k.ad}` : BAS;
  // herkese açık kimlik ilk kullanımda üretilir ve değişmez
  async function kimlik(uid) {
    const ref = db.doc(`adminKimlik/${uid}`);
    return db.runTransaction(async tx => {
      const d = await tx.get(ref); if (d.exists && d.get("id")) return { ...d.data(), uid, yeni: d.get("ad") === undefined };
      const id = "kulisadmin" + crypto.randomBytes(4).toString("hex"); tx.set(ref, { id }, { merge: true });
      return { ...(d.exists ? d.data() : {}), id, uid, yeni: !(d.exists && d.get("ad") !== undefined) };
    });
  }
  const adminMi = async req => {
    const a = req.auth; if (!a || !a.token.email_verified) hata("unauthenticated", "giris");
    if (!(await rolesOf(a.uid)).admin) hata("permission-denied", "yetki");
    if (await banli(a.uid)) hata("permission-denied", "ban");
    return a.uid;
  };
  const kelime = async t => { const m = await db.doc("config/moderation").get(), re = m.exists ? m.data().re : ""; if (re && new RegExp(re, "s").test(t.toLocaleLowerCase("tr"))) hata("permission-denied", "kelime"); };
  async function karne(k) {
    const s = await db.doc(`adminSayac/${k.uid}`).get(), v = s.exists ? s.data() : {}, bos = { ban: 0, uyari: 0, silinen: 0, sikayet: 0, seb: {} };
    return { id: k.id, n: tam(k), ay: { ...bos, ...((v.ay || {})[ayi(Date.now())] || {}) }, top: { ...bos, ...(v.top || {}) }, son: v.son || [] };
  }
  const IS = {
    // kendi kimliğim ve karnem
    ben: async uid => { const k = await kimlik(uid); return { ...(await karne(k)), ad: k.ad || "", yeni: k.yeni }; },
    // ekip arkadaşının karnesi: yazının üstündeki id ile
    karne: async (uid, d) => {
      if (!/^kulisadmin[a-f0-9]{8}$/.test(String(d.id || ""))) hata("invalid-argument", "id");
      const s = await db.collection("adminKimlik").where("id", "==", d.id).limit(1).get(); if (s.empty) hata("not-found", "admin");
      return karne({ ...s.docs[0].data(), uid: s.docs[0].id });
    },
    // görünen ad: herkes kendisininkini, sahip herkesinkini. Boş ad: sadece "Kulis Admini"
    ad: async (uid, d) => {
      const kime = d.uid === undefined ? uid : String(d.uid), ad = String(d.ad || "").replace(/\s+/g, " ").trim();
      if (kime !== uid && (!/^[A-Za-z0-9]{10,64}$/.test(kime) || !(await rolesOf(uid)).owner)) hata("permission-denied", "sahip");
      if (kime !== uid && !(await rolesOf(kime)).admin) hata("failed-precondition", "admin");
      if (ad && !/^[\p{L} ]{2,20}$/u.test(ad)) hata("invalid-argument", "ad");
      if (ad) await kelime(ad);
      const k = await kimlik(kime); await db.doc(`adminKimlik/${kime}`).set({ ad }, { merge: true });
      return { id: k.id, ad, n: tam({ ad }) };
    },
    yorum: async (uid, d) => {
      const pid = String(d.pid || ""), t = String(d.t || "").trim();
      if (!/^[A-Za-z0-9]{10,40}$/.test(pid)) hata("invalid-argument", "itiraf");
      if (t.length < 2 || t.length > 300) hata("invalid-argument", "uzunluk");
      await kelime(t);
      const k = await kimlik(uid), n = tam(k), pr = db.doc(`posts/${pid}`), cr = pr.collection("comments").doc(), rl = db.doc(`users/${uid}/meta/rl`);
      let cevap = null;
      if (d.re && KIM.test(String(d.re.id || ""))) {
        const rc = await pr.collection("comments").doc(String(d.re.id)).get();
        if (rc.exists) { const x = rc.data(), o = x.anon ? await db.doc(`anonCmOwners/${rc.id}`).get() : null; cevap = { id: rc.id, n: x.adm ? BAS : x.anon ? "Anonim" : String((x.a && x.a.n) || "kullanıcı").slice(0, 20), sahip: x.anon ? (o.exists ? o.get("uid") : null) : x.uid }; }
      }
      let post = null;
      await db.runTransaction(async tx => {
        const [p, r] = await Promise.all([tx.get(pr), tx.get(rl)]); if (!p.exists) hata("not-found", "itiraf"); post = p.data();
        const son = r.exists && r.get("cmAt") ? r.get("cmAt").toMillis() : 0; if (Date.now() - son < 5000) hata("resource-exhausted", "hiz");
        tx.set(cr, { uid: "anon", anon: true, adm: { id: k.id, n }, t, ts: FV.serverTimestamp(), a: { n: "Anonim" }, ...(cevap ? { re: { id: cevap.id, n: cevap.n } } : {}) });
        tx.update(pr, { cm: FV.increment(1) }); tx.set(rl, { cmAt: FV.serverTimestamp() }, { merge: true });
        tx.set(db.doc(`anonCmOwners/${cr.id}`), { uid, pid, ts: FV.serverTimestamp() }); tx.set(db.doc(`users/${uid}/anonCm/${cr.id}`), { pid, ts: FV.serverTimestamp() });
      });
      let sahip = post.uid; if (post.anon) { const o = await db.doc(`anonOwners/${pid}`).get().catch(() => null); sahip = o && o.exists ? o.get("uid") : null; }
      const giden = new Set([uid, "anon"]), kisa = t.length > 60 ? t.slice(0, 60) + "…" : t;
      const yolla = async (to, text) => { if (!to || giden.has(to)) return; giden.add(to); await db.collection(`users/${to}/notifs`).add({ from: null, type: "cm", text, go: { post: pid }, ts: FV.serverTimestamp(), read: false }).catch(() => {}); };
      if (cevap) await yolla(cevap.sahip, `${n} yorumuna cevap verdi: “${kisa}”`);
      await yolla(sahip, `${n} ${post.anon ? "anonim " : ""}itirafına yorum yaptı: “${kisa}”`);
      return { id: cr.id };
    },
    fm: async (uid, d) => {
      const t = String(d.t || "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim(); if (t.length < 1 || t.length > 200) hata("invalid-argument", "uzunluk");
      const g = await db.doc("config/genel").get(); if (!["cfm", "tcs", "kendi", "kar"].includes(g.exists ? g.data().fm : "")) hata("failed-precondition", "kapali");
      await kelime(t);
      const rdb = fmRt(), simdi = Date.now(), k = await kimlik(uid);
      const tx = await rdb.ref(`fmSohbetSon/${uid}`).transaction(c => (typeof c === "number" && simdi - c < 5000) ? undefined : simdi); if (!tx.committed) hata("resource-exhausted", "hiz");
      const ref = rdb.ref("fmSohbet").push(); await ref.set({ u: k.id, n: tam(k), c: "", t, ts: simdi });
      try { const h = await rdb.ref("fmSohbet").orderByKey().get(), a = []; h.forEach(x => { a.push(x.key); }); if (a.length > FM_SOHBET_MAX) { const sil = {}; a.slice(0, a.length - FM_SOHBET_MAX).forEach(x => { sil[x] = null; }); await rdb.ref("fmSohbet").update(sil); } } catch (e) { logger.warn("admin-fm budama", { err: String(e && e.message) }); }
      return { id: ref.key };
    },
    // akıştaki duyuruyu kaldır: id verilir ki arkadaşının az önce koyduğu yeni duyuru yanlışlıkla gitmesin
    duyuruKaldir: async (uid, d) => {
      const ref = db.doc("config/duyuru"); let m = null;
      await db.runTransaction(async tx => { const s = await tx.get(ref); m = null; if (!s.exists || !s.get("m") || s.get("id") !== d.id) return; m = s.get("m"); tx.set(ref, { id: "", m: "", ts: Date.now(), bit: 0 }); });
      if (m) await DN.kayit("ayar", { by: uid, d: [["Ayar", "Akış duyurusu"], ["Durum", "Kaldırıldı"], ["Metin", m]] });
      return { ok: true, yok: !m };
    },
  };
  return {
    adminModu: onCallK("adminModu", { enforceAppCheck: false, maxInstances: 5 }, async req => {
      const uid = await adminMi(req), d = req.data || {}; if (!Object.prototype.hasOwnProperty.call(IS, d.is)) hata("invalid-argument", "is");
      return IS[d.is](uid, d);
    }),
    // Akışa duyuru. tel: true ise üyelerin telefonuna da bildirim gider (kişinin "Kulis duyuruları" ayarına ve sessiz saatine bildirimTelefona uyar).
    akisDuyuru: onCallK("akisDuyuru", { enforceAppCheck: false, maxInstances: 2, timeoutSeconds: 540 }, async req => {
      const uid = await adminMi(req), d = req.data || {}, m = String(d.m || "").replace(/\r/g, "").replace(/\n{3,}/g, "\n\n").trim();
      if (m.length < 3 || m.length > 300) hata("invalid-argument", "uzunluk"); if (!SURE[d.gun]) hata("invalid-argument", "sure");
      await kelime(m);
      const k = await kimlik(uid), ref = db.doc("config/duyuru"), simdi = Date.now(), id = db.collection("duyurular").doc().id;
      // çift basma ya da iki adminin aynı anda yayınlaması: 10 saniyede bir duyuru
      await db.runTransaction(async tx => { const s = await tx.get(ref); if (s.exists && s.get("m") && simdi - (s.get("ts") || 0) < 10e3) hata("resource-exhausted", "hiz"); tx.set(ref, { id, m, aid: k.id, n: tam(k), ts: simdi, bit: simdi + SURE[d.gun] * G }); });
      if (d.tel !== true) { await DN.kayit("duyuru", { by: uid, d: [["Kime", "Akıştaki herkes"], ["Metin", m], ["Nasıl", "Akış duyurusu"], ["Süre", SURE[d.gun] + " gün"]] }); await DN.canli("denetim", "duyuru", uid); return { id, gitti: 0 }; }
      const text = m.length > 180 ? m.slice(0, 179) + "…" : m, us = await db.collection("users").select("guest").get(); let b = db.batch(), n = 0, top = 0;
      for (const u of us.docs) { if (u.get("guest") || await banli(u.id)) continue; b.set(db.collection(`users/${u.id}/notifs`).doc(), { type: "duyuru", text, go: null, ts: FV.serverTimestamp(), read: false, did: id }); n++; top++; if (n >= 400) { await b.commit(); b = db.batch(); n = 0; } }
      if (n) await b.commit();
      await db.doc(`duyurular/${id}`).set({ metin: m, kanal: "bildirim", by: uid, kisi: top, ts: FV.serverTimestamp() }); // panelde Gönderilenler'e ve denetim kaydına bu düşer
      logger.info("akis-duyuru", { kisi: top });
      return { id, gitti: top };
    }),
    adminSayacYaz: onDocumentCreated("denetim/{id}", ev => ev.data ? sayaca(db, ev.data.ref).then(() => null) : null),
    // hesabı silinen adminin adı ve karnesi de silinir
    adminKimlikSil: onDocumentDeleted("users/{uid}", ev => Promise.all([db.doc(`adminKimlik/${ev.params.uid}`).delete(), db.doc(`adminSayac/${ev.params.uid}`).delete()]).then(() => null)),
  };
};
