"use strict";
// Kulis Sahne Görevleri (2 Ocak 2027): 10 günlük yedi görev, hepsini bitirene 1 hafta Premium Gold. 10 gün üyeye göre başlar (ekranı ilk açtığı gün), dolunca yenilenir.
// sahneGorev/{uid} (kurallarda yok, sadece sunucu): bas dönemin ilk günü 00:00 (Türkiye, ms), tur kaçıncı dönem, bitti, hafta toplam kazanılan, hikaye bu dönem paylaştı mı,
//   takipBas dönem başında takip ettikleri, tepki/yorum: etkinlik günleri (tetikler yazar, son 40 gün).
// Ödül kendiliğinden premiumBanka'ya yazılır (gun + sahne alanı), en fazla 4 hafta birikir. Panelden ya da kapanıştan Premium hediyesi olan görmez (yönetici görür, ödül almaz).
// Sadece açılış döneminde ve Kurucu görevleri kapandıktan sonra çalışır; config/genel.sahneGorev = false ile tamamen kapanır. Test: tests/sunucu/sahne-gorev.cjs
const G = 864e5, SURE = 10, EN_COK = 4, HEDEF = { itiraf: 5, tepki: 5, yorum: 5, soru: 3, takip: 3 }, ITIRAF_MIN = 20, YORUM_MIN = 10;
const trGun = t => new Date(t + 108e5).toISOString().slice(0, 10), gunBasi = t => Date.parse(trGun(t) + "T00:00:00+03:00");
const ayYaz = t => new Date(t + 108e5).toLocaleDateString("tr-TR", { day: "numeric", month: "long", timeZone: "UTC" });
const ODUL = { bas: "1 hafta Premium Gold kazandın", tel: "Sahne görevlerinin hepsini bitirdin, 1 hafta Premium Gold kazandın.",
  text: (son, dolu) => `Kulis Sahne Görevleri'nin hepsini bitirdin. Premium açıldığı gün sana haber vereceğiz.${dolu ? " Biriken 4 haftanla üst sınıra ulaştın." : ` Yeni görevlerin ${ayYaz(son)} günü başlıyor.`}` };
const DUYURU = { bas: "Kulis Sahne Görevleri başladı", tel: "10 günde bitir, 1 hafta Premium Gold kazan.", text: "10 günün var. Görevlerin hepsini bitirirsen 1 hafta Premium Gold kazanırsın. Görevler Profilim'de, Sahnen bölümünde." };
module.exports = ({ db, FV, admin, onCallK, onDocumentCreated, HttpsError, logger, banAktif, rolesOf, itirafMi }) => {
  const ms = v => v && v.toMillis ? v.toMillis() : +v || 0, gec = d => d && d.exists ? d.data() : {};
  const acik = g => g.acilis === true && g.gorevKapali === true && g.sahneGorev !== false;
  const isaret = async (uid, alan, t) => {
    const r = db.doc(`sahneGorev/${uid}`), g = trGun(t);
    await db.runTransaction(async tx => { const l = gec(await tx.get(r))[alan] || []; if (!l.includes(g)) tx.set(r, { [alan]: [...l, g].sort().slice(-40) }, { merge: true }); });
  };
  // dönem içindeki farklı gün sayısı
  const say = (l, bas) => new Set((l || []).filter(x => { const t = Date.parse(x + "T12:00:00+03:00"); return t >= bas && t < bas + SURE * G; })).size;
  async function durum(uid, s) {
    const [u, gf, seh, tk, posts, anon, hk] = await Promise.all([db.doc(`users/${uid}`).get(), db.doc(`users/${uid}/gizli/foto`).get(), db.doc(`uyeSehir/${uid}`).get(), db.doc(`takip/${uid}`).get(),
      db.collection("posts").where("uid", "==", uid).limit(400).get(), db.collection(`users/${uid}/anon`).limit(150).get(), s.hikaye ? null : db.collection("hikaye").where("uid", "==", uid).get()]);
    const v = gec(u), f = gec(gf), son = s.bas + SURE * G, it = new Set(), so = new Set();
    const bak = p => { const x = p.exists === false ? null : p.data(); if (!x) return; const t = ms(x.ts); if (t < s.bas || t >= son || !itirafMi(x)) return; if (x.cat === "soru" && !x.gs) so.add(trGun(t)); if (String(x.t || "").trim().length >= ITIRAF_MIN) it.add(trGun(t)); };
    posts.docs.forEach(bak); if (!anon.empty) (await db.getAll(...anon.docs.map(a => db.doc("posts/" + a.id)))).forEach(bak);
    const eksik = []; if (!/^preset:y/.test(String(v.av || ""))) eksik.push("avatar"); if (!v.banner && !f.banner) eksik.push("kapak"); if (!gec(seh).il) eksik.push("sehir"); if (!(Array.isArray(v.ilgi) && v.ilgi.length)) eksik.push("ilgi"); if (String(v.bio || "").trim().length < 5) eksik.push("cumle");
    const once = new Set(s.takipBas || []), sayi = { itiraf: it.size, tepki: say(s.tepki, s.bas), yorum: say(s.yorum, s.bas), soru: so.size, takip: (gec(tk).l || []).filter(x => !once.has(x)).length };
    const hikaye = s.hikaye === true || !!(hk && hk.docs.some(d => ms(d.get("ts")) >= s.bas && ms(d.get("ts")) < son));
    const gorevler = { profil: !eksik.length, itiraf: sayi.itiraf >= HEDEF.itiraf, tepki: sayi.tepki >= HEDEF.tepki, yorum: sayi.yorum >= HEDEF.yorum, soru: sayi.soru >= HEDEF.soru, hikaye, takip: sayi.takip >= HEDEF.takip };
    return { gorevler, sayi, eksik, hikaye };
  }
  async function bak(uid) {
    const sRef = db.doc(`sahneGorev/${uid}`), bRef = db.doc(`premiumBanka/${uid}`), simdi = Date.now();
    const [g, b, ban, u, rol] = await Promise.all([db.doc("config/genel").get(), bRef.get(), db.doc(`bans/${uid}`).get(), db.doc(`users/${uid}`).get(), rolesOf(uid)]);
    if (!acik(gec(g)) || banAktif(ban) || !u.exists || u.data().guest || u.data().resmi) return { yok: true };
    const hediyeli = (gec(b).hediye || 0) > 0;
    if (hediyeli && !rol.admin) return { yok: true };
    // dönem yoksa ya da 10 günü dolduysa bugünden yeni dönem
    const takip = gec(await db.doc(`takip/${uid}`).get()).l || [];
    let s = await db.runTransaction(async tx => {
      const d = gec(await tx.get(sRef)); if (d.bas && simdi < d.bas + SURE * G) return d;
      const y = { bas: gunBasi(simdi), tur: (d.tur || 0) + 1, bitti: false, hikaye: false, takipBas: takip };
      tx.set(sRef, y, { merge: true }); return { ...d, ...y };
    });
    const r = await durum(uid, s), tamam = Object.values(r.gorevler).every(Boolean), son = s.bas + SURE * G;
    if (r.hikaye && !s.hikaye) await sRef.set({ hikaye: true }, { merge: true });
    if (tamam && !s.bitti && !hediyeli && (s.hafta || 0) < EN_COK) {
      s = await db.runTransaction(async tx => {
        const d = gec(await tx.get(sRef)), gx = gec(await tx.get(db.doc("config/genel")));
        if (d.bitti || d.tur !== s.tur || (d.hafta || 0) >= EN_COK || !acik(gx)) return d;
        const hafta = (d.hafta || 0) + 1;
        tx.set(bRef, { gun: FV.increment(7), sahne: FV.increment(7), son: "sahne", updatedAt: FV.serverTimestamp() }, { merge: true });
        tx.set(sRef, { bitti: true, hafta, sonOdul: simdi }, { merge: true });
        tx.set(db.doc(`users/${uid}/notifs/sahne_${d.tur}`), { type: "hediye", bas: ODUL.bas, tel: ODUL.tel, text: ODUL.text(son, hafta >= EN_COK), go: { tab: "ben" }, ts: FV.serverTimestamp(), read: false });
        return { ...d, bitti: true, hafta };
      });
    }
    return { gorevler: r.gorevler, sayi: r.sayi, eksik: r.eksik, son, tur: s.tur, bitti: !!s.bitti, hafta: s.hafta || 0, dolu: (s.hafta || 0) >= EN_COK, ekip: hediyeli };
  }
  // tek seferlik duyuru: görevleri görebilecek üyelere. sahneDuyuru/{id} sadece sunucu anahtarıyla yazılır (sahne-duyuru.yml)
  async function duyur(gonder) {
    const g = gec(await db.doc("config/genel").get()); if (!acik(g)) return { kapali: true };
    const [us, bn, ba, ay] = await Promise.all([db.collection("users").select("guest", "resmi", "askida").get(), db.collection("bans").get(), db.collection("premiumBanka").get(), db.collection("ayrilis").select("tur").get()]);
    const at = new Set([...bn.docs.filter(banAktif).map(d => d.id), ...ba.docs.filter(d => (d.get("hediye") || 0) > 0).map(d => d.id), ...ay.docs.filter(d => d.get("tur") === "bekle").map(d => d.id)]);
    const l = us.docs.filter(d => !d.get("guest") && !d.get("resmi") && !d.get("askida") && !at.has(d.id)).map(d => d.id), s = { uye: us.size, aday: l.length, gitti: 0 };
    if (gonder) for (let i = 0; i < l.length; i += 25) await Promise.all(l.slice(i, i + 25).map(u => db.doc(`users/${u}/notifs/sahne_duyuru`).create({ type: "sahne", bas: DUYURU.bas, tel: DUYURU.tel, text: DUYURU.text, go: null, ts: FV.serverTimestamp(), read: false }).then(() => { s.gitti++; }, () => {})));
    return s;
  }
  const guvenli = f => async ev => { try { await f(ev); } catch (e) { logger.warn("sahneGorev", { err: String(e && e.message).slice(0, 160) }); } };
  return { ODUL, DUYURU, bak, duyur, ex: {
    sahneGorev: onCallK("sahneGorev", { enforceAppCheck: false, maxInstances: 10 }, async req => {
      const uid = req.auth && req.auth.uid; if (!uid) throw new HttpsError("unauthenticated", "giris"); return bak(uid); }),
    sahneTepki: onDocumentCreated("posts/{pid}/reactions/{uid}", guvenli(async ev => {
      const p = gec(await db.doc(`posts/${ev.params.pid}`).get()); if (p.uid === ev.params.uid) return;
      if (p.anon && gec(await db.doc(`anonOwners/${ev.params.pid}`).get()).uid === ev.params.uid) return;   // kendi itirafına tepki sayılmaz
      await isaret(ev.params.uid, "tepki", Date.parse(ev.time) || Date.now()); })),
    sahneYorum: onDocumentCreated("posts/{pid}/comments/{cid}", guvenli(async ev => {
      const c = ev.data && ev.data.data(); if (!c || c.adm || Array.from(String(c.t || "").trim()).length < YORUM_MIN) return;
      const uid = c.anon ? gec(await db.doc(`anonCmOwners/${ev.params.cid}`).get()).uid : c.uid; if (uid) await isaret(uid, "yorum", ms(c.ts) || Date.now()); })),
    sahneDuyuru: onDocumentCreated({ document: "sahneDuyuru/{id}", region: "europe-west1", timeoutSeconds: 540, maxInstances: 1 }, async ev => {
      const d = ev.data && ev.data.data(); if (!d || !["say", "gonder"].includes(d.is)) return;
      await ev.data.ref.set(await duyur(d.is === "gonder").then(sonuc => ({ sonuc }), e => ({ hata: String(e && e.message).slice(0, 200) })).then(x => ({ ...x, bitti: Date.now() })), { merge: true }); })
  } };
};
