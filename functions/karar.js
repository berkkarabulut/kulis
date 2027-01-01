// Şikâyet, "Bize anlat" ve canlı destek kararları (27 Aralık 2026). Panelin penceresi (src/js/gec/karar.js) burayı çağırır.
// İstek (Berk): "canlı destekle şikâyet ayrılsın, kapanınca aynı yere düşsün; ban ya da uyarı şikâyeti kendiliğinden kapatsın; sebep seçilince metin hazır gelsin;
// admin başka admine aktarabilsin; mesajı silinen desteğe yazınca bize gelsin."
// - sikayetIslem (ekip): uyar, kapat, yaz (üyeye soru ya da cevap), aktar, ac, dmkapat, cevir, uye, kalan (itiraz edilen yazı)
// - sikayetCevap (üye): ekibin sorusuna cevap. Cevap şikâyetin içine düşer, canlı desteğe karışmaz.
// - Üyenin göreceği metni panel yollar; sunucu temizler, sonuna "Kulis Destek Ekibi" ekler. Kilit ekranında sebep yazmaz.
// - Ekip notu, aktarma ve kimin baktığı üyenin okuyabildiği hiçbir belgeye yazılmaz: şikâyette reports, canlı destekte destekEkip/{uid} (ikisini de sadece ekip okur).
// - itirazBag/{bildirim}: hangi bildirim hangi şikâyetten çıktı. Kurallarda yok, sadece sunucu okur. "Desteğe yaz" bununla doğrudan ekibe düşer.
const IMZA = "Kulis Destek Ekibi";
const temiz = (t, n) => String(t == null ? "" : t).replace(/[\u0000-\u0008\u000B-\u001F\u200B\u202A-\u202E\u2066-\u2069]/g, "").replace(/[^\S\n]+/g, " ").replace(/ ?\n ?/g, "\n").replace(/\n{3,}/g, "\n\n").trim().slice(0, n);
const govde = t => String(t || "").replace(/\s*Kulis Destek Ekibi\.?\s*$/, "").trim();
const imzala = (t, n) => { const g = govde(temiz(t, n || 600)); return g ? g + "\n\n" + IMZA : ""; };
const ACIK = s => !s || s === "bekliyor" || s === "inceleniyor";
const SONUC = { uyarildi: "Üye uyarıldı", kaldirildi: "İçerik kaldırıldı", banlandi: "Üye banlandı", kapandi: "Elle kapatıldı", yoksayildi: "Kural ihlali bulunmadı" };
const KIMLIK = /^[A-Za-z0-9_-]{1,100}$/, UID = /^[A-Za-z0-9]{10,64}$/;
function kur(d) {
  const { anlatKisi, db, FV, HttpsError, onCallK, logger, sendPush, rolesOf, banli, DN, SITE, ekipListesi, adminBildir } = d;
  const ex = {}, hata = (k, m) => { throw new HttpsError(k, m); };
  const adi = async u => { const x = UID.test(u || "") ? await db.doc(`users/${u}`).get().catch(() => null) : null; return x && x.exists && x.get("n") || "Bir üye"; };
  const hedefi = r => { const [t, p] = String(r.key || "").split(":"); return r.target || ((t === "u" || t === "k") && UID.test(p || "") ? p : null); };
  const anlatMi = r => r.konu === "Bize anlat";
  // anonim yazının sahibi: sadece sunucuda bulunur, ekibe söylenmez
  const anonSahip = async r => { const [t, p] = String(r.key || "").split(":"); const y = t === "p" && KIMLIK.test(p || "") ? `anonOwners/${p}` : t === "c" && KIMLIK.test(r.cid || "") ? `anonCmOwners/${r.cid}` : null; if (!y) return null; const o = await db.doc(y).get(); return o.exists ? o.get("uid") : null; };

  ex.sikayetIslem = onCallK("sikayetIslem", { enforceAppCheck: false, maxInstances: 5 }, async (req) => {
    const me = req.auth && req.auth.uid; if (!me) hata("unauthenticated", "giris");
    if (!(await rolesOf(me)).mod || await banli(me)) hata("permission-denied", "yetki");
    const q = req.data || {}, is = String(q.is || ""), rid = q.rid == null ? null : String(q.rid);
    if (rid !== null && !KIMLIK.test(rid)) hata("invalid-argument", "rid");
    const ref = rid ? db.doc(`reports/${rid}`) : null;
    const oku = async () => { if (!ref) hata("invalid-argument", "rid"); const s = await ref.get(); if (!s.exists) hata("not-found", "sikayet"); return s.data(); };
    const metinAl = (v, ad) => { const m = imzala(v); if (govde(m).length < 10) hata("invalid-argument", ad); return m; };
    // aynı üye hakkındaki diğer açık şikâyetler: istenirse aynı sonuçla kapanır, her birinin sahibine kendi haberi gider
    const digerleri = async (hedef, r, st) => {
      if (q.hepsi !== true || !hedef) return 0;
      const l = (await db.collection("reports").where("target", "==", hedef).get()).docs.filter(x => x.id !== rid && ACIK(x.get("status")) && anlatMi(x.data()) === anlatMi(r));
      for (const x of l.slice(0, 50)) await x.ref.update({ status: st, doneBy: me, doneAt: FV.serverTimestamp(), birlikte: rid });
      return Math.min(50, l.length);
    };

    if (is === "uyar") {
      const r = ref ? await oku() : null, hedef = r ? hedefi(r) : String(q.uid || ""), sebep = temiz(q.sebep, 60);
      if (!UID.test(hedef || "") || hedef === me) hata("invalid-argument", "uid");
      if ((await rolesOf(hedef)).mod) hata("failed-precondition", "ekip");
      const metin = metinAl(q.metin, "metin"), eden = r && r.by ? metinAl(q.eden, "eden") : null;
      const n = db.collection(`users/${hedef}/notifs`).doc();
      await db.runTransaction(async tx => {
        const [u, s] = await Promise.all([tx.get(db.doc(`users/${hedef}`)), ref ? tx.get(ref) : null]);
        if (!u.exists) hata("not-found", "uye");
        if (s && !ACIK(s.get("status"))) hata("failed-precondition", "kapali");
        tx.set(n, { type: "uyari", bas: "Uyarı aldınız", text: metin, tel: "Topluluk Kuralları ile ilgili bir uyarı aldınız. Okumak için dokunun.", go: null, ts: FV.serverTimestamp(), read: false });
        tx.set(db.doc(`itirazBag/${n.id}`), { uid: hedef, rid: rid || null, tur: "uyari", ts: FV.serverTimestamp() });
        tx.set(db.doc(`uyarilar/${hedef}`), { n: FV.increment(1), son: FV.serverTimestamp() }, { merge: true });
        if (ref) tx.update(ref, { status: "uyarildi", doneBy: me, doneAt: FV.serverTimestamp(), hedefMetin: metin, edenMetin: eden || FV.delete(), haberYok: FV.delete(), kapNas: FV.delete(), kapNot: FV.delete() });
      });
      await DN.kayit("uyar", { by: me, he: hedef, d: [["Sebep", sebep], ["Metin", govde(metin)]] });
      await DN.canli("denetim", "uyar", me);
      return { ok: true, diger: r ? await digerleri(hedef, r, "uyarildi") : 0 };
    }

    if (is === "kapat") {
      const st = String(q.sonuc || ""), haber = q.haber !== false, not = temiz(q.not, 300), nas = temiz(q.nas, 60);
      if (!["kapandi", "yoksayildi", "kaldirildi", "banlandi"].includes(st)) hata("invalid-argument", "sonuc");
      if (st === "kapandi" && (!nas || not.length < 10)) hata("invalid-argument", "not");
      const r = await oku(), hedef = hedefi(r), eden = r.by && haber ? metinAl(q.metin, "metin") : null;
      const ban = st === "banlandi" && hedef ? await db.doc(`bans/${hedef}`).get() : null; if (st === "banlandi" && !(ban && ban.exists)) hata("failed-precondition", "ban yok");
      await db.runTransaction(async tx => {
        const s = await tx.get(ref); if (!s.exists) hata("not-found", "sikayet");
        if (!ACIK(s.get("status"))) hata("failed-precondition", "kapali");
        tx.update(ref, { status: st, doneBy: me, doneAt: FV.serverTimestamp(), edenMetin: eden || FV.delete(), haberYok: r.by && !haber ? true : FV.delete(), kapNas: nas || FV.delete(), kapNot: not || FV.delete(), ...(ban ? { hedefMetin: temiz(ban.get("aciklama"), 600) } : {}) });
      });
      return { ok: true, diger: st === "banlandi" ? await digerleri(hedef, r, st) : 0 };
    }

    if (is === "ac") {
      await db.runTransaction(async tx => {
        if (!ref) hata("invalid-argument", "rid"); const s = await tx.get(ref); if (!s.exists) hata("not-found", "sikayet");
        if (ACIK(s.get("status"))) return;
        tx.update(ref, { status: "inceleniyor", incBy: me, incAt: FV.serverTimestamp(), silindi: FV.delete(), hedefMetin: FV.delete(), silMetin: FV.delete(), edenMetin: FV.delete(), haberYok: FV.delete(), kapNas: FV.delete(), kapNot: FV.delete(), birlikte: FV.delete() });
      });
      return { ok: true };
    }

    // üyeye soru, cevap ya da destek mesajı: bildirimle gider, cevabı bu şikâyete düşer
    if (is === "yaz") {
      const r = await oku(), kime = q.kime === "hedef" ? "hedef" : "eden", metin = metinAl(q.metin, "metin");
      if (!ACIK(r.status)) hata("failed-precondition", "kapali");
      const uid = kime === "eden" ? r.by : hedefi(r) || await anonSahip(r);
      if (!UID.test(uid || "") || uid === me) hata("failed-precondition", "alici yok");
      const n = db.collection(`users/${uid}/notifs`).doc();
      await db.runTransaction(async tx => {
        const [u, s] = await Promise.all([tx.get(db.doc(`users/${uid}`)), tx.get(ref)]);
        if (!u.exists) hata("not-found", "uye"); if (!s.exists || !ACIK(s.get("status"))) hata("failed-precondition", "kapali");
        const yaz = Array.isArray(s.get("yaz")) ? s.get("yaz") : []; if (yaz.length >= 40) hata("resource-exhausted", "yazisma");
        tx.set(n, { type: "ekipsoru", bas: "Kulis Destek Ekibi size yazdı", text: metin, tel: "Size bir mesajımız var. Okumak için dokunun.", go: { skc: 1 }, ts: FV.serverTimestamp(), read: false });
        tx.set(db.doc(`itirazBag/${n.id}`), { uid, rid, tur: "soru", kime, ts: FV.serverTimestamp() });
        tx.update(ref, { yaz: [...yaz, { k: "ekip", kime, by: me, t: metin, ts: Date.now() }], bekCevap: true, yeniCevap: FV.delete(), ...(s.get("status") === "inceleniyor" ? {} : { status: "inceleniyor", incBy: me, incAt: FV.serverTimestamp() }) });
      });
      return { ok: true };
    }

    if (is === "aktar") {
      const kime = String(q.kime || ""), not = temiz(q.not, 300), dm = q.dm == null ? null : String(q.dm);
      const e = await ekipListesi(); if (!UID.test(kime) || kime === me || ![...e.sahip, ...e.yonetici, ...e.moderator].includes(kime)) hata("invalid-argument", "kime");
      const alan = { kimde: kime, aktarNot: not, aktarBy: me, aktarAt: FV.serverTimestamp() }; let ne, sek;
      if (dm) { if (!UID.test(dm) || !(await db.doc(`ekip/${dm}`).get()).exists) hata("not-found", "yazisma"); await db.doc(`destekEkip/${dm}`).set({ uid: dm, ...alan }, { merge: true }); ne = `${await adi(dm)} ile canlı destek yazışması`; sek = "destek"; }
      else { const r = await oku(); if (!ACIK(r.status)) hata("failed-precondition", "kapali"); await ref.update(alan); const h = hedefi(r); ne = anlatMi(r) ? `${await adi(r.by)} üyesinin Bize anlat yazısı` : `${h ? await adi(h) + " hakkındaki" : "Anonim yazı hakkındaki"} şikâyet`; sek = anlatMi(r) ? "anlat" : "sikayet"; }
      const ben = await adi(me);
      await DN.kayit("aktar", { by: me, he: kime, d: [["İş", ne], ["Not", not]] });
      await sendPush(kime, { title: "🛡️ Admin · Sana iş aktarıldı", body: `${ben}: ${ne}.${not ? " " + not : ""}`.slice(0, 180), link: SITE + "?yonetim=" + sek, tag: "adm_aktar" }).catch(x => logger.warn("aktar push", { err: String(x && x.message) }));
      if (process.env.FUNCTIONS_EMULATOR === "true") await db.collection("_testAktar").add({ kime, ne, not });
      return { ok: true };
    }

    if (is === "dmkapat") {
      const uid = String(q.uid || ""), haber = q.haber !== false, metin = haber ? metinAl(q.metin, "metin") : "", th = db.doc(`ekip/${uid}`);
      if (!UID.test(uid)) hata("invalid-argument", "uid");
      // önce not ve sessizlik yazılır: kapanınca çalışan destekKapandi bunu okur. Mesaj "kapat" işaretli: yazışmayı yeniden açmaz, ikinci bildirim atmaz.
      const adB = haber ? await db.doc(`destekAd/${me}`).get().catch(() => null) : null, ad = adB && adB.exists ? String(adB.get("i") || "").slice(0, 20) : ""; // üyenin gördüğü destek adı
      await db.doc(`destekEkip/${uid}`).set({ uid, kapNas: temiz(q.nas, 60), kapNot: temiz(q.not, 300), kapBy: me, kapAt: FV.serverTimestamp(), sessiz: !haber, kimde: FV.delete(), aktarNot: FV.delete() }, { merge: true });
      await db.runTransaction(async tx => {
        const t = await tx.get(th); if (!t.exists) hata("not-found", "yazisma"); if (t.get("durum") === "kapali") return;
        tx.update(th, { durum: "kapali", kapAt: FV.serverTimestamp(), kapBy: me, bekAt: FV.delete(), staffUnread: false, ...(haber ? { last: govde(metin).slice(0, 120), lastAt: FV.serverTimestamp(), lastBy: me, lastStaff: true, userUnread: true } : {}) });
        if (haber) tx.set(th.collection("m").doc(), { from: me, staff: true, role: rolAd(q.rol), ...(ad ? { ad } : {}), t: metin, ts: FV.serverTimestamp(), kapat: true });
      });
      return { ok: true };
    }

    // canlı destekte anlatılan şikâyet: üye adına şikâyet kaydı açılır, yazışma açık kalır
    if (is === "cevir") {
      const uid = String(q.uid || ""), kimi = String(q.kimi || ""), reason = temiz(q.sebep, 60), detay = temiz(q.detay, 500);
      if (!UID.test(uid) || !UID.test(kimi) || uid === kimi || reason.length < 2) hata("invalid-argument", "uid");
      const [a, b] = await Promise.all([db.doc(`users/${uid}`).get(), db.doc(`users/${kimi}`).get()]); if (!a.exists || !b.exists) hata("not-found", "uye");
      const y = db.collection("reports").doc();
      await y.set({ by: uid, key: "u:" + kimi, target: kimi, konu: "Canlı destekte anlattı", reason, ...(detay ? { detay } : {}), preview: null, status: "bekliyor", ts: FV.serverTimestamp(), destek: true });
      await db.doc(`destekEkip/${uid}`).set({ uid, bag: y.id }, { merge: true });
      return { ok: true, rid: y.id };
    }

    // aktarma penceresi: ekip listesi (moderatör config/mods belgesini okuyamaz)
    if (is === "ekip") {
      const e = await ekipListesi(), l = [...new Set([...e.sahip, ...e.yonetici, ...e.moderator])].filter(u => u !== me && UID.test(u)).slice(0, 40);
      const k = await Promise.all(l.map(async u => { const x = await db.doc(`users/${u}`).get().catch(() => null); return x && x.exists ? { uid: u, n: x.get("n") || "?", rol: e.moderator.includes(u) && !e.yonetici.includes(u) && !e.sahip.includes(u) ? "Moderatör" : "Yönetici" } : null; }));
      return { l: k.filter(Boolean) };
    }

    // "Bize anlat"ta kiminle ilgili olduğu: ekip seçer ya da yanlış seçileni düzeltir (29 Aralık 2026). Yazışması kanıt olarak ekli kayıtta kişi değişmez, kanıt başkasına kalırdı.
    if (is === "hedef") {
      const uid = String(q.uid || ""), r = await oku();
      const eski = hedefi(r); if (!UID.test(uid) || uid === r.by || uid === eski) hata("invalid-argument", "uid");
      if (eski && !((anlatMi(r) || r.destek === true) && !(Array.isArray(r.msgs) && r.msgs.length))) hata("failed-precondition", "kanit"); if (!ACIK(r.status)) hata("failed-precondition", "kapali");
      if (!(await db.doc(`users/${uid}`).get()).exists) hata("not-found", "uye");
      await db.runTransaction(async tx => {
        const s = await tx.get(ref); if (!s.exists || !ACIK(s.get("status"))) hata("failed-precondition", "kapali");
        const g = Array.isArray(s.get("hedefler")) ? s.get("hedefler") : [];
        tx.update(ref, { target: uid, hedefBy: me, oto: FV.delete(), hedefler: [...g, { by: me, u: uid, eski: hedefi(s.data()) || null, ts: Date.now() }].slice(-20) });
      });
      return { ok: true };
    }

    // canlı destekte itiraz ettiği yazı (1 Ocak 2027): ne yazmış, neden ve ne zaman kaldırılmış. Bildirimdeki kısa hâli, varsa denetim kaydındaki uzun hâli döner.
    // Anonim yazı sadece yöneticiye döner. Moderatöre "yok" denir, yani yazının anonim olduğu da söylenmez.
    if (is === "kalan") {
      const uid = String(q.uid || ""); if (!UID.test(uid)) hata("invalid-argument", "uid");
      const [e, t, rol] = await Promise.all([db.doc(`destekEkip/${uid}`).get(), db.doc(`ekip/${uid}`).get(), rolesOf(me)]);
      if (!t.exists) return { yok: true };
      const itz = e.exists && e.get("itiraz") === true; if (itz && !/^Kaldırılan/.test(t.get("neden") || "")) return { yok: true }; // uyarıya itiraz
      const ms = x => x && x.toMillis ? x.toMillis() : 0, bl = db.collection(`users/${uid}/notifs`), nid = itz ? e.get("itirazN") : null; let n = null;
      if (nid) { const x = await bl.doc(nid).get(); n = x.exists ? x.data() : null; }
      else { const son = itz && ms(t.get("ozetAt")) || Date.now(), ilk = itz ? 0 : (ms(t.get("lastAt")) || Date.now()) - 7 * 864e5; n = (await bl.where("type", "==", "kaldirildi").get()).docs.map(x => x.data()).filter(x => ms(x.ts) <= son && ms(x.ts) >= ilk).sort((a, b) => ms(b.ts) - ms(a.ts))[0] || null; } // hangi bildirimden yazdığı tutulmuyordu: yazmadan önceki son bildirim. Destek balonundan yazanda son 7 günde kaldırılan
      if (!n || n.type !== "kaldirildi") return { yok: true };
      const kl = n.kal || {}, anon = /^Anonim/.test(kl.ne || ""), z = ms(n.ts); if (anon && !rol.admin) return { yok: true };
      let metin = String(kl.metin || ""); const k = { itiraf: "itirafSil", yorum: "yorumSil", profil: "profilSil" }[kl.tur];
      if (/…$/.test(metin) && k) {
        const bas = metin.slice(0, -1).trim(), l = await db.collection("denetim").where("ts", ">=", new Date(z - 1e4)).where("ts", "<=", new Date(z + 18e4)).limit(100).get().catch(() => ({ docs: [] }));
        for (const x of l.docs) { const v = x.data(), m = v.k === k && (anon ? !v.he : v.he === uid) && (v.d || []).find(y => y.a === "Metin"); if (m && String(m.v).startsWith(bas)) { metin = m.v; break; } }
      }
      return { tur: kl.tur || "", anon, soru: /^Günün sorusu/.test(kl.ne || ""), sebep: kl.sebep || "", metin, ts: z };
    }

    if (is === "uye") {
      const uid = String(q.uid || ""); if (!UID.test(uid)) hata("invalid-argument", "uid");
      const u = await db.doc(`uyarilar/${uid}`).get(); return { uyari: u.exists ? u.get("n") || 0 : 0 };
    }
    hata("invalid-argument", "is");
  });
  const rolAd = r => r === "Yönetici" ? "Yönetici" : "Moderatör";

  // ---- üye: ekibin sorusuna cevap ----
  ex.sikayetCevap = onCallK("sikayetCevap", { enforceAppCheck: false, maxInstances: 5 }, async (req) => {
    const me = req.auth && req.auth.uid; if (!me) hata("unauthenticated", "giris");
    const nid = String((req.data && req.data.nid) || ""), t = temiz(req.data && req.data.t, 1000);
    if (!KIMLIK.test(nid)) hata("invalid-argument", "nid"); if (t.length < 2) hata("invalid-argument", "bos");
    if (await banli(me)) hata("permission-denied", "ban");
    const b = await db.doc(`itirazBag/${nid}`).get();
    if (!b.exists || b.get("uid") !== me || b.get("tur") !== "soru") hata("permission-denied", "yetki");
    const ref = db.doc(`reports/${b.get("rid")}`); let r;
    await db.runTransaction(async tx => {
      const s = await tx.get(ref); if (!s.exists || !ACIK(s.get("status"))) hata("failed-precondition", "kapali");
      r = s.data(); const yaz = Array.isArray(r.yaz) ? r.yaz : [];
      if (yaz.length >= 60 || yaz.filter(x => x.k !== "ekip").length >= 20) hata("resource-exhausted", "cok");
      tx.update(ref, { yaz: [...yaz, { k: b.get("kime") === "hedef" ? "hedef" : "eden", t, ts: Date.now() }], bekCevap: false, yeniCevap: true });
    });
    if (b.get("kime") !== "hedef" && anlatKisi) await anlatKisi.yazidan(b.get("rid"), t); // "kim?" sorusuna adla cevap verdiyse kişi kendiliğinden seçilir
    // anonim yazının sahibi cevap verdiyse adı bildirimde de yazmaz
    const gizli = b.get("kime") === "hedef" && !hedefi(r);
    await adminBildir("sikayet", `${gizli ? "Anonim yazan üye" : await adi(me)} sorduğunuza cevap yazdı: “${t.length > 90 ? t.slice(0, 88).trim() + "…" : t}”`);
    return { ok: true };
  });
  return { ex };
}
module.exports = { kur, imzala, govde, temiz, ACIK, SONUC, IMZA };
