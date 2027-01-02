"use strict";
// PREMIUM SINIRLARI (2 Ocak 2027). Açılış dönemi (config/genel.acilis) sürerken hiçbiri çalışmaz, herkes sınırsızdır.
// Sayaçlar users/{uid}/private/hak belgesinde, sadece sunucu yazar. Kural (firestore.rules hakVar) istek ve beğeniyi buradaki son izne (users/{uid}/meta/rl: sohbetK, begeniK) bakarak geçirir.
const SINIR = { sohbet: { ucretsiz: ["ay", 3], silver: ["gun", 10] }, begeni: { ucretsiz: ["gun", 3], silver: ["gun", 10] } };
const ASTRO = { ucretsiz: ["ay", 1], silver: ["ay", 1], tam: ["hafta", 1] };
const MESAJ = 30, TR = 3 * 36e5;
const gunNo = t => Math.floor((t + TR) / 864e5);
// Türkiye saatiyle dönem adı: gün, hafta (pazartesi başlar), ay
const donem = (tur, t = Date.now()) => { const d = new Date(t + TR).toISOString(); return tur === "ay" ? d.slice(0, 7) : tur === "hafta" ? "h" + Math.floor((gunNo(t) + 3) / 7) : d.slice(0, 10); };
module.exports = ({ db, FV, onCallK, HttpsError, acilisAcik, rolesOf, logger }) => {
  // "acik": sınır yok (açılış dönemi, yönetim ekibi). Deneme hesabı (private/deneme) açılış döneminde de sınırlı sayılır.
  async function paket(uid) {
    const [d, p] = await db.getAll(db.doc(`users/${uid}/private/deneme`), db.doc(`users/${uid}/private/premium`));
    const deneme = d.exists && d.data().acik === true;
    if (!deneme && (await acilisAcik() || (await rolesOf(uid)).mod)) return "acik";
    const x = p.exists ? p.data() : {};
    return x.active === true && (x.until || 0) > Date.now() ? (x.tier === "silver" ? "silver" : "tam") : "ucretsiz";
  }
  // Bir hak düşer, kime verildiyse izin olarak yazılır (Gold ve ekipte hak düşmez, izin yine yazılır). Aynı kişi için ikinci kez düşmez. true: geçti
  async function kullan(uid, tur, kime) {
    const pk = await paket(uid), rl = db.doc(`users/${uid}/meta/rl`), k = tur + "K";
    if (pk === "acik" || pk === "tam") { await rl.set({ [k]: kime }, { merge: true }); return true; }
    const [birim, adet] = SINIR[tur][pk], dn = donem(birim), ref = db.doc(`users/${uid}/private/hak`);
    return db.runTransaction(async tx => {
      const h = await tx.get(ref), d = h.exists ? h.data() : {}, a = tur + birim[0].toUpperCase() + birim.slice(1);
      if (d[k] !== kime) {
        const n = d[a] && d[a].d === dn ? d[a].n : 0;
        if (n >= adet) return false;
        tx.set(ref, { [a]: { d: dn, n: n + 1 }, [k]: kime, at: FV.serverTimestamp() }, { merge: true });
      }
      tx.set(rl, { [k]: kime }, { merge: true });
      return true;
    });
  }
  // Astrolog sorusu hangi haktan gider: "acik", "paket" (dönemlik) ya da "satin" (alınmış). null: hak yok. tx içinde çağrılır, kullanılan hakkı yazar.
  function astroOku(uid, pk) { return pk === "acik" ? [] : [db.doc(`users/${uid}/private/hak`), db.doc(`users/${uid}/private/kredi`)]; }
  function astroDus(tx, uid, pk, [h, k]) {
    if (pk === "acik") return "acik";
    const [birim, adet] = ASTRO[pk], dn = donem(birim), d = h.exists && h.data().astro && h.data().astro.d === dn ? h.data().astro.n : 0;
    if (d < adet) { tx.set(h.ref, { astro: { d: dn, n: d + 1 } }, { merge: true }); return "paket"; }
    if (((k.exists && k.data().astroSoru) || 0) < 1) return null;
    tx.set(k.ref, { astroSoru: FV.increment(-1) }, { merge: true });
    return "satin";
  }
  // 24 saatte cevaplanmayan satın alınmış soru: hak geri verilir, soru açık kalır, üyeye haber gider
  async function astroIade() {
    const q = await db.collection("astro").where("durum", "==", "bekl").limit(500).get(); let n = 0;
    for (const s of q.docs) {
      const x = s.data(); if (x.hak !== "satin" || x.iade || x.ek || !x.ts || Date.now() - x.ts.toMillis() < 864e5) continue;
      const oldu = await db.runTransaction(async tx => {
        const y = await tx.get(s.ref); if (!y.exists || y.data().iade || y.data().durum !== "bekl") return false;
        tx.update(s.ref, { iade: true }); tx.set(db.doc(`users/${x.uid}/private/kredi`), { astroSoru: FV.increment(1) }, { merge: true }); return true;
      }).catch(e => { logger.warn("astroIade", String(e && e.message)); return false; });
      if (!oldu) continue; n++;
      await db.collection(`users/${x.uid}/notifs`).add({ type: "hediye", bas: "Soru hakkın geri geldi", text: "Astroloğa sorduğun soru 24 saatte cevaplanmadı. Hakkını geri verdik, sorun da sırada duruyor.", go: null, read: false, ts: FV.serverTimestamp() }).catch(() => {});
    }
    return n;
  }
  const ex = {};
  // Mesaj isteği ya da beğeniden önce izin alır. { ok:false } gelirse site Premium ekranını açar
  ex.hakAl = onCallK("hakAl", { enforceAppCheck: false, maxInstances: 10 }, async (req) => {
    const uid = req.auth && req.auth.uid, { tur, kime } = req.data || {};
    if (!uid || !req.auth.token.email_verified) throw new HttpsError("unauthenticated", "giris");
    if (!SINIR[tur] || !/^[A-Za-z0-9]{10,40}$/.test(String(kime || "")) || kime === uid) throw new HttpsError("invalid-argument", "kisi");
    return { ok: await kullan(uid, tur, String(kime)) };
  });
  // Sohbetin 30 mesajı doldu. Sayaç satışın başladığı ya da iki taraftan birinin Premium'unun bittiği andan itibaren sayılır:
  // o andan sonraki mesaj 30'dan azsa taban (n0) ileri alınır ve sohbet sürer. Mesaj kuralı n - n0 <= 30 ister.
  ex.sohbetHak = onCallK("sohbetHak", { enforceAppCheck: false, maxInstances: 10 }, async (req) => {
    const uid = req.auth && req.auth.uid, cid = String((req.data && req.data.cid) || "");
    if (!uid) throw new HttpsError("unauthenticated", "giris");
    if (!/^[A-Za-z0-9]{10,40}_[A-Za-z0-9]{10,40}$/.test(cid)) throw new HttpsError("invalid-argument", "cid");
    const ref = db.doc(`chats/${cid}`), c = await ref.get();
    if (!c.exists || !c.data().members.includes(uid)) throw new HttpsError("permission-denied", "sohbet");
    const [g, ...pr] = await db.getAll(db.doc("config/genel"), ...c.data().members.map(u => db.doc(`users/${u}/private/premium`)));
    // iki taraftan birinde Premium varsa sohbet sınırsız (pu), fotoğraf ve sesi Premium olan atar (pm). İzin en fazla 3 günlük yazılır
    // (iade edilen alım uzun süre açık kalmasın), bitince yeniden sorulur
    const s0 = Date.now(), pm = {}; c.data().members.forEach((u, i) => { const d = pr[i].exists ? pr[i].data() : {}; if (d.active === true && (d.until || 0) > s0) pm[u] = Math.min(d.until, s0 + 3 * 864e5); });
    if (!pm[uid] && (await rolesOf(uid)).mod) pm[uid] = s0 + 864e5;
    if (Object.keys(pm).length) { const pu = Math.max(...Object.values(pm)); await ref.update({ pu, pm }); return { ok: true, pu, pm }; }
    const bas = Math.max((g.exists && g.data().satisBas) || 0, ...pr.map(p => !p.exists ? 0 : (p.data().until || 0) <= Date.now() ? p.data().until || 0 : p.data().updatedAt ? p.data().updatedAt.toMillis() : 0));
    if (!bas || bas <= (c.data().n0t || 0)) return { ok: false };
    const say = (await ref.collection("messages").where("ts", ">=", new Date(bas)).count().get()).data().count;
    return db.runTransaction(async tx => {
      const y = await tx.get(ref); if (!y.exists) return { ok: false };
      const n = y.data().n || 0;
      if (bas <= (y.data().n0t || 0)) return { ok: n - (y.data().n0 || 0) < MESAJ, n0: y.data().n0 || 0 };
      const n0 = Math.max(0, n - say);
      tx.update(ref, { n0, n0t: bas });
      return { ok: say < MESAJ, n0 };
    });
  });
  return { ex, paket, kullan, astroOku, astroDus, astroIade };
};
Object.assign(module.exports, { donem, SINIR, ASTRO, MESAJ });
