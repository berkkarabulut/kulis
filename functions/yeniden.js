// Banlanan kişi yeni hesap açamasın + engelleyenlere haber (27 Aralık 2026). İstek (Berk): "aga başka bir maille açıp gelemesin".
// 1) banIz/{uid}: ban gelince yazılır, kalkınca ya da süresi dolunca silinir. İçinde e-posta ve kimlik bilgisinin özeti, cihaz numaralarının özeti var;
//    açık e-posta, ad ya da numara yok. Süresiz banda en fazla 2 yıl durur (gizlilik metninde yazdığı gibi). Kurallarda kapalı, sadece sunucu okur.
// 2) kayitKontrol: üyeliği olmayan kişi kayda başlarken sorulur. Aynı cihaz ya da aynı e-posta kutusu banlıysa kayıt durur, yarım giriş hesabı silinir.
//    Var olan üyeye hiç dokunmaz. Okuma patlarsa kayıt DURMAZ: masum kişi kapıda kalmasın.
// 3) ilkGiris: yeni üyenin ilk girişinde ad+soyad+doğum tarihi banlı biriyle aynıysa ekibe düşer. Otomatik ceza yok.
//    IP adresine bilerek bakılmaz: gizlilik metninde erişim kayıtlarına sadece yasal talepte bakıldığı yazıyor.
// 4) engelHaber: süresiz banda, son 30 günde onu engelleyenlere kim olduğu yazmayan tek bildirim. Şikâyet edene gitmez, ona sonuç bildirimi zaten gidiyor.
const crypto = require("crypto");
const G = 864e5, CIHAZ_GUN = 90, SAKLA_GUN = 730, ENGEL_GUN = 30;
const HABER = "Merhaba, daha önce engellediğiniz bir üyeyi Kulis'ten uzaklaştırdık. O hesap bir daha karşınıza çıkmayacak.\n\nKulis Destek Ekibi";
const oz = s => crypto.createHash("sha256").update("kulis-iz:" + s).digest("hex");
const ms = v => v && v.toMillis ? v.toMillis() : (typeof v === "number" ? v : 0);
// aynı posta kutusunun farklı yazımları tek adres sayılır: "+etiket" her yerde, nokta sadece Gmail'de
function epostaSade(e) {
  const m = String(e || "").trim().toLowerCase().match(/^([^@\s]+)@([^@\s]+)$/); if (!m) return "";
  const alan = m[2] === "googlemail.com" ? "gmail.com" : m[2];
  let ad = m[1].replace(/\+.*$/, ""); if (alan === "gmail.com") ad = ad.replace(/\./g, "");
  return ad ? ad + "@" + alan : "";
}
function kisiSade(i) {
  const s = x => String(x || "").toLocaleLowerCase("tr").replace(/[^a-zçğıöşü]/g, ""), b = (i && i.b) || {}, ad = s(i && i.ad), soy = s(i && i.soyad);
  return ad.length > 1 && soy.length > 1 && +b.d && +b.m && +b.y ? `${ad}|${soy}|${+b.d}.${+b.m}.${+b.y}` : "";
}
const noMu = n => typeof n === "string" && /^[a-f0-9]{32}$/.test(n);
module.exports = ({ db, admin, FV, FTS, logger, adminBildir }) => {
  const aktif = d => { const u = ms(d.get("until")), s = ms(d.get("sil")); return (!u || u > Date.now()) && s > Date.now(); };
  const bul = async (alan, op, deger, haric) => deger ? (await db.collection("banIz").where(alan, op, deger).limit(20).get()).docs.filter(d => d.id !== haric && aktif(d)) : [];
  const ad = async uid => { const b = await db.doc(`bans/${uid}`).get().catch(() => null); return (b && b.exists && b.get("n")) || "banlı bir üye"; };

  async function izYaz(uid, until) {
    const [au, inf, ck] = await Promise.all([admin.auth().getUser(uid).catch(() => null), db.doc(`users/${uid}/private/info`).get(), db.doc(`cihazKim/${uid}`).get()]);
    const e = epostaSade((au && au.email) || (inf.exists && inf.get("email"))), k = kisiSade(inf.data()), l = (ck.exists && ck.get("l")) || {};
    const cihaz = Object.keys(l).filter(h => Date.now() - ms(l[h]) < CIHAZ_GUN * G).sort((a, b) => ms(l[b]) - ms(l[a])).slice(0, 10);
    const u = ms(until);
    await db.doc(`banIz/${uid}`).set({ eposta: e ? oz("e:" + e) : null, kisi: k ? oz("k:" + k) : null, cihaz, until: u ? FTS.fromMillis(u) : null, sil: FTS.fromMillis(u || Date.now() + SAKLA_GUN * G), ts: FV.serverTimestamp() });
  }
  const izSil = uid => db.doc(`banIz/${uid}`).delete();
  async function izTemizle() { const q = await db.collection("banIz").where("sil", "<=", FTS.now()).limit(100).get(); await Promise.all(q.docs.map(d => d.ref.delete())); return q.size; }

  // dönen: {} ya da {engel:"cihaz"|"eposta"}
  async function kontrol(auth, no) {
    const uid = auth.uid;
    if ((await db.doc(`users/${uid}`).get()).exists) return {};
    const e = epostaSade(auth.token.email);
    const [c, p] = await Promise.all([bul("cihaz", "array-contains", noMu(no) ? oz("c:" + no) : "", uid), bul("eposta", "==", e ? oz("e:" + e) : "", uid)]);
    if (!c.length && !p.length) return {};
    await admin.auth().deleteUser(uid).catch(x => logger.warn("yeniden-sil", { err: String(x && x.message) })); // profili yok; "profilin yarım kaldı" maili gitmesin
    logger.info("yeniden-engel", { tur: c.length ? "cihaz" : "eposta" });
    return { engel: c.length ? "cihaz" : "eposta" };
  }

  async function ilkGiris(uid, no) {
    const ref = db.doc(`cihazKim/${uid}`), var1 = (await ref.get()).exists;
    if (noMu(no)) await ref.set({ l: { [oz("c:" + no)]: Date.now() } }, { merge: true }); else if (!var1) await ref.set({ l: {} });
    if (var1) return;
    const [u, inf, au] = await Promise.all([db.doc(`users/${uid}`).get(), db.doc(`users/${uid}/private/info`).get(), admin.auth().getUser(uid).catch(() => null)]);
    if (!u.exists || Date.now() - ms(u.get("createdAt")) > G) return; // eski üye: bu kayıt yeni başladı, bakma
    const k = kisiSade(inf.data()), e = epostaSade(au && au.email), neden = [], gor = new Set();
    const ekle = async (l, yaz) => { for (const d of l) { if (gor.has(d.id)) continue; gor.add(d.id); neden.push(yaz(await ad(d.id))); } };
    await ekle(await bul("cihaz", "array-contains", noMu(no) ? oz("c:" + no) : "", uid), n => `Banlı ${n} ile aynı telefondan ya da bilgisayardan girdi.`);
    await ekle(await bul("eposta", "==", e ? oz("e:" + e) : "", uid), n => `E-postası banlı ${n} ile aynı kutuya gidiyor.`);
    await ekle(await bul("kisi", "==", k ? oz("k:" + k) : "", uid), n => `Adı, soyadı ve doğum tarihi banlı ${n} ile aynı.`);
    if (!neden.length) return;
    try {
      await db.doc(`reports/yeniden_${uid}`).create({ key: "u:" + uid, target: uid, ekip: true, yeniden: true, konu: "Yeni hesap", reason: "Banlı bir üyeye benziyor", detay: neden.slice(0, 4).join(" ").slice(0, 500), preview: null, status: "bekliyor", ts: FV.serverTimestamp() });
    } catch (x) { if (x && x.code === 6) return; throw x; }
    await adminBildir("sikayet", `Yeni üye ${u.get("n") || "?"}, banlı birine benziyor. Bir bak.`);
  }

  async function engelHaber(uid) {
    const [en, sik] = await Promise.all([db.collection(`users/${uid}/engelleyen`).where("ts", ">=", FTS.fromMillis(Date.now() - ENGEL_GUN * G)).get(), db.collection("reports").where("target", "==", uid).get()]);
    // açık şikâyeti olan ya da "uzaklaştırıldı" sonucunu almış kişi haberi oradan alır
    const sikayetci = new Set(sik.docs.filter(d => d.get("by") && !["yoksayildi", "kapandi", "kaldirildi", "uyarildi"].includes(d.get("status"))).map(d => d.get("by")));
    let n = 0;
    for (const d of en.docs) {
      if (sikayetci.has(d.id)) continue;
      const [u, b] = await Promise.all([db.doc(`users/${d.id}`).get(), db.doc(`bans/${d.id}`).get()]);
      if (!u.exists || u.get("askida") || (b.exists && (!b.get("until") || ms(b.get("until")) > Date.now()))) continue;
      // kimlik özetten: aynı kişi için ikinci kez yazılmaz, belge adından kim olduğu anlaşılmaz
      try { await db.doc(`users/${d.id}/notifs/eb_${oz("eb:" + d.id + ":" + uid + ":" + ms(d.get("ts"))).slice(0, 24)}`).create({ type: "engelban", bas: "Kulis Destek Ekibi", text: HABER, go: null, ts: FV.serverTimestamp(), read: false }); n++; }
      catch (x) { if (!(x && x.code === 6)) logger.warn("engelHaber", { err: String(x && x.message) }); }
    }
    logger.info("engelHaber", { n });
    return n;
  }
  return { izYaz, izSil, izTemizle, kontrol, ilkGiris, engelHaber, epostaSade, kisiSade };
};
