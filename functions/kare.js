"use strict";
// Avatar selfie'si, üye hikâyesi ve takip (2 Ocak 2027, Berk: "ok hacı al canlıya"). Hepsi tek fonksiyon: kareIs({is, ...}).
// - Selfie akışta bir itiraf kaydıdır (posts), ama cat:"selfie" ve yanında kare = {poz, ifade, yer, fil, x, y, z, ayna, v: avatar kodu}. Resim saklanmaz, her telefonda çizilir.
//   Tepki, yorum, şikâyet, silme, ban itirafla aynı yoldan yürür. İTİRAF SAYILMAZ: itiraf şartını açmaz; seri, kat, rekor, haftanın itirafı ve Eşleş'e girmez (ITIRAF_CAT).
// - hikaye/{id}: {uid, kim "h" herkes | "t" takipçiler | "y" yakınlar, v: içerik (JSON yazısı), ts, bitis (24 saat), oy: {çıkartma: {seçenek: sayı}}, n: gören, sk: {şikâyet eden: sebep}, gizli, tamam}
//   hikaye/{id}/g/{uid}: gören kişi {ts, e tepki, oy, cv: {çıkartma: cevap}}.
// - hikayeBen/{uid}: {g: {hikâye: benim kaydım}, gun, s selfie, h hikâye sayısı}. Tek okumayla "neyi gördüm, neye oy verdim".
// - takip/{uid}.l: kimleri takip ettiği · yakin/{uid}.l: yakınları. Kimin kimi takip ettiğini başkası göremez, takipçi listesini sadece kişinin kendisi alır.
// Bu dört koleksiyon kurallarda yok, yani siteden doğrudan okunamaz ve yazılamaz: engel, askı, ban ve "kim görsün" burada süzülür.
// Denetim: yazılar yasaklı kelime ve iletişim süzgecinden geçer; 3 ayrı kişi şikâyet edince hikâye ekip bakana kadar gizlenir; şikâyetli hikâye süresi dolsa da ekip bakana kadar panelde durur.
// Test: tests/sunucu/kare.cjs
const SINIR = { poz: 29, ifade: 24, yer: 20, fil: 6 }, GUNLUK = { s: 3, h: 10 }, TAKIP_SINIR = 500, GIZLE = 3;
const ITIRAF_CAT = ["ask", "aile", "arkadas", "is", "okul", "kimse", "soru"]; // itiraf sayılan türler
const RENK = ["#FFFFFF", "#14201C", "#E8505B", "#F2B84B", "#2FA58E", "#4F7FC8", "#B65BC4"];
const EMOJI = ["☕", "🌙", "❤️", "🔥", "🎉", "🥲", "😴", "✨", "🐈", "🌧️", "🎧", "🫶"], TEPKI = ["❤️", "😂", "😮", "😍", "🥲", "👏", "🔥"];
const SEBEP = ["Taciz veya rahatsız etme", "Cinsel içerik", "Hakaret veya nefret söylemi", "Başkasını ifşa ediyor", "Spam veya reklam", "Diğer"];
// sitedeki contactBlock ile aynı süzgeç (src/js/04-yardimci.js) ve link
function iletisim(t) {
  const low = String(t).toLocaleLowerCase("tr"), rakam = low.replace(/[^0-9]/g, "");
  if (rakam.length >= 10 || (/(\+?90|0)?\s*5\d{2}/.test(low.replace(/[\s.\-()]/g, "")) && rakam.length >= 9)) return true;
  if (["sıfır", "beş", "bes", "dokuz", "sifir"].filter(w => low.includes(w)).length >= 3) return true;
  const duz = low.replace(/[^a-zçğıöşü0-9]/g, "");
  if (["instagram", "insta", "ınsta", "snapchat", "snap", "telegram", "whatsapp", "watsap", "vatsap", "wpden", "discord", "tiktok", "twitter", "gmail", "hotmail"].some(w => duz.includes(w))) return true;
  return /@[a-z0-9_.]{3,}/i.test(t) || /https?:|www\.|\b[a-z0-9-]+\.(com|net|org|me|io|co|app|link|ly|tr)\b/i.test(t);
}
module.exports = ({ db, FV, FTS, logger, onCallK, HttpsError, banli, banAktif, rolesOf, DN, KRR }) => {
  const hata = (k, m) => { throw new HttpsError(k, m); };
  const uidMi = u => typeof u === "string" && /^[A-Za-z0-9]{10,64}$/.test(u), idMi = u => typeof u === "string" && /^[A-Za-z0-9]{10,40}$/.test(u);
  const gun = () => new Date(Date.now() + 3 * 36e5).toISOString().slice(0, 10); // Türkiye günü
  const tam = (v, a, b) => Number.isInteger(v) && v >= a && v <= b ? v : hata("invalid-argument", "sayi");
  const ond = (v, a, b) => typeof v === "number" && isFinite(v) ? Math.round(Math.max(a, Math.min(b, v)) * 100) / 100 : hata("invalid-argument", "sayi");
  const yazi = (v, n, bos) => { const t = String(v == null ? "" : v).replace(/[\u0000-\u0009\u000b-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, " ").trim(); if (!t && !bos) hata("invalid-argument", "bos"); if (Array.from(t).length > n) hata("invalid-argument", "uzunluk"); return t; };
  function kareAl(o) {
    if (!o || typeof o !== "object" || !/^y1[a-z0-9]{40,90}$/.test(String(o.v || ""))) hata("invalid-argument", "kare");
    return { poz: tam(o.poz, 0, SINIR.poz - 1), ifade: tam(o.ifade, 0, SINIR.ifade - 1), yer: tam(o.yer, 0, SINIR.yer - 1), fil: tam(o.fil, 0, SINIR.fil - 1), x: ond(o.x, -170, 170), y: ond(o.y, 0, 210), z: ond(o.z, .72, 2), ayna: o.ayna ? 1 : 0, v: String(o.v) };
  }
  // çıkartmalar: tanınmayan tür ve alan düşer, her yazının boyu sınırlı
  const TUR = {
    konum: o => ({ y: yazi(o.y, 40) }), etiket: o => ({ y: yazi(o.y, 30).replace(/[^\p{L}\p{N}_]/gu, "") }), burc: o => ({ y: yazi(o.y, 12) }), ayni: () => ({}), rad: () => ({}),
    saat: o => /^\d\d[:.]\d\d$/.test(o.y) ? { y: o.y } : hata("invalid-argument", "saat"), emoji: o => EMOJI.includes(o.y) ? { y: o.y } : hata("invalid-argument", "emoji"), av: o => ({ n: tam(o.n, 0, 15) }),
    yazi: o => ({ y: yazi(o.y, 120), f: tam(o.f, 0, 3), c: RENK.includes(o.c) ? o.c : RENK[0], z: o.z ? 1 : 0 }), bahset: o => uidMi(o.k) ? { k: o.k } : hata("invalid-argument", "kisi"),
    anket: o => ({ y: yazi(o.y, 60), s: [0, 1].map(i => yazi((o.s || [])[i], 24)) }), test: o => ({ y: yazi(o.y, 60), s: [0, 1, 2].map(i => yazi((o.s || [])[i], 24)), d: tam(o.d, 0, 2) }),
    kay: o => ({ y: yazi(o.y, 60), em: yazi(o.em, 4) }), soru: o => ({ y: yazi(o.y, 60) }), sayac: o => ({ y: yazi(o.y, 40), b0: tam(o.b0, 1, 4e12) }), cvp: o => ({ y: yazi(o.y, 60), c: yazi(o.c, 120) }),
  };
  const yerAl = o => ({ x: ond(o.x, -60, 420), yy: ond(o.yy, -60, 700), k: ond(o.k, .3, 2.7), r: ond((o.r || 0) % 360, -360, 360) });
  function icerikAl(h) {
    if (!h || typeof h !== "object" || !Array.isArray(h.og) || h.og.length > 20 || !Array.isArray(h.cz) || h.cz.length > 60) hata("invalid-argument", "icerik");
    const og = h.og.map(o => { const f = o && Object.prototype.hasOwnProperty.call(TUR, o.t) ? TUR[o.t] : hata("invalid-argument", "cikartma"); return { t: o.t, ...f(o), ...yerAl(o), ...(o.b ? { b: tam(o.b, 0, 2) } : {}) }; });
    let nokta = 0;
    const cz = h.cz.map(c => { const p = Array.isArray(c && c.p) ? c.p : hata("invalid-argument", "cizgi"); nokta += p.length; if (nokta > 3000) hata("invalid-argument", "cizgi"); return { c: RENK.includes(c.c) ? c.c : RENK[0], n: RENK.includes(c.n) ? c.n : 0, w: 6, p: p.map(a => [ond(Array.isArray(a) ? a[0] : NaN, -40, 400), ond(a[1], -40, 680)].map(Math.round)) }; });
    return { o: kareAl(h.o), fo: yerAl(h.fo || {}), zem: tam(h.zem, 0, 5), og, cz };
  }
  const yazilar = h => h.og.flatMap(o => [o.y, o.c, ...(Array.isArray(o.s) ? o.s : [])]).filter(x => typeof x === "string" && !RENK.includes(x));
  async function suz(l) {
    const t = l.filter(Boolean); if (!t.length) return;
    const mod = await db.doc("config/moderation").get(), re = mod.exists ? mod.get("re") : "";
    const r = re ? new RegExp(re, "s") : null;
    // iki çıkartmaya bölünmüş söz de yakalansın diye birleşik hâline de bakılır
    for (const x of [...t, t.join(" ")]) { if (r && r.test(x.toLocaleLowerCase("tr"))) hata("permission-denied", "kelime"); if (iletisim(x)) hata("permission-denied", "iletisim"); }
  }
  const liste = async (k, uid) => { const d = await db.doc(`${k}/${uid}`).get(); return (d.exists && d.get("l")) || []; };
  async function uyeMi(uid) { const [ban, aski, u] = await Promise.all([banli(uid), db.doc(`askida/${uid}`).get(), db.doc(`users/${uid}`).get()]); if (ban || aski.exists) hata("permission-denied", "ban"); if (!u.exists || u.get("guest")) hata("failed-precondition", "profil"); return u.data(); }
  const engelli = async (a, b) => (await db.getAll(db.doc(`users/${a}/blocks/${b}`), db.doc(`users/${b}/blocks/${a}`))).some(d => d.exists);

  // Yayındaki hikâyeler: hepsi bir kez okunur, 15 sn bellekte durur; banlı ve askıdaki üyeninki düşer
  let bellek = null, an = 0;
  async function yayinda(taze) {
    if (!taze && bellek && Date.now() - an < 15e3) return bellek;
    const [s, ge] = await Promise.all([db.collection("hikaye").where("bitis", ">", new Date()).orderBy("bitis", "desc").limit(400).get(), db.doc("config/genel").get()]); // config/genel.kare = false: bölüm kapanır
    const l = s.docs.map(d => ({ id: d.id, ...d.data() })), us = [...new Set(l.map(h => h.uid))], yok = new Set(), yak = {};
    for (let i = 0; i < us.length; i += 100) {
      const p = us.slice(i, i + 100), [as, bs, ys] = await Promise.all([db.getAll(...p.map(u => db.doc(`askida/${u}`))), db.getAll(...p.map(u => db.doc(`bans/${u}`))), db.getAll(...p.map(u => db.doc(`yakin/${u}`)))]);
      p.forEach((u, j) => { if (as[j].exists || banAktif(bs[j])) yok.add(u); yak[u] = (ys[j].exists && ys[j].get("l")) || []; });
    }
    bellek = { l: l.filter(h => !yok.has(h.uid)), yak, kapali: ge.exists && ge.get("kare") === false }; an = Date.now(); return bellek;
  }
  const bosalt = () => { an = 0; };
  const gorurMu = (h, uid, tk, yak) => h.uid === uid || (!h.gizli && (h.kim === "h" || (h.kim === "t" && tk.has(h.uid)) || (h.kim === "y" && (yak[h.uid] || []).includes(uid))));
  const ver = (h, uid, ben) => { const b = (ben.g || {})[h.id] || null, me = h.uid === uid;
    return { id: h.id, k: h.uid, v: h.v, ts: h.ts ? h.ts.toMillis() : 0, bitis: h.bitis.toMillis(), ...(me ? { kim: h.kim, n: h.n || 0 } : {}), ...(b ? { b } : {}), ...(h.oy && (me || (b && b.oy)) ? { oy: h.oy } : {}) }; }; // oy sayıları ancak oy verene ya da sahibine gider
  const benOku = async uid => { const d = await db.doc(`hikayeBen/${uid}`).get(); return d.exists ? d.data() : {}; };
  // tek bir hikâye: görebildiğinden emin olunca döner
  async function gorulen(id, uid) {
    if (!idMi(id)) hata("invalid-argument", "hikaye");
    const d = await db.doc(`hikaye/${id}`).get(); if (!d.exists || d.get("bitis").toMillis() < Date.now()) hata("not-found", "yok");
    const h = { id, ...d.data() }; if (h.uid === uid) return h;
    const [tk, yak, en] = await Promise.all([h.kim === "t" ? liste("takip", uid) : [], h.kim === "y" ? liste("yakin", h.uid) : [], engelli(uid, h.uid)]);
    if (en || !gorurMu(h, uid, new Set(tk), { [h.uid]: yak })) hata("not-found", "yok");
    return h;
  }
  async function gunluk(tx, uid, a) { const r = db.doc(`hikayeBen/${uid}`), d = await tx.get(r), g = gun(), n = d.exists && d.get("gun") === g ? +d.get(a) || 0 : 0; if (n >= GUNLUK[a]) hata("resource-exhausted", "gunluk"); return () => { tx.set(r, d.exists && d.get("gun") === g ? { [a]: n + 1 } : { gun: g, s: 0, h: 0, [a]: n + 1 }, { merge: true }); return GUNLUK[a] - n - 1; }; }
  // gören kaydı: ilk görüşte sayaç artar; alan: tepki, oy, cevap
  async function iz(h, uid, alan, oy) {
    if (h.uid === uid) return;
    const hr = db.doc(`hikaye/${h.id}`), gr = hr.collection("g").doc(uid), br = db.doc(`hikayeBen/${uid}`);
    await db.runTransaction(async tx => {
      const [hd, g, b] = await Promise.all([tx.get(hr), tx.get(gr), tx.get(br)]); if (!hd.exists) return;
      const e = g.exists ? g.data() : {};
      if (oy && e.oy && e.oy[oy[0]] != null) hata("already-exists", "oy");
      const bg = { ...((b.exists && b.get("g")) || {}) }, son = { ...(bg[h.id] || { t: Date.now() }) };
      for (const [k, v] of Object.entries(alan || {})) son[k] = k === "cv" ? { ...(son.cv || {}), ...Object.fromEntries(Object.keys(v).map(i => [i, 1])) } : k === "oy" ? { ...(son.oy || {}), ...v } : v;
      bg[h.id] = son; for (const k of Object.keys(bg)) if (Date.now() - (bg[k].t || 0) > 2 * 864e5) delete bg[k];
      tx.set(gr, { ts: e.ts || FV.serverTimestamp(), ...(alan || {}) }, { merge: true });
      if (b.exists) tx.update(br, { g: bg }); else tx.set(br, { g: bg });
      const u = {}; if (!g.exists) u.n = FV.increment(1); if (oy) u[`oy.${oy[0]}.${oy[1]}`] = FV.increment(1); if (oy && oy[2] != null) { u[`oy.${oy[0]}.t`] = FV.increment(oy[2]); }
      if (Object.keys(u).length) tx.update(hr, u);
    });
  }
  const cikAl = (h, i, t) => { const v = JSON.parse(h.v), o = v.og[i]; if (!Number.isInteger(i) || !o || !t.includes(o.t)) hata("invalid-argument", "cikartma"); return o; };
  const silHik = async id => { await db.recursiveDelete(db.doc(`hikaye/${id}`)); bosalt(); };

  const IS = {
    async selfie(uid, d) {
      const kare = kareAl(d.o), t = yazi(d.y, 120, true); const u = await uyeMi(uid); await suz([t]);
      const ref = db.collection("posts").doc(), av = String(u.av || "");
      const kalan = await db.runTransaction(async tx => { const yaz = await gunluk(tx, uid, "s");
        tx.set(ref, { uid, t: t || "Selfie", cat: "selfie", kare, r: { bende: 0, saril: 0, yok: 0 }, cm: 0, ts: FV.serverTimestamp(), a: { n: String(u.n || "").slice(0, 20), c: u.c || "#FF8A65", s: u.s || "koc", g: u.g || null, age: u.age || "", av: av.startsWith("preset:") ? av : null } }); return yaz(); });
      return { id: ref.id, kalan };
    },
    async akis(uid) {
      const [{ l, yak, kapali }, tkl, ben, bl, en] = await Promise.all([yayinda(), liste("takip", uid), benOku(uid), db.collection(`users/${uid}/blocks`).select().get(), db.collection(`users/${uid}/engelleyen`).select().get()]);
      if (kapali) return { kapali: true };
      const tk = new Set(tkl), yok = new Set([...bl.docs, ...en.docs].map(x => x.id));
      return { tk: tkl.filter(u => !yok.has(u)), l: l.filter(h => !yok.has(h.uid) && gorurMu(h, uid, tk, yak)).map(h => ver(h, uid, ben)) };
    },
    async paylas(uid, d) {
      const v = icerikAl(d.h), kim = ["h", "t", "y"].includes(d.kim) ? d.kim : "h"; await uyeMi(uid); await suz(yazilar(v));
      for (const o of v.og) if (o.t === "bahset") { const [a, b] = await Promise.all([liste("takip", uid), liste("takip", o.k)]); if (!a.includes(o.k) || !b.includes(uid)) hata("failed-precondition", "bahset"); }
      const s = JSON.stringify(v); if (s.length > 12e4) hata("invalid-argument", "buyuk");
      const ref = db.collection("hikaye").doc();
      const kalan = await db.runTransaction(async tx => { const yaz = await gunluk(tx, uid, "h"); tx.set(ref, { uid, kim, v: s, n: 0, ts: FV.serverTimestamp(), bitis: FTS.fromMillis(Date.now() + 864e5) }); return yaz(); });
      bosalt(); await DN.canli("itiraf", "hikayeUye", uid); return { id: ref.id, kalan };
    },
    async gor(uid, d) { const l = (Array.isArray(d.ids) ? d.ids : []).slice(0, 30); for (const id of l) { try { await iz(await gorulen(id, uid), uid); } catch (e) { if (!e.httpErrorCode) throw e; } } return { ok: true }; },
    async tepki(uid, d) { const e = d.e === "" ? "" : TEPKI.includes(d.e) ? d.e : hata("invalid-argument", "tepki"); await uyeMi(uid); await iz(await gorulen(d.id, uid), uid, { e }); return { ok: true }; },
    async oy(uid, d) {
      await uyeMi(uid); const h = await gorulen(d.id, uid), o = cikAl(h, d.i, ["anket", "test", "kay"]), kay = o.t === "kay", v = tam(d.v, 0, kay ? 100 : o.s.length - 1);
      if (h.uid === uid) hata("failed-precondition", "kendi"); await iz(h, uid, { oy: { [d.i]: v } }, [d.i, kay ? "n" : v, kay ? v : null]);
      const s = await db.doc(`hikaye/${h.id}`).get(); bosalt(); return { oy: s.get("oy") || {} };
    },
    async cevap(uid, d) { const c = yazi(d.c, 120); await uyeMi(uid); await suz([c]); const h = await gorulen(d.id, uid); cikAl(h, d.i, ["soru"]); if (h.uid === uid) hata("failed-precondition", "kendi"); await iz(h, uid, { cv: { [d.i]: c } }); return { ok: true }; },
    // görenler, tepkiler ve soru cevapları: sadece sahibine. Engellediği ya da onu engelleyen görünmez
    async gorenler(uid, d) {
      if (!idMi(d.id)) hata("invalid-argument", "hikaye"); const r = db.doc(`hikaye/${d.id}`), h = await r.get(); if (!h.exists || h.get("uid") !== uid) hata("not-found", "yok");
      const [s, bl, en] = await Promise.all([r.collection("g").orderBy("ts", "desc").limit(300).get(), db.collection(`users/${uid}/blocks`).select().get(), db.collection(`users/${uid}/engelleyen`).select().get()]), yok = new Set([...bl.docs, ...en.docs].map(x => x.id));
      return { oy: h.get("oy") || {}, l: s.docs.filter(x => !yok.has(x.id)).map(x => ({ k: x.id, e: x.get("e") || "", cv: x.get("cv") || {} })) };
    },
    async sil(uid, d) {
      if (!idMi(d.id)) hata("invalid-argument", "hikaye"); const s = await db.doc(`hikaye/${d.id}`).get(); if (!s.exists) return { yok: true };
      const h = s.data(); if (h.uid !== uid) {
        if (!(await rolesOf(uid)).mod || await banli(uid)) hata("permission-denied", "yetki");
        const y = yazilar(JSON.parse(h.v)).join(" · ");
        await DN.kayit("hikayeSil", { by: uid, he: h.uid, d: [["Yazılar", y || "Yazısı yok"], ["Şikâyet", Object.keys(h.sk || {}).length || ""], ["Paylaşıldığı an", DN.tarih(h.ts)]] }); await DN.canli("denetim", "hikayeSil", uid);
        const u = db.doc(`users/${h.uid}`); if ((await u.get()).exists) await u.collection("notifs").add({ type: "kaldirildi", bas: "Hikâyeniz kaldırıldı", text: KRR.imzala("Merhaba, paylaştığınız hikâyeyi topluluk kurallarımıza uymadığı için kaldırdık. Aynısı tekrar ederse hesabınıza kısıtlama gelebilir.", 700), tel: "Hikâyeniz kaldırıldı. Sebebini görmek için dokunun.", go: null, ts: FV.serverTimestamp(), read: false });
      }
      await silHik(d.id); return { ok: true };
    },
    async sikayet(uid, d) {
      const sebep = SEBEP.includes(d.sebep) ? d.sebep : hata("invalid-argument", "sebep"), h = await gorulen(d.id, uid); if (h.uid === uid) hata("failed-precondition", "kendi"); if (await banli(uid)) hata("permission-denied", "ban");
      const r = db.doc(`hikaye/${h.id}`), yeni = await db.runTransaction(async tx => { const s = await tx.get(r); if (!s.exists) return null; const sk = s.get("sk") || {}; if (sk[uid]) return null; const n = Object.keys(sk).length + 1;
        tx.update(r, { [`sk.${uid}`]: sebep, ...(n >= GIZLE && !s.get("tamam") ? { gizli: true } : {}) }); return n; });
      bosalt(); if (!yeni) return { ok: true };
      // ekibin şikâyet ekranına ve telefonuna normal şikâyet olarak düşer
      const y = yazilar(JSON.parse(h.v)).join(" · ");
      await db.collection("reports").add({ by: uid, key: "u:" + h.uid, target: h.uid, reason: sebep, konu: "Hikâyesi", preview: y.slice(0, 200) || "Yazısı olmayan hikâye", detay: `Paylaştığı hikâyeyi şikâyet etti (${yeni}. şikâyet). Görmek ve silmek için panelde Hikâyeler ekranına bak.`, status: "bekliyor", ts: FV.serverTimestamp() });
      return { ok: true };
    },
    // panel: yayındakiler ve şikâyetli olanlar (süresi dolmuş olsa da). Şikâyet edenin kim olduğu dönmez, sadece sebepler
    async panel(uid) {
      if (!(await rolesOf(uid)).mod) hata("permission-denied", "yetki");
      const s = await db.collection("hikaye").orderBy("ts", "desc").limit(200).get(), simdi = Date.now();
      return { l: s.docs.map(d => { const h = d.data(); return { id: d.id, k: h.uid, v: h.v, kim: h.kim, n: h.n || 0, ts: h.ts.toMillis(), bitis: h.bitis.toMillis(), gizli: !!h.gizli, tamam: !!h.tamam, sk: Object.values(h.sk || {}) }; }).filter(h => h.bitis > simdi || h.sk.length && !h.tamam) };
    },
    async tamam(uid, d) { if (!(await rolesOf(uid)).mod) hata("permission-denied", "yetki"); if (!idMi(d.id)) hata("invalid-argument", "hikaye"); const r = db.doc(`hikaye/${d.id}`), s = await r.get(); if (!s.exists) return { yok: true }; await r.update({ gizli: false, tamam: true }); bosalt(); await DN.kayit("hikayeTamam", { by: uid, he: s.get("uid") }); return { ok: true }; },
    async takip(uid, d) {
      const k = d.k; if (!uidMi(k) || k === uid) hata("invalid-argument", "kisi"); const r = db.doc(`takip/${uid}`);
      if (!d.acik) { await r.set({ l: FV.arrayRemove(k) }, { merge: true }); return { ok: true }; }
      await uyeMi(uid); const [u, as, ban, en, l] = await Promise.all([db.doc(`users/${k}`).get(), db.doc(`askida/${k}`).get(), banli(k), engelli(uid, k), liste("takip", uid)]);
      if (!u.exists || u.get("guest") || as.exists || ban || en) hata("not-found", "yok"); if (l.length >= TAKIP_SINIR) hata("resource-exhausted", "sinir");
      await r.set({ l: FV.arrayUnion(k) }, { merge: true }); return { ok: true };
    },
    async takipciler(uid) { const [s, y, bl, en] = await Promise.all([db.collection("takip").where("l", "array-contains", uid).select().limit(1000).get(), liste("yakin", uid), db.collection(`users/${uid}/blocks`).select().get(), db.collection(`users/${uid}/engelleyen`).select().get()]), yok = new Set([...bl.docs, ...en.docs].map(x => x.id)); return { l: s.docs.map(x => x.id).filter(u => !yok.has(u)), yakin: y }; },
    async cikar(uid, d) { if (!uidMi(d.k)) hata("invalid-argument", "kisi"); const r = db.doc(`takip/${d.k}`); if ((await r.get()).exists) await r.update({ l: FV.arrayRemove(uid) }); await db.doc(`yakin/${uid}`).set({ l: FV.arrayRemove(d.k) }, { merge: true }); bosalt(); return { ok: true }; },
    async yakin(uid, d) { if (!uidMi(d.k) || d.k === uid) hata("invalid-argument", "kisi"); if (d.acik && (await liste("yakin", uid)).length >= 100) hata("resource-exhausted", "sinir"); await db.doc(`yakin/${uid}`).set({ l: d.acik ? FV.arrayUnion(d.k) : FV.arrayRemove(d.k) }, { merge: true }); bosalt(); return { ok: true }; },
  };
  // engelleyince takip iki yönde de biter
  async function engel(a, b) { await Promise.all([[a, b], [b, a]].map(async ([x, y]) => { for (const k of ["takip", "yakin"]) { const r = db.doc(`${k}/${x}`), d = await r.get(); if (d.exists && (d.get("l") || []).includes(y)) await r.update({ l: FV.arrayRemove(y) }); } })); bosalt(); }
  // hesap silindi: hikâyeleri, listeleri ve başkalarının listelerindeki adı gider
  async function hesapSil(uid) {
    const s = await db.collection("hikaye").where("uid", "==", uid).get(); for (const d of s.docs) await db.recursiveDelete(d.ref);
    for (const k of ["takip", "yakin"]) { const l = await db.collection(k).where("l", "array-contains", uid).get(); for (let i = 0; i < l.docs.length; i += 400) { const b = db.batch(); l.docs.slice(i, i + 400).forEach(d => b.update(d.ref, { l: FV.arrayRemove(uid) })); await b.commit(); } await db.doc(`${k}/${uid}`).delete(); }
    await db.doc(`hikayeBen/${uid}`).delete(); bosalt();
  }
  // süresi dolan hikâye silinir; şikâyetli olan ekip bakana kadar, en fazla 30 gün durur
  async function temizle(simdi = Date.now()) {
    const s = await db.collection("hikaye").where("bitis", "<", new Date(simdi)).limit(500).get(); let n = 0;
    for (const d of s.docs) { const h = d.data(); if (Object.keys(h.sk || {}).length && !h.tamam && simdi - h.bitis.toMillis() < 30 * 864e5) continue; await db.recursiveDelete(d.ref); n++; }
    return n;
  }
  return { SINIR, ITIRAF_CAT, icerikAl, iletisim, engel, hesapSil, temizle, ex: {
    kareIs: onCallK("kareIs", { enforceAppCheck: false, maxInstances: 10, concurrency: 40 }, async req => {
      const au = req.auth, d = req.data || {}; if (!au || !au.token.email_verified) hata("unauthenticated", "giris");
      const f = typeof d.is === "string" && Object.prototype.hasOwnProperty.call(IS, d.is) ? IS[d.is] : hata("invalid-argument", "is"); return f(au.uid, d);
    }) } };
};
module.exports.ITIRAF_CAT = ITIRAF_CAT; module.exports.SINIR = SINIR;
