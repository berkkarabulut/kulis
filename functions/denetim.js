// Denetim merkezi (23 Aralık 2026): yönetim panelindeki "Denetim kaydı" ve "Canlı" sekmelerinin sunucu tarafı.
// - Canlı akış: Realtime Database denetim/akis/{id} = { t: tür, k: olay, u: üye, x: kısa ek, ts }. 7 gün durur.
//   Hata satırında ayrıca c: telefon türü, v: site sürümü. Giriş hatasında (m_gHata, m_aHata, m_kodHata) x: hatanın temizlenmiş sebebi.
// - Denetim kaydı: Firestore denetim/{id} = { k: işlem, by, byN, he, heN, d: [{a, v}], ts, sil }. 90 gün durur.
// İkisini de sadece yöneticiler okur (moderatörler okumaz), sadece sunucu yazar.
// GİZLİLİK KURALLARI (değiştirme):
//  1) Mesajın içeriği ve kiminle yazışıldığı hiçbir yere yazılmaz.
//  2) Anonim itiraf ve yorumun yazarı yazılmaz; yazarı dolaylı belli edecek olaylar (anonim yazarın kendi yazısını silmesi,
//     askıya alınan hesabın anonimlerinin saklanması) hiç kaydedilmez: aynı saniyedeki "hesabını askıya aldı" satırıyla eşleşirdi.
//  3) Üyenin kendi sildiği yazının metni saklanmaz; metin sadece ekip sildiyse durur.
// Kayıt yazılamazsa asıl iş durmaz: bütün yazmalar hatayı yutar ve süreyle sınırlıdır.
const { onDocumentCreatedWithAuthContext, onDocumentDeletedWithAuthContext, onDocumentUpdatedWithAuthContext, onDocumentWrittenWithAuthContext, onDocumentCreated } = require("firebase-functions/v2/firestore");
module.exports = ({ db, FV, FTS, logger, RTDB_URL }) => {
  const telefonTuru = require("./telefon-turu");
  const AKIS_GUN = 7, KAYIT_GUN = 90, G = 864e5;
  const EMU = process.env.FUNCTIONS_EMULATOR === "true";
  const rt = () => (EMU && !process.env.FIREBASE_DATABASE_EMULATOR_HOST) ? null : require("firebase-admin/database").getDatabaseWithUrl(RTDB_URL);
  const kisa = (s, n) => { const h = Array.from(String(s == null ? "" : s).replace(/\s+/g, " ").trim()); return h.slice(0, n).join("") + (h.length > n ? "…" : ""); };
  const uidMi = u => typeof u === "string" && /^[A-Za-z0-9]{10,64}$/.test(u);
  const sinirli = (p, ms) => Promise.race([p, new Promise(r => setTimeout(r, ms))]);
  // üye adı: kayıtta ad da durur ki hesap silinince satır anlaşılır kalsın
  const adOf = async u => { if (!uidMi(u)) return ""; const d = await db.doc(`users/${u}`).get().catch(() => null); return d && d.exists ? kisa(d.data().n, 30) : ""; };
  // {sahip/yönetici/moderatör} mi: sadece "metin saklansın mı" ve "kim sildi" kararı için
  const ekipMi = async u => { if (!uidMi(u)) return false; const l = await Promise.all(["admins", "mods", "moderators"].map(k => db.doc("config/" + k).get().catch(() => null))); return l.some(d => d && d.exists && (d.data().uids || []).includes(u)); };

  async function canli(t, k, u, x, ek) {
    try {
      const r = rt(); if (!r) return;
      const o = { t, k, ts: { ".sv": "timestamp" } };
      if (uidMi(u)) o.u = u;
      if (x) o.x = kisa(x, 80);
      if (ek) for (const a of ["c", "v"]) if (ek[a]) o[a] = ek[a];
      await sinirli(r.ref("denetim/akis").push().set(o), 5000);
    } catch (e) { logger.warn("denetim-canli", { k, err: String(e && e.message).slice(0, 160) }); }
  }
  // o: { by, byN, he, heN, d: [[başlık, değer]], id: olay kimliği (aynı olay iki kez gelirse tek satır) }
  async function kayit(k, o) {
    o = o || {};
    try {
      const v = { k, ts: FV.serverTimestamp(), sil: FTS.fromMillis(Date.now() + KAYIT_GUN * G), d: (o.d || []).filter(x => x && x[1] !== "" && x[1] != null).map(([a, b]) => ({ a: kisa(a, 40), v: kisa(b, 500) })).slice(0, 8) };
      if (uidMi(o.by)) { v.by = o.by; v.byN = o.byN || await adOf(o.by); }
      if (uidMi(o.he)) { v.he = o.he; v.heN = o.heN || await adOf(o.he); }
      const c = db.collection("denetim"), ref = o.id ? c.doc(String(o.id).replace(/[^A-Za-z0-9_-]/g, "").slice(0, 80) || c.doc().id) : c.doc();
      await sinirli(ref.create(v).catch(e => { if (!/ALREADY_EXISTS|already exists/i.test(String(e && (e.code + " " + e.message)))) throw e; }), 8000);
    } catch (e) { logger.warn("denetim-kayit", { k, err: String(e && e.message).slice(0, 160) }); }
  }
  // Üye listesinde görülen gerçek fotoğraflar (28 Aralık 2026): yönetici başına günde tek satır, kimlerin göründüğü uy listesinde.
  // Diğer kayıtların aksine hata yutulmaz: üyeye "bakışlar kayda geçer" sözü var, kayıt yazılamazsa fotoğraf da verilmez.
  async function listeBak(by, uidler) {
    const ref = db.collection("denetim").doc(`fl_${new Date(Date.now() + 3 * 36e5).toISOString().slice(0, 10)}_${by}`), byN = await adOf(by);
    await db.runTransaction(async t => {
      const o = await t.get(ref), uy = [...new Set([...((o.exists && o.get("uy")) || []), ...uidler])];
      t.set(ref, { k: "fotoListe", by, byN, uy, d: [{ a: "Fotoğrafı görünen üye", v: String(uy.length) }], ts: FV.serverTimestamp(), sil: FTS.fromMillis(Date.now() + KAYIT_GUN * G) });
    });
  }
  // Silen / değiştiren kişi. Üretimde authId giriş yapan üyenin kimliğidir; sunucunun yaptığı işlerde hizmet hesabı adresi gelir (null döner).
  // Emülatör gerçek kimlik vermediği için testte _testKim/kim belgesine bakılır.
  const kimOf = async ev => {
    if (EMU) { const d = await db.doc("_testKim/kim").get().catch(() => null); const u = d && d.exists ? d.data().u : null; return uidMi(u) ? u : null; }
    const a = ev && ev.authId; return uidMi(a) ? a : null;
  };
  const zMs = v => v && v.toMillis ? v.toMillis() : (typeof v === "number" ? v : 0);
  const taze = v => { const t = zMs(v); return !t || Date.now() - t < 5 * 60e3; };
  const eid = ev => "e_" + String(ev && ev.id || "");
  const ex = {};

  // ---- İtiraf ----
  ex.dnItiraf = onDocumentCreated("posts/{pid}", async ev => {
    const p = ev.data && ev.data.data(); if (!p || !taze(p.ts)) return; // askıdan dönen eski yazılar yeni sayılmaz
    if (p.anon) return canli("itiraf", "anonItiraf");
    await canli("itiraf", p.cat === "soru" ? "soruCevap" : p.cat === "selfie" ? "selfie" : "itiraf", p.uid);
  });
  ex.dnItirafSil = onDocumentDeletedWithAuthContext("posts/{pid}", async ev => {
    const p = ev.data && ev.data.data(), kim = await kimOf(ev); if (!p || !kim) return; // sunucunun taşıdığı/sildiği yazı kaydedilmez
    if (p.anon) {
      if (!(await ekipMi(kim))) return;
      const o = await db.doc(`anonOwners/${ev.params.pid}`).get().catch(() => null);
      if (!o || !o.exists || o.data().uid === kim) return; // ekip üyesi kendi anonim itirafını sildi (ya da emin değiliz)
      await kayit("itirafSil", { by: kim, id: eid(ev), d: [["Yazan", "Anonim"], ["Metin", p.t], ["Yazıldığı an", tarih(p.ts)]] });
      return canli("denetim", "itirafSil", kim);
    }
    if (kim === p.uid) { await kayit("itirafSilK", { by: kim, id: eid(ev), d: [["Yazıldığı an", tarih(p.ts)]] }); return canli("itiraf", "itirafSilK", kim); }
    await kayit("itirafSil", { by: kim, he: p.uid, heN: kisa(p.a && p.a.n, 30), id: eid(ev), d: [["Metin", p.t], ["Yazıldığı an", tarih(p.ts)]] });
    await canli("denetim", "itirafSil", kim);
  });
  // ---- Yorum ----
  ex.dnYorumSil = onDocumentDeletedWithAuthContext("posts/{pid}/comments/{cid}", async ev => {
    const c = ev.data && ev.data.data(), kim = await kimOf(ev); if (!c || !kim) return;
    const ekip = await ekipMi(kim);
    if (c.anon) {
      const o = await db.doc(`anonCmOwners/${ev.params.cid}`).get().catch(() => null);
      if (!o || !o.exists || o.data().uid === kim) return; // kendi anonim yorumunu sildi
    } else if (kim === c.uid) { await kayit("yorumSilK", { by: kim, id: eid(ev) }); return canli("itiraf", "yorumSilK", kim); }
    // itirafın sahibi kendi itirafının altındaki yorumu silmiş olabilir; itiraf anonimse silenin adı yazarı ele verir, yazılmaz
    const p = await db.doc(`posts/${ev.params.pid}`).get().catch(() => null), pd = p && p.exists ? p.data() : null;
    let sahip = pd ? pd.uid : null, gizli = !pd;
    if (!pd || pd.anon) { const o = await db.doc(`anonOwners/${ev.params.pid}`).get().catch(() => null); sahip = o && o.exists ? o.data().uid : null; gizli = pd ? sahip === kim || !ekip : !!sahip && sahip === kim; if (!pd && !ekip) return; }
    const he = c.anon ? null : c.uid, yazan = c.anon ? [["Yazan", "Anonim"]] : [];
    if (gizli) return kayit("yorumSilS", { he, id: eid(ev), d: [["Silen", "İtirafın anonim sahibi"], ...yazan] });
    if (sahip === kim && !ekip) { await kayit("yorumSilS", { by: kim, he, id: eid(ev), d: [["Silen", "İtirafın sahibi"], ...yazan] }); return canli("itiraf", "yorumSilS", kim); }
    await kayit("yorumSil", { by: kim, he, id: eid(ev), d: [...yazan, ["Metin", c.t], ["Yazıldığı an", tarih(c.ts)]] });
    await canli("denetim", "yorumSil", kim);
  });
  ex.dnTepki = onDocumentCreated("posts/{pid}/reactions/{uid}", ev => canli("itiraf", "tepki", ev.params.uid));
  ex.dnBegeni = onDocumentCreated("likes/{lid}", ev => { const l = ev.data && ev.data.data(); return l && l.from ? canli("esles", "begeni", l.from) : null; });
  ex.dnArama = onDocumentCreated("calls/{id}", ev => { const c = ev.data && ev.data.data(); return c ? canli("sohbet", c.type === "video" ? "goruntulu" : "sesli", c.from) : null; });
  // Hata: panelden silinse de telefon türü ve site sürümü burada kalır, sebebi sonradan bulunabilsin (27 Aralık 2026). Telefonun modeli ve hatanın metni yazılmaz.
  // İkisi de üyenin cihazından gelir: tür sabit kelimelerden seçilir, sürümde sadece harf ve rakam kalır.
  ex.dnHata = onDocumentCreated("errors/{eid}", ev => { const h = ev.data && ev.data.data(); return h ? canli("sorun", "hata", h.uid, h.where, { c: telefonTuru(h.ua), v: typeof h.v === "string" ? h.v.replace(/[^\w.-]/g, "").slice(0, 20) : "" }) : null; });
  // ---- Ekibin sildiği sohbet mesajı: içeriği ve kiminle konuşulduğu yazılmaz ----
  ex.dnMesajSil = onDocumentUpdatedWithAuthContext("chats/{cid}/messages/{mid}", async ev => {
    const b = ev.data.before.data() || {}, a = ev.data.after.data() || {}; if (b.mod === true || a.mod !== true) return;
    const kim = await kimOf(ev); if (!kim) return; // sunucu üstünden (icerikKaldir) silinen orada, sebebiyle kaydedilir
    await kayit("mesajSil", { by: kim, he: a.uid, id: eid(ev), d: [["Nerede", "Şikâyet edilen sohbet"]] });
    await canli("denetim", "mesajSil", kim);
  });
  // ---- Takma ad (üyelikte alınan ilk ad sayılmaz) ----
  ex.dnTakma = onDocumentCreated("nicks/{nick}", async ev => {
    const n = ev.data && ev.data.data(), u = n && n.uid; if (!uidMi(u)) return;
    const d = await db.doc(`users/${u}`).get().catch(() => null);
    if (!d || !d.exists || Date.now() - zMs(d.data().createdAt) < 10 * 60e3) return;
    await kayit("takmaAd", { by: u, id: eid(ev), d: [["Yeni ad", d.data().n || ev.params.nick]] });
    await canli("uyelik", "takmaAd", u);
  });
  // ---- Duyuru ----
  ex.dnDuyuru = onDocumentCreated("duyurular/{id}", async ev => {
    const x = ev.data && ev.data.data(); if (!x || !x.by) return; // otomatik bildirimler ekibin işi değil
    await kayit("duyuru", { by: x.by, he: x.hedef, id: eid(ev), d: [["Kime", x.hedefN || (x.hedef ? "Bir üye" : "Herkes")], ["Metin", x.metin], ["Nasıl", { bildirim: "Bildirim", mail: "Mail", ikisi: "Bildirim ve mail" }[x.kanal]], ["Giden", x.kisi ? x.kisi + " kişi" : ""]] });
    await canli("denetim", "duyuru", x.by);
  });
  ex.dnHikaye = onDocumentCreated("hikayeler/{hid}", async ev => {
    const x = ev.data && ev.data.data(); if (!x || !x.by) return;
    await kayit("hikaye", { by: x.by, id: eid(ev), d: [["Tür", x.tur === "video" ? "Video" : "Fotoğraf"], ["Yazı", x.metin]] });
    await canli("denetim", "hikaye", x.by);
  });
  // ---- Rozet: selfie kararı ve elle verilen/alınan rozet users.dg üzerinden değil, karar belgesinden ----
  ex.dnRozet = onDocumentUpdatedWithAuthContext("dogrulama/{uid}", async ev => {
    const b = ev.data.before.data() || {}, a = ev.data.after.data() || {}; if (b.durum === a.durum || !["onay", "ret"].includes(a.durum)) return;
    await kayit(a.durum === "onay" ? "rozetVer" : "rozetRet", { by: a.by, he: ev.params.uid, id: eid(ev) });
    await canli("denetim", a.durum === "onay" ? "rozetVer" : "rozetRet", a.by);
  });
  // ---- Perde arkası fotoğrafı ekip silerse ----
  ex.dnFotoSil = onDocumentDeletedWithAuthContext("users/{uid}/gizli/foto", async ev => {
    const kim = await kimOf(ev); if (!kim || kim === ev.params.uid) return;
    await kayit("fotoSil", { by: kim, he: ev.params.uid, id: eid(ev) }); await canli("denetim", "fotoSil", kim);
  });
  // ---- Yetkiler ve site ayarları ----
  const AYAR = { acilis: "Açılış dönemi", herkesGorsun: "Akışta herkes herkesi görsün", fm: "Kulis FM" };
  const FMAD = { "": "Kapalı", cfm: "Christmas FM", tcs: "The Christmas Station", kendi: "Kendi yayınımız", kar: "Karlı Yılbaşı" };
  const dger = (k, v) => k === "fm" ? (FMAD[v || ""] || String(v)) : v === true ? "Açık" : v === false || v == null ? "Kapalı" : String(v);
  ex.dnAyar = onDocumentWrittenWithAuthContext("config/{doc}", async ev => {
    const doc = ev.params.doc; if (!["mods", "moderators", "moderation", "genel", "kural", "mail", "hazirCevap", "appcheck"].includes(doc)) return;
    const b = (ev.data.before && ev.data.before.exists && ev.data.before.data()) || {}, a = (ev.data.after && ev.data.after.exists && ev.data.after.data()) || {};
    const kim = await kimOf(ev), id = eid(ev);
    if (doc === "mods" || doc === "moderators") {
      const x = b.uids || [], y = a.uids || [], ad = doc === "mods" ? "Yönetici" : "Moderatör";
      for (const u of y.filter(u => !x.includes(u))) { await kayit("yetkiVer", { by: kim, he: u, id: id + u, d: [["Yetki", ad]] }); await canli("denetim", "yetkiVer", kim); }
      for (const u of x.filter(u => !y.includes(u))) { await kayit("yetkiAl", { by: kim, he: u, id: id + u, d: [["Alınan yetki", ad]] }); await canli("denetim", "yetkiAl", kim); }
      return;
    }
    let d = [];
    if (doc === "moderation") {
      const x = b.words || [], y = a.words || [], ek = y.filter(w => !x.includes(w)), ck = x.filter(w => !y.includes(w)); if (!ek.length && !ck.length) return;
      d = [["Ayar", "Yasaklı kelimeler"], ["Eklenen", ek.join(", ")], ["Çıkarılan", ck.join(", ")]];
    } else if (doc === "genel") {
      const l = Object.keys(AYAR).filter(k => (b[k] === undefined ? "" : b[k]) !== (a[k] === undefined ? "" : a[k]) && dger(k, b[k]) !== dger(k, a[k])); if (!l.length) return;
      l.forEach(k => d.push([AYAR[k], dger(k, b[k]) + " → " + dger(k, a[k])]));
    } else if (doc === "kural") { if (b.acik === a.acik && b.t === a.t && b.b === a.b) return; d = [["Ayar", "Kural kartı"], ["Durum", a.acik ? "Açık" : "Kapalı"], ["Başlık", a.b]]; }
    else if (doc === "appcheck") { if (!!b.zorla === !!a.zorla) return; d = [["Ayar", "Bot koruması"], ["Durum", a.zorla ? "Açık" : "Kapalı"]]; }
    else if (doc === "mail") { if (!kim) return; d = [["Ayar", "E-posta ayarları"]]; } // sunucu kendi imza anahtarını yazınca kayıt olmasın; anahtar asla yazılmaz
    else d = [["Ayar", "Hazır cevaplar"]];
    await kayit("ayar", { by: kim || a.by, id, d }); await canli("denetim", "ayar", kim || a.by);
  });

  function tarih(v) { const t = zMs(v); return t ? new Date(t + 3 * 36e5).toISOString().slice(0, 16).replace(/^(\d+)-(\d+)-(\d+)T/, "$3.$2.$1 ") : ""; }
  // Süresi dolanlar: mektupAc zamanlayıcısı her 30 dakikada çağırır (ek zamanlayıcı yok)
  async function temizle() {
    try { const s = await db.collection("denetim").where("sil", "<=", FTS.now()).limit(400).get(); if (s.size) { const b = db.batch(); s.docs.forEach(d => b.delete(d.ref)); await b.commit(); } } catch (e) { logger.warn("denetim-temizle", String(e && e.message).slice(0, 160)); }
    try {
      const r = rt(); if (!r) return;
      const s = await sinirli(r.ref("denetim/akis").orderByChild("ts").endAt(Date.now() - AKIS_GUN * G).limitToFirst(3000).get(), 20000);
      if (s && s.exists()) { const u = {}; s.forEach(c => { u[c.key] = null; }); await sinirli(r.ref("denetim/akis").update(u), 20000); }
    } catch (e) { logger.warn("denetim-temizle-akis", String(e && e.message).slice(0, 160)); }
  }
  // Hesap silinince canlı akıştaki izleri de gider; denetim kaydındaki satırlar süresi dolana kadar kalır (gizlilik metninde yazıyor)
  async function akistanSil(uid) {
    try { const r = rt(); if (!r || !uidMi(uid)) return; const s = await sinirli(r.ref("denetim/akis").orderByChild("u").equalTo(uid).get(), 10000); if (s && s.exists()) { const u = {}; s.forEach(c => { u[c.key] = null; }); await sinirli(r.ref("denetim/akis").update(u), 10000); } await sinirli(r.ref("nerede/" + uid).remove(), 4000); await sinirli(r.ref("gizliSon/" + uid).remove(), 4000); } catch (e) { logger.warn("denetim-akistanSil", String(e && e.message).slice(0, 160)); }
  }
  return { ex, canli, kayit, listeBak, temizle, akistanSil, kisa, tarih };
};
