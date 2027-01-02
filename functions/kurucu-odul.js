"use strict";
// Kurucu görevlerinin kapanışı (2 Ocak 2027, tek seferlik). Tetik: kurucuOdul/{id} belgesi, sadece sunucu anahtarıyla yazılır (build/teshis/kurucu-odul.mjs).
// is: "say" = listeyi çıkarır, kimseye bir şey yapmaz. is: "gonder" = görevleri kapatır (config/genel.gorevKapali), 1 ay Premium'u verir, bildirim ve mail gönderir.
// Kime: altı görevi bitiren üye; beşini bitirip son 3 günde giren üye; bütün yöneticiler. Banlı, askıda, silinmeyi bekleyen, misafir ve resmî hesap girmez.
// Aynı kişi iki kez almaz: hediye premiumHediye/gorev_{uid}, haber private/gorev.odulHaber, mail mailDurum.kurucuOdul ile tutulur. Yarıda kalırsa yeniden çalıştırılır.
// Test: tests/sunucu/kurucu-odul.cjs
const G = 864e5, UC_GUN = 3 * G;
const GOLD = "Gold'da sınırsız sohbet edecek, sesli ve görüntülü arayacak, seni kimlerin beğendiğini göreceksin.";
const SON = "Premium henüz açılmadı. Açıldığı gün sana haber vereceğiz, 1 ay boyunca Gold'u ücret ödemeden kullanacaksın. O güne kadar bu özellikler herkese açık.\nHediyeni Profilim'de görebilirsin.";
const METIN = {
  gorev: { bas: "1 ay Premium Gold kazandın", text: `Kurucu görevlerinin altısını da bitirdin, ödülün 1 ay Premium Gold. ${GOLD}\n${SON}`,
    tel: "Kurucu görevlerini bitirdin, 1 ay Premium Gold kazandın.", konu: "Kurucu görevlerini bitirdin, hediyen hazır", on: "1 ay Premium Gold senin." },
  eksik: { bas: "Sana 1 ay Premium Gold hediye ediyoruz", text: `Kurucu görevleri sona erdi, senin bir görevin eksik kalmıştı. Olsun, 1 ay Premium Gold yine de bizden. ${GOLD}\n${SON}`,
    tel: "Bir görevin eksik kaldı ama hediyen hazır: 1 ay Premium Gold.", konu: "Sana 1 ay Premium Gold hediye ediyoruz", on: "Bir görevin eksik kalmıştı, sorun değil." },
  ekip: { bas: "Sana 1 ay Premium Gold hediye ediyoruz", text: `Kulis ekibindesin, 1 ay Premium Gold bizden. ${GOLD}\n${SON}`,
    tel: "Kulis ekibine hediye: 1 ay Premium Gold.", konu: "Sana 1 ay Premium Gold hediye ediyoruz", on: "Kulis ekibine bir hediyemiz var." }
};
// kişinin grubu; "" = almaz. k: { yonetici, tam, say, son } son = gerçek son giriş (ms)
function grup(k, simdi) {
  if (k.tam) return "gorev";
  if (k.yonetici) return "ekip";
  return k.say === 5 && k.son > 0 && simdi - k.son <= UC_GUN ? "eksik" : "";
}
module.exports = { grup, METIN, kur: ({ db, FV, admin, onDocumentCreated, logger, gorevHesapla, gorevOdul, banAktif, settingsOf, gizliSon, gercekSon, mailAyari, mailKota, mailGonder, kapatLinki, SITE }) => {
  const liste = async () => {
    const simdi = Date.now(), cf = async b => ((await db.doc("config/" + b).get()).get("uids")) || [];
    const [sahip, yon, mod, ay, gz, us] = await Promise.all([cf("admins"), cf("mods"), cf("moderators"), db.collection("ayrilis").select("tur").get(), gizliSon(), db.collection("users").get()]);
    const Y = new Set([...sahip, ...yon]) /* yönetici iki listede durur, rolesOf ile aynı */, M = new Set(mod), bekle = new Set(ay.docs.filter(d => d.get("tur") === "bekle").map(d => d.id)), l = [], say = { ban: 0, moderator: 0 };
    const bir = async d => {
      const u = d.data(), uid = d.id;
      if (u.guest || u.resmi || u.askida || bekle.has(uid)) return;
      const g = (await db.doc(`users/${uid}/private/gorev`).get()).data() || {}, r = await gorevHesapla(uid, g);
      const k = { yonetici: Y.has(uid), tam: r.tamam, say: Object.values(r.gorevler).filter(Boolean).length, son: gercekSon(uid, u.lastSeen && u.lastSeen.toMillis ? u.lastSeen.toMillis() : 0, gz) }, gr = grup(k, simdi);
      if (!gr) return;
      if (banAktif(await db.doc(`bans/${uid}`).get())) { say.ban++; return; }
      if (M.has(uid) && !Y.has(uid)) say.moderator++;
      l.push({ uid, gr, yon: k.yonetici });
    };
    for (let i = 0; i < us.docs.length; i += 20) await Promise.all(us.docs.slice(i, i + 20).map(bir));
    return { l, say };
  };
  const haber = async x => {
    const t = METIN[x.gr], gRef = db.doc(`users/${x.uid}/private/gorev`);
    return db.runTransaction(async tx => {
      const g = await tx.get(gRef);
      if (g.exists && g.data().odulHaber) return false;
      tx.set(gRef, { odulHaber: Date.now() }, { merge: true });
      tx.set(db.doc(`users/${x.uid}/notifs/kurucu_odul`), { type: "hediye", bas: t.bas, text: t.text, tel: t.tel, go: null, ts: FV.serverTimestamp(), read: false });
      return true;
    });
  };
  const mailAt = async (m, x) => {
    const st = await settingsOf(x.uid);
    if (st.mail === false || st.mailHaber === false) return "kapali";
    const au = await admin.auth().getUser(x.uid).catch(() => null);
    if (!au || !au.email || !au.emailVerified || au.disabled) return "adresYok";
    const dRef = db.doc(`mailDurum/${x.uid}`);
    if (!(await db.runTransaction(async tx => { const d = await tx.get(dRef); if (d.exists && d.data().kurucuOdul) return false; tx.set(dRef, { kurucuOdul: Date.now() }, { merge: true }); return true; }))) return "zaten";
    const geri = () => dRef.set({ kurucuOdul: FV.delete() }, { merge: true });
    if (!(await mailKota("oto"))) { await geri(); return "kota"; }
    const t = METIN[x.gr];
    try {
      await mailGonder(m, au.email, t.konu, t.text, kapatLinki(m, x.uid, "haber"), { etiket: "kurucuOdul", baslik: t.bas, on: t.on, buton: "Hediyeni gör", toplu: true, link: SITE + "?git=ben&src=mail-kurucuOdul",
        alt: "Bu maili Kulis üyesi olduğun için aldın.", kapatYazi: "Bu tür mailleri bir daha gönderme" });
      return "gitti";
    } catch (e) { if (!e.gecersiz) await geri(); return "hata"; }
  };
  const calistir = async is => {
    if (is === "gonder") await db.doc("config/genel").set({ gorevKapali: true }, { merge: true });   // önce kapanır: "sona erdi" yazısı doğru olsun, arada kimse bitirmesin
    const { l, say } = await liste(), s = { ...say, gorev: 0, eksik: 0, ekip: 0, yoneticiToplam: l.filter(x => x.yon).length, yoneticiGorev: l.filter(x => x.yon && x.gr === "gorev").length };
    l.forEach(x => s[x.gr]++);
    if (is !== "gonder") return s;
    const m = await mailAyari(); Object.assign(s, { hediye: 0, bildirim: 0, mail: {} });
    for (const x of l) {
      try {
        if (!(await gorevOdul(x.uid, null, x.gr))) continue;
        s.hediye++;
        if (await haber(x)) s.bildirim++;
        const r = m ? await mailAt(m, x) : "ayarYok"; s.mail[r] = (s.mail[r] || 0) + 1;
      } catch (e) { s.hata = (s.hata || 0) + 1; logger.warn("kurucuOdul", { err: String(e && e.message).slice(0, 160) }); }
    }
    return s;
  };
  return { calistir, ex: { kurucuOdul: onDocumentCreated({ document: "kurucuOdul/{id}", region: "europe-west1", timeoutSeconds: 540, memory: "512MiB", maxInstances: 1 }, async ev => {
    const d = ev.data && ev.data.data(); if (!d || !["say", "gonder"].includes(d.is)) return;
    try { await ev.data.ref.set({ sonuc: await calistir(d.is), bitti: Date.now() }, { merge: true }); }
    catch (e) { await ev.data.ref.set({ hata: String(e && e.message).slice(0, 200), bitti: Date.now() }, { merge: true }); }
  }) } };
} };
