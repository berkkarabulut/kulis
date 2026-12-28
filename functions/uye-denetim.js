// Yönetim paneli > Üyeler (24 Aralık 2026): üye başına mesaj sayıları ve gerçek fotoğraf denetimi. İkisi de sadece yöneticilere açık.
// - adminMesajSayilari: {uid: [attığı, gelen, konuştuğu kişi]}. Sadece sayı döner; kiminle yazıştığı ve mesajın içi dönmez.
//   Konuştuğu kişi: iki tarafın da yazdığı sohbetler. Silinip saklanan sohbetler de sayılır, arama kayıtları mesaj sayılmaz.
//   Masraf: mesajlar tek tek okunmaz, sunucuda sayılır. Her sohbetin sayısı onbellek/mesajSay_N içinde durur, sadece değişen sohbet yeniden sayılır;
//   sonuç 10 dakika saklanır (onbellek/uyeMesaj). "onbellek" kurallarda tanımlı değil, yani siteden kimse okuyamaz.
// - adminKaynakKalan (25 Aralık 2026): {uid: [geldiği link, üye olduğu günden sonra kaç farklı gün girdi, en son kaçıncı gün girdi]}. "Reklamdan gelen kalıyor mu" ekranı için.
//   Hesap kaydından sadece link kodu okunur, ad ve e-posta okunmaz. Giriş günleri users/{uid}/private/gorev.gunler (Türkiye günü). Sonuç 10 dakika saklanır.
// - adminKarsilik (25 Aralık 2026): beğeniler ve mesaj istekleri karşılık buluyor mu. SADECE toplam sayı döner (son 7 ve 30 gün, gönderenin cinsiyetine göre);
//   kimin kimi beğendiği, kimin kimi cevapsız bıraktığı ya da reddettiği dönmez. Masraf düşük kalsın diye sonuç 3 saat saklanır. Anonim itirafa gelen beğeniler sayılmaz.
// - adminUyeFoto: perde arkasındaki fotoğraf ve kapak. Bakan yönetici denetim kaydına yazılır (aynı kişiye aynı gün tek satır).
// - adminUyeFotolar (28 Aralık 2026): üye listesinde görünen satırların gerçek profil fotoğrafı (kapak yok), bir istekte en fazla 24 üye.
//   Görülen üyeler denetim kaydına yazılır (yönetici başına günde tek satır, fotoListe). Kayıt yazılamazsa fotoğraf dönmez.
const crypto = require("crypto");
const PARCA = 8, TAZE = 10 * 60e3, SURUM = 1;
module.exports = ({ db, FTS, onCallK, HttpsError, logger, rolesOf, fotoOku, DN, gizliSon = async () => ({}) }) => {
  const ex = {}, ms = v => v && v.toMillis ? v.toMillis() : (typeof v === "number" ? v : 0);
  const parcaNo = id => crypto.createHash("md5").update(id).digest()[0] % PARCA;
  const ref = i => db.doc("onbellek/mesajSay_" + i), sonRef = db.doc("onbellek/uyeMesaj");
  async function yetki(req) {
    const me = req.auth && req.auth.uid;
    if (!me) throw new HttpsError("unauthenticated", "giris");
    if (!(await rolesOf(me)).admin) throw new HttpsError("permission-denied", "yetki");
    return me;
  }
  // bir sohbette iki kişinin yazdığı mesaj sayısı
  async function say(kol, uyeler) {
    return Promise.all(uyeler.map(async u => {
      const q = kol.where("uid", "==", u);
      const [h, c] = await Promise.all([q.count().get(), q.where("kind", "==", "call").count().get()]);
      return Math.max(0, h.data().count - c.data().count);
    }));
  }
  let suren = null;
  async function hesapla() {
    const [sohbet, arsiv, eski] = await Promise.all([
      db.collection("chats").select("members", "n", "lastAt", "msgAt").get(),
      db.collection("sohbetArsiv").select("members", "mesaj").get(),
      db.getAll(...Array.from({ length: PARCA }, (_, i) => ref(i)))]);
    const once = {}; eski.forEach(d => { if (d.exists && d.get("s") === SURUM) { try { Object.assign(once, JSON.parse(d.get("j"))); } catch (e) { /* baştan sayılır */ } } });
    const isler = [], yeni = {};
    const ekle = (id, d, damga, kol) => {
      const m = d.get("members"); if (!Array.isArray(m) || m.length !== 2 || m.some(u => typeof u !== "string" || !u)) return;
      const e = once[id];
      if (e && e[0] === damga) { yeni[id] = e; return; }
      isler.push(async () => { yeni[id] = [damga, m[0], m[1], ...(await say(kol, m))]; });
    };
    sohbet.docs.forEach(d => ekle("s" + d.id, d, `${d.get("n") || 0}_${ms(d.get("lastAt"))}`, d.ref.collection("messages")));
    // taşınması bitmemiş arşiv (mesaj alanı yok) bir sonraki hesapta sayılır
    arsiv.docs.forEach(d => { if (d.get("mesaj") != null) ekle("a" + d.id, d, String(d.get("mesaj")), d.ref.collection("m")); });
    for (let i = 0; i < isler.length; i += 40) await Promise.all(isler.slice(i, i + 40).map(f => f()));
    const at = {}, ge = {}, ki = {}, art = (o, u, n) => { o[u] = (o[u] || 0) + n; };
    Object.values(yeni).forEach(([, a, b, x, y]) => {
      art(at, a, x); art(ge, b, x); art(at, b, y); art(ge, a, y);
      if (x && y) { (ki[a] || (ki[a] = new Set())).add(b); (ki[b] || (ki[b] = new Set())).add(a); }
    });
    const sonuc = {}; new Set([...Object.keys(at), ...Object.keys(ge)]).forEach(u => { const v = [at[u] || 0, ge[u] || 0, ki[u] ? ki[u].size : 0]; if (v[0] || v[1]) sonuc[u] = v; });
    const p = Array.from({ length: PARCA }, () => ({})); Object.entries(yeni).forEach(([id, v]) => { p[parcaNo(id)][id] = v; });
    // önbellek yazılamazsa (ör. çok büyürse) sayı yine döner, bir dahaki sefere baştan sayılır
    const degisti = isler.length || Object.keys(once).length !== Object.keys(yeni).length;
    await Promise.all([...(degisti ? p.map((o, i) => ref(i).set({ s: SURUM, j: JSON.stringify(o) })) : []), sonRef.set({ s: SURUM, ts: Date.now(), j: JSON.stringify(sonuc) })])
      .catch(e => logger.warn("uyeMesaj-onbellek", String(e && e.message).slice(0, 160)));
    logger.info("adminMesajSayilari", { sohbet: sohbet.size, arsiv: arsiv.size, sayilan: isler.length });
    return sonuc;
  }
  ex.adminMesajSayilari = onCallK("adminMesajSayilari", { enforceAppCheck: false, maxInstances: 1, timeoutSeconds: 300, memory: "512MiB" }, async req => {
    await yetki(req);
    const d = await sonRef.get();
    if (d.exists && d.get("s") === SURUM && Date.now() - d.get("ts") < TAZE) { try { return { say: JSON.parse(d.get("j")) }; } catch (e) { /* yeniden hesapla */ } }
    if (!suren) suren = hesapla().finally(() => { suren = null; }); // aynı anda açan iki yönetici aynı hesabı bekler
    return { say: await suren };
  });
  const kaynakRef = db.doc("onbellek/kaynakKalan"), KOD = /^(b([1-9]|1[0-2])|tt[1-6]|fb[1-3]|ig|r([1-9]|1[0-9]|20))$/, trGun = t => new Date(t + 3 * 36e5).toISOString().slice(0, 10);
  ex.adminKaynakKalan = onCallK("adminKaynakKalan", { enforceAppCheck: false, maxInstances: 1, timeoutSeconds: 120, memory: "512MiB" }, async req => {
    await yetki(req);
    const o = await kaynakRef.get();
    if (o.exists && o.get("s") === SURUM && Date.now() - o.get("ts") < TAZE) { try { return { uye: JSON.parse(o.get("j")) }; } catch (e) { /* yeniden hesapla */ } }
    const us = (await db.collection("users").select("createdAt", "guest").get()).docs.filter(d => !d.get("guest") && ms(d.get("createdAt"))), uye = {};
    for (let i = 0; i < us.length; i += 150) {
      const l = us.slice(i, i + 150), [bilgi, gorev] = await Promise.all([db.getAll(...l.map(u => db.doc(`users/${u.id}/private/info`)), { fieldMask: ["k"] }), db.getAll(...l.map(u => db.doc(`users/${u.id}/private/gorev`)), { fieldMask: ["gunler"] })]);
      l.forEach((u, j) => {
        const ilk = trGun(ms(u.get("createdAt"))), k = bilgi[j].exists ? bilgi[j].get("k") : "", g = gorev[j].exists && Array.isArray(gorev[j].get("gunler")) ? [...new Set(gorev[j].get("gunler"))].filter(x => /^\d{4}-\d\d-\d\d$/.test(x) && x > ilk).sort() : [];
        uye[u.id] = [typeof k === "string" && KOD.test(k) ? k : "", g.length, g.length ? Math.round((Date.parse(g[g.length - 1]) - Date.parse(ilk)) / 864e5) : 0];
      });
    }
    await kaynakRef.set({ s: SURUM, ts: Date.now(), j: JSON.stringify(uye) }).catch(e => logger.warn("kaynakKalan-onbellek", String(e && e.message).slice(0, 160)));
    return { uye };
  });
  const karRef = db.doc("onbellek/karsilik"), KAR_TAZE = 3 * 36e5, G = 864e5;
  let karSuren = null;
  async function karsilik() {
    const simdi = Date.now(), bas = FTS.fromMillis(simdi - 30 * G);
    const [us, ekA, ekM, begeni, sohbet, arsiv, red] = await Promise.all([
      db.collection("users").select("g", "lastSeen", "guest", "resmi").get(), db.doc("config/admins").get(), db.doc("config/mods").get(),
      db.collection("likes").where("ts", ">=", bas).select("from", "to", "ts").get(),
      db.collection("chats").select("members", "status", "match", "reqBy").get(),
      db.collection("sohbetArsiv").select("members", "cid", "match", "reqBy").get(),
      db.collection("eslesBitis").where("ts", ">=", bas).select("kim", "by", "ts").get()]);
    const gz = await gizliSon(), ekip = new Set([ekA, ekM].flatMap(d => (d.exists && d.get("uids")) || [])), U = new Map();
    us.docs.forEach(d => { if (!d.get("guest") && !d.get("resmi") && !ekip.has(d.id)) U.set(d.id, { g: d.get("g"), son: Math.max(ms(d.get("lastSeen")), gz[d.id] || 0) }); });
    const bos = () => ({ begeni: { n: 0, var: 0, girdi: 0, girmedi: 0 }, istek: { n: 0, var: 0, red: 0, girdi: 0, girmedi: 0 } }), donem = () => ({ Kadın: bos(), Erkek: bos(), diger: bos() }), o = { hafta: donem(), ay: donem() };
    const ekle = (tur, kim, t, alan) => { const g = U.get(kim).g; for (const [d, gun] of [["hafta", 7], ["ay", 30]]) if (simdi - t < gun * G) { const x = o[d][g === "Kadın" || g === "Erkek" ? g : "diger"][tur]; x.n++; x[alan]++; } };
    // alan kişi beğeniden ya da istekten sonra siteye girdi mi (son görülmesini kapatanın saati gizliSon'dan gelir)
    const bekle = (kime, t) => U.get(kime).son > t + 6e4 ? "girdi" : "girmedi";
    const cift = (x, y) => (x < y ? x + "_" + y : y + "_" + x), esles = new Set(), yon = new Set(begeni.docs.map(d => d.get("from") + ">" + d.get("to")));
    sohbet.docs.forEach(d => { if (d.get("match") === true) esles.add(d.id); });
    begeni.docs.forEach(d => { const a = d.get("from"), b = d.get("to"), t = ms(d.get("ts")); if (!U.has(a) || !U.has(b) || a === b) return; ekle("begeni", a, t, yon.has(b + ">" + a) || esles.has(cift(a, b)) ? "var" : bekle(b, t)); });
    const istek = d => { const m = d.get("members") || [], a = d.get("reqBy"), b = m.find(x => x !== a); return d.get("match") !== true && m.length === 2 && m.includes(a) && U.has(a) && U.has(b) ? [a, b] : null; };
    sohbet.docs.forEach(d => { const i = istek(d); if (!i) return; const t = d.createTime.toMillis(); ekle("istek", i[0], t, d.get("status") === "open" ? "var" : bekle(i[1], t)); });
    // kabul edilip sonra silinen sohbetlerin açılış anı bilinmez: silindiği an (kopyanın yazıldığı an) kullanılır
    arsiv.docs.forEach(d => { const i = istek(d); if (i) ekle("istek", i[0], d.createTime.toMillis(), "var"); });
    red.docs.forEach(d => { const a = d.get("kim"), b = d.get("by"); if (a && b && U.has(a) && U.has(b)) ekle("istek", a, ms(d.get("ts")), "red"); });
    return { ...o, at: simdi };
  }
  ex.adminKarsilik = onCallK("adminKarsilik", { enforceAppCheck: false, maxInstances: 1, timeoutSeconds: 120, memory: "512MiB" }, async req => {
    await yetki(req);
    const d = await karRef.get();
    if (d.exists && d.get("s") === SURUM && Date.now() - d.get("ts") < KAR_TAZE) { try { return JSON.parse(d.get("j")); } catch (e) { /* yeniden hesapla */ } }
    if (!karSuren) karSuren = karsilik().then(async r => { await karRef.set({ s: SURUM, ts: r.at, j: JSON.stringify(r) }).catch(e => logger.warn("karsilik-onbellek", String(e && e.message).slice(0, 160))); return r; }).finally(() => { karSuren = null; });
    return karSuren;
  });
  ex.adminUyeFoto = onCallK("adminUyeFoto", { enforceAppCheck: false, maxInstances: 3, memory: "256MiB" }, async req => {
    const me = await yetki(req), uid = String((req.data && req.data.uid) || "");
    if (!/^[A-Za-z0-9]{10,40}$/.test(uid)) throw new HttpsError("invalid-argument", "uid");
    const f = await fotoOku(uid);
    if (f.av || f.banner) { if (uid !== me) await DN.kayit("fotoBak", { by: me, he: uid, id: `fb_${new Date(Date.now() + 3 * 36e5).toISOString().slice(0, 10)}_${me}_${uid}` }); }
    return f;
  });
  ex.adminUyeFotolar = onCallK("adminUyeFotolar", { enforceAppCheck: false, maxInstances: 3, memory: "512MiB" }, async req => {
    const me = await yetki(req), g = req.data && req.data.uids;
    if (!Array.isArray(g) || !g.length || g.length > 24 || g.some(u => typeof u !== "string" || !/^[A-Za-z0-9]{10,40}$/.test(u))) throw new HttpsError("invalid-argument", "uids");
    const l = [...new Set(g)], f = {};
    (await Promise.all(l.map(u => fotoOku(u, ["av"])))).forEach((x, i) => { if (x.av) f[l[i]] = x.av; });
    const gorulen = Object.keys(f).filter(u => u !== me);
    if (gorulen.length) await DN.listeBak(me, gorulen);
    return { f };
  });
  return ex;
};
