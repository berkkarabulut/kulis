// Kadın üyeleri koruyan işler (24 Aralık 2026). İstek (Berk): "kadınları korumaya yönelik, onlarla yakından ilgilendiğimize dair bir şeyler".
// 1) istekRed: mesaj isteği reddedilince aynı kişi 30 gün yeniden istek atamaz. Reddeden kişi isterse kendisi yazabilir, eşleşme de serbest.
//    Kayıt silinen eşleşmenin bekleme kaydıyla aynı yerdedir (eslesBitis/{cid}); farkı "kim" alanıdır: sadece o kişi istek atamaz.
// 2) dikkat: bir üyeyi en az DIKKAT_ESIK farklı kadın engellediyse ekibin bekleyen işlerine düşer (reports/dikkat_{uid}). Otomatik ceza yok.
//    Kimin engellediği hiçbir yere yazılmaz, sadece sayı. Kapatılınca, yeni bir kadın daha engellerse yeniden düşer.
// 3) kadinSor: "Bize anlat" ve kişi şikâyeti kapandıktan 3 gün sonra kadın üyeye "Hâlâ devam ediyor mu?" diye bir kez sorulur.
const { onDocumentDeletedWithAuthContext } = require("firebase-functions/v2/firestore");
const { onSchedule } = require("firebase-functions/v2/scheduler");
const RED_GUN = 30, DIKKAT_ESIK = 2, SOR_GUN = 3, G = 864e5;
module.exports = ({ db, FV, FTS, logger, adminBildir, ekipListesi }) => {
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
    const l = (await db.collection(`users/${uid}/engelleyen`).select().get()).docs.map(d => d.id);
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
      if (r.ekip || r.sor3 || !uidMi(r.by) || !/^[kub]:/.test(r.key || "") || !["kapandi", "kaldirildi", "yoksayildi"].includes(r.status)) continue;
      try {
        const u = await db.doc(`users/${r.by}`).get();
        if (!u.exists || u.get("g") !== "Kadın" || u.get("askida")) continue;
        if (r.target && (await db.doc(`bans/${r.target}`).get()).exists) continue;
        await d.ref.update({ sor3: FV.serverTimestamp() });
        await db.collection(`users/${r.by}/notifs`).add({ type: "rapor", text: "Bize yazdığın konuya bakmıştık. Hâlâ devam ediyor mu?", tel: "Sana bir şey soracağız, dokun.", go: { sor3: d.id, ...(uidMi(r.target) ? { u: r.target } : {}) }, ts: FV.serverTimestamp(), read: false });
        gitti++;
      } catch (e) { logger.warn("kadinSor", { id: d.id, err: String(e && e.message) }); }
    }
    logger.info("kadinSor", { gitti });
  });
  return { ex, dikkat };
};
