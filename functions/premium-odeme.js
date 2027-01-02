"use strict";
// PREMIUM SATIŞI: Google Play ve App Store (2 Ocak 2027). Uygulama mağazadan aldığı belgeyi yollar, sunucu doğrular, paketi ya da hakkı yazar.
// Ürünler: kulis_{silver,gold}_{haftalik,aylik} (abonelik) ve SATIN_HAK'taki tek seferlikler. İki mağazada aynı adla durur.
// İçerideki paket adı: silver = "silver", gold = "tam" (hediye, davet ve görev günleri de "tam" yazar).
// Google: token Google'a sorulur. Apple: işlem Apple'ın imzasıyla gelir, sertifika zinciri burada denetlenir (elma.js).
// Deneme alımları (Google license tester, Apple sandbox) sadece users/{uid}/private/deneme.acik olan hesapta ya da inceleme hesabında geçer:
// yoksa deneme uygulaması olan herkes bedava Premium alırdı.
// Yenilenme: Apple appleBildirim'e yazar; Google'da süresi dolmak üzere olanlar tazele() ile yeniden sorulur (30 dakikada bir, mektupAc içinden).
const crypto = require("crypto");
const { magazadanSonra } = require("./premium-sure.js");
const elma = require("./elma.js");
const PAKET = "com.kulistr.app";
const ABONELIK = ["silver", "gold"].flatMap(t => ["haftalik", "aylik"].map(p => `kulis_${t}_${p}`));
const SATIN_HAK = { kulis_one_cikar_1: { oneCikar: 1 }, kulis_one_cikar_3: { oneCikar: 3 }, kulis_super_begeni_5: { superBegeni: 5 }, kulis_astro_1: { astroSoru: 1 }, kulis_astro_3: { astroSoru: 3 } };
const tierOf = id => String(id).split("_")[1] === "silver" ? "silver" : "tam";
const ozet = s => crypto.createHash("sha256").update(s).digest("hex");
// Hesabın mağazaya verilen kimliği. Sitedeki satinKimlik ile aynı hesap olmalı (39-premium-google-play-odemesi.js)
const hesapKimligi = uid => { const h = ozet("kulis:" + uid).slice(0, 32).split(""); h[12] = "5"; h[16] = "8"; const s = h.join(""); return `${s.slice(0, 8)}-${s.slice(8, 12)}-${s.slice(12, 16)}-${s.slice(16, 20)}-${s.slice(20)}`; };
const Hata = (kod, ad) => Object.assign(new Error(ad), { kod, ad });

module.exports = ({ db, FV, onRequest, admin, logger, say, playApi, elmaKok }) => {
  const CORS = { cors: ["https://kulistr.com", "https://www.kulistr.com"] };
  async function denemeMi(uid) {
    const d = await db.doc(`users/${uid}/private/deneme`).get();
    return d.exists && d.data().acik === true;
  }
  async function kisi(req) {
    const m = (req.get("authorization") || "").match(/^Bearer (.+)$/);
    if (!m) throw Hata(401, "giris");
    let u; try { u = await admin.auth().verifyIdToken(m[1]); } catch (e) { throw Hata(401, "giris"); }
    if (!u.email_verified) throw Hata(403, "dogrulanmamis");
    return u.uid;
  }
  const kimlikUyar = (k, uid) => !k || String(k).toLowerCase() === hesapKimligi(uid);

  // Paketi hesaba yazar. s: { active, until, productId, state, jeton, imza }. imza: bilginin mağazadaki zamanı; eskisi yenisinin üstüne yazmaz.
  async function paketYaz(uid, s, ek) {
    const pRef = db.doc(`users/${uid}/private/premium`), tRef = db.collection("purchases").doc(s.jeton), now = FV.serverTimestamp();
    return db.runTransaction(async tx => {
      const [p, t, u] = await tx.getAll(pRef, tRef, db.doc(`users/${uid}`));
      if (t.exists && t.data().uid && t.data().uid !== uid) throw Hata(409, "baska_hesap");
      const eski = p.exists ? p.data() : null;
      if (t.exists && s.imza && (t.data().imza || 0) > s.imza) return eski;
      tx.set(tRef, { uid, productId: s.productId, state: s.state, until: s.until, aktif: s.active, imza: s.imza || 0, updatedAt: now, ...ek }, { merge: true });
      if (!u.exists) return eski; // hesap silinmiş
      const yeni = magazadanSonra(eski, { ...s, tier: tierOf(s.productId) }, Date.now());
      if (!yeni) return eski;
      tx.set(pRef, { ...yeni, updatedAt: now });
      tx.set(u.ref, { prem: yeni.active }, { merge: true });
      return yeni;
    });
  }
  // Tek seferlik alım: aynı belge ikinci kez hak yazmaz
  async function hakYaz(uid, productId, jeton, ek) {
    const tRef = db.collection("purchases").doc(jeton);
    return db.runTransaction(async tx => {
      const t = await tx.get(tRef);
      if (t.exists && t.data().credited) { if (t.data().uid !== uid) throw Hata(409, "baska_hesap"); return false; }
      const inc = {}; for (const [k, v] of Object.entries(SATIN_HAK[productId])) inc[k] = FV.increment(v);
      tx.set(db.doc(`users/${uid}/private/kredi`), inc, { merge: true });
      tx.set(tRef, { uid, productId, credited: true, updatedAt: FV.serverTimestamp(), ...ek }, { merge: true });
      return true;
    });
  }
  // Parası iade edilen tek seferlik alımın hakkı geri alınır (kullanılmışsa sıfırın altına inmez)
  async function hakGeriAl(jeton) {
    const tRef = db.collection("purchases").doc(jeton);
    await db.runTransaction(async tx => {
      const t = await tx.get(tRef); if (!t.exists || !t.data().credited || t.data().iade || !SATIN_HAK[t.data().productId]) return;
      const kRef = db.doc(`users/${t.data().uid}/private/kredi`), k = await tx.get(kRef), d = k.exists ? k.data() : {}, y = {};
      for (const [a, v] of Object.entries(SATIN_HAK[t.data().productId])) y[a] = Math.max(0, (d[a] || 0) - v);
      if (k.exists) tx.set(kRef, y, { merge: true });
      tx.set(tRef, { iade: true, updatedAt: FV.serverTimestamp() }, { merge: true });
    });
  }

  // ---- Google ----
  async function googleAbonelik(uid, token, istenen) {
    const api = playApi();
    const { data: sub } = await api.purchases.subscriptionsv2.get({ packageName: PAKET, token });
    const item = (sub.lineItems || []).find(li => li.productId === istenen) || (sub.lineItems || [])[0];
    if (!item || !ABONELIK.includes(item.productId)) throw Hata(400, "gecersiz");
    if (!kimlikUyar(sub.externalAccountIdentifiers && sub.externalAccountIdentifiers.obfuscatedExternalAccountId, uid)) throw Hata(409, "baska_hesap");
    if (sub.testPurchase && !(await denemeMi(uid))) throw Hata(403, "deneme");
    const until = item.expiryTime ? Date.parse(item.expiryTime) : 0;
    const active = ["SUBSCRIPTION_STATE_ACTIVE", "SUBSCRIPTION_STATE_IN_GRACE_PERIOD", "SUBSCRIPTION_STATE_CANCELED"].includes(sub.subscriptionState) && until > Date.now();
    const son = await paketYaz(uid, { active, until, productId: item.productId, state: sub.subscriptionState, jeton: ozet(token) }, { magaza: "google", token });
    // önce hak yazılır, sonra Google'a "verdim" denir: arada hata olursa Google 3 gün sonra parayı iade eder, üye parasız kalmaz
    if (sub.acknowledgementState === "ACKNOWLEDGEMENT_STATE_PENDING" && active) await api.purchases.subscriptions.acknowledge({ packageName: PAKET, subscriptionId: item.productId, token, requestBody: {} });
    return son;
  }
  async function googleUrun(uid, token, productId) {
    const api = playApi(), { data: p } = await api.purchases.products.get({ packageName: PAKET, productId, token });
    if (p.purchaseState !== 0) throw Hata(402, "odenmedi");
    if (!kimlikUyar(p.obfuscatedExternalAccountId, uid)) throw Hata(409, "baska_hesap");
    if (p.purchaseType === 0 && !(await denemeMi(uid))) throw Hata(403, "deneme");
    const eklendi = await hakYaz(uid, productId, ozet(token), { magaza: "google", orderId: p.orderId || null });
    if (p.consumptionState === 0) await api.purchases.products.consume({ packageName: PAKET, productId, token }).catch(e => logger.warn("consume", String(e && e.message)));
    return eklendi;
  }

  // ---- Apple ----
  const elmaJeton = t => ozet("apple:" + (ABONELIK.includes(t.productId) ? t.originalTransactionId : t.transactionId));
  function elmaAc(jws) {
    let t; try { t = elma.ac(jws, elmaKok); } catch (e) { logger.warn("elma", String(e && e.message)); throw Hata(400, "imza"); }
    if (t.bundleId !== PAKET) throw Hata(400, "imza");
    return t;
  }
  async function elmaYaz(uid, t, ek = 0) {
    if (!["Production", "Sandbox"].includes(t.environment)) throw Hata(400, "imza");
    if (!kimlikUyar(t.appAccountToken, uid)) throw Hata(409, "baska_hesap");
    if (t.environment !== "Production" && !(await denemeMi(uid))) throw Hata(403, "deneme");
    const jeton = elmaJeton(t);
    if (ABONELIK.includes(t.productId)) {
      const until = Math.max(t.expiresDate || 0, ek || 0), active = !t.revocationDate && until > Date.now();
      return { premium: await paketYaz(uid, { active, until, productId: t.productId, state: t.revocationDate ? "APPLE_IADE" : active ? "APPLE_AKTIF" : "APPLE_BITTI", jeton, imza: t.signedDate || 0 }, { magaza: "apple" }) };
    }
    if (!SATIN_HAK[t.productId]) throw Hata(400, "gecersiz");
    if (t.revocationDate) { await hakGeriAl(jeton); return { eklendi: false }; }
    return { eklendi: await hakYaz(uid, t.productId, jeton, { magaza: "apple" }) };
  }

  const kredi = async uid => { const k = await db.doc(`users/${uid}/private/kredi`).get(), d = k.exists ? k.data() : {}; return { oneCikar: d.oneCikar || 0, superBegeni: d.superBegeni || 0, astroSoru: d.astroSoru || 0 }; };
  const sar = (ad, is) => onRequest(CORS, async (req, res) => {
    if (req.method !== "POST") return res.status(405).json({ error: "method" });
    try { return res.json(await is(await kisi(req), req.body || {})); }
    catch (e) {
      if (e && e.kod) return res.status(e.kod).json({ error: e.ad });
      logger.error(ad, e);
      const yok = e && (e.code === 404 || e.code === 410);
      return res.status(yok ? 404 : 500).json({ error: yok ? "bulunamadi" : "sunucu" });
    }
  });
  const jetonMu = t => typeof t === "string" && t.length >= 10 && t.length <= 4096, jwsMi = t => typeof t === "string" && t.length > 100 && t.length <= 20000;
  const ex = {};
  ex.verifyPurchase = sar("verifyPurchase", async (uid, b) => {
    let p;
    if (b.jws !== undefined) {
      if (!jwsMi(b.jws)) throw Hata(400, "gecersiz");
      const t = elmaAc(b.jws); if (!ABONELIK.includes(t.productId)) throw Hata(400, "gecersiz");
      p = (await elmaYaz(uid, t)).premium;
    } else {
      if (!ABONELIK.includes(b.productId) || !jetonMu(b.purchaseToken)) throw Hata(400, "gecersiz");
      p = await googleAbonelik(uid, b.purchaseToken, b.productId);
    }
    return { active: !!(p && p.active), until: (p && p.until) || 0, tier: (p && p.tier) || null };
  });
  ex.verifyProduct = sar("verifyProduct", async (uid, b) => {
    let eklendi, ad = b.productId;
    if (b.jws !== undefined) {
      if (!jwsMi(b.jws)) throw Hata(400, "gecersiz");
      const t = elmaAc(b.jws); if (!SATIN_HAK[t.productId]) throw Hata(400, "gecersiz");
      ad = t.productId; eklendi = (await elmaYaz(uid, t)).eklendi;
    } else {
      if (!SATIN_HAK[b.productId] || !jetonMu(b.purchaseToken)) throw Hata(400, "gecersiz");
      eklendi = await googleUrun(uid, b.purchaseToken, b.productId);
    }
    if (eklendi) await say("urun_" + ad);
    return { eklendi, kredi: await kredi(uid) };
  });
  // Apple'ın haber adresi (App Store Server Notifications V2): yenileme, iptal, iade. İmzalı olduğu için giriş istemez.
  ex.appleBildirim = onRequest({ maxInstances: 5 }, async (req, res) => {
    if (req.method !== "POST" || !jwsMi(req.body && req.body.signedPayload)) return res.status(400).end();
    let b, t, r = null;
    try {
      b = elma.ac(req.body.signedPayload, elmaKok);
      if (!b.data || !b.data.signedTransactionInfo) return res.status(200).end(); // deneme haberi
      if (b.data.bundleId !== PAKET) return res.status(400).end();
      t = elmaAc(b.data.signedTransactionInfo);
      if (b.data.signedRenewalInfo) r = elma.ac(b.data.signedRenewalInfo, elmaKok);
    } catch (e) { logger.warn("appleBildirim-imza", String(e && e.message)); return res.status(400).end(); }
    try {
      const d = await db.collection("purchases").doc(elmaJeton(t)).get();
      // alım daha doğrulanmadıysa uygulama açılınca kendisi doğrular
      if (d.exists) await elmaYaz(d.data().uid, t, r && r.gracePeriodExpiresDate);
      logger.info("appleBildirim", { tur: b.notificationType, alt: b.subtype || "", urun: t.productId, kayit: d.exists });
      return res.status(200).end();
    } catch (e) { if (e && e.kod) { logger.warn("appleBildirim", e.ad); return res.status(200).end(); } logger.error("appleBildirim", e); return res.status(500).end(); }
  });
  // Süresi dolmak üzere ya da yeni dolmuş Google abonelikleri yeniden sorulur
  async function tazele() {
    const s = Date.now(), q = await db.collection("purchases").where("until", ">", s - 3 * 864e5).where("until", "<", s + 40 * 6e4).limit(300).get();
    let n = 0;
    for (const d of q.docs) {
      const x = d.data(); if (x.magaza !== "google" || !x.token || x.aktif === false) continue;
      try { await googleAbonelik(x.uid, x.token, x.productId); n++; } catch (e) { logger.warn("tazele", String((e && (e.ad || e.message)) || e)); }
    }
    return n;
  }
  // Süresi biten hediye, davet ve paketlerin tacı iner (users.prem). Günde bir kez, gece 4'te
  async function tacTemizle() {
    const q = await db.collection("users").where("prem", "==", true).limit(5000).get(); let n = 0;
    for (const d of q.docs) { const p = await db.doc(`users/${d.id}/private/premium`).get(), x = p.exists ? p.data() : {}; if (x.active === true && (x.until || 0) > Date.now()) continue; await d.ref.update({ prem: false }).catch(() => {}); n++; }
    return n;
  }
  return { ex, tazele, tacTemizle, hakYaz, hakGeriAl };
};
Object.assign(module.exports, { ABONELIK, SATIN_HAK, tierOf, hesapKimligi });
