// Kadın üyeleri koruyan işler (24 Aralık 2026). İstek (Berk): "kadınları korumaya yönelik, onlarla yakından ilgilendiğimize dair bir şeyler".
// 1) istekRed: mesaj isteği reddedilince aynı kişi 30 gün yeniden istek atamaz. Reddeden kişi isterse kendisi yazabilir, eşleşme de serbest.
//    Kayıt silinen eşleşmenin bekleme kaydıyla aynı yerdedir (eslesBitis/{cid}); farkı "kim" alanıdır: sadece o kişi istek atamaz.
// 2) dikkat: bir üyeyi en az DIKKAT_ESIK farklı kadın engellediyse ekibin bekleyen işlerine düşer (reports/dikkat_{uid}). Otomatik ceza yok.
//    Kimin engellediği hiçbir yere yazılmaz, sadece sayı. Kapatılınca, yeni bir kadın daha engellerse yeniden düşer.
// 3) kadinSor: "Bize anlat" ve kişi şikâyeti kapandıktan 3 gün sonra kadın üyeye "Hâlâ devam ediyor mu?" diye bir kez sorulur.
const { onDocumentDeletedWithAuthContext } = require("firebase-functions/v2/firestore");
const { onSchedule } = require("firebase-functions/v2/scheduler");
const RED_GUN = 30, DIKKAT_ESIK = 2, SOR_GUN = 3, G = 864e5;
// Berk'in metni (24 Aralık 2026). Bildirime bu cümle, dokununca açılan pencereye metnin tamamı (src/js/h7-bize-anlat.js).
const BASLIK = "Herkes için özgür, kadınlar için güvenli 💜";
const METIN = "Sınırlarını aşan, seni rahatsız eden ya da kendini güvende hissetmediğin bir durumla karşılaşırsan bize ulaşabilirsin. Seni dinlemek ve destek olmak için buradayız. 💜";
module.exports = ({ db, FV, FTS, logger, adminBildir, ekipListesi, banli }) => {
  const EMU = process.env.FUNCTIONS_EMULATOR === "true";
  const uidMi = u => typeof u === "string" && /^[A-Za-z0-9]{10,64}$/.test(u);
  const ms = v => v && v.toMillis ? v.toMillis() : (typeof v === "number" ? v : 0);
  // silen kişi: üretimde authId; emülatör kimlik vermediği için testte _testKim/kim (denetim.js ile aynı yol)
  const kimOf = async ev => {
    if (EMU) { const d = await db.doc("_testKim/kim").get().catch(() => null); const u = d && d.exists ? d.data().u : null; return uidMi(u) ? u : null; }
    return uidMi(ev && ev.authId) ? ev.authId : null;
  };
  const ex = {};
  ex.istekRed = onDocumentDeletedWithAuthContext("chats/{cid}", async ev => {
    const c = ev.data && ev.data.data(); if (!c || c.status !== "wait" || c.match === true) return;
    const m = (c.members || []).filter(uidMi), kim = c.reqBy, red = await kimOf(ev);
    // sadece isteği alan silince red sayılır; gönderen kendi isteğini geri çekerse ya da sunucu silerse bekleme yazılmaz
    if (m.length !== 2 || !m.includes(kim) || !red || red === kim || !m.includes(red)) return;
    const ref = db.doc(`eslesBitis/${ev.params.cid}`), until = FTS.fromMillis(Date.now() + RED_GUN * G);
    await db.runTransaction(async t => {
      const e = await t.get(ref);
      if (e.exists && !e.get("kim") && ms(e.get("until")) > Date.now()) return; // süren eşleşme beklemesi daha geniş, ona dokunma
      t.set(ref, { members: [...m].sort(), by: red, kim, ts: FV.serverTimestamp(), until });
    });
    logger.info("istekRed");
  });

  // engelAynasi çağırır: hedef üyeyi kaç farklı kadın engellemiş
  async function dikkat(uid) {
    if (!uidMi(uid)) return;
    const u = await db.doc(`users/${uid}`).get(); if (!u.exists) return;
    const e = await ekipListesi(); if ([...e.sahip, ...e.yonetici, ...e.moderator].includes(uid)) return;
    const l = (await db.collection(`users/${uid}/engelleyen`).select("ekip").get()).docs.filter(d => d.get("ekip") !== true).map(d => d.id);
    let n = 0;
    for (let i = 0; i < l.length; i += 100) n += (await db.getAll(...l.slice(i, i + 100).map(x => db.doc(`users/${x}`)), { fieldMask: ["g"] })).filter(d => d.exists && d.get("g") === "Kadın").length;
    const ref = db.doc(`reports/dikkat_${uid}`);
    const yeni = await db.runTransaction(async t => {
      const r = await t.get(ref), acik = r.exists && ["bekliyor", "inceleniyor"].includes(r.get("status"));
      if (n < DIKKAT_ESIK) { if (acik) t.delete(ref); return false; } // engel kalktıysa açık iş de kalkar, kapanmış kayıt durur
      const v = { sayi: n, detay: `${n} farklı kadın üye bu kişiyi engelledi.` };
      if (acik) { if (r.get("sayi") !== n) t.update(ref, v); return false; }
      if (r.exists && n <= (r.get("sayi") || 0)) return false; // ekip buna zaten baktı
      t.set(ref, { ...v, key: "u:" + uid, target: uid, ekip: true, dikkat: true, konu: "Engellenme", reason: "Kadın üyeler engelledi", preview: null, status: "bekliyor", ts: FV.serverTimestamp() });
      return true;
    });
    if (yeni) await adminBildir("sikayet", `Dikkat: ${n} farklı kadın üye ${u.get("n") || "bir üyeyi"} adlı kişiyi engelledi. Bir bak.`);
    return n;
  }

  // Her gün 14:00: 3 gün önce kapanan kişi şikâyetleri. Üye banlandıysa sorulmaz. Kilit ekranında konu belli olmaz.
  ex.kadinSor = onSchedule({ schedule: "0 14 * * *", timeZone: "Europe/Istanbul", region: "europe-west1", timeoutSeconds: 300 }, async () => {
    const s = Date.now(), l = await db.collection("reports").where("doneAt", ">=", FTS.fromMillis(s - (SOR_GUN + 1) * G)).where("doneAt", "<", FTS.fromMillis(s - SOR_GUN * G)).get();
    let gitti = 0;
    for (const d of l.docs) {
      const r = d.data();
      if (r.ekip || r.sor3 || !uidMi(r.by) || !/^[kub]:/.test(r.key || "") || !["kapandi", "kaldirildi", "yoksayildi", "uyarildi"].includes(r.status)) continue;
      try {
        const u = await db.doc(`users/${r.by}`).get();
        if (!u.exists || u.get("g") !== "Kadın" || u.get("askida")) continue;
        if (r.target && (await db.doc(`bans/${r.target}`).get()).exists) continue;
        await d.ref.update({ sor3: FV.serverTimestamp() });
        await db.collection(`users/${r.by}/notifs`).add({ type: "rapor", bas: "Kulis Destek Ekibi", text: "Merhaba, üç gün önce bize yazdığınız konuyu kapatmıştık. Sizi yeniden rahatsız eden oldu mu?\n\nKulis Destek Ekibi", tel: "Size bir şey sormak istiyoruz, dokunun.", go: { sor3: d.id, ...(uidMi(r.target) ? { u: r.target } : {}) }, ts: FV.serverTimestamp(), read: false });
        gitti++;
      } catch (e) { logger.warn("kadinSor", { id: d.id, err: String(e && e.message) }); }
    }
    logger.info("kadinSor", { gitti });
  });

  // Tek seferlik: 25 Aralık 2026 Cuma 19:30, bütün kadın üyelere. Durdurmak için config/genel.kadinDuyuru = false.
  // Bir kez gidince tanitim/_kadin20261225 yazılır, tekrar gitmez. Panelde duyuru geçmişinde görünür, açan sayısı tutulur. Sonra silinebilir.
  const GUN = process.env.KADIN_GUN_TEST || "2026-12-25";
  ex.kadinDuyuru = onSchedule({ schedule: "30 19 25 12 *", timeZone: "Europe/Istanbul", region: "europe-west1", timeoutSeconds: 540 }, async () => {
    if (new Date(Date.now() + 3 * 36e5).toISOString().slice(0, 10) !== GUN) return;
    const c = await db.doc("config/genel").get().catch(() => null);
    if (c && c.exists && c.get("kadinDuyuru") === false) return;
    try { await db.doc("tanitim/_kadin20261225").create({ ts: Date.now() }); } catch (e) { logger.info("kadinDuyuru", { zaten: true }); return; }
    const dRef = db.collection("duyurular").doc(), us = await db.collection("users").where("g", "==", "Kadın").get();
    let gitti = 0;
    // kayıt önce: bildirime hemen dokunan da sayılsın
    await dRef.set({ metin: METIN, kanal: "bildirim", by: "sistem", kisi: 0, hedef: "kadin", hedefN: "Kadın üyeler", ts: FV.serverTimestamp() });
    for (let i = 0; i < us.docs.length; i += 25) await Promise.all(us.docs.slice(i, i + 25).map(async u => {
      try {
        const v = u.data(); if (v.guest || v.askida || v.resmi || await banli(u.id)) return;
        await db.collection(`users/${u.id}/notifs`).add({ type: "duyuru", bas: BASLIK, text: METIN, go: { anlat: 1 }, did: dRef.id, ts: FV.serverTimestamp(), read: false });
        gitti++;
      } catch (e) { logger.warn("kadinDuyuru", { uid: u.id, err: String(e && e.message) }); }
    }));
    await dRef.update({ kisi: gitti, hedefN: `Kadın üyeler (${gitti})` });
    await db.doc("tanitim/_kadin20261225").set({ gitti }, { merge: true });
    logger.info("kadinDuyuru", { gitti });
  });
  return { ex, dikkat, BASLIK };
};
