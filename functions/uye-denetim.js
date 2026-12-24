// Yönetim paneli > Üyeler (24 Aralık 2026): üye başına mesaj sayıları ve gerçek fotoğraf denetimi. İkisi de sadece yöneticilere açık.
// - adminMesajSayilari: {uid: [attığı, gelen, konuştuğu kişi]}. Sadece sayı döner; kiminle yazıştığı ve mesajın içi dönmez.
//   Konuştuğu kişi: iki tarafın da yazdığı sohbetler. Silinip saklanan sohbetler de sayılır, arama kayıtları mesaj sayılmaz.
//   Masraf: mesajlar tek tek okunmaz, sunucuda sayılır. Her sohbetin sayısı onbellek/mesajSay_N içinde durur, sadece değişen sohbet yeniden sayılır;
//   sonuç 10 dakika saklanır (onbellek/uyeMesaj). "onbellek" kurallarda tanımlı değil, yani siteden kimse okuyamaz.
// - adminUyeFoto: perde arkasındaki fotoğraf ve kapak. Bakan yönetici denetim kaydına yazılır (aynı kişiye aynı gün tek satır).
const crypto = require("crypto");
const PARCA = 8, TAZE = 10 * 60e3, SURUM = 1;
module.exports = ({ db, FTS, onCallK, HttpsError, logger, rolesOf, fotoOku, DN }) => {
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
  ex.adminUyeFoto = onCallK("adminUyeFoto", { enforceAppCheck: false, maxInstances: 3, memory: "256MiB" }, async req => {
    const me = await yetki(req), uid = String((req.data && req.data.uid) || "");
    if (!/^[A-Za-z0-9]{10,40}$/.test(uid)) throw new HttpsError("invalid-argument", "uid");
    const f = await fotoOku(uid);
    if (f.av || f.banner) { if (uid !== me) await DN.kayit("fotoBak", { by: me, he: uid, id: `fb_${new Date(Date.now() + 3 * 36e5).toISOString().slice(0, 10)}_${me}_${uid}` }); }
    return f;
  });
  return ex;
};
