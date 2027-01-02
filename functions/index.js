// Kulis sunucu fonksiyonları (Firebase Cloud Functions, 2. nesil, europe-west1)
// - bildirimTelefona: yeni bildirim gelince kullanıcının telefonuna/tarayıcısına anlık bildirim (FCM) yollar
// - anonimItiraf: takma ad bile görünmeden itiraf; yazarın kimliği sadece sunucuda tutulur
// - davetOdulu: davet linkiyle gelen her 3 yeni üye için davet edene 1 hafta Premium
// - aramaBildirimi: gelen sesli/görüntülü aramayı telefona bildirir
// - erisimKaydi: 5651 için IP + zaman kaydı (2 yıl)
// - verifyPurchase: Google Play abonelik doğrulaması
const { onDocumentCreated, onDocumentUpdated, onDocumentDeleted, onDocumentWritten } = require("firebase-functions/v2/firestore");
const { onCall, onRequest, HttpsError } = require("firebase-functions/v2/https");
const { onSchedule } = require("firebase-functions/v2/scheduler");
const { setGlobalOptions, logger } = require("firebase-functions/v2");
const admin = require("firebase-admin");

admin.initializeApp();
const db = admin.firestore();
const { Timestamp: FTS, FieldPath: FFP } = require("firebase-admin/firestore"); // emülatörde admin.firestore altında olmayabiliyor
const FV = require("firebase-admin/firestore").FieldValue; // yeni firebase-admin sürümlerinde admin.firestore altında olmayabiliyor
setGlobalOptions({ region: "europe-west1", maxInstances: 10 });

// ---------------- App Check (bot ve spam koruması) ----------------
// Her çağrıda "bu istek gerçekten Kulis'ten mi geliyor" jetonu (App Check) var mı bakılır ve günlük sayılır (istatistik/appcheck_<gün>).
// config/appcheck.zorla true olana kadar KİMSE engellenmez: önce ölçülür. Yönetici panelinden açılıp kapatılır (adminAppCheck).
let ACK = { v: false, t: 0 };
async function appCheckZorunlu() {
  if (Date.now() - ACK.t < 60e3) return ACK.v;
  try { const d = await db.doc("config/appcheck").get(); ACK = { v: !!(d.exists && d.data().zorla === true), t: Date.now() }; }
  catch (e) { ACK.t = Date.now(); }
  return ACK.v;
}
function ackGun() { return new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10); }
// Misafir sayfasının düz fetch ile çağırdıkları (jeton gönderemez): sayılmaz, hiçbir zaman engellenmez
const ACK_MUAF = new Set(["misafirAkis", "misafirOlay", "sehirSay"]);
function onCallK(ad, opts, fn) {
  if (ACK_MUAF.has(ad)) return onCall(opts, fn);
  return onCall(opts, async (req) => {
    const ok = !!req.app;
    // sayaç cevabı bekletmez (hız); yazılamazsa önemli değil
    db.doc(`istatistik/appcheck_${ackGun()}`).set(ok ? { ok: FV.increment(1) } : { eksik: FV.increment(1), eksikFn: { [ad]: FV.increment(1) } }, { merge: true }).catch(() => {});
    if (!ok) {
      logger.warn("appcheck-eksik", { fn: ad });
      if (await appCheckZorunlu()) throw new HttpsError("failed-precondition", "Uygulamayı güncelleyip tekrar dene");
    }
    return fn(req);
  });
}

const SITE = "https://kulistr.com/";
const TITLES = { ig: "Kulis Instagram'da 🎬", puan: "Kulis'i puanla ⭐", alkis: "Alkış 👏", astro: "Kulis Astroloğu 🔮", astromasa: "Kulis Astroloğu 🔮", dogum: "İyi ki doğdun 🎂", mektup: "Geçmişten bir mektup 💌", kulissaati: "Kulis Saati 🔴", haftanin: "Haftanın itirafı 👑", soru: "Yeni anonim soru", super: "Süper beğeni", dogrula: "Profil doğrulama", seri: "Seri bozulmasın 🔥", cm: "Yeni yorum", cmbeg: "Yorumuna beğeni", react: "İtirafına tepki", req: "Mesaj isteği", dm: "Yeni mesaj", match: "Eşleştiniz", like: "Biri seni beğendi", call: "Cevapsız arama", perde: "Perde", rapor: "Şikâyetiniz sonuçlandı", kaldirildi: "İçeriğiniz kaldırıldı", uyari: "Uyarı aldınız", ekipsoru: "Kulis Destek Ekibi size yazdı", kilometre: "İtirafın ilgi görüyor", duyuru: "Kulis", fm: "🔴 Kulis FM canlı", hatirla: "Kulis'te seni bekleyenler var" };
// bazı bildirim türleri ayarlarda başka bir anahtarla açılıp kapanır
const TUR_AYAR = { dogum: "duyuru", sahne: "duyuru", cmbeg: "react", ig: "duyuru", puan: "duyuru", astromasa: "hatirla", alkis: "react", mektup: "hatirla", kilometre: "react", super: "like", seri: "hatirla", kulissaati: "hatirla", haftanin: "react" };

// ---------------- Kullanıcı ayarları ----------------
// users/{uid}/settings/main: n (bildirim türü -> açık/kapalı), quiet + qFrom/qTo (Türkiye saatiyle sessiz saatler)
async function settingsOf(uid) {
  const s = await db.doc(`users/${uid}/settings/main`).get().catch(() => null);
  return s && s.exists ? s.data() : {};
}
function inQuiet(st) {
  if (!st.quiet) return false;
  const f = Number.isInteger(st.qFrom) ? st.qFrom : 0, t = Number.isInteger(st.qTo) ? st.qTo : 8;
  const h = (new Date().getUTCHours() + 3) % 24; // Türkiye UTC+3
  return f === t ? false : f < t ? (h >= f && h < t) : (h >= f || h < t);
}
// ---- Uygulama simgesindeki sayı (24 Aralık 2026) ----
// users/{uid}/senkron/rozet { n, k, ts }: okunmamış sayısı. Bildirim gidince sunucu artırır; uygulama açılınca site gerçek sayıyı
// (Mesajlar + zil, src/js/h5-rozet.js) yazar. Yani sayı hiçbir zaman birikip kalmaz: her girişte doğrusuna döner.
async function rozetSay(uid, art) {
  const ref = db.doc(`users/${uid}/senkron/rozet`);
  if (!art) { const d = await ref.get(); return d.exists ? Number(d.get("n")) || 0 : null; }
  return db.runTransaction(async tx => {
    const d = await tx.get(ref), n = Math.min(999, (d.exists ? Number(d.get("n")) || 0 : 0) + art);
    tx.set(ref, { n, k: "sunucu", ts: FV.serverTimestamp() });
    return n;
  });
}
// ek: { art: simgedeki sayı kaç artsın (uygulama içinde okunmamış bir şey bırakan bildirimlerde 1), adet: Android'de bu bildirimin temsil ettiği adet }
async function aramaVeri(tokens, data, ttl) {
  const r = await admin.messaging().sendEachForMulticast({ tokens, data: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, String(v == null ? "" : v)])), android: { priority: "high", ttl: ttl * 1000 } });
  logger.info("push", { tag: data.tag, uygulama: 1, sent: r.successCount, failed: r.failureCount });
}
// ---- iPhone'da gelen arama (29 Aralık 2026): Apple'ın arama ekranı sadece Apple'a doğrudan giden "voip" sinyaliyle açılıyor, Firebase bunu taşımıyor ----
// Telefon anahtarı push kaydındaki "voip" alanında (KulisArama.swift). Sinyal gitmezse o telefona eskisi gibi düz bildirim düşer, arama kaybolmaz.
// Gizli anahtar GitHub gizlisinden (APNS_KEY_P8) functions/.env'e base64 yazılır; Key ID ve Team ID gizli değildir.
const APNS = { kid: "9MZ5328VC8", team: "4P74N46L9B", konu: "com.kulistr.app.voip" };
let apnsJeton = { t: 0, v: "" };
function apnsJetonu() {
  if (apnsJeton.v && Date.now() - apnsJeton.t < 40 * 60e3) return apnsJeton.v;   // Apple 20 dakikadan sık yenilemeyi, 60 dakikadan eskiyi kabul etmiyor
  const p8 = Buffer.from(process.env.APNS_KEY_P8_B64 || "", "base64").toString();
  if (!/PRIVATE KEY/.test(p8)) return "";
  const b = o => Buffer.from(JSON.stringify(o)).toString("base64url"), g = b({ alg: "ES256", kid: APNS.kid }) + "." + b({ iss: APNS.team, iat: Math.floor(Date.now() / 1000) });
  apnsJeton = { t: Date.now(), v: g + "." + crypto.sign("sha256", Buffer.from(g), { key: p8, dsaEncoding: "ieee-p1363" }).toString("base64url") };
  return apnsJeton.v;
}
// l: [{ id: push kaydı, voip: telefon anahtarı }] → { gitti: [push kaydı], olu: [push kaydı] }
async function voipYolla(l, veri, ttl) {
  const sonuc = { gitti: [], olu: [] }, jeton = apnsJetonu();
  if (!jeton) { logger.warn("voip", { hata: "anahtar yok" }); return sonuc; }
  const c = require("http2").connect(EMU_FN && process.env.APNS_DENEME ? process.env.APNS_DENEME : "https://api.push.apple.com");
  c.on("error", e => logger.warn("voip", { hata: String(e && e.message).slice(0, 120) }));
  const govde = JSON.stringify({ aps: {}, ...veri }), hatalar = [];
  await Promise.all(l.map(x => new Promise(bitti => {
    let kod = 0, y = "", r; const son = () => {
      clearTimeout(sure);
      if (kod === 200) sonuc.gitti.push(x.id);
      else { let n = ""; try { n = JSON.parse(y).reason; } catch (e) {} hatalar.push(kod + " " + n); if (kod === 410 || n === "BadDeviceToken" || n === "DeviceTokenNotForTopic") sonuc.olu.push(x.id); }
      bitti();
    };
    const sure = setTimeout(() => { kod = 0; try { r && r.close(); } catch (e) {} son(); }, 5000);
    try {
      r = c.request({ ":method": "POST", ":path": "/3/device/" + x.voip, authorization: "bearer " + jeton, "apns-topic": APNS.konu, "apns-push-type": "voip", "apns-priority": "10", "apns-expiration": String(Math.floor(Date.now() / 1000) + ttl) });
      let bir = 0; const tek = () => { if (!bir++) son(); };
      r.on("response", h => { kod = h[":status"]; }); r.setEncoding("utf8"); r.on("data", d => { y += d; }); r.on("end", tek); r.on("error", () => { kod = 0; tek(); }); r.on("close", tek);
      r.end(govde);
    } catch (e) { son(); }
  })));
  try { c.close(); } catch (e) {}
  logger.info("voip", { sent: sonuc.gitti.length, failed: l.length - sonuc.gitti.length, ...(hatalar.length ? { hata: [...new Set(hatalar)].slice(0, 4) } : {}) });
  return sonuc;
}
async function sendPush(uid, data, ttlSec, ek) {
  const toks = await db.collection(`users/${uid}/push`).get();
  if (toks.empty) return;
  // Kişi Android uygulamasını kurduysa aynı telefondaki Android tarayıcı (web) kaydına ayrıca gönderilmez: aynı bildirim iki kez gelmesin.
  // Bilgisayar ve iPhone tarayıcı kayıtları etkilenmez. (19 Aralık 2026)
  const uaOf = d => String(d.get("ua") || "");
  const uygVar = toks.docs.some(d => uaOf(d).startsWith("kulis-app"));
  const tokens = toks.docs.filter(d => !(uygVar && /Android/i.test(uaOf(d)) && !uaOf(d).startsWith("kulis-app"))).map(d => d.id);
  if (!tokens.length) return;
  const rozet = await rozetSay(uid, (ek && ek.art) || 0).catch(e => { logger.warn("rozet", { uid, err: String(e && e.message) }); return null; });
  if (rozet != null) data = { ...data, rozet: String(rozet) };   // ana ekrana eklenen site: sayıyı service worker yazar
  const adet = Math.max(1, Math.min(999, Number(ek && ek.adet) || 1));
  // Aramayı kendi zil sesiyle, Cevapla/Reddet ile gösterebilen Android sürümü ("ar1", KulisArama.java): sadece veri gider, bildirimi uygulama çizer
  const ar = ek && ek.kanal ? toks.docs.filter(d => tokens.includes(d.id) && uaOf(d).startsWith("kulis-app ar1")).map(d => d.id) : [];
  if (ar.length) {
    await aramaVeri(ar, { ...data, ...(ek.arama || {}) }, ttlSec || 45);
    ar.forEach(t => tokens.splice(tokens.indexOf(t), 1));
    if (!tokens.length) return;
  }
  // iPhone'un kendi arama ekranını açabilen sürüm (1.4, "voip" anahtarı var)
  const vo = ek && ek.arama ? toks.docs.filter(d => tokens.includes(d.id) && uaOf(d).startsWith("kulis-app") && /^[a-f0-9]{64,200}$/.test(String(d.get("voip") || ""))).map(d => ({ id: d.id, voip: d.get("voip") })) : [];
  if (vo.length) {
    const v = await voipYolla(vo, { call: data.call, link: data.link, red: data.red || "", ...ek.arama, ts: Date.now() }, 30).catch(e => { logger.warn("voip", { hata: String(e && e.message).slice(0, 160) }); return { gitti: [], olu: [] }; });
    v.gitti.forEach(t => tokens.splice(tokens.indexOf(t), 1));
    await Promise.all(v.olu.map(t => db.doc(`users/${uid}/push/${t}`).update({ voip: FV.delete() }).catch(() => {})));
    if (!tokens.length) return;
  }
  const res = await admin.messaging().sendEachForMulticast({
    tokens, data,
    webpush: { headers: { Urgency: "high", TTL: String(ttlSec || 86400) } },
    // android.notification sadece Capacitor uygulamasının native anahtarlarında görünür; web (ve eski TWA) anahtarları webpush ile devam eder
    android: { priority: "high", ttl: (ttlSec || 86400) * 1000, notification: { title: String(data.title || "Kulis"), body: String(data.body || ""), tag: String(data.tag || "kulis"), icon: "ic_notification", color: "#FF8A65", notificationCount: adet, ...(ek && ek.kanal ? { channelId: ek.kanal, priority: "max", visibility: "public", defaultSound: true, defaultVibrateTimings: true } : {}) } },
    // iPhone uygulaması (22 Aralık 2026): apns.alert yoksa iPhone ekranda HİÇBİR ŞEY göstermez. Tarayıcı ve Android anahtarları bunu görmezden gelir.
    apns: {
      headers: { "apns-push-type": "alert", "apns-priority": "10", "apns-expiration": String(Math.floor(Date.now() / 1000) + (ttlSec || 86400)), "apns-collapse-id": String(data.tag || "kulis").slice(0, 60) },
      payload: { aps: { alert: { title: String(data.title || "Kulis"), body: String(data.body || "") }, sound: "default", "thread-id": String(data.tag || "kulis"), ...(rozet != null ? { badge: rozet } : {}) } },
    },
  });
  const dead = [];
  res.responses.forEach((r, i) => {
    const c = r.error && r.error.code;
    if (c === "messaging/registration-token-not-registered" || c === "messaging/invalid-registration-token") dead.push(tokens[i]);
  });
  await Promise.all(dead.map(t => db.doc(`users/${uid}/push/${t}`).delete().catch(() => {})));
  logger.info("push", { uid, tag: data.tag, sent: res.successCount, failed: res.failureCount, ...(res.failureCount ? { hata: [...new Set(res.responses.filter(r => r.error).map(r => r.error.code))].slice(0, 4) } : {}) });
}

// Site sayıyı değiştirdi (üye okudu): iPhone uygulamasının simgesindeki sayı sessizce düzelir. Yazısı olmadığı için ekranda bildirim çıkmaz.
// Android'de sayı bekleyen bildirimlerden gelir (site okununca kaldırır), web'de site kendi yazar; onlara gönderilmez.
exports.rozetDuzelt = onDocumentWritten("users/{uid}/senkron/rozet", async (event) => {
  const y = event.data && event.data.after && event.data.after.exists ? event.data.after.data() : null;
  const o = event.data && event.data.before && event.data.before.exists ? event.data.before.data() : null;
  if (!y || y.k !== "site" || (o && o.n === y.n)) return;
  const uid = event.params.uid, toks = await db.collection(`users/${uid}/push`).get();
  const tokens = toks.docs.filter(d => { const ua = String(d.get("ua") || ""); return ua.startsWith("kulis-app") && !/Android/i.test(ua); }).map(d => d.id);
  if (!tokens.length) return;
  const res = await admin.messaging().sendEachForMulticast({
    tokens, apns: { headers: { "apns-push-type": "alert", "apns-priority": "5", "apns-collapse-id": "rozet", "apns-expiration": String(Math.floor(Date.now() / 1000) + 86400) }, payload: { aps: { badge: Math.max(0, Math.min(999, Number(y.n) || 0)) } } },
  });
  logger.info("rozet", { uid, n: y.n, sent: res.successCount, failed: res.failureCount, ...(res.failureCount ? { hata: [...new Set(res.responses.filter(r => r.error).map(r => r.error.code))].slice(0, 4) } : {}) });
});

// ---------------- E-posta (20 Aralık 2026'dan beri Hostinger, Brevo yedek) ----------------
// Bütün mailler functions/posta.js'teki postaGonder'den geçer; kurallar MAIL-KURALLARI.md. Başka yoldan mail atma.
// Telefon bildirimi olmayan ya da 1 gündür girmeyen üyeye, yeni mesaj / eşleşme-beğeni / admin duyurusu için kısa mail.
// Gizlilik: mailde kimin yazdığı ve ne yazdığı yer almaz. Tür başına günde en fazla 1 mail. Her mailde tek tıkla kapatma linki.
// Ayar: config/mail { key: Brevo API anahtarı, gonderen: "bildirim@kulistr.com", gizli: kapatma linki imza anahtarı } (istemciye kapalı)
const crypto = require("crypto");
const kodSinir = require("./kod-sinir.js");
const posta = require("./posta.js");
const yanit = require("./yanit.js");
posta.kur(db);
const MAIL_TUR = { dm: "mesaj", req: "mesaj", match: "begeni", like: "begeni", super: "begeni", cm: "yorum", soru: "soru", call: "arama", perde: "perde" };
// Konular bilerek sade (20 Aralık 2026): kilit ekranında, ortak bilgisayarda "mesaj/yorum/beğeni" anlaşılmasın. Ayrıntı mailin içinde.
const BILDIRIM_KONU = "Kulis'te yeni bildirimin var";
const MAIL_KONU = { mesaj: BILDIRIM_KONU, begeni: BILDIRIM_KONU, yorum: BILDIRIM_KONU, soru: BILDIRIM_KONU, arama: BILDIRIM_KONU, perde: BILDIRIM_KONU, duyuru: "Kulis'ten haber var" };
// Gelen kutusunda konunun yanında görünen önizleme satırı da sade
const BILDIRIM_ON = "Ayrıntısı Kulis'te seni bekliyor.";
const MAIL_BASLIK = { mesaj: "Sana yeni bir mesaj geldi", begeni: "Biri seninle ilgileniyor", yorum: "İtirafına yeni bir yorum geldi", soru: "Biri sana anonim bir soru sordu", arama: "Cevapsız araman var", perde: "Perde zamanı" };
const MAIL_METIN = {
  mesaj: "Kulis'te sana yeni bir mesaj geldi. Okumak için Kulis'e gir.",
  begeni: "Kulis'te biri seni beğendi ya da eşleştiniz. Kim olduğunu görmek için Kulis'e gir.",
  yorum: "İtiraflarından birine yeni bir yorum yazıldı. Ne dendiğini görmek için Kulis'e gir.",
  soru: "Biri sana anonim bir soru sordu. Cevaplamak için Kulis'e gir, istersen hikâyende paylaş.",
  arama: "Kulis'te biri seni aradı ama ulaşamadı. Kim olduğunu görmek için Kulis'e gir.",
  perde: "Bir sohbetinde perde konusu açıldı. Ne olduğunu görmek için Kulis'e gir."
};
const KAPAT_URL = "https://europe-west1-kulis-1647d.cloudfunctions.net/mailKapat";
async function mailAyari() {
  const d = await db.doc("config/mail").get().catch(() => null);
  if (!d || !d.exists) return null;
  const m = d.data();
  if (!m.key && !posta.smtpVar()) return null;
  m.gonderen = posta.GONDEREN;                         // gönderen her zaman aynı: "Kulis" <Bildirim@kulistr.com>
  if (!m.gizli) { m.gizli = crypto.randomBytes(24).toString("hex"); await db.doc("config/mail").set({ gizli: m.gizli }, { merge: true }); }
  return m;
}
const kapatImza = (gizli, uid) => crypto.createHmac("sha256", gizli).update("mailKapat:" + uid).digest("hex").slice(0, 32);
const htmlKac = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// ek: { buton, on }  kapat: https linki ya da boş (boşsa kapatma linki gösterilmez)
function mailHTML(baslik, metin, kapat, alt, link, ek) {
  ek = ek || {};
  return posta.kalip({
    on: ek.on || BILDIRIM_ON,
    govde: posta.baslikSatir(baslik) + posta.metinSatir(metin) + posta.satir(posta.buton(link || SITE + "?src=mail", ek.buton || "Kulis'i aç"), "padding-bottom:4px"),
    alt: alt || "Bu maili Kulis hesabındaki bildirimler için aldın. Kimin yazdığını ve ne yazdığını mailde göstermiyoruz.",
    kapat: /^https:/.test(kapat || "") ? kapat : "", kapatYazi: ek.kapatYazi
  });
}
async function mailGonder(m, to, konu, metin, kapat, o) {
  o = o || {};
  const link = o.link || (SITE + "?src=mail" + (o.etiket ? "-" + o.etiket : "") + (o.ek || ""));
  return posta.postaGonder(m, {
    to, konu, tur: o.etiket || "bildirim", kapat, toplu: !!o.toplu,
    html: mailHTML(o.baslik || konu, metin, kapat, o.alt, link, { buton: o.buton, on: o.on, kapatYazi: o.kapatYazi }),
    text: `${metin}\n\nKulis'i aç: ${link}\n\nBu mailleri bir daha almamak için: ${kapat}\n\nKulis · kulistr.com`
  }, logger);
}
// Hostinger kutu başına günde 1000 mail. 900'de dururuz; otomatik/toplu mailler (hatırlatma, Kulis Saati, herkese mail)
// en fazla 400 harcar, böylece giriş kodu ve mesaj/eşleşme mailleri için her gün en az 500 yer kalır.
const MAIL_TAVAN = posta.TAVAN, MAIL_OTO_TAVAN = posta.OTO_TAVAN;
const mailGun = () => new Date(Date.now() + 3 * 36e5).toISOString().slice(0, 10);
const mailKota = posta.kotaKur(db);
// süreli ban (until) dolduysa ban yok sayılır; until yoksa süresiz
const banAktif = d => { if (!d || !d.exists) return false; const u = d.data().until; return !u || (u.toMillis ? u.toMillis() : +u) > Date.now(); };
const banli = uid => db.doc(`bans/${uid}`).get().then(banAktif).catch(() => true);
// Banlı kişi hesabın kendisinin olduğunu kanıtladıysa (doğru kod, Apple jetonu) bitiş tarihi ve sebep de döner; banlayan kişi asla dönmez (27 Aralık 2026).
const banSureli = uid => db.doc(`bans/${uid}`).get().then(d => banAktif(d) && !!d.data().until).catch(() => false);
async function banHatasi(uid) {
  const d = await db.doc(`bans/${uid}`).get().catch(() => null), b = banAktif(d) ? d.data() : {}, u = b.until;
  return new HttpsError("permission-denied", "ban", { untilMs: u ? (u.toMillis ? u.toMillis() : +u) : null, reason: String(b.reason || ""), aciklama: String(b.aciklama || "") });
}
const kapatLinki = (m, uid, k) => `${KAPAT_URL}?u=${encodeURIComponent(uid)}&t=${kapatImza(m.gizli, uid)}${k ? "&k=" + k : ""}`;
async function mailYedek(uid, n, st) {
  try {
    const tur = MAIL_TUR[n.type];
    if (!tur) return;
    if (tur === "duyuru") return;                       // duyuru mailleri artık duyuruGonder'den doğrudan gider
    if (st.mail === false) return;                      // kullanıcı kapattı
    const m = await mailAyari();
    if (!m) return;                                     // Brevo henüz ayarlanmadı
    const u = await db.doc(`users/${uid}`).get().catch(() => null);
    const ls = u && u.exists && u.data().lastSeen && u.data().lastSeen.toMillis ? u.data().lastSeen.toMillis() : 0;
    const simdi = Date.now();
    if (st.songor === false) { const g = await Promise.race([fmRt().ref("gizliSon/" + uid).get().then(x => x.val() || 0), new Promise(r => setTimeout(() => r(0), 4000))]).catch(() => 0); if (simdi - g < 5 * 60 * 1000) return; } // gizli üye de şu an sitedeyse mail gitmez
    if (simdi - ls < 5 * 60 * 1000) return;             // şu an sitede, bildirimi orada görüyor
    if (m.oto && m.oto.anlik === false) return;          // yönetici bildirim maillerini kapattı
    if (await banli(uid)) return;
    const dref = db.doc(`mailDurum/${uid}`);
    const ok = await db.runTransaction(async tx => {
      const d = await tx.get(dref);
      const son = (d.exists && d.data().bildirimSon) || 0;
      if (simdi - son < 24 * 3600 * 1000) return false; // kişi başı günde en fazla 1 bildirim maili (tür fark etmez)
      tx.set(dref, { bildirimSon: simdi, [tur]: simdi }, { merge: true });
      return true;
    });
    if (!ok) return;
    const au = await admin.auth().getUser(uid).catch(() => null);
    if (!au || !au.email || !au.emailVerified) return;
    if (!(await mailKota("islem"))) { logger.warn("mail-kota-doldu", { tur }); return; }
    const yz = yanit.mailYazi(n, MAIL_BASLIK[tur], MAIL_METIN[tur]);
    await mailGonder(m, au.email, MAIL_KONU[tur], yz.metin, kapatLinki(m, uid), { etiket: tur, baslik: yz.baslik });
    logger.info("mail", { tur });
  } catch (e) { logger.warn("mail-hata", { hata: String(e.message || e).slice(0, 200) }); }
}
// Yönetici panelinden doğrudan mail: "telefonu yok / girmedi" şartı aranmaz; banlıya ve mailleri kapatana gitmez
async function mailDogrudan(uid, metin, konu, havuz, did) {
  const m = await mailAyari();
  if (!m) return "ayarsiz";
  if (await banli(uid)) return "banli";
  const st = await settingsOf(uid);
  if (st.mail === false) return "kapali";
  const au = await admin.auth().getUser(uid).catch(() => null);
  if (!au || !au.email || !au.emailVerified) return "eposta-yok";
  if (!(await mailKota(havuz || "islem"))) return "kota";
  await mailGonder(m, au.email, String(konu || MAIL_KONU.duyuru).slice(0, 80), String(metin).slice(0, 600), kapatLinki(m, uid),
    { etiket: "duyuru", toplu: havuz === "oto", on: String(metin).replace(/\s+/g, " ").slice(0, 90), alt: "Bu maili Kulis ekibi gönderdi, çünkü Kulis üyesisin.", ek: did && /^[A-Za-z0-9]{10,40}$/.test(did) ? "&d=" + did : "" });
  logger.info("mail", { tur: "duyuru" });
  return "gitti";
}
// Giriş bağlantısı maili: Firebase'in kendi gönderdiği mail (firebaseapp.com) Hotmail/Outlook'a çoğu zaman düşmüyor.
// Bağlantıyı Firebase üretir, maili Brevo kulistr.com adresinden gönderir. Kötüye kullanıma karşı adres başına saatte 4, IP başına saatte 10.
exports.girisMaili = onCallK("girisMaili", { enforceAppCheck: false, maxInstances: 5 }, async (req) => {
  const email = String((req.data && req.data.email) || "").trim().toLowerCase();
  if (!/^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/.test(email)) throw new HttpsError("invalid-argument", "eposta");
  const m = await mailAyari();
  if (!m) throw new HttpsError("failed-precondition", "ayarsiz");
  const saat = Math.floor(Date.now() / 36e5), oz = s => crypto.createHash("sha256").update(s).digest("hex").slice(0, 32);
  const ip = ipSinir(req);
  const sayac = async (ad, tavan) => db.runTransaction(async tx => {
    const ref = db.doc(`girisLimit/${ad}_${saat}`), d = await tx.get(ref), n = d.exists ? d.data().n || 0 : 0;
    if (n >= tavan) return false;
    tx.set(ref, { n: n + 1, ts: FV.serverTimestamp() }, { merge: true });
    return true;
  });
  if (!(await sayac("e" + oz(email), 4))) throw new HttpsError("resource-exhausted", "cok");
  if (ip && !(await sayac("i" + oz(ip), 10))) throw new HttpsError("resource-exhausted", "cok");
  const uyeMi = !!(await admin.auth().getUserByEmail(email).catch(() => null)), hv = kodSinir.havuz(uyeMi);
  if (!(await sayac(hv.sayac, hv.saat))) { logger.error("kod-site-siniri", { havuz: hv.sayac }); throw new HttpsError("resource-exhausted", "cok"); }
  if (!(await mailKota(hv.kota))) throw new HttpsError("resource-exhausted", "kota");
  const istenen = String((req.data && req.data.url) || "");
  const url = /^https:\/\/kulistr\.com\/(beta\/)?(\?app=1)?$/.test(istenen) ? istenen : SITE + (req.data && req.data.app === true ? "?app=1" : "");
  const link = await admin.auth().generateSignInWithEmailLink(email, { url, handleCodeInApp: true });
  try {
    await posta.postaGonder(m, {
      to: email, konu: "Kulis'e giriş bağlantın", tur: "giris",
      html: mailHTML("Kulis'e giriş bağlantın", "Kulis'e girmek için aşağıdaki butona bas. Bağlantı tek kullanımlık ve kısa süre geçerli.\nBu isteği sen yapmadıysan bu maili yok sayabilirsin.", "", "Bu maili Kulis'e giriş yapmak istediğin için aldın.", link, { buton: "Kulis'e giriş yap", on: "Giriş bağlantın kısa süre geçerli." }),
      text: `Kulis'e girmek için bu bağlantıya bas:\n${link}\n\nBu isteği sen yapmadıysan bu maili yok sayabilirsin.\n\nKulis · kulistr.com`
    }, logger);
  } catch (e) { logger.warn("giris-mail-hata", { hata: String(e.message || e).slice(0, 160) }); throw new HttpsError("internal", "gonderilemedi"); }
  logger.info("giris-mail");
  return { ok: true };
});
// ---------------- Giriş kodu: girişli cihazdan 6 haneli kod al, başka cihaza (iPhone ana ekran uygulaması gibi) yazıp gir ----------------
// iPhone'da ana ekrandaki Kulis, Safari/Chrome'dan ayrı çalışıyor; Google ve mail girişi tarayıcıda tamamlanıp uygulamaya dönmüyor.
// Kod 1 dakika geçerli, tek kullanımlık. Kod üretmek: kişi başı saatte 6. Kod denemek: IP başı saatte 15.
exports.girisKoduAl = onCallK("girisKoduAl", { enforceAppCheck: false, maxInstances: 3 }, async (req) => {
  const a = req.auth;
  if (!a || !a.token.email_verified) throw new HttpsError("unauthenticated", "giris");
  if (await banli(a.uid)) throw new HttpsError("permission-denied", "ban");
  const saat = Math.floor(Date.now() / 36e5), lref = db.doc(`girisLimit/k${a.uid}_${saat}`);
  const ok = await db.runTransaction(async tx => { const d = await tx.get(lref), n = d.exists ? d.data().n || 0 : 0; if (n >= 6) return false; tx.set(lref, { n: n + 1, ts: FV.serverTimestamp() }, { merge: true }); return true; });
  if (!ok) throw new HttpsError("resource-exhausted", "cok");
  for (let i = 0; i < 5; i++) {
    const kod = String(crypto.randomInt(0, 1e6)).padStart(6, "0"), ref = db.doc(`girisKod/${kod}`);
    const yazildi = await db.runTransaction(async tx => { const d = await tx.get(ref); if (d.exists && d.data().exp > Date.now()) return false; tx.set(ref, { uid: a.uid, exp: Date.now() + 60e3 }); return true; });
    if (yazildi) return { kod, sure: 60 };
  }
  throw new HttpsError("unavailable", "tekrar");
});
exports.girisKoduKullan = onCallK("girisKoduKullan", { enforceAppCheck: false, maxInstances: 5 }, async (req) => {
  const kod = String((req.data && req.data.kod) || "").replace(/\D/g, "");
  if (kod.length !== 6) throw new HttpsError("invalid-argument", "kod");
  const ip = ipSinir(req);
  const saat = Math.floor(Date.now() / 36e5), oz = crypto.createHash("sha256").update(ip || "yok").digest("hex").slice(0, 32);
  const lref = db.doc(`girisLimit/d${oz}_${saat}`);
  const izin = await db.runTransaction(async tx => { const d = await tx.get(lref), n = d.exists ? d.data().n || 0 : 0; if (n >= 15) return false; tx.set(lref, { n: n + 1, ts: FV.serverTimestamp() }, { merge: true }); return true; });
  if (!izin) throw new HttpsError("resource-exhausted", "cok");
  const ref = db.doc(`girisKod/${kod}`);
  const uid = await db.runTransaction(async tx => { const d = await tx.get(ref); if (!d.exists) return null; tx.delete(ref); return d.data().exp > Date.now() ? d.data().uid : null; });
  if (!uid) throw new HttpsError("not-found", "gecersiz");
  if (await banli(uid)) throw new HttpsError("permission-denied", "ban");
  let token;
  try { token = await admin.auth().createCustomToken(uid); }
  catch (e) { logger.error("giris-kodu-token", { hata: String(e.message || e).slice(0, 300) }); throw new HttpsError("internal", "token"); }
  logger.info("giris-kodu");
  return { token };
});
// ---------------- E-posta kodu ile giriş ve üyelik ----------------
// Link yok: maile 6 haneli kod gider, kişi kodu Kulis'in içinde yazar. Ana ekrandaki uygulamadan hiç çıkmadan girilir.
// Kişi e-postasını ya da takma adını yazabilir. Takma adla istenirse kod yine hesabın kendi mailine gider, ekranda mail yarım gösterilir.
// Kod 10 dakika geçerli, tek kullanımlık, 5 yanlış denemede yanar. Kod istemek: adres başına saatte 4, IP başına saatte 10.
// Hesap yoksa (yeni üye) kod doğrulanınca e-postası doğrulanmış hesap açılır. Google ile açılmış hesaba aynı Gmail'le kodla da girilir.
const KOD_SURE = 10 * 60e3, KOD_DENEME = 5;
const ozet = s => crypto.createHash("sha256").update(String(s)).digest("hex");
// IP: X-Forwarded-For'un İLK değerini istemci kendisi yazabilir (sahte IP ile sınır aşılır). Google en sona gerçek adresi ekler,
// o yüzden SON değer alınır. (20 Aralık 2026)
const ipOf = req => String((req.rawRequest && (req.rawRequest.headers["x-forwarded-for"] || req.rawRequest.ip)) || "").split(",").map(x => x.trim()).filter(Boolean).pop() || "";
// Sınır sayaçları için adres: IPv6'da tek bağlantının milyarlarca adresi olur, o yüzden ilk 4 bölüm (/64) sayılır (29 Aralık 2026)
const ipSinir = req => kodSinir.ipGrup(ipOf(req));
const EMU_FN = process.env.FUNCTIONS_EMULATOR === "true";
const maskele = e => {
  const [l, d] = String(e).split("@"), p = String(d || "").split("."), tld = p.length > 1 ? p.pop() : "";
  return `${(l || "")[0] || ""}•••@${(p.join(".") || "")[0] || ""}•••${tld ? "." + tld : ""}`;
};
// Bütün sitedeki saatlik giriş kodu sınırı kod-sinir.js'te. Kodlar 15 gün sonra kendiliğinden silinir (TTL: sil).
const KOD_SAKLA = 15 * 864e5;
const saatSayac = (ad, tavan) => db.runTransaction(async tx => {
  const ref = db.doc(`girisLimit/${ad}_${Math.floor(Date.now() / 36e5)}`), d = await tx.get(ref), n = d.exists ? d.data().n || 0 : 0;
  if (n >= tavan) return false;
  tx.set(ref, { n: n + 1, ts: FV.serverTimestamp() }, { merge: true });
  return true;
});
function kodMailHTML(kod, nick) {
  // kod boşluksuz tek parça: basılı tutunca tamamı seçilsin, kopyalarken araya boşluk girmesin
  return posta.kalip({
    on: "Kod 10 dakika geçerli, kimseyle paylaşma.",
    govde: posta.baslikSatir("Giriş kodun")
      + posta.satir(`Bu kodu Kulis'teki kod ekranına yaz. Kod <b style="color:#F4EEE6">10 dakika</b> geçerli ve tek kullanımlık.`, "font-size:16px;line-height:1.6;color:#C9C3BA;padding-bottom:18px")
      + posta.satir(`<span style="-webkit-user-select:all;user-select:all;font-family:'Courier New',monospace">${kod}</span>`, "font-size:38px;line-height:44px;font-weight:bold;letter-spacing:6px;color:#FF8A65;padding:4px 0 6px")
      + posta.satir("Kodu basılı tutup kopyalayabilirsin.", "font-size:13px;color:#9AA0AC;padding-bottom:20px")
      + (nick ? posta.satir(`Takma adın: <b style="color:#F4EEE6">${posta.kac(nick)}</b>`, "font-size:15px;line-height:1.5;color:#C9C3BA;padding-bottom:16px") : "")
      + posta.satir("Bu kodu kimseyle paylaşma. Kulis Destek Ekibi kodunu asla istemez.", "font-size:15px;line-height:1.5;color:#C9C3BA"),
    alt: "Bu maili Kulis'e giriş yapmak istendiği için aldın. Bu isteği sen yapmadıysan maili yok sayabilirsin, kod kullanılmazsa kendiliğinden geçersiz olur."
  });
}
// ---------------- İnceleme girişi (14 Aralık 2026) ----------------
// Meta'nın reklam inceleme ekibi Gmail'e giremiyor (Google yeni cihazda telefona kod soruyor), bu yüzden mail kodunu da göremiyor.
// incelemeGiris/ayar belgesinde tek bir hesap (email) ve sabit bir 6 haneli kodun tuzlu özeti durur. Kodun kendisi hiçbir yerde yazmaz.
// Bu hesap için "E-posta ile giriş" maile kod göndermez; kişi sabit kodu yazar ve girer. Süre dolunca (bitis) ya da acik:false olunca
// her şey eski haline döner. Hesap yönetici ya da moderatörse bu yoldan giriş YAPILAMAZ. 100 yanlış denemede kendiliğinden kapanır.
const INCELEME_YANLIS = 100;
async function incelemeAyari() {
  const d = await db.doc("incelemeGiris/ayar").get().catch(() => null);
  if (!d || !d.exists) return null;
  const v = d.data();
  if (v.acik !== true || !(v.bitis > Date.now()) || typeof v.email !== "string" || typeof v.h !== "string" || v.h.length !== 64 || !v.tuz) return null;
  return v;
}
async function incelemeKoduGir(v, kod) {
  const dogru = crypto.timingSafeEqual(Buffer.from(ozet(v.tuz + ":" + kod)), Buffer.from(v.h));
  if (!dogru) {
    const n = (v.yanlis || 0) + 1;
    await db.doc("incelemeGiris/ayar").set(n >= INCELEME_YANLIS ? { yanlis: n, acik: false } : { yanlis: n }, { merge: true }).catch(() => {});
    logger.warn("inceleme-yanlis", { n });
    throw new HttpsError("invalid-argument", "yanlis");
  }
  let au = await admin.auth().getUserByEmail(v.email).catch(e => { if (e && e.code === "auth/user-not-found") return null; throw e; });
  let yeni = false;
  if (!au) { au = await admin.auth().createUser({ email: v.email, emailVerified: true }); yeni = true; }
  if ((await rolesOf(au.uid)).mod) { logger.warn("inceleme-yetkili-hesap"); throw new HttpsError("permission-denied", "yetkili"); }
  if (au.disabled || await banli(au.uid)) throw new HttpsError("permission-denied", "ban");
  if (!au.emailVerified) au = await admin.auth().updateUser(au.uid, { emailVerified: true });
  let token;
  try { token = await admin.auth().createCustomToken(au.uid); }
  catch (e) { logger.error("inceleme-token", { hata: String(e.message || e).slice(0, 300) }); throw new HttpsError("internal", "token"); }
  await db.doc("incelemeGiris/ayar").set({ sonGiris: FV.serverTimestamp(), girisSay: FV.increment(1) }, { merge: true }).catch(() => {});
  logger.info("inceleme-giris", { yeni });
  return { token, yeni };
}
exports.epostaKoduGonder = onCallK("epostaKoduGonder", { enforceAppCheck: false, maxInstances: 5 }, async (req) => {
  const kim = String((req.data && req.data.kim) || "").trim();
  if (kim.length < 3 || kim.length > 254) throw new HttpsError("invalid-argument", "bos");
  const ip = ipSinir(req);
  if (ip && !(await saatSayac("i" + ozet(ip).slice(0, 32), 10))) throw new HttpsError("resource-exhausted", "cok");
  let email, maske = false;
  if (kim.includes("@")) {
    email = kim.toLowerCase();
    if (!/^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/.test(email)) throw new HttpsError("invalid-argument", "eposta");
  } else {
    const n = kim.replace(/^@/, "").toLocaleLowerCase("tr");
    if (!/^[^\s/]{3,16}$/.test(n)) throw new HttpsError("not-found", "takma");
    const s = await db.doc(`nicks/${n}`).get().catch(() => null);
    const uid = s && s.exists && s.data().uid;
    const au = uid ? await admin.auth().getUser(uid).catch(() => null) : null;
    if (!au || !au.email) throw new HttpsError("not-found", "takma");
    email = au.email.toLowerCase(); maske = true;
  }
  const inc = await incelemeAyari();
  if (inc && email === inc.email) {
    logger.info("inceleme-kod-istek");
    return { ref: ozet("kod:" + email).slice(0, 40), hedef: maske ? maskele(email) : email, sure: KOD_SURE / 1000 };
  }
  if (!(await saatSayac("e" + ozet(email).slice(0, 32), 4))) throw new HttpsError("resource-exhausted", "cok");
  // mailde takma adı da yazalım: takma adını unutan buradan öğrenir
  let nick = "";
  const var0 = await admin.auth().getUserByEmail(email).catch(() => null);
  // üye olanla olmayanın sınırı ayrı: uydurma adreslerle dolan sınır üyelerin girişini kapatamaz
  const hv = kodSinir.havuz(!!var0);
  if (!(await saatSayac(hv.sayac, hv.saat))) { logger.error("kod-site-siniri", { havuz: hv.sayac }); throw new HttpsError("resource-exhausted", "cok"); }
  if (var0) {
    // Süreli banlıya kod gider: sebebi ve bitiş tarihini doğru kodu yazınca görür. Burada söylenmez, adresi herkes yazabilir.
    if (await banli(var0.uid) && (var0.disabled || !(await banSureli(var0.uid)))) throw new HttpsError("permission-denied", "ban");
    const u = await db.doc(`users/${var0.uid}`).get().catch(() => null);
    nick = (u && u.exists && u.data().n) || "";
  }
  const m = EMU_FN ? null : await mailAyari();
  if (!EMU_FN && !m) throw new HttpsError("failed-precondition", "ayarsiz");
  if (!EMU_FN && !(await mailKota(hv.kota))) throw new HttpsError("resource-exhausted", "kota");
  const kod = String(crypto.randomInt(0, 1e6)).padStart(6, "0"), ref = ozet("kod:" + email).slice(0, 40);
  await db.doc(`epostaKod/${ref}`).set({ email, h: ozet(ref + ":" + kod), exp: Date.now() + KOD_SURE, deneme: 0, ts: FV.serverTimestamp(), sil: FTS.fromMillis(Date.now() + KOD_SAKLA) });
  if (EMU_FN) { await db.doc("_test/sonKod").set({ email, kod, nick }); }
  else {
    try {
      await posta.postaGonder(m, {
        to: email, konu: `Kulis giriş kodun: ${kod}`, tur: "giris-kod",
        html: kodMailHTML(kod, nick),
        text: `Kulis giriş kodun: ${kod}\n\nBu kodu Kulis'teki kod ekranına yaz. Kod 10 dakika geçerli ve tek kullanımlık.${nick ? `\nTakma adın: ${nick}` : ""}\n\nBu kodu kimseyle paylaşma. Kulis Destek Ekibi kodunu asla istemez.\nBu isteği sen yapmadıysan maili yok sayabilirsin.\n\nKulis · kulistr.com`
      }, logger);
    } catch (e) { await db.doc(`epostaKod/${ref}`).delete().catch(() => {}); logger.warn("kod-mail-hata", { hata: String(e.message || e).slice(0, 160) }); throw new HttpsError("internal", "gonderilemedi"); }
  }
  logger.info("kod-mail", { takmaAdla: maske, yeni: !var0 });
  return { ref, hedef: maske ? maskele(email) : email, sure: KOD_SURE / 1000 };
});
exports.epostaKoduGir = onCallK("epostaKoduGir", { enforceAppCheck: false, maxInstances: 5 }, async (req) => {
  const ref = String((req.data && req.data.ref) || "").replace(/[^a-f0-9]/g, "").slice(0, 40);
  const kod = String((req.data && req.data.kod) || "").replace(/\D/g, "");
  if (ref.length !== 40 || kod.length !== 6) throw new HttpsError("invalid-argument", "kod");
  const ip = ipSinir(req);
  if (!(await saatSayac("v" + ozet(ip || "yok").slice(0, 32), 30))) throw new HttpsError("resource-exhausted", "cok");
  const inc = await incelemeAyari();
  if (inc && ref === ozet("kod:" + inc.email).slice(0, 40)) return incelemeKoduGir(inc, kod);
  const dref = db.doc(`epostaKod/${ref}`);
  const s = await db.runTransaction(async tx => {
    const d = await tx.get(dref);
    if (!d.exists) return { hata: "gecersiz" };
    const v = d.data();
    if (!(v.exp > Date.now())) { tx.delete(dref); return { hata: "sure" }; }
    if (v.h !== ozet(ref + ":" + kod)) {
      const n = (v.deneme || 0) + 1;
      if (n >= KOD_DENEME) { tx.delete(dref); return { hata: "yandi" }; }
      tx.update(dref, { deneme: n });
      return { hata: "yanlis", kalan: KOD_DENEME - n };
    }
    tx.delete(dref);
    return { email: v.email };
  });
  if (s.hata === "yanlis" || s.hata === "yandi") await Promise.race([DN.canli("sorun", "m_kodYanlis"), new Promise(r => setTimeout(r, 800))]); // cevabı bekletmesin
  if (s.hata) throw new HttpsError(s.hata === "yanlis" ? "invalid-argument" : "not-found", s.hata, s.kalan ? { kalan: s.kalan } : undefined);
  let au = await admin.auth().getUserByEmail(s.email).catch(e => { if (e && e.code === "auth/user-not-found") return null; throw e; });
  let yeni = false;
  if (!au) { au = await admin.auth().createUser({ email: s.email, emailVerified: true }); yeni = true; }
  else if (!au.emailVerified) {
    // 23 Aralık 2026: bu adresle daha önce doğrulanmadan açılmış hesap başkasının (şifresiyle) olabilir. Profili yoksa silinip temiz
    // hesap açılır; profili varsa şifresi değişir, bağlı girişleri ve açık oturumları düşer. Yani eski sahibi içeri giremez.
    if (au.disabled || await banli(au.uid)) throw await banHatasi(au.uid);
    if (!(await db.doc(`users/${au.uid}`).get()).exists) {
      await admin.auth().deleteUser(au.uid);
      au = await admin.auth().createUser({ email: s.email, emailVerified: true }); yeni = true;
    } else {
      const bagli = (au.providerData || []).map(x => x.providerId).filter(x => x && x !== "password");
      au = await admin.auth().updateUser(au.uid, { emailVerified: true, password: crypto.randomBytes(32).toString("base64url"), ...(bagli.length ? { providersToUnlink: bagli } : {}) });
      await admin.auth().revokeRefreshTokens(au.uid);
    }
  }
  if (au.disabled || await banli(au.uid)) throw await banHatasi(au.uid);
  let token;
  try { token = await admin.auth().createCustomToken(au.uid); }
  catch (e) { logger.error("kod-token", { hata: String(e.message || e).slice(0, 300) }); throw new HttpsError("internal", "token"); }
  logger.info("kod-giris", { yeni });
  return { token, yeni };
});
// ---------------- Sitede Apple ile giriş (23 Aralık 2026) ----------------
// iPhone uygulaması Firebase'in kendi Apple girişini kullanıyor (com.kulistr.app). Firebase tek kayıt adı kabul ettiği için sitenin kaydını
// (com.kulistr.web) reddediyor; ayarı değiştirmek uygulamadaki girişi bozardı. O yüzden Apple'ın verdiği kimlik jetonunu burada biz doğrularız.
// Apple kişiye aynı geliştiricinin uygulamasında ve sitesinde aynı numarayı (sub) verir: uygulamada Apple ile üye olan sitede aynı hesaba girer.
// Aynı e-posta başka yöntemle kayıtlıysa kendiliğinden bağlanmaz ("var"): uygulamadaki davranışın aynısı.
const APPLE_SITE_ID = "com.kulistr.web";
let appleAnahtar = { t: 0, l: [] };
async function appleAnahtarBul(kid) {
  if (EMU_FN) { const d = await db.doc("_test/appleAnahtar").get(); return d.exists && d.data().kid === kid ? JSON.parse(d.data().jwk) : null; }
  const bul = () => appleAnahtar.l.find(k => k.kid === kid && k.kty === "RSA");
  if ((!bul() && Date.now() - appleAnahtar.t > 60e3) || Date.now() - appleAnahtar.t > 6 * 36e5) {
    const r = await fetch("https://appleid.apple.com/auth/keys", { signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error("apple anahtar " + r.status);
    appleAnahtar = { t: Date.now(), l: (await r.json()).keys || [] };
  }
  return bul() || null;
}
async function appleJetonDogrula(jeton, nonce) {
  const p = jeton.split(".");
  if (p.length !== 3) return null;
  let h, v; try { h = JSON.parse(Buffer.from(p[0], "base64url").toString()); v = JSON.parse(Buffer.from(p[1], "base64url").toString()); } catch (e) { return null; }
  if (!h || !v || h.alg !== "RS256" || typeof h.kid !== "string") return null;
  const jwk = await appleAnahtarBul(h.kid);
  if (!jwk) return null;
  if (!crypto.verify("RSA-SHA256", Buffer.from(p[0] + "." + p[1]), crypto.createPublicKey({ key: jwk, format: "jwk" }), Buffer.from(p[2], "base64url"))) return null;
  const sn = Date.now() / 1000;
  if (v.iss !== "https://appleid.apple.com" || v.aud !== APPLE_SITE_ID || !(v.exp > sn) || !(v.iat > sn - 900) || !(v.iat < sn + 120)) return null;
  if (v.nonce !== ozet(nonce) || typeof v.sub !== "string" || v.sub.length < 5 || v.sub.length > 128) return null;
  return v;
}
exports.appleSiteGir = onCallK("appleSiteGir", { enforceAppCheck: false, maxInstances: 5 }, async (req) => {
  const jeton = req.data && req.data.jeton, nonce = req.data && req.data.nonce;
  if (typeof jeton !== "string" || jeton.length < 100 || jeton.length > 5000 || typeof nonce !== "string" || !/^[a-f0-9]{32,128}$/.test(nonce)) throw new HttpsError("invalid-argument", "jeton");
  if (!(await saatSayac("a" + ozet(ipSinir(req) || "yok").slice(0, 32), 30))) throw new HttpsError("resource-exhausted", "cok");
  let v; try { v = await appleJetonDogrula(jeton, nonce); } catch (e) { logger.error("apple-site-anahtar", { hata: String(e.message || e).slice(0, 200) }); throw new HttpsError("unavailable", "apple"); }
  if (!v) { logger.warn("apple-site-gecersiz"); throw new HttpsError("invalid-argument", "gecersiz"); }
  // aynı jeton ikinci kez kullanılamaz
  if (!(await saatSayac("aj" + ozet(jeton).slice(0, 40), 1))) throw new HttpsError("invalid-argument", "gecersiz");
  const yok = e => { if (e && e.code === "auth/user-not-found") return null; throw e; };
  const email = typeof v.email === "string" ? v.email.toLowerCase() : "", dogru = v.email_verified === true || v.email_verified === "true";
  let au = await admin.auth().getUserByProviderUid("apple.com", v.sub).catch(yok), yeni = false;
  if (!au) {
    if (!email || !dogru) throw new HttpsError("failed-precondition", "mailsiz");
    if (await admin.auth().getUserByEmail(email).catch(yok)) throw new HttpsError("already-exists", "var");
    au = await admin.auth().createUser({ email, emailVerified: true });
    try { au = await admin.auth().updateUser(au.uid, { providerToLink: { providerId: "apple.com", uid: v.sub, email } }); }
    catch (e) { await admin.auth().deleteUser(au.uid).catch(() => {}); logger.error("apple-site-bagla", { hata: String(e.message || e).slice(0, 200) }); throw new HttpsError("internal", "bagla"); }
    yeni = true;
  }
  if (au.disabled || await banli(au.uid)) throw await banHatasi(au.uid);
  if (!au.emailVerified && dogru && au.email && au.email.toLowerCase() === email) await admin.auth().updateUser(au.uid, { emailVerified: true });
  let token;
  try { token = await admin.auth().createCustomToken(au.uid); }
  catch (e) { logger.error("apple-site-token", { hata: String(e.message || e).slice(0, 300) }); throw new HttpsError("internal", "token"); }
  logger.info("apple-site-giris", { yeni });
  return { token, yeni };
});
// Silinen eşleşme (13 Aralık 2026): eşleşmeden gelen sohbet silinince iki kişi 30 gün boyunca yeniden eşleşemez,
// birbirine istek atamaz. Kayıt eslesBitis/{cid} (until: bitiş zamanı). Süre dolunca kendiliğinden geçer.
const ESLES_BEKLE_GUN = 30;
async function eslesBekliyor(x, y) {
  const cid = x < y ? x + "_" + y : y + "_" + x;
  const d = await db.doc(`eslesBitis/${cid}`).get().catch(() => null);
  if (d && d.exists && d.get("kim")) return false; // reddedilen mesaj isteği: sadece istek atamaz, beğeni ve eşleşme serbest (kadin.js)
  const u = d && d.exists ? d.get("until") : null;
  return !!(u && u.toMillis && u.toMillis() > Date.now());
}
// Biten eşleşmeyi kapatır: 30 günlük bekleme kaydı + aradaki bütün beğeniler (anonim dahil) silinir. Sohbet belgesine dokunmaz.
async function eslesmeyiKapat(x, y, by) {
  const cid = x < y ? x + "_" + y : y + "_" + x;
  await db.doc(`eslesBitis/${cid}`).set({ members: [x, y].sort(), by, ts: FV.serverTimestamp(), until: FTS.fromMillis(Date.now() + ESLES_BEKLE_GUN * 864e5) });
  const sil = [db.doc(`likes/${x}_${y}`), db.doc(`likes/${y}_${x}`), db.doc(`users/${x}/anonBegenen/${y}`), db.doc(`users/${y}/anonBegenen/${x}`)];
  for (const [p, q] of [[x, y], [y, x]]) {
    const ow = await db.collection("anonOwners").where("uid", "==", p).limit(300).get();
    ow.docs.forEach(d => sil.push(db.doc(`anonBegeni/${d.id}_${q}`)));
  }
  for (let i = 0; i < sil.length; i += 450) { const b = db.batch(); sil.slice(i, i + 450).forEach(r => b.delete(r)); await b.commit(); }
}
// İki kişi birbirini zaten beğenmiş (karşılıklı beğeni = daha önce eşleşmişler) ama aralarında sohbet yoksa, o eşleşmenin sohbeti silinmiş demektir:
// yeniden açılmaz. (13 Aralık 2026 öncesi silinen eşleşmelerde bekleme kaydı yoktu; günlük tarama bu yüzden onları geri açıyordu.)
async function bitmisEslesmeMi(x, y) {
  const cid = x < y ? x + "_" + y : y + "_" + x;
  const [l1, l2, ch] = await Promise.all([db.doc(`likes/${x}_${y}`).get(), db.doc(`likes/${y}_${x}`).get(), db.doc(`chats/${cid}`).get()]);
  return l1.exists && l2.exists && !ch.exists;
}
// Kişinin eski, silinmiş eşleşmelerini kapatır (uygulama açılışında günde bir): karşılıklı beğeni var, sohbet yok -> bekleme + beğeniler silinir
exports.bitenEslesmeler = onCallK("bitenEslesmeler", { enforceAppCheck: false, maxInstances: 3 }, async (req) => {
  const a = req.auth;
  if (!a || !a.token.email_verified) throw new HttpsError("unauthenticated", "giris");
  const me = a.uid;
  const ls = await db.collection("likes").where("from", "==", me).limit(300).get();
  let kapandi = 0;
  for (const l of ls.docs) {
    const o = l.get("to");
    if (typeof o !== "string" || !/^[A-Za-z0-9]{10,40}$/.test(o) || o === me) continue;
    if (await eslesBekliyor(me, o)) continue;
    if (await bitmisEslesmeMi(me, o)) { await eslesmeyiKapat(me, o, me); kapandi++; }
  }
  return { kapandi };
});
// Sohbet silme (eşleşme sohbetleri): bekleme kaydı + aradaki bütün beğeniler (anonim dahil) silinir, sonra sohbet belgesi silinir.
// Mesajları sohbetTemizle sohbetArsiv'e taşır (sohbet geçmişi Firebase'den silinmez). Karşı tarafa bildirim gitmez.
exports.eslesmeBitir = onCallK("eslesmeBitir", { enforceAppCheck: false, maxInstances: 5 }, async (req) => {
  const a = req.auth;
  if (!a || !a.token.email_verified) throw new HttpsError("unauthenticated", "giris");
  const cids = Array.isArray(req.data && req.data.cids) ? req.data.cids.slice(0, 50).map(String) : [];
  let n = 0;
  for (const cid of cids) {
    if (!/^[A-Za-z0-9]{10,40}_[A-Za-z0-9]{10,40}$/.test(cid)) continue;
    const ref = db.doc(`chats/${cid}`);
    const c = await ref.get();
    if (!c.exists) continue;
    const m = c.get("members") || [];
    if (m.length !== 2 || !m.includes(a.uid)) continue;
    const o = m[0] === a.uid ? m[1] : m[0];
    if (c.get("match") === true) await eslesmeyiKapat(a.uid, o, a.uid);
    await ref.delete();
    n++;
  }
  return { n };
});
// Keşfet'te anonim itirafa sağa kaydırma: beğeni yazara bildirim olarak gider. Yazarın kimliği beğenene asla dönmez, kendiliğinden eşleşme olmaz.
exports.anonBegen = onCallK("anonBegen", { enforceAppCheck: false, maxInstances: 5 }, async (req) => {
  const a = req.auth;
  if (!a || !a.token.email_verified) throw new HttpsError("unauthenticated", "giris");
  const pid = String((req.data && req.data.pid) || "");
  if (!/^[A-Za-z0-9]{10,40}$/.test(pid)) throw new HttpsError("invalid-argument", "pid");
  if (await banli(a.uid)) throw new HttpsError("permission-denied", "ban");
  if (await ITD.yazamaz(a.uid)) throw new HttpsError("failed-precondition", "itirafsiz");
  const p = await db.doc(`posts/${pid}`).get();
  if (!p.exists || !p.data().anon) throw new HttpsError("not-found", "yok");
  const o = await db.doc(`anonOwners/${pid}`).get();
  const sahip = o.exists ? o.data().uid : null;
  if (!sahip || sahip === a.uid) return { ok: true };
  if (await eslesBekliyor(sahip, a.uid)) return { ok: true }; // yakın zamanda biten eşleşme: beğeni kaydedilmez
  // zaten eşleşmiş ya da sohbeti olan ikili: başka itirafını beğenmesi yeni bildirim/eşleşme doğurmaz
  const cid0 = sahip < a.uid ? sahip + "_" + a.uid : a.uid + "_" + sahip;
  if ((await db.doc(`chats/${cid0}`).get()).exists) return { ok: true }; // cevap her durumda aynı: fark, yazarı ele verir
  if (!(await yasUyumlu(a.uid, sahip, null, YAS_DILIM_ANON))) return { ok: true }; // yaş aralıkları uymuyor: beğeni kaydedilmez, bildirim gitmez
  const ref = db.doc(`anonBegeni/${pid}_${a.uid}`);
  const ilk = await db.runTransaction(async tx => { const d = await tx.get(ref); if (d.exists) return false; tx.set(ref, { ts: FV.serverTimestamp() }); return true; });
  if (!ilk) return { ok: true };
  if (await db.doc(`users/${sahip}/blocks/${a.uid}`).get().then(x => x.exists).catch(() => false)) return { ok: true };
  await db.collection(`users/${sahip}/notifs`).add({ from: a.uid, type: "like", text: "anonim itirafını Keşfet'te beğendi 💫", go: { post: pid }, ts: FV.serverTimestamp(), read: false });
  // 15 Aralık 2026: anonim itirafa beğeni ASLA kendiliğinden eşleşme açmaz (sahip bu kişiyi önceden beğenmiş olsa bile).
  // Kimliğini göstermek yazarın kararı: beğeni "Seni beğenenler"e düşer, eşleşme sadece yazar geri beğenince (anonGeriBegen) açılır.
  const sahipBegendi = await db.doc(`likes/${sahip}_${a.uid}`).get().then(x => x.exists).catch(() => false);
  if (sahipBegendi && await bitmisEslesmeMi(sahip, a.uid)) { await eslesmeyiKapat(sahip, a.uid, a.uid); return { ok: true }; } // silinmiş eski eşleşme
  // "Seni beğenenler" listesinde görünsün diye: sadece itiraf sahibinin okuyabildiği yere yazılır
  await db.doc(`users/${sahip}/anonBegenen/${a.uid}`).set({ from: a.uid, pid, ts: FV.serverTimestamp() });
  return { ok: true };
});
// 23 Aralık 2026: eskiden sohbetin olan kişilerin anonim itiraf numaraları dönüyordu; tek bir mesaj isteği atmak yazarı bulmaya yetiyordu.
// Artık hep boş döner (eski sürümler çağırmaya devam ettiği için duruyor). Tanıdığın anonim kartı çıkabilir ama beğeni ona iletilmez (anonBegen).
exports.anonTanidik = onCallK("anonTanidik", { enforceAppCheck: false, maxInstances: 5 }, async (req) => {
  const a = req.auth;
  if (!a || !a.token.email_verified) throw new HttpsError("unauthenticated", "giris");
  return { pids: [] };
});
// ---- Eşleş'te yaş aralığı (17 Aralık 2026) ----
// Ayarlar > Kimler bana yazabilir > Yaş aralığı (settings/main yasMin/yasMax, 18–60; 60 = "60+") artık Eşleş'i de etkiler.
// İki yönlü: karşı tarafın yaşı benim aralığımda VE benim yaşım onun aralığında olmalı. Yaşlar private/info.b'den hesaplanır,
// kimseye dönmez: istemciye sadece "uygun / değil" gider. Aralığı açık (18–60+) olan herkes için o yön her zaman uygundur.
const YAS_ALT = 18, YAS_UST = 60;
function yasHesap(b) {
  if (!b || !b.y) return null;
  const n = new Date(Date.now() + 3 * 3600e3); // Türkiye saati
  let a = n.getUTCFullYear() - Number(b.y);
  const m = Number(b.m) || 1, d = Number(b.d) || 1;
  if (n.getUTCMonth() + 1 < m || (n.getUTCMonth() + 1 === m && n.getUTCDate() < d)) a--;
  return Number.isFinite(a) ? a : null;
}
function aralikAcik(st) { const a = Number(st.yasMin) || YAS_ALT, b = Number(st.yasMax) || YAS_UST; return a <= YAS_ALT && b >= YAS_UST; }
// Aralığı birer birer kaydıran biri kimsenin tam yaşını bulamasın (23 Aralık 2026): karşı tarafın yaşı tek tek değil dilim dilim
// karşılaştırılır. Üyede 3, anonim itiraf yazarında 5 yıllık dilim; aralık dilime değiyorsa uygun sayılır (uçlarda 1-2 yaş pay).
const YAS_DILIM = 3, YAS_DILIM_ANON = 5;
function araliktaDilim(st, yas, dilim) {
  if (aralikAcik(st)) return true;
  if (yas == null) return false;
  const a = Number(st.yasMin) || YAS_ALT, b = Number(st.yasMax) || YAS_UST;
  const tas = dilim === YAS_DILIM_ANON ? 0 : YAS_ALT, alt = tas + Math.floor((yas - tas) / dilim) * dilim, ust = alt + dilim - 1;
  return ust >= a && (b >= YAS_UST || alt <= b);
}
function aralikta(st, yas) {
  if (aralikAcik(st)) return true;
  if (yas == null) return false;
  const a = Number(st.yasMin) || YAS_ALT, b = Number(st.yasMax) || YAS_UST;
  return yas >= a && (b >= YAS_UST || yas <= b);
}
async function yasBilgi(uid, cache) {
  if (cache && cache.has(uid)) return cache.get(uid);
  const [i, s] = await Promise.all([db.doc(`users/${uid}/private/info`).get().catch(() => null), db.doc(`users/${uid}/settings/main`).get().catch(() => null)]);
  const v = { b: (i && i.exists && i.get("b")) || null, yas: yasHesap(i && i.exists ? i.get("b") : null), st: s && s.exists ? s.data() : {} };
  if (cache) cache.set(uid, v);
  return v;
}
// x: soran, y: karşı taraf (yaşı saklanan)
async function yasUyumlu(x, y, cache, dilim) {
  const [a, b] = await Promise.all([yasBilgi(x, cache), yasBilgi(y, cache)]);
  return araliktaDilim(a.st, b.yas, dilim || YAS_DILIM) && aralikta(b.st, a.yas);
}
// İtirafını silip yayında itirafı kalmayan üye eşleşemez (27 Aralık 2026): itiraf-durum.js
const ITD = require("./itiraf-durum.js")({ db, FV, logger });
Object.assign(exports, ITD.ex);
Object.assign(exports, require("./cihaz.js")({ db, admin, FV, logger }).ex); // telefonun bildirimi tek hesaba gider
// Benzer takma ad: i ile ı aynı sayılır (functions/benzer-ad.js). Ad alınınca ya da bırakılınca adIz kaydı yenilenir.
exports.benzerAd = onDocumentWritten({ document: "nicks/{nick}", retry: true }, ev => ev.time && Date.now() - Date.parse(ev.time) > 864e5 ? null : require("./benzer-ad.js")({ db }).yenile((ev.data.after.exists ? ev.data.after : ev.data.before).ref.id)); // ev.params Türkçe harfi bozuk veriyor, ad belgenin kendisinden okunur
// g: kişiye özel uyumun gökyüzü puanı (functions/uyum.js). Anonim itiraflar için dönmez.
// e: etkileşim puanları (functions/uyum-iz.js); iz hiç kurulmadıysa dönmez.
const UIZ = require("./uyum-iz.js")({ db, FV, logger, onSchedule });
Object.assign(exports, UIZ.ex);
const gokUyum = require("./uyum.js")({ astroUtc: (...x) => astroUtc(...x), logger });
// Eşleş kartları ve "Seni beğenenler" için toplu kontrol: kişiler (uids) ve anonim itiraflar (pids). Anonim itirafın sahibi asla dönmez.
exports.eslesYas = onCallK("eslesYas", { enforceAppCheck: false, maxInstances: 5 }, async (req) => {
  const a = req.auth;
  if (!a || !a.token.email_verified) throw new HttpsError("unauthenticated", "giris");
  const me = a.uid, ok = v => typeof v === "string" && /^[A-Za-z0-9]{10,40}$/.test(v);
  const uids = [...new Set((Array.isArray(req.data && req.data.uids) ? req.data.uids : []).filter(ok))].filter(x => x !== me).slice(0, 300);
  const pids = [...new Set((Array.isArray(req.data && req.data.pids) ? req.data.pids : []).filter(ok))].slice(0, 300);
  const cache = new Map(), u = {}, p = {}, g = {}, e = {};
  const [ben, kilitli, iz] = await Promise.all([yasBilgi(me, cache), ITD.kilitliler(), uids.length ? UIZ.oku() : null]);
  for (let i = 0; i < uids.length; i += 40) await Promise.all(uids.slice(i, i + 40).map(async x => { u[x] = !kilitli.has(x) && await yasUyumlu(me, x, cache); g[x] = gokUyum(ben.b, (await yasBilgi(x, cache)).b); if (iz) e[x] = UIZ.puan(me, x, iz[me], iz[x]); }));
  const sahip = {};
  for (let i = 0; i < pids.length; i += 30) {
    const q = await db.getAll(...pids.slice(i, i + 30).map(x => db.doc(`anonOwners/${x}`)));
    q.forEach(d => { if (d.exists && d.get("uid")) sahip[d.id] = d.get("uid"); });
  }
  for (let i = 0; i < pids.length; i += 40) await Promise.all(pids.slice(i, i + 40).map(async x => { const s = sahip[x]; p[x] = !s || s === me ? false : await yasUyumlu(me, s, cache, YAS_DILIM_ANON); }));
  return { u, p, g, ...(iz ? { e } : {}), acik: aralikAcik(ben.st) };
});
// Eski anonim beğenileri "Seni beğenenler"e taşır (uygulama açılışında, günde bir). Eşleşme açmaz: yazar isterse geri beğenir.
exports.anonBegenTara = onCallK("anonBegenTara", { enforceAppCheck: false, maxInstances: 3 }, async (req) => {
  const a = req.auth;
  if (!a || !a.token.email_verified) throw new HttpsError("unauthenticated", "giris");
  const me = a.uid;
  const sahipOl = await db.collection("anonOwners").where("uid", "==", me).limit(60).get();
  const DID = FFP.documentId();
  let tasindi = 0, eslesti = 0;
  for (const o of sahipOl.docs) {
    const pid = o.id;
    const bs = await db.collection("anonBegeni").where(DID, ">=", pid + "_").where(DID, "<", pid + "_\uf8ff").limit(100).get();
    for (const b of bs.docs) {
      const from = b.id.slice(pid.length + 1);
      if (!/^[A-Za-z0-9]{10,40}$/.test(from) || from === me) continue;
      const cid = me < from ? me + "_" + from : from + "_" + me;
      const [ch, ab, ben, blk] = await Promise.all([db.doc(`chats/${cid}`).get(), db.doc(`users/${me}/anonBegenen/${from}`).get(), db.doc(`likes/${me}_${from}`).get(), db.doc(`users/${me}/blocks/${from}`).get()]);
      if (ch.exists || blk.exists) continue;
      if (await eslesBekliyor(me, from)) continue; // yakın zamanda biten eşleşme
      if (!(await db.doc(`users/${from}`).get()).exists) { await b.ref.delete().catch(() => {}); continue; } // beğenen hesabını silmiş
      if (ben.exists && await bitmisEslesmeMi(me, from)) { await eslesmeyiKapat(me, from, me); continue; } // silinmiş eski eşleşme: geri açılmaz
      // 15 Aralık 2026: sahip bu kişiyi önceden beğenmiş olsa da eşleşme kendiliğinden açılmaz; beğeni "Seni beğenenler"e taşınır, karar yazarda
      if (!ab.exists) {
        await ab.ref.set({ from, pid, ts: b.get("ts") || FV.serverTimestamp() });
        tasindi++;
      }
    }
  }
  return { tasindi, eslesti };
});
// Anonim itirafını beğenen birini geri beğenme: beğeni gerçekten varsa eşleşme ve sohbet açılır
exports.anonGeriBegen = onCallK("anonGeriBegen", { enforceAppCheck: false, maxInstances: 5 }, async (req) => {
  const a = req.auth;
  if (!a || !a.token.email_verified) throw new HttpsError("unauthenticated", "giris");
  const me = a.uid, from = String((req.data && req.data.from) || "");
  if (!/^[A-Za-z0-9]{10,40}$/.test(from) || from === me) throw new HttpsError("invalid-argument", "kisi");
  if (await banli(me)) throw new HttpsError("permission-denied", "ban");
  if (await ITD.yazamaz(me) || await ITD.kilitli(from)) throw new HttpsError("failed-precondition", "itirafsiz");
  const ab = await db.doc(`users/${me}/anonBegenen/${from}`).get();
  if (!ab.exists) throw new HttpsError("not-found", "yok");
  if (!(await db.doc(`users/${from}`).get()).exists) { await ab.ref.delete(); throw new HttpsError("not-found", "silinmis"); }
  if (await db.doc(`users/${from}/blocks/${me}`).get().then(x => x.exists).catch(() => false)) throw new HttpsError("permission-denied", "engel");
  if (await eslesBekliyor(me, from)) { await ab.ref.delete(); return { cid: null }; } // yakın zamanda biten eşleşme
  if (await bitmisEslesmeMi(me, from)) { await eslesmeyiKapat(me, from, me); return { cid: null }; } // silinmiş eski eşleşme
  if (!(await yasUyumlu(me, from))) { await ab.ref.delete(); return { cid: null, yas: true }; } // yaş aralıkları uymuyor
  await db.doc(`likes/${me}_${from}`).set({ from: me, to: from, pid: null, ts: FV.serverTimestamp() });
  const cid = me < from ? me + "_" + from : from + "_" + me;
  const c = db.doc(`chats/${cid}`);
  if (!(await c.get()).exists) await c.set({ members: [me, from].sort(), reqBy: me, status: "open", match: true, from: null, last: null, lastBy: me, lastAt: FV.serverTimestamp() });
  await ab.ref.delete();
  return { cid };
});
// Yönetici paneli: kimin kaç anonim itirafı var (anonOwners istemciye kapalı; sadece sayı döner)
// Kulis FM: şu an kaç kişi dinliyor (sadece yöneticiler). Üyeler fmDinle/{uid}/{cihaz} kaydını dinlerken tutar, bağlantı kopunca silinir.
// 6 saatten eski kayıtlar (kapanmayı kaçırmış cihaz) sayılmaz. Kimin dinlediği değil, sadece sayı döner.
exports.adminFmDinleyen = onCallK("adminFmDinleyen", { enforceAppCheck: false, maxInstances: 2 }, async (req) => {
  const me = req.auth && req.auth.uid;
  if (!me) throw new HttpsError("unauthenticated", "giris");
  if (!(await rolesOf(me)).admin) throw new HttpsError("permission-denied", "yetki");
  const { getDatabaseWithUrl } = require("firebase-admin/database");
  const rdb = getDatabaseWithUrl(RTDB_URL);
  // yöneticinin istemciden fmDinle'yi canlı okuyabilmesi için okuma izni (kendini onarır; asıl liste fmYetkiYenile'de)
  await Promise.race([rdb.ref("fmYetki/" + me).set(true), new Promise(r => setTimeout(r, 5000))]).catch(() => {});
  const v = (await rdb.ref("fmDinle").get()).val() || {};
  const sinir = Date.now() - 6 * 36e5; let kisi = 0, cihaz = 0;
  Object.values(v).forEach(o => { const n = Object.values(o || {}).filter(ts => typeof ts === "number" && ts > sinir).length; if (n) { kisi++; cihaz += n; } });
  return { kisi, cihaz, ts: Date.now() };
});
// Kulis FM: kimin dinlediğini sadece yöneticiler canlı görür (14 Aralık 2026).
// RTDB kuralları Firestore'daki rolleri okuyamadığı için yönetici listesi fmYetki/{uid}=true olarak RTDB'ye kopyalanır.
// Sahip (config/admins) ve yöneticiler (config/mods) girer; moderatörler girmez. Rol listesi değişince baştan yazılır.
async function fmYetkiYenile() {
  // veritabanı emülatörü olmayan testlerde canlı veritabanına gitmeye çalışmasın
  if (process.env.FUNCTIONS_EMULATOR === "true" && !process.env.FIREBASE_DATABASE_EMULATOR_HOST) return;
  const [a, m] = await Promise.all([db.doc("config/admins").get(), db.doc("config/mods").get()]);
  const uids = [...new Set([...((a.exists && a.data().uids) || []), ...((m.exists && m.data().uids) || [])])].filter(u => typeof u === "string" && u && !/[.#$\[\]\/]/.test(u));
  const harita = {}; uids.forEach(u => { harita[u] = true; });
  // RTDB'ye ulaşılamazsa (ör. veritabanı emülatörü olmayan testler) bekleyip kuyruğu tıkamasın: 8 sn'de vazgeç
  const yaz = require("firebase-admin/database").getDatabaseWithUrl(RTDB_URL).ref("fmYetki").set(Object.keys(harita).length ? harita : null);
  await Promise.race([yaz, new Promise(r => setTimeout(r, 8000))]).catch(() => {});
}
// Dosya kuralları Firestore'daki rolleri okuyamaz: yöneticinin giriş jetonuna yon:true damgası konur, büyük hikâye dosyasını sadece o yükler.
// Rol listesi değişince eklenen ve çıkarılan kişilerin damgası güncellenir (23 Aralık 2026).
async function yonDamga(event) {
  const al = x => (x && x.exists && Array.isArray(x.data().uids) ? x.data().uids : []).filter(u => typeof u === "string" && u);
  for (const u of new Set([...al(event && event.data && event.data.before), ...al(event && event.data && event.data.after)])) {
    try {
      const olmali = (await rolesOf(u)).admin, c = { ...((await admin.auth().getUser(u)).customClaims || {}) };
      if (!!c.yon === olmali) continue;
      if (olmali) c.yon = true; else delete c.yon;
      await admin.auth().setCustomUserClaims(u, c);
    } catch (e) { logger.warn("yonDamga", { err: String(e && e.message).slice(0, 120) }); }
  }
}
exports.fmYetkiSahip = onDocumentWritten({ document: "config/admins", timeoutSeconds: 60 }, async (event) => { await yonDamga(event); await fmYetkiYenile(); await ITD.ekipDegisti(event); });
exports.fmYetkiYonetici = onDocumentWritten({ document: "config/mods", timeoutSeconds: 60 }, async (event) => { await yonDamga(event); await fmYetkiYenile(); await ITD.ekipDegisti(event); });

// ---------------- Kulis FM canlı yayın: konu + herkese bildirim (15 Aralık 2026) ----------------
// Yönetici "benim yayınım"ı açarken konuyu yazar. Konu config/genel.fmKonu'ya, yayının açıldığı an fmBas'a yazılır
// (radyo penceresinde konu görünür; akıştaki "canlı yayın var" ipucu her yeni yayında bir kez çıkar).
// bildir:true ise bütün üyelere "fm" bildirimi kaydı yazılır; telefona gönderimi bildirimTelefona yapar:
// kişinin "Kulis FM canlı yayınları" ayarına ve sessiz saatlerine uyar, 3 saatte ulaşmazsa düşer, mail gitmez.
// Spam olmasın: Türkiye gününe göre günde en fazla 2 bildirim, iki bildirim arası en az 30 dakika.
const FM_BILDIRIM_GUNLUK = 2, FM_BILDIRIM_ARA = 30 * 60e3;
exports.fmYayin = onCallK("fmYayin", { enforceAppCheck: false, timeoutSeconds: 540 }, async (req) => {
  const me = req.auth && req.auth.uid;
  if (!me) throw new HttpsError("unauthenticated", "giris");
  if (!(await rolesOf(me)).admin) throw new HttpsError("permission-denied", "yetki");
  const d = req.data || {};
  const konu = String(d.konu || "").replace(/\s+/g, " ").trim().slice(0, 80);
  const bildir = d.bildir === true;
  if (bildir && konu.length < 3) throw new HttpsError("invalid-argument", "konu");
  const simdi = Date.now();
  await db.doc("config/genel").set({ fmKonu: konu, fmBas: simdi, updatedAt: simdi }, { merge: true });
  if (!bildir) return { konu, gitti: 0 };
  const gun = new Date(simdi + 3 * 36e5).toISOString().slice(0, 10);
  const kRef = db.doc("config/fmBildirim");
  const engel = await db.runTransaction(async t => {
    const s = await t.get(kRef), v = s.exists ? s.data() : {};
    const sayi = v.gun === gun ? (Number(v.sayi) || 0) : 0;
    if (sayi >= FM_BILDIRIM_GUNLUK) return { atlandi: "gunluk" };
    const gecen = simdi - (Number(v.son) || 0);
    if (gecen < FM_BILDIRIM_ARA) return { atlandi: "ara", kalanDk: Math.ceil((FM_BILDIRIM_ARA - gecen) / 6e4) };
    t.set(kRef, { gun, sayi: sayi + 1, son: simdi, konu, by: me });
    return null;
  });
  if (engel) { logger.info("fm-bildirim-atlandi", engel); return { konu, gitti: 0, ...engel }; }
  const kayit = { type: "fm", text: konu, go: { fm: 1 }, ts: FV.serverTimestamp(), read: false };
  const us = await db.collection("users").select().get();
  let b = db.batch(), n = 0, top = 0;
  for (const u of us.docs) {
    if (await banli(u.id)) continue;
    b.set(db.collection(`users/${u.id}/notifs`).doc(), kayit); n++; top++;
    if (n >= 400) { await b.commit(); b = db.batch(); n = 0; }
  }
  if (n) await b.commit();
  logger.info("fm-bildirim", { kisi: top });
  return { konu, gitti: top };
});
// ---------------- Kulis FM canlı sohbet (12 Aralık 2026) ----------------
// Mesajlar RTDB fmSohbet/{id} = { u, n, c, t, ts }. Doğrulanmış üyeler sadece OKUR; yazmak, silmek ve susturmak bu fonksiyonlarla:
// takma ad profilden gelir (kimse başkası adına yazamaz), yayın kapalıyken yazılamaz, 5 sn'de bir mesaj, yasaklı kelime listesi,
// susturulan (fmSustur/{uid} = bitiş zamanı) ve banlı yazamaz. En fazla FM_SOHBET_MAX mesaj tutulur, eskiler silinir.
const FM_SOHBET_MAX = 100;
const fmRt = () => require("firebase-admin/database").getDatabaseWithUrl(RTDB_URL);
exports.fmSohbetYaz = onCallK("fmSohbetYaz", { enforceAppCheck: false, maxInstances: 10 }, async (req) => {
  const a = req.auth;
  if (!a || !a.token.email_verified) throw new HttpsError("unauthenticated", "giris");
  const uid = a.uid;
  const t = String((req.data && req.data.t) || "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim();
  if (t.length < 1 || t.length > 200) throw new HttpsError("invalid-argument", "uzunluk");
  if (await banli(uid)) throw new HttpsError("permission-denied", "ban");
  const rdb = fmRt();
  const [g, u, sus, mod] = await Promise.all([db.doc("config/genel").get(), db.doc(`users/${uid}`).get(), rdb.ref(`fmSustur/${uid}`).get(), db.doc("config/moderation").get()]);
  const fm = g.exists ? g.data().fm : "";
  if (!["cfm", "tcs", "kendi", "kar"].includes(fm)) throw new HttpsError("failed-precondition", "kapali");
  if (!u.exists) throw new HttpsError("failed-precondition", "profil");
  const sv = sus.val();
  if (sv === true || (typeof sv === "number" && sv > Date.now())) throw new HttpsError("permission-denied", "susturuldu");
  const re = mod.exists ? mod.data().re : "";
  if (re && new RegExp(re, "s").test(t.toLocaleLowerCase("tr"))) throw new HttpsError("permission-denied", "kelime");
  // hız sınırı: kişi başı 5 saniyede bir (sunucu saatiyle, işlem içinde)
  const simdi = Date.now();
  const tx = await rdb.ref(`fmSohbetSon/${uid}`).transaction(cur => (typeof cur === "number" && simdi - cur < 5000) ? undefined : simdi);
  if (!tx.committed) throw new HttpsError("resource-exhausted", "hiz");
  const ud = u.data(), n = String(ud.n || "Üye").slice(0, 20), c = /^#[0-9a-fA-F]{6}$/.test(ud.c || "") ? ud.c : "";
  const ref = rdb.ref("fmSohbet").push();
  await ref.set({ u: uid, n, c, t, ts: simdi });
  // eskileri sil (çok az veri: en fazla ~100 küçük kayıt)
  try {
    const hepsi = await rdb.ref("fmSohbet").orderByKey().get(), anahtar = [];
    hepsi.forEach(x => { anahtar.push(x.key); });
    if (anahtar.length > FM_SOHBET_MAX) { const sil = {}; anahtar.slice(0, anahtar.length - FM_SOHBET_MAX).forEach(k => { sil[k] = null; }); await rdb.ref("fmSohbet").update(sil); }
  } catch (e) { logger.warn("fmSohbet budama", { err: String(e && e.message) }); }
  return { id: ref.key };
});
// Moderatör / yönetici: tek mesajı sil, bir kişinin bütün mesajlarını sil ya da sohbeti tamamen temizle
exports.fmSohbetSil = onCallK("fmSohbetSil", { enforceAppCheck: false, maxInstances: 3 }, async (req) => {
  const me = req.auth && req.auth.uid;
  if (!me) throw new HttpsError("unauthenticated", "giris");
  if (!(await rolesOf(me)).mod) throw new HttpsError("permission-denied", "yetki");
  const d = req.data || {}, rdb = fmRt();
  if (d.hepsi === true) { await rdb.ref("fmSohbet").remove(); logger.info("fmSohbet temizlendi", { by: me }); return { ok: true }; }
  if (d.uid) {
    const uid = String(d.uid); if (!/^[A-Za-z0-9]{10,40}$/.test(uid)) throw new HttpsError("invalid-argument", "uid");
    const s = await rdb.ref("fmSohbet").orderByChild("u").equalTo(uid).get(), sil = {};
    s.forEach(x => { sil[x.key] = null; });
    if (Object.keys(sil).length) await rdb.ref("fmSohbet").update(sil);
    return { ok: true, n: Object.keys(sil).length };
  }
  const id = String(d.id || ""); if (!/^[-_A-Za-z0-9]{10,40}$/.test(id)) throw new HttpsError("invalid-argument", "id");
  await rdb.ref(`fmSohbet/${id}`).remove();
  return { ok: true };
});
// Kulis FM sohbetinde mesaja emoji tepkisi (15 Aralık 2026): fmSohbet/{id}/r/{uid} = emoji sırası (0-5). Kişi başı mesaja tek tepki;
// aynısına tekrar basınca kalkar (e=null). Yayın açık olmalı; banlı ve susturulan tepki veremez; 0,7 sn'de bir.
const FM_TEPKI_N = 6;
exports.fmTepki = onCallK("fmTepki", { enforceAppCheck: false, maxInstances: 10 }, async (req) => {
  const a = req.auth;
  if (!a || !a.token.email_verified) throw new HttpsError("unauthenticated", "giris");
  const uid = a.uid, d = req.data || {};
  const id = String(d.id || ""); if (!/^[-_A-Za-z0-9]{10,40}$/.test(id)) throw new HttpsError("invalid-argument", "id");
  const e = d.e === null || d.e === undefined ? null : d.e;
  if (e !== null && !(typeof e === "number" && Number.isInteger(e) && e >= 0 && e < FM_TEPKI_N)) throw new HttpsError("invalid-argument", "emoji");
  if (await banli(uid)) throw new HttpsError("permission-denied", "ban");
  const rdb = fmRt();
  const [g, sus, m] = await Promise.all([db.doc("config/genel").get(), rdb.ref(`fmSustur/${uid}`).get(), rdb.ref(`fmSohbet/${id}/u`).get()]);
  const fm = g.exists ? g.data().fm : "";
  if (!["cfm", "tcs", "kendi", "kar"].includes(fm)) throw new HttpsError("failed-precondition", "kapali");
  const sv = sus.val();
  if (sv === true || (typeof sv === "number" && sv > Date.now())) throw new HttpsError("permission-denied", "susturuldu");
  if (!m.exists()) throw new HttpsError("not-found", "mesaj");
  const simdi = Date.now();
  const tx = await rdb.ref(`fmTepkiSon/${uid}`).transaction(cur => (typeof cur === "number" && simdi - cur < 700) ? undefined : simdi);
  if (!tx.committed) throw new HttpsError("resource-exhausted", "hiz");
  const r = rdb.ref(`fmSohbet/${id}/r/${uid}`);
  if (e === null) await r.remove(); else await r.set(e);
  return { ok: true, e };
});
// Moderatör / yönetici: bir kişiyi sohbetten sustur (dk dakika; 0 = susturmayı kaldır). Yönetici susturulamaz.
exports.fmSustur = onCallK("fmSustur", { enforceAppCheck: false, maxInstances: 3 }, async (req) => {
  const me = req.auth && req.auth.uid;
  if (!me) throw new HttpsError("unauthenticated", "giris");
  if (!(await rolesOf(me)).mod) throw new HttpsError("permission-denied", "yetki");
  const d = req.data || {}, uid = String(d.uid || ""), dk = Number(d.dk);
  if (!/^[A-Za-z0-9]{10,40}$/.test(uid) || uid === me) throw new HttpsError("invalid-argument", "uid");
  if (!Number.isFinite(dk) || dk < 0 || dk > 525600) throw new HttpsError("invalid-argument", "sure");
  if ((await rolesOf(uid)).mod) throw new HttpsError("failed-precondition", "yonetici");
  const r = fmRt().ref(`fmSustur/${uid}`);
  if (dk === 0) await r.remove(); else await r.set(Date.now() + dk * 60e3);
  logger.info("fmSustur", { uid, dk, by: me });
  return { ok: true };
});
exports.adminAnonSayilari = onCallK("adminAnonSayilari", { enforceAppCheck: false, maxInstances: 3 }, async (req) => {
  const me = req.auth && req.auth.uid;
  if (!me) throw new HttpsError("unauthenticated", "giris");
  if (!(await rolesOf(me)).admin) throw new HttpsError("permission-denied", "yetki");
  const s = await db.collection("anonOwners").select("uid").limit(5000).get();
  const say = {};
  // silinmiş itirafların kaydı kalmış olabilir: sadece hâlâ duran itirafları say
  for (let i = 0; i < s.docs.length; i += 300) {
    const parca = s.docs.slice(i, i + 300);
    const postlar = await db.getAll(...parca.map(d => db.doc(`posts/${d.id}`)), { fieldMask: ["anon"] });
    postlar.forEach((p, j) => { const u = parca[j].get("uid"); if (p.exists && u) say[u] = (say[u] || 0) + 1; });
  }
  // (28 Aralık 2026) Yeni panel takma adla yazılanları da buradan ister: panel onları akıştaki son 150 itiraftan sayıyordu, eskisi olan üye "0 itiraf" görünüyordu.
  // Eski sürümü açık kalan panel tam=true göndermez, eskisi gibi düz liste alır.
  if (!req.data || req.data.tam !== true) return say;
  const adli = {};
  (await db.collection("posts").select("uid", "anon", "cat").get()).docs.forEach(d => { const u = d.get("uid"); if (u && !d.get("anon") && d.get("cat") !== "selfie") adli[u] = (adli[u] || 0) + 1; });
  return { adli, anon: say };
});
// Yönetici: kendi adresine deneme maili (koşullara bakmadan)
exports.mailDeneme = onCallK("mailDeneme", { enforceAppCheck: false, maxInstances: 2 }, async (req) => {
  const me = req.auth && req.auth.uid;
  if (!me) throw new HttpsError("unauthenticated", "giris");
  if (!(await rolesOf(me)).admin) throw new HttpsError("permission-denied", "yetki");
  const m = await mailAyari();
  if (!m) throw new HttpsError("failed-precondition", "ayarsiz");
  const au = await admin.auth().getUser(me);
  if (!au.email) throw new HttpsError("failed-precondition", "eposta-yok");
  try { await mailGonder(m, au.email, MAIL_KONU.mesaj, MAIL_METIN.mesaj + " (Bu bir deneme mailidir.)", kapatLinki(m, me)); }
  catch (e) { throw new HttpsError("internal", String(e.message || e).slice(0, 200)); }
  return { to: au.email };
});
// Maildeki "bu mailleri bir daha gönderme" linki: imza doğruysa e-posta bildirimlerini kapatır.
// k=haber: sadece Kulis Saati davet maillerini kapatır, mesaj ve eşleşme mailleri devam eder.
// GET (linke tıklama) sadece onay sayfası açar; kapatma POST ile olur. Outlook'un güvenli link tarayıcısı linki kendisi açınca
// mailler habersizce kapanmasın. Gmail/Yahoo'nun tek tık çıkışı (List-Unsubscribe-Post) zaten POST gönderir, doğrudan kapanır.
exports.mailKapat = onRequest({ maxInstances: 3 }, async (req, res) => {
  const uid = String(req.query.u || ""), t = String(req.query.t || ""), haber = req.query.k === "haber";
  const post = req.method === "POST";
  const sayfa = (b, p) => res.status(200).set("content-type", "text/html; charset=utf-8").send(`<!DOCTYPE html><html lang="tr"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="margin:0;background:#0B1220;color:#F4EEE6;font-family:Arial,sans-serif;display:flex;min-height:100vh;align-items:center;justify-content:center;text-align:center;padding:24px"><div><div style="font-family:Georgia,serif;font-style:italic;font-size:34px;margin-bottom:18px">Kulis<span style="color:#FF8A65">.</span></div><h1 style="font-size:22px">${b}</h1><p style="color:#C9C3BA">${p}</p><p><a href="${SITE}" style="color:#FF8A65">Kulis'e dön</a></p></div></body></html>`);
  if (!/^[A-Za-z0-9]{10,64}$/.test(uid) || !/^[a-f0-9]{32}$/.test(t)) return sayfa("Link geçersiz", "Bu bağlantı bozuk görünüyor.");
  const m = await mailAyari();
  if (!m) return sayfa("Link geçersiz", "Bu bağlantı artık çalışmıyor.");
  const a = Buffer.from(kapatImza(m.gizli, uid)), b = Buffer.from(t);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return sayfa("Link geçersiz", "Bu bağlantı bozuk görünüyor.");
  if (!post) {
    const hedef = `${KAPAT_URL}?u=${encodeURIComponent(uid)}&t=${t}${haber ? "&k=haber" : ""}`;
    return sayfa(haber ? "Kulis Saati ve haber maillerini kapatalım mı?" : "Kulis maillerini kapatalım mı?",
      `${haber ? "Kulis Saati davetleri ve Kulis'ten haber mailleri gelmez. Mesaj ve eşleşme mailleri devam eder." : "Kulis'ten bildirim maili gelmez. Giriş kodları yine gelir."}</p><form method="post" action="${hedef}" style="margin:22px 0 0"><button type="submit" style="background:#FF8A65;color:#1A0E0A;border:0;border-radius:14px;padding:15px 28px;font-size:16px;font-weight:bold;cursor:pointer">Evet, kapat</button></form><p style="color:#C9C3BA">`);
  }
  if (haber) {
    await db.doc(`users/${uid}/settings/main`).set({ mailHaber: false, updatedAt: Date.now() }, { merge: true });
    return sayfa("Tamam, Kulis Saati ve haber mailleri kapandı", "Yeni mesaj ve eşleşme mailleri gelmeye devam eder. Onları da kapatmak istersen Kulis'te Ayarlar → Bildirimler.");
  }
  await db.doc(`users/${uid}/settings/main`).set({ mail: false, updatedAt: Date.now() }, { merge: true });
  return sayfa("Tamam, artık mail göndermeyeceğiz", "Kulis e-posta bildirimleri kapandı. İstersen Kulis'te Ayarlar → Bildirimler'den yeniden açabilirsin.");
});

// ---------------- Otomatik mail: sadece Kulis Saati (her gün 20:30) ----------------
// Kişi başı günde 1. Banlıya, mailleri kapatana, "Kulis Saati mailleri"ni kapatana ve bugün zaten girmiş olana gitmez.
// Açma/kapama: config/mail.oto { ks, anlik } (yönetici panelinden). Tanımlı değilse açık sayılır.
const OTO = { ks: { ad: "Kulis Saati", tavan: 150, saat: 20 } };
const OTO_ALT = "Bu maili Kulis üyesi olduğun için aldın. Sadece Kulis Saati davetlerini kapatmak için alttaki bağlantıya bas.";
function otoMetin(tur, x, gun) {
  const l = [
    { konu: "Bu akşam 21:00'de Kulis Saati", metin: "Her akşam 21:00'de herkes Kulis'te oluyor. Bugünün sorusu açıldı, itiraflar en hareketli halinde. Takma adınla gel." },
    { konu: "21:00'de perde açılıyor", metin: "Kulis Saati'nde akış en kalabalık hali. Bir itiraf oku, bir tane de sen bırak, kim olduğunu kimse bilmeyecek." },
    { konu: "Bu akşam Kulis'e uğra", metin: "Saat 21:00'de Kulis Saati başlıyor. Bugünün sorusuna sen ne diyorsun?" },
    { konu: "Kulis Saati'ne yarım saat var", metin: "İçinde kalan bir şey varsa bu akşam tam zamanı. 21:00'de herkes burada, kimse kim olduğunu bilmiyor." }
  ];
  return l[gun % l.length];
}
const otoAcik = (m, tur) => !(m.oto && m.oto[tur] === false);
async function otoCalistir(tur, m) {
  const simdi = Date.now(), G = 864e5, gun = Math.floor(simdi / G), o = OTO[tur];
  const bugunBas = new Date(mailGun() + "T00:00:00+03:00").getTime();
  let aday = 0, gitti = 0, son = null;
  const gz = await gizliSon();
  const us = await db.collection("users").where("lastSeen", "<=", FTS.fromMillis(bugunBas))
    .where("lastSeen", ">=", FTS.fromMillis(simdi - 90 * G)).limit(1000).get();
  for (const u of us.docs) {
    if (gitti >= o.tavan) { son = "tavan"; break; }
    const uid = u.id;
    if ((gz[uid] || 0) > bugunBas) continue;            // son görülmesini kapatmış ama bugün girmiş
    if (await banli(uid)) continue;
    const st = await settingsOf(uid);
    if (st.mail === false || st.mailHaber === false) continue;
    const dref = db.doc(`mailDurum/${uid}`), d = (await dref.get()).data() || {};
    if (simdi - (d.ksSon || 0) < 20 * 3600 * 1000) continue;
    // üst üste 8 davete rağmen gelmeyene 14 gün davet yok, sonra yeniden dener (20 Aralık 2026)
    const ls = gercekSon(uid, u.data().lastSeen && u.data().lastSeen.toMillis ? u.data().lastSeen.toMillis() : 0, gz);
    let kacan = d.ksSon && ls > d.ksSon ? 0 : (d.ksKacan || 0);
    if (kacan >= KS_KACAN) {
      if (!d.ksDurdu) { await dref.set({ ksDurdu: simdi }, { merge: true }); continue; }
      if (simdi - d.ksDurdu < KS_ARA) continue;
      kacan = 0;
    }
    const au = await admin.auth().getUser(uid).catch(() => null);
    if (!au || !au.email || !au.emailVerified) continue;
    aday++;
    if (!(await mailKota("oto"))) { son = "kota"; break; }
    const t = otoMetin(tur, {}, gun);
    try { await mailGonder(m, au.email, t.konu, t.metin, kapatLinki(m, uid, "haber"), { etiket: tur, alt: OTO_ALT, toplu: true, on: "Bu akşam 21:00'de herkes Kulis'te." }); }
    catch (e) { logger.warn("oto-mail-hata", { tur, hata: String(e.message || e).slice(0, 200) }); continue; }
    await dref.set({ ksSon: simdi, ksKacan: kacan + 1, ksDurdu: null }, { merge: true });
    gitti++;
  }
  await db.doc(`mailRapor/${tur}`).set({ ts: simdi, aday, gitti, not: son || null });
  logger.info("oto-mail", { tur, aday, gitti, not: son });
  return { aday, gitti, not: son };
}
// Haftada 3 gün: pazartesi, çarşamba, cuma 20:30 (20 Aralık 2026; önceden her gün)
const KS_KACAN = 8, KS_ARA = 14 * 864e5;
exports.mailOtomatik = onSchedule({ schedule: "30 20 * * 1,3,5", timeZone: "Europe/Istanbul", region: "europe-west1", timeoutSeconds: 540 }, async () => {
  const m = await mailAyari();
  if (!m || !otoAcik(m, "ks")) return;
  await otoCalistir("ks", m);
});
// Yönetici paneli: mail durumu, otomatik mail anahtarları ve "bana örnek gönder"
exports.mailPanel = onCallK("mailPanel", { enforceAppCheck: false, maxInstances: 3 }, async (req) => {
  const me = req.auth && req.auth.uid;
  if (!me) throw new HttpsError("unauthenticated", "giris");
  if (!(await rolesOf(me)).admin) throw new HttpsError("permission-denied", "yetki");
  const islem = req.data && req.data.islem;
  if (islem === "oto") {
    const tur = String(req.data.tur || ""), acik = req.data.acik === true;
    if (!OTO[tur] && tur !== "anlik" && tur !== "seri") throw new HttpsError("invalid-argument", "tur");
    await db.doc("config/mail").set({ oto: { [tur]: acik } }, { merge: true });
  }
  const m = await mailAyari();
  if (islem === "ornek") {
    const tur = String(req.data.tur || "");
    if (!OTO[tur]) throw new HttpsError("invalid-argument", "tur");
    if (!m) throw new HttpsError("failed-precondition", "ayarsiz");
    const au = await admin.auth().getUser(me);
    if (!au.email) throw new HttpsError("failed-precondition", "eposta-yok");
    const t = otoMetin(tur, {}, Math.floor(Date.now() / 864e5));
    try { await mailGonder(m, au.email, "[Örnek] " + t.konu, t.metin, kapatLinki(m, me, "haber"), { etiket: tur, alt: OTO_ALT }); }
    catch (e) { throw new HttpsError("internal", String(e.message || e).slice(0, 200)); }
    return { to: au.email };
  }
  const [sayac, kayan, ...rap] = await Promise.all([db.doc(`mailSayac/${mailGun()}`).get(), db.doc("mailSayac/kayan").get(), ...Object.keys(OTO).map(k => db.doc(`mailRapor/${k}`).get())]);
  // son 24 saat (Hostinger'ın baktığı pencere)
  let s24 = 0, s24o = 0; const sa = Math.floor(Date.now() / 36e5);
  Object.entries((kayan.exists && kayan.data().s) || {}).forEach(([h, v]) => { if (+h > sa - 24) { s24 += v.t || 0; s24o += v.o || 0; } });
  const rapor = {};
  Object.keys(OTO).forEach((k, i) => { rapor[k] = rap[i].exists ? rap[i].data() : null; });
  const oto = {};
  [...Object.keys(OTO), "anlik", "seri"].forEach(k => { oto[k] = m ? otoAcik(m, k) : false; });
  const gun = Math.floor(Date.now() / 864e5), ornek = {};
  Object.keys(OTO).forEach(k => { ornek[k] = otoMetin(k, {}, gun); });
  ornek.anlik = { konu: MAIL_KONU.mesaj, metin: MAIL_METIN.mesaj };
  return {
    ayarli: !!m, gonderen: m ? m.gonderen : null, yol: posta.smtpVar() ? "Hostinger" : "Brevo", oto, rapor, ornek,
    sayac: sayac.exists ? { top: sayac.data().top || 0, oto: sayac.data().oto || 0 } : { top: 0, oto: 0 },
    son24: { top: s24, oto: s24o },
    tavan: MAIL_TAVAN, otoTavan: MAIL_OTO_TAVAN
  };
});

// Aynı kişiden aynı türde bildirim kısa süre içinde ikinci kez gelirse (ör. eşleşmiş kişi başka itirafını beğenince) yenisi silinir, telefona gitmez.
// Aynı anda iki kayıt düşerse önce yazılan kalır.
const TEKRAR_SURE = { match: 30 * 864e5, like: 6 * 3600e3, super: 6 * 3600e3 };
async function tekrarBildirim(uid, nid, n, ct) {
  const sure = TEKRAR_SURE[n.type];
  if (!sure || !n.from) return false;
  const benimMs = ct ? ct.toMillis() : Date.now();
  const q = await db.collection(`users/${uid}/notifs`).where("from", "==", n.from).limit(100).get().catch(() => null);
  if (!q) return false;
  return q.docs.some(d => {
    if (d.id === nid || d.get("type") !== n.type) return false;
    const ms = d.createTime.toMillis();
    if (benimMs - ms > sure) return false;
    return ms < benimMs || (ms === benimMs && d.id < nid);
  });
}
// ---------------- Telefona bildirim ----------------
exports.bildirimTelefona = onDocumentCreated("users/{uid}/notifs/{nid}", async (event) => {
  const n = event.data && event.data.data();
  if (!n) return;
  if (n.srv) return;                           // mesaj bildirimlerini mesajBildirimi kendisi gönderiyor
  const uid = event.params.uid;
  if (await tekrarBildirim(uid, event.params.nid, n, event.data.createTime)) { await event.data.ref.delete().catch(() => {}); return; }
  const st = await settingsOf(uid);
  if (st.n && st.n[TUR_AYAR[n.type] || n.type] === false) return; // bu türü kapatmış
  await mailYedek(uid, n, st);                 // telefonu olmayana / uzun süredir girmeyene kısa mail (sessiz saatten bağımsız: mail sessiz gelir)
  if (inQuiet(st)) return;                     // sessiz saatler
  // sistem bildirimleri (kimden geldiği olmayan): metin olduğu gibi gider
  // dokununca bu bildirimin gösterdiği yere gitsin: site ?nf=<bildirim> ile açılır, bildirimin "go" bilgisine göre yönlenir
  const link = SITE + "?nf=" + encodeURIComponent(event.params.nid);
  // tel: kilit ekranında görünecek metin uygulamadakinden farklıysa (ör. içerik kaldırma sebebi kilit ekranına yazılmaz)
  if (!n.from) { await sendPush(uid, { title: String(n.bas || "").slice(0, 60) || yanit.telBaslik(n, TITLES), body: String(n.tel || n.text || "").slice(0, 180), link, tag: n.type || "kulis" }, n.type === "fm" ? 3 * 3600 : undefined, { art: 1 }); return; }
  let who = "Biri";
  if (n.from) {
    const f = await db.doc(`users/${n.from}`).get().catch(() => null);
    if (f && f.exists && f.data().n) who = f.data().n;
  }
  // "Bildirimde mesaj içeriğini gizle" açıksa telefona sadece "sana mesaj gönderdi" gider (uygulama içinde içerik görünür)
  let metin = String(n.text || "");
  if (st.onizlemeGizle === true && (n.type === "dm" || n.type === "req")) metin = n.type === "req" ? "sana mesaj isteği gönderdi" : "sana yeni mesaj gönderdi";
  await sendPush(uid, { title: yanit.telBaslik(n, TITLES), body: `${who} ${metin}`.slice(0, 180), link, tag: n.type || "kulis" }, undefined, { art: 1 });
});

// ---------------- Mesaj bildirimi (WhatsApp gibi) ----------------
// Her mesajda: başlık gönderenin takma adı, metin mesajın kendisi (fotoğraf/ses/GIF için kısa etiket). Aynı sohbetten gelenler
// telefonda tek bildirimde toplanır (aynı etiket, son mesajla güncellenir). Uygulama içi listede sohbet başına tek satır: "3 yeni mesaj".
// Site açık ve görünürken telefona bildirim gösterilmez (sw.js). İstek aşamasındaki ilk mesaj için "req" bildirimi zaten gidiyor.
// Alıcı şu an bu sohbetin içindeyse (sohbet ekranda açık) bildirim gitmez: sitenin yazdığı bakiyor/{uid}/{oturum} kaydına bakılır.
// Kayıt dakikada bir tazelenir; 150 saniyeden eskisi sayılmaz. Okunamazsa eskisi gibi bildirim gider (bildirim kaçmasın).
const RTDB_URL = "https://kulis-1647d-default-rtdb.europe-west1.firebasedatabase.app";
// Denetim merkezi (23 Aralık 2026): DN.canli = panelde akan satır, DN.kayit = denetim kaydı. Kurallar functions/denetim.js'in başında.
const DN = require("./denetim.js")({ db, FV, FTS, logger, RTDB_URL });
Object.assign(exports, DN.ex);
async function sohbeteBakiyor(uid, cid) {
  try {
    const { getDatabaseWithUrl } = require("firebase-admin/database");
    const v = (await getDatabaseWithUrl(RTDB_URL).ref("bakiyor/" + uid).get()).val();
    if (!v) return false;
    const simdi = Date.now();
    return Object.values(v).some(x => x && x.c === cid && simdi - (Number(x.ts) || 0) < 150000);
  } catch (e) { logger.warn("bakiyor", String(e && e.message)); return false; }
}
exports.mesajBildirimi = onDocumentCreated("chats/{cid}/messages/{mid}", async (event) => {
  const m = event.data && event.data.data();
  if (sayilanMesaj(m)) await etkSay(["mesaj"], zamanMs(m.ts) || olayMs(event), m.uid);
  if (!m || !m.uid || m.mod || m.sil || m.kind === "call") return;
  const cid = event.params.cid;
  const c = await db.doc(`chats/${cid}`).get().catch(() => null);
  if (!c || !c.exists || c.data().status !== "open") return;
  const to = (c.data().members || []).find(x => x !== m.uid);
  if (!to) return;
  if (await db.doc(`users/${to}/blocks/${m.uid}`).get().then(x => x.exists).catch(() => false)) return;
  const f = await db.doc(`users/${m.uid}`).get().catch(() => null);
  const who = (f && f.exists && f.data().n) || "Biri";
  const kes = (s, k) => { const h = Array.from(String(s || "").replace(/\s+/g, " ").trim()); return h.slice(0, k).join("") + (h.length > k ? "…" : ""); };
  const icerik = m.t ? kes(m.t, 120) : m.img ? "📷 Fotoğraf" : m.aud ? "🎤 Sesli mesaj" : m.g ? "GIF" : "Yeni mesaj";
  const nref = db.doc(`users/${to}/notifs/dm_${cid}`);
  // alıcı sohbetin içinde, mesajı zaten görüyor: bildirim okundu yazılır, telefona/bilgisayara/maile hiçbir şey gitmez
  if (await sohbeteBakiyor(to, cid)) {
    await nref.set({ from: m.uid, type: "dm", srv: true, n: 1, text: `sana yazdı: “${kes(icerik, 80)}”`, go: { chat: m.uid }, ts: FV.serverTimestamp(), read: true }).catch(() => {});
    return;
  }
  // uygulama içi: sohbet başına tek bildirim, okunmamış mesaj sayısıyla
  const sayi = await db.runTransaction(async tx => {
    const d = await tx.get(nref), eski = d.exists ? d.data() : null;
    const n = eski && eski.read === false ? (eski.n || 1) + 1 : 1;
    tx.set(nref, { from: m.uid, type: "dm", srv: true, n, text: n > 1 ? `${n} yeni mesaj · “${kes(icerik, 60)}”` : `sana yazdı: “${kes(icerik, 80)}”`, go: { chat: m.uid }, ts: FV.serverTimestamp(), read: false });
    return n;
  }).catch(e => { logger.warn("mesajBildirimi-not", String(e && e.message)); return 1; });
  const sessiz = await db.doc(`users/${to}/sohbetAyar/${cid}`).get().then(x => x.exists && x.data().ss === true).catch(() => false);
  if (sessiz) return;                          // bu sohbeti sessize almış
  const st = await settingsOf(to);
  await mailYedek(to, { type: "dm" }, st);
  if (st.n && st.n.dm === false) return;       // mesaj bildirimlerini kapatmış
  if (inQuiet(st)) return;
  const body = st.onizlemeGizle === true ? (sayi > 1 ? `${sayi} yeni mesaj` : "Yeni mesaj") : (sayi > 1 ? `${icerik}  (${sayi} yeni mesaj)` : icerik);
  await sendPush(to, { title: who, body: body.slice(0, 180), link: SITE + "?nf=" + encodeURIComponent(`dm_${cid}`), tag: `dm-${cid}` }, undefined, { art: sayi > 1 ? 0 : 1, adet: sayi }); // sohbet başına 1: alttaki Mesajlar sayısıyla aynı
});

// ---------------- Gelen arama bildirimi ----------------
exports.aramaBildirimi = onDocumentCreated("calls/{id}", async (event) => {
  const c = event.data && event.data.data();
  if (c) await etkSay([c.type === "video" ? "vid" : "ses"], zamanMs(c.ts) || olayMs(event));
  if (!c || c.status !== "ring") return;
  const st = await settingsOf(c.to);
  if (st.n && st.n.call === false) return;
  if (inQuiet(st)) return;
  const f = await db.doc(`users/${c.from}`).get().catch(() => null);
  const who = f && f.exists && f.data().n ? f.data().n : "Biri";
  const m = await db.doc("config/mail").get().catch(() => null), g = m && m.exists && m.data().gizli;
  await sendPush(c.to, {
    title: c.type === "video" ? "Görüntülü arama" : "Sesli arama",
    body: `${who} seni arıyor`, link: SITE + "?call=" + event.params.id, tag: "call", call: event.params.id,
    ...(g ? { red: `${REDDET_URL}?c=${event.params.id}&t=${aramaImza(g, event.params.id)}` } : {})
  }, 45, { kanal: "kulis_arama", arama: { kim: who, tur: c.type === "video" ? "video" : "voice" } });
});
// Bildirimdeki "Reddet" butonu (28 Aralık 2026): Kulis açılmadan aramayı reddeder. Adres sadece aranan kişinin bildiriminde, o aramaya özel imzalı.
// Sadece hâlâ çalan arama reddedilir; başka hiçbir şey değişmez. GET ile çalışmaz (bağlantı önizleyen programlar aramayı kapatmasın).
const REDDET_URL = "https://europe-west1-kulis-1647d.cloudfunctions.net/aramaReddet";
const aramaImza = (gizli, id) => crypto.createHmac("sha256", gizli).update("aramaRed:" + id).digest("hex").slice(0, 40);
exports.aramaReddet = onRequest({ maxInstances: 3 }, async (req, res) => {
  const id = String(req.query.c || ""), t = String(req.query.t || "");
  if (req.method !== "POST") return res.status(405).send("");
  if (!/^[A-Za-z0-9]{10,40}$/.test(id) || !/^[a-f0-9]{40}$/.test(t)) return res.status(400).send("");
  const m = await db.doc("config/mail").get(), g = m.exists && m.data().gizli;
  if (!g || !crypto.timingSafeEqual(Buffer.from(aramaImza(g, id)), Buffer.from(t))) return res.status(403).send("");
  const ref = db.doc("calls/" + id);
  // iPhone'un arama ekranı "hâlâ çalıyor mu" diye sorar (d=1): sadece durum döner, hiçbir şey değişmez
  if (String(req.query.d || "") === "1") { const d = await ref.get(); return res.status(200).type("text/plain").send(d.exists ? String(d.data().status || "") : "end"); }
  await db.runTransaction(async tx => { const d = await tx.get(ref); if (d.exists && d.data().status === "ring") tx.update(ref, { status: "decline" }); });
  res.status(204).send("");
});

// ---------------- 5651 erişim kaydı ----------------
// Giriş ve paylaşımlarda IP adresi + zaman sunucuda tutulur; kimse okuyamaz (kurallar kapalı), 2 yıl sonra silinir.
const KAYIT_GUN = 730;
const ACTS = ["giris", "itiraf", "yorum", "mesaj", "arama"];
// Üye Kulis'e nereden giriyor (22 Aralık 2026): uygulama mı, tarayıcı mı, hangi cihaz. Site kendi bildirir, bildirmezse tarayıcı bilgisinden bulunur.
// users/{uid}/private/cihaz: { son, ts, l: { <anahtar>: son giriş zamanı } }. Sadece sunucu yazar; üyenin kendisi ve yönetim okur.
const CIHAZ_AD = ["android_uyg", "ios_uyg", "android_ana", "ios_ana", "android_sosyal", "ios_sosyal", "android", "ios", "bilgisayar"];
function cihazBul(ua, c) {
  if (CIHAZ_AD.includes(c)) return c;
  ua = String(ua || "");
  const t = /Android/i.test(ua) ? "android" : /iPhone|iPad|iPod/i.test(ua) ? "ios" : "";
  if (!t) return ua ? "bilgisayar" : null;
  return /Instagram|FBAN|FBAV|FB_IAB|TikTok|musical_ly|BytedanceWebview|WhatsApp|Snapchat|Twitter/i.test(ua) ? t + "_sosyal" : t;
}
// aynı anda en çok kaç üye sitedeydi: her erişim kaydında ölçülür, ayrı fonksiyon ya da zamanlayıcı yok (functions/rekor.js)
// son görülmesini kapatan üyelerin giriş saati {uid: ms}; bas verilirse sadece o andan sonrası. Okunamazsa boş döner, sayım durmaz.
async function gizliSon(bas) {
  try { const r = fmRt().ref("gizliSon"); const s = await Promise.race([(bas ? r.orderByValue().startAt(bas) : r).get(), new Promise((_, h) => setTimeout(() => h(new Error("zaman aşımı")), 5000))]); return s.val() || {}; }
  catch (e) { logger.warn("gizliSon", String(e && e.message).slice(0, 160)); return {}; }
}
const { gercekSon, geriKarar } = require("./son-giris.js");
const { olc: rekorOlc } = require("./rekor.js")({ db, FTS, logger, gizliSon });
exports.erisimKaydi = onCallK("erisimKaydi", { enforceAppCheck: false }, async (req) => {
  const a = req.auth;
  if (!a) throw new HttpsError("unauthenticated", "giris");
  if (req.data && req.data.act === "rekor") { await rekorOlc(); return { ok: true }; } // panel ister: sadece ölçüm, erişim kaydı yazılmaz
  const act = ACTS.includes(req.data && req.data.act) ? req.data.act : "giris";
  const r = req.rawRequest;
  const ip = ipOf(req); // ilk değeri istemci uydurabilir; Google'ın eklediği son değer gerçek adrestir (23 Aralık 2026)
  const port = String(r.headers["x-forwarded-port"] || "");
  const now = Date.now();
  await db.collection("accessLogs").add({
    uid: a.uid, act, ip, port, ua: String(r.headers["user-agent"] || "").slice(0, 300),
    ts: FV.serverTimestamp(), del: FTS.fromMillis(now + KAYIT_GUN * 864e5)
  });
  if (act === "giris") {
    const c = cihazBul(r.headers["user-agent"], req.data && req.data.cihaz);
    if (c) await db.doc(`users/${a.uid}/private/cihaz`).set({ son: c, ts: now, l: { [c]: now } }, { merge: true }).catch(e => logger.warn("cihaz", String(e && e.message)));
    await YH.ilkGiris(a.uid, req.data && req.data.no).catch(e => logger.warn("ilkGiris", String(e && e.message).slice(0, 200)));
  }
  await rekorOlc();
  // süresi dolanları ara ara temizle (ayrı zamanlayıcıya gerek kalmasın)
  if (Math.random() < 0.02) {
    const old = await db.collection("accessLogs").where("del", "<", FTS.now()).limit(300).get();
    if (!old.empty) { const b = db.batch(); old.docs.forEach(d => b.delete(d.ref)); await b.commit(); }
  }
  return { ok: true };
});

// ---------------- Google Play satın alma doğrulaması ----------------
// Uygulama, Play'den aldığı purchaseToken'ı buraya yollar; token Google'a sorulur, gerçekse onaylanır ve premium yazılır.
// Çalışan servis hesabının Play Console'da "Finansal verileri görüntüleme + Siparişleri ve abonelikleri yönetme" izni olmalı.
const { magazadanSonra } = require("./premium-sure.js");
const PACKAGE = "com.kulistr.app";
const PRODUCTS = ["sohbet", "ses", "tam"].flatMap(t => ["haftalik", "aylik", "yillik"].map(p => `kulis_${t}_${p}`));
const tierOf = id => (String(id).split("_")[1]) || "tam";
let publisher = null;
function playApi() {
  if (!publisher) {
    const ap = require("@googleapis/androidpublisher");
    publisher = ap.androidpublisher({ version: "v3", auth: new ap.auth.GoogleAuth({ scopes: ["https://www.googleapis.com/auth/androidpublisher"] }) });
  }
  return publisher;
}
exports.verifyPurchase = onRequest({ cors: ["https://kulistr.com", "https://www.kulistr.com"] }, async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "method" });
  try {
    const m = (req.get("authorization") || "").match(/^Bearer (.+)$/);
    if (!m) return res.status(401).json({ error: "giris" });
    const user = await admin.auth().verifyIdToken(m[1]);
    if (!user.email_verified) return res.status(403).json({ error: "dogrulanmamis" });
    const uid = user.uid;
    const { productId, purchaseToken } = req.body || {};
    if (!PRODUCTS.includes(productId) || typeof purchaseToken !== "string" || purchaseToken.length < 10 || purchaseToken.length > 4096)
      return res.status(400).json({ error: "gecersiz" });
    const jeton = require("crypto").createHash("sha256").update(purchaseToken).digest("hex"), tokenRef = db.collection("purchases").doc(jeton);
    const prev = await tokenRef.get();
    if (prev.exists && prev.data().uid !== uid) return res.status(409).json({ error: "baska_hesap" });
    const api = playApi();
    const { data: sub } = await api.purchases.subscriptionsv2.get({ packageName: PACKAGE, token: purchaseToken });
    const item = (sub.lineItems || []).find(li => li.productId === productId) || (sub.lineItems || [])[0];
    const until = item && item.expiryTime ? Date.parse(item.expiryTime) : 0;
    const active = ["SUBSCRIPTION_STATE_ACTIVE", "SUBSCRIPTION_STATE_IN_GRACE_PERIOD", "SUBSCRIPTION_STATE_CANCELED"].includes(sub.subscriptionState) && until > Date.now();
    if (sub.acknowledgementState === "ACKNOWLEDGEMENT_STATE_PENDING" && active) {
      await api.purchases.subscriptions.acknowledge({ packageName: PACKAGE, subscriptionId: item.productId, token: purchaseToken, requestBody: {} });
    }
    const pid = item ? item.productId : productId;
    const now = FV.serverTimestamp();
    await tokenRef.set({ uid, productId: pid, state: sub.subscriptionState, until, updatedAt: now }, { merge: true });
    // hediye, davet ve görevden gelen günler silinmez, paketin arkasına eklenir (premium-sure.js)
    const pRef = db.doc(`users/${uid}/private/premium`);
    const son = await db.runTransaction(async tx => {
      const d = await tx.get(pRef), eski = d.exists ? d.data() : null;
      const yeni = magazadanSonra(eski, { active, until, productId: pid, tier: tierOf(pid), state: sub.subscriptionState, jeton }, Date.now());
      if (!yeni) return eski;
      tx.set(pRef, { ...yeni, updatedAt: now });
      tx.set(db.doc(`users/${uid}`), { prem: yeni.active }, { merge: true });
      return yeni;
    });
    return res.json({ active: son.active, until: son.until, tier: son.tier });
  } catch (e) {
    logger.error("verifyPurchase", e);
    const code = e && e.code === 404 ? 404 : 500;
    return res.status(code).json({ error: code === 404 ? "bulunamadi" : "sunucu" });
  }
});

// ---------------- Anonim itiraf ----------------
const CATS = ["ask", "aile", "arkadas", "is", "okul", "kimse"];
exports.anonimItiraf = onCallK("anonimItiraf", { enforceAppCheck: false }, async (req) => {
  const a = req.auth;
  if (!a || !a.token.email_verified) throw new HttpsError("unauthenticated", "giris");
  const uid = a.uid;
  const t = String((req.data && req.data.t) || "").trim();
  const cat = String((req.data && req.data.cat) || "kimse");
  // günün kartı paylaşımı (23 Aralık 2026): kart kodu = kart (0-77) + 100 × söz (0-3), yazı kısa olabilir
  const kart = req.data && req.data.kart != null ? req.data.kart : null;
  if (kart !== null && !(Number.isInteger(kart) && kart >= 0 && kart <= 377 && kart % 100 <= 77)) throw new HttpsError("invalid-argument", "kart");
  if (await banli(uid)) throw new HttpsError("permission-denied", "ban");
  if (t.length < (kart === null ? 15 : 1) || t.length > 500) throw new HttpsError("invalid-argument", "uzunluk");
  if (!CATS.includes(cat)) throw new HttpsError("invalid-argument", "kategori");
  const me = await db.doc(`users/${uid}`).get();
  if (!me.exists) throw new HttpsError("failed-precondition", "profil");
  // yasaklı kelime (sitedeki kuralla aynı liste)
  const mod = await db.doc("config/moderation").get();
  const re = mod.exists ? mod.data().re : "";
  if (re && new RegExp(re, "s").test(t.toLocaleLowerCase("tr"))) throw new HttpsError("permission-denied", "kelime");
  const rlRef = db.doc(`users/${uid}/meta/rl`), postRef = db.collection("posts").doc();
  await db.runTransaction(async tx => {
    const rl = await tx.get(rlRef);
    const last = rl.exists && rl.data().postAt ? rl.data().postAt.toMillis() : 0;
    if (Date.now() - last < 15 * 60e3) throw new HttpsError("resource-exhausted", "hiz");
    tx.set(rlRef, { postAt: FV.serverTimestamp() }, { merge: true });
    tx.set(postRef, {
      uid: "anon", anon: true, t, cat, ...(kart === null ? {} : { kart }), r: { bende: 0, saril: 0, yok: 0 }, cm: 0, ts: FV.serverTimestamp(),
      a: { n: "Anonim", g: me.data().g || null } // cinsiyet sadece akış filtresi için
    });
    tx.set(db.doc(`anonOwners/${postRef.id}`), { uid, ts: FV.serverTimestamp() });
    tx.set(db.doc(`users/${uid}/anon/${postRef.id}`), { ts: FV.serverTimestamp() });
  });
  return { id: postRef.id };
});

// ---------------- Anonim yorum (11 Aralık 2026) ----------------
// Yorumu sunucu yazar: herkese "Anonim" görünür (uid: "anon"), gerçek yazan sadece anonCmOwners/{cid} içinde durur
// (istemciye kapalı; şikâyet/ban için yönetici panelinden sunucu üzerinden bakılır). Kişi kendi anonim yorumlarını
// users/{uid}/anonCm altından bilir ve silebilir. Bildirimler "kimden" bilgisi olmadan gider.
exports.anonimYorum = onCallK("anonimYorum", { enforceAppCheck: false, maxInstances: 10 }, async (req) => {
  const a = req.auth;
  if (!a || !a.token.email_verified) throw new HttpsError("unauthenticated", "giris");
  const uid = a.uid, d = req.data || {};
  const pid = String(d.pid || ""), t = String(d.t || "").trim();
  if (!/^[A-Za-z0-9]{10,40}$/.test(pid)) throw new HttpsError("invalid-argument", "itiraf");
  if (t.length < 2 || t.length > 300) throw new HttpsError("invalid-argument", "uzunluk");
  if (banAktif(await db.doc(`bans/${uid}`).get())) throw new HttpsError("permission-denied", "ban");
  const me = await db.doc(`users/${uid}`).get();
  if (!me.exists) throw new HttpsError("failed-precondition", "profil");
  const mod = await db.doc("config/moderation").get();
  const re = mod.exists ? mod.data().re : "";
  if (re && new RegExp(re, "s").test(t.toLocaleLowerCase("tr"))) throw new HttpsError("permission-denied", "kelime");
  const postRef = db.doc(`posts/${pid}`), cmRef = postRef.collection("comments").doc(), rlRef = db.doc(`users/${uid}/meta/rl`);
  let cevap = null;
  if (d.re && d.re.id) {
    const rid = String(d.re.id).slice(0, 40), rc = await postRef.collection("comments").doc(rid).get();
    if (rc.exists) {
      const rd = rc.data();
      let sahip = rd.uid;
      if (rd.anon) { const o = await db.doc(`anonCmOwners/${rid}`).get(); sahip = o.exists ? o.data().uid : null; }
      cevap = { id: rid, n: rd.adm ? "Kulis Admini" : rd.anon ? "Anonim" : String((rd.a && rd.a.n) || "kullanıcı").slice(0, 20), sahip };
    }
  }
  let post = null;
  await db.runTransaction(async tx => {
    const [p, rl] = await Promise.all([tx.get(postRef), tx.get(rlRef)]);
    if (!p.exists) throw new HttpsError("not-found", "itiraf");
    post = p.data();
    // adıyla yazılmış itirafın sahibi bu kişiyi engellediyse yorum yazamaz (anonim itirafta hata verilmez: yazarı ele verir)
    if (!post.anon && post.uid && (await tx.get(db.doc(`users/${post.uid}/blocks/${uid}`))).exists) throw new HttpsError("permission-denied", "engel");
    const last = rl.exists && rl.data().cmAt ? rl.data().cmAt.toMillis() : 0;
    if (Date.now() - last < 5000) throw new HttpsError("resource-exhausted", "hiz");
    const c = { uid: "anon", anon: true, t, ts: FV.serverTimestamp(), a: { n: "Anonim" } };
    if (cevap) c.re = { id: cevap.id, n: cevap.n };
    tx.set(cmRef, c);
    tx.update(postRef, { cm: FV.increment(1) });
    tx.set(rlRef, { cmAt: FV.serverTimestamp() }, { merge: true });
    tx.set(db.doc(`anonCmOwners/${cmRef.id}`), { uid, pid, ts: FV.serverTimestamp() });
    tx.set(db.doc(`users/${uid}/anonCm/${cmRef.id}`), { pid, ts: FV.serverTimestamp() });
  });
  // bildirimler: itirafın sahibine ve cevap verilen yorumun sahibine; kim yazdığı söylenmez
  const kime = new Set();
  let itirafSahibi = post.uid;
  if (post.anon) { const o = await db.doc(`anonOwners/${pid}`).get().catch(() => null); itirafSahibi = o && o.exists ? o.data().uid : null; }
  const yolla = async (to, text) => {
    if (!to || to === "anon" || to === uid || kime.has(to)) return; kime.add(to);
    if (await db.doc(`users/${to}/blocks/${uid}`).get().then(x => x.exists).catch(() => false)) return;
    await db.collection(`users/${to}/notifs`).add({ from: null, type: "cm", text, go: { post: pid }, ts: FV.serverTimestamp(), read: false }).catch(() => {});
  };
  if (cevap && cevap.sahip) await yolla(cevap.sahip, `Anonim biri yorumuna cevap verdi: “${t.slice(0, 60)}”`);
  await yolla(itirafSahibi, `Anonim biri ${post.anon ? "anonim " : ""}itirafına yorum yaptı: “${t.slice(0, 60)}”`);
  return { id: cmRef.id };
});

// ---------------- Engel (23 Aralık 2026) ----------------
// users/{engelleyen}/blocks/{engellenen} belgesinin aynası: users/{engellenen}/engelleyen/{engelleyen}. Site bununla, engelleyenin itiraf ve
// yorumlarını engellenene göstermez. Olaylar sırasız gelebilir: karar olaydaki değil, o anki belgeye göre verilir.
exports.engelAynasi = onDocumentWritten("users/{uid}/blocks/{other}", async (event) => {
  const { uid, other } = event.params;
  if (uid === other) return;
  const ayna = db.doc(`users/${other}/engelleyen/${uid}`);
  const en = await db.doc(`users/${uid}/blocks/${other}`).get();
  if (en.exists) await ayna.set({ ts: FV.serverTimestamp(), ...(en.get("ekip") === true ? { ekip: true } : {}) }); // ekip: konuşmayı ekip kapattı (karar penceresi), "kaç kadın engelledi" sayısına girmez
  else await ayna.delete();
  if (en.exists) await KARE.engel(uid, other).catch(e => logger.warn("takip-engel", { err: String(e && e.message) })); // takip iki yönde de biter
  await KADIN.dikkat(other).catch(e => logger.warn("dikkat", { err: String(e && e.message) })); // 2 farklı kadın engellediyse ekibe düşer (kadin.js)
});
// ---------------- Şikâyet sonucu ----------------
// Yönetici/moderatör bir şikâyeti sonuçlandırınca şikâyet eden kişiye kısa bir bildirim gider (kimin ne yaptığı söylenmez).
const KRR = require("./karar.js");
// Avatar selfie'si, üye hikâyesi, takip (2 Ocak 2027): kare.js. Selfie posts'ta durur ama itiraf sayılmaz: sayan her yer itirafMi'ye bakar
const KARE = require("./kare.js")({ db, FV, FTS, logger, onCallK, HttpsError, banli, banAktif, rolesOf, DN, KRR });
const itirafMi = p => !p || p.cat !== "selfie";
exports.sikayetSonucu = onDocumentUpdated("reports/{rid}", async (event) => {
  const a = event.data.before.data() || {}, b = event.data.after.data() || {};
  // açık = bekliyor ya da inceleniyor. Haber sadece açıktan kapanışa geçince gider; yeniden açılıp aynı sonuçla kapanırsa ikinci kez gitmez.
  const acik = s => !s || s === "bekliyor" || s === "inceleniyor";
  if (a.status !== b.status && b.status) { // denetim kaydı: incelemeye alma, sonuç, yeniden açma
    const inc = b.status === "inceleniyor", kim = inc ? b.incBy : b.doneBy;
    const SON = KRR.SONUC;
    await DN.kayit(inc ? (acik(a.status) ? "sikInc" : "sikAc") : "sikSonuc", { by: kim, he: b.target, id: "e_" + event.id, d: [["Sonuç", inc ? "" : SON[b.status] || b.status], ["Sebep", b.reason], ["Nasıl çözüldü", inc ? "" : b.kapNas], ["Ekip notu", inc ? "" : b.kapNot], ["Şikâyet eden", await db.doc(`users/${b.by || "yok"}`).get().then(x => x.exists ? x.data().n : "").catch(() => "")]] });
    await DN.canli("denetim", inc ? "sikInc" : "sikSonuc", kim);
  }
  if (!acik(a.status) || acik(b.status) || !b.by || b.haber === b.status) return;
  // Metni panel yollar (functions/karar.js). Yoksa (eski sürümdeki panel, birlikte kapatılan şikâyet) buradaki gider. Üyeye verilen ceza söylenmez (Berk, 27 Aralık 2026).
  if (b.haberYok === true) return;
  const anlat = b.konu === "Bize anlat", bas = anlat ? "Merhaba, bize yazdığınız konuyu inceledik" : "Merhaba, şikâyetinizi inceledik";
  const text = b.edenMetin || KRR.imzala(b.status === "yoksayildi" ? `${bas}, Topluluk Kuralları'mıza aykırı bir durum bulamadık. Rahatsız olduğunuz kişiyi profilinden engelleyebilirsiniz.`
    : anlat ? `${bas} ve gerekeni yaptık. Sizi yeniden rahatsız eden olursa hemen yazın, buradayız.` : `${bas} ve gerekeni yaptık. Bildirdiğiniz için teşekkür ederiz.`);
  if (!Object.prototype.hasOwnProperty.call(KRR.SONUC, b.status)) return;
  await db.collection(`users/${b.by}/notifs`).add({ type: "rapor", ...(anlat ? { bas: "Kulis Destek Ekibi" } : {}), text, tel: anlat ? "Size bir haberimiz var. Okumak için dokunun." : "Şikâyetinizi inceledik. Sonucu okumak için dokunun.", go: null, ts: FV.serverTimestamp(), read: false });
  await event.data.after.ref.update({ haber: b.status }).catch(() => {});
});
// ---------------- Ekip içerik kaldırınca üyeye sebebiyle haber (23 Aralık 2026) ----------------
// İtiraf, yorum, mesaj, gerçek fotoğraf ve astrolog sorusu ekipten biri tarafından buradan kaldırılır. Silme ve bildirim aynı işlemde yazılır:
// silinip habersiz kalma ya da silinmeden haber gitme olmaz. Anonim yazının sahibini sunucu bulur, kaldıran kişiye söylenmez (cevapta da kayıtta da yok).
// Üyeye kimin kaldırdığı ve kimin şikâyet ettiği söylenmez. Kilit ekranına sebep yazılmaz, sebep uygulamanın içinde okunur.
// Sebep listesi sitedekiyle aynı olmalı: src/js/e12-kaldirma-sebebi.js (tests/sunucu/kaldirma.cjs karşılaştırır).
const KALDIR_SEBEP = {
  taciz: "Taciz ya da rahatsız etme", tehdit: "Tehdit ya da şantaj", cinsel: "Cinsel içerik", ifsa: "Başkasını ifşa etme", iletisim: "İletişim bilgisi paylaşma",
  hakaret: "Hakaret ya da nefret söylemi", para: "Para ya da kişisel bilgi isteme", sahte: "Sahte hesap ya da dolandırıcılık", reklam: "Spam ya da reklam",
  uyus: "Uyuşturucuya özendirme", yas: "18 yaşından küçük olabilir", cocuk: "Çocuk güvenliği", diger: "Topluluk Kuralları'na uymuyor"
};
exports.icerikKaldir = onCallK("icerikKaldir", { enforceAppCheck: false, maxInstances: 5 }, async (req) => {
  const me = req.auth && req.auth.uid;
  if (!me) throw new HttpsError("unauthenticated", "giris");
  const rol = await rolesOf(me);
  if (!rol.mod || await banli(me)) throw new HttpsError("permission-denied", "yetki");
  const d = req.data || {}, tur = String(d.tur || ""), sebep = String(d.sebep || ""), not = String(d.not || "").replace(/\s+/g, " ").trim().slice(0, 300);
  const kimlik = (v, ad) => { const x = String(v || ""); if (!/^[A-Za-z0-9_-]{1,100}$/.test(x)) throw new HttpsError("invalid-argument", ad); return x; };
  if (!Object.prototype.hasOwnProperty.call(KALDIR_SEBEP, sebep)) throw new HttpsError("invalid-argument", "sebep");
  // metin: panelin hazırladığı, üyenin okuyacağı yazı. Yoksa (eski sürüm) sebebin adıyla kısa bir metin kurulur.
  const metin = d.metin == null ? "" : KRR.imzala(d.metin, 600);
  if (d.metin != null && KRR.govde(metin).length < 10) throw new HttpsError("invalid-argument", "metin");
  if (sebep === "diger" && !metin && not.length < 10) throw new HttpsError("invalid-argument", "aciklama");
  const rid = d.rid == null ? null : kimlik(d.rid, "sikayet"), engelle = d.engelle === true;
  const kisa = t => { const x = String(t || "").replace(/\s+/g, " ").trim(), h = [...x]; return h.length > 160 ? h.slice(0, 159).join("").trim() + "…" : x; };
  // üyeye giden bildirim. ne: "İtirafın" gibi, cümlenin başı. Kendi içeriğini kaldıran ekip üyesine bildirim gitmez; hesabı silinmiş kişiye kayıt açılmaz.
  const haber = async (tx, uid, ne, yazi) => {
    if (!uid || uid === "anon" || uid === me) return null;
    const uref = db.doc(`users/${uid}`);
    if (!(await tx.get(uref)).exists) return null;
    const n = { type: "kaldirildi", bas: "İçeriğiniz kaldırıldı", text: metin || KRR.imzala(`Merhaba, ${ne[0].toLocaleLowerCase("tr")}${ne.slice(1)} kaldırıldı. Sebebi: ${KALDIR_SEBEP[sebep]}.${not ? " " + not : ""}`, 700), tel: `${ne} kaldırıldı. Sebebini görmek için dokunun.`,
      kal: { tur, ne, sebep: KALDIR_SEBEP[sebep], ...(not ? { not } : {}), ...(yazi && sebep !== "cocuk" ? { metin: kisa(yazi) } : {}) }, go: null, ts: FV.serverTimestamp(), read: false };
    return () => { const nr = uref.collection("notifs").doc(); tx.set(nr, n); tx.set(db.doc(`itirazBag/${nr.id}`), { uid, rid, tur: "kaldirildi", ts: FV.serverTimestamp() }); };
  };
  let dn = []; // denetim kaydı satırları: [işlem, yazan, ayrıntı]. Anonimde yazan hep boş; ekip üyesi kendi anonimini kaldırdıysa satır açılmaz.
  const var_ = await db.runTransaction(async tx => {
    dn = []; // işlem yeniden denenirse baştan
    const dnAn = (x, o, k) => { const sahip = x.anon ? (o.exists ? o.data().uid : null) : x.uid; if (!x.anon || (sahip && sahip !== me)) dn.push([k, x.anon ? null : x.uid, [["Yazan", x.anon ? "Anonim" : ""], ["Metin", x.t], ["Yazıldığı an", DN.tarih(x.ts)]]]); };
    if (tur === "itiraf") {
      const ref = db.doc(`posts/${kimlik(d.pid, "itiraf")}`), p = await tx.get(ref);
      if (!p.exists) return false;
      const x = p.data(), o = x.anon ? await tx.get(db.doc(`anonOwners/${ref.id}`)) : null;
      const yaz = await haber(tx, x.anon ? (o.exists ? o.data().uid : null) : x.uid, x.cat === "soru" ? "Günün sorusuna cevabınız" : x.anon ? "Anonim itirafınız" : "İtirafınız", x.t);
      dnAn(x, o, "itirafSil");
      tx.delete(ref); if (yaz) yaz();
      return true;
    }
    if (tur === "yorum") {
      const pref = db.doc(`posts/${kimlik(d.pid, "itiraf")}`), ref = pref.collection("comments").doc(kimlik(d.cid, "yorum"));
      const [p, c] = await Promise.all([tx.get(pref), tx.get(ref)]);
      if (!c.exists) return false;
      const x = c.data(), o = x.anon ? await tx.get(db.doc(`anonCmOwners/${ref.id}`)) : null;
      const yaz = await haber(tx, x.anon ? (o.exists ? o.data().uid : null) : x.uid, x.anon ? "Anonim yorumunuz" : "Yorumunuz", x.t);
      dnAn(x, o, "yorumSil");
      tx.delete(ref); if (p.exists && (p.data().cm || 0) > 0) tx.update(pref, { cm: FV.increment(-1) }); if (yaz) yaz();
      return true;
    }
    if (tur === "mesaj") {
      const cid = kimlik(d.cid, "sohbet"), mids = [...new Set((Array.isArray(d.mids) ? d.mids : []).slice(0, 30).map(x => kimlik(x, "mesaj")))];
      if (!mids.length) throw new HttpsError("invalid-argument", "mesaj");
      const l = (await tx.getAll(...mids.map(x => db.doc(`chats/${cid}/messages/${x}`)))).filter(m => m.exists && m.data().mod !== true);
      if (!l.length) return false;
      const kisi = {}; l.forEach(m => { const u = m.data().uid; if (typeof u === "string" && u) (kisi[u] = kisi[u] || []).push(m.data()); });
      const yazlar = [];
      for (const [u, ms] of Object.entries(kisi)) yazlar.push(await haber(tx, u, ms.length > 1 ? `${ms.length} mesajınız` : "Bir mesajınız", ms.map(m => m.t).filter(Boolean).join(" / ")));
      l.forEach(m => tx.update(m.ref, { t: "", mod: true, img: FV.delete(), aud: FV.delete(), dur: FV.delete() }));
      yazlar.forEach(y => y && y());
      Object.entries(kisi).forEach(([u, ms]) => dn.push(["mesajSil", u, [["Kaç mesaj", String(ms.length)], ["Nerede", "Şikâyet edilen sohbet"]]])); // içerik yazılmaz
      return true;
    }
    if (tur === "foto") {
      const uid = kimlik(d.uid, "uye"), ref = db.doc(`users/${uid}/gizli/foto`);
      if (!rol.admin || (!rol.owner && (await rolesOf(uid)).owner)) throw new HttpsError("permission-denied", "yetki");
      if (!(await tx.get(ref)).exists) return false;
      const yaz = await haber(tx, uid, "Gerçek fotoğrafınız", null);
      dn.push(["fotoSil", uid, []]);
      tx.delete(ref); if (yaz) yaz();
      return true;
    }
    if (tur === "profil") { // "Hakkında" yazısı boşaltılır, hesap durur
      const uid = kimlik(d.uid, "uye"), ref = db.doc(`users/${uid}`), u = await tx.get(ref);
      if (!rol.owner && (await rolesOf(uid)).owner) throw new HttpsError("permission-denied", "yetki");
      if (!u.exists || !u.data().bio) return false;
      const yaz = await haber(tx, uid, "Hakkında yazınız", u.data().bio);
      dn.push(["profilSil", uid, [["Metin", u.data().bio]]]);
      tx.update(ref, { bio: "" }); if (yaz) yaz();
      return true;
    }
    if (tur === "astro") {
      const ref = db.doc(`astro/${kimlik(d.id, "soru")}`), a = await tx.get(ref);
      if (!a.exists) return false;
      const yaz = await haber(tx, a.data().uid, "Astroloğa sorduğunuz soru", a.data().metin);
      dn.push(["astroSil", a.data().uid, []]);
      tx.delete(ref); if (yaz) yaz();
      return true;
    }
    throw new HttpsError("invalid-argument", "tur");
  });
  // şikâyetten silindiyse şikâyet açık kalır, "silindi, karar bekliyor" görünür. İçerik zaten yoksa da işaretlenir ki ekip kapatabilsin.
  if (rid) {
    const rr = db.doc(`reports/${rid}`), ad = { itiraf: "İtiraf silindi", yorum: "Yorum silindi", foto: "Fotoğraf silindi", profil: "Profil yazısı silindi" }[tur] || `${(Array.isArray(d.mids) ? new Set(d.mids).size : 1)} mesaj silindi`;
    await db.runTransaction(async tx => {
      const r = await tx.get(rr); if (!r.exists || !KRR.ACIK(r.get("status"))) return;
      const h = r.get("target"), by = r.get("by"), kes = engelle && tur === "mesaj" && by && h && by !== h && [by, h].sort().join("_") === String(d.cid);
      const en = kes ? db.doc(`users/${by}/blocks/${h}`) : null, var2 = en ? (await tx.get(en)).exists : false;
      tx.update(rr, { silindi: r.get("silindi") ? `${r.get("silindi")}, ${ad.toLocaleLowerCase("tr")}` : ad, silSebep: sebep, ...(metin ? { silMetin: metin } : {}), ...(tur === "mesaj" ? { silMids: FV.arrayUnion(...new Set(d.mids.map(String).slice(0, 30))) } : {}), ...(kes ? { konusKapali: true } : {}), ...(r.get("status") === "inceleniyor" ? {} : { status: "inceleniyor", incBy: me, incAt: FV.serverTimestamp() }) });
      if (en && !var2) tx.set(en, { ts: FV.serverTimestamp(), ekip: true }); // şikâyet eden onu engellemiş gibi olur: ikisi de yazamaz
    });
  }
  logger.info("icerikKaldir", { tur, by: me, sebep, var: var_ });
  for (const [k, he, ay] of var_ ? dn : []) { await DN.kayit(k, { by: me, he, d: [["Sebep", KALDIR_SEBEP[sebep]], ["Not", not], ...ay] }); await DN.canli("denetim", k, me); }
  return { ok: true, yok: !var_ };
});
// Şikâyet kartı: şikâyet edilen üyenin son 30 günde attığı mesaj isteği sayısı. Sadece sayı döner, sohbetlerin içeriği ve kiminle olduğu dönmez.
exports.sikayetOzet = onCallK("sikayetOzet", { enforceAppCheck: false, maxInstances: 3 }, async (req) => {
  const me = req.auth && req.auth.uid;
  if (!me) throw new HttpsError("unauthenticated", "giris");
  if (!(await rolesOf(me)).mod) throw new HttpsError("permission-denied", "yetki");
  const id = String((req.data && req.data.id) || "");
  if (!/^[A-Za-z0-9_]{1,60}$/.test(id)) throw new HttpsError("invalid-argument", "id");
  const r = await db.doc(`reports/${id}`).get();
  const hedef = r.exists && r.get("target");
  if (!hedef) return { istek: null };
  const s = await db.collection("chats").where("members", "array-contains", hedef).select("reqBy", "status", "match", "lastAt").limit(1000).get();
  const sinir = Date.now() - 30 * 864e5;
  // eşleşmeyle açılan sohbet istek değildir
  const l = s.docs.map(d => d.data()).filter(c => c.reqBy === hedef && c.match !== true && c.lastAt && c.lastAt.toMillis() >= sinir);
  const uy = await db.doc(`uyarilar/${hedef}`).get().catch(() => null);
  return { istek: l.length, kabul: l.filter(c => c.status === "open").length, uyari: uy && uy.exists ? uy.get("n") || 0 : 0 };
});

// Misafirin huni adımları: üyelik penceresini gördü (duvar), kayıt ekranını açtı (kayitAc). Sadece bu iki sayı artırılabilir.
// Canlı akışta misafirin kayıt yolu. Herkese açık uç nokta: akışı doldurmasınlar diye dakikada en fazla 40 satır, aynı cihazdan aynı adım 1 dakikada bir.
const MSF_CANLI = new Set(["kayitAc", "kodGitti", "kodHata", "gHata", "aHata", "obHata", "obGenc", "uygKurulum", "iosKurulum"]);
let MSF_PEN = { t: 0, n: 0, son: new Map() };
// Giriş hatasında akış satırına sebep, telefon türü ve site sürümü de yazılır (28 Aralık 2026). Uç nokta herkese açık: adres, e-posta, numara ve kimliğe benzeyen parça ayıklanır, 80 harfte kesilir.
const GIRIS_HATA = new Set(["gHata", "aHata", "kodHata"]);
const telefonTuru = require("./telefon-turu");
const girisNedeni = s => typeof s !== "string" ? "" : s.slice(0, 300).replace(/\w+:\/\/\S+/g, "…").replace(/\S+@\S+/g, "…").replace(/(?=[\w-]*\d)[\w-]{16,}/g, "…").replace(/\+?\d[\d ()-]{5,}\d/g, "…").replace(/[^\p{L}\p{N} .,:;/()_'…-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 80);
async function misafirCanli(o, cid, req) {
  if (!MSF_CANLI.has(o)) return;
  const s = Date.now(), a = o + ":" + String(cid || "").slice(0, 40);
  if (s - MSF_PEN.t > 60e3) MSF_PEN = { t: s, n: 0, son: new Map() };
  if (MSF_PEN.n >= 40 || MSF_PEN.son.has(a)) return;
  MSF_PEN.n++; MSF_PEN.son.set(a, 1);
  await DN.canli(/Hata$|Genc$/.test(o) ? "sorun" : "uyelik", "m_" + o, null, ...(GIRIS_HATA.has(o) ? [girisNedeni(req.data.neden), { c: telefonTuru(String((req.rawRequest && req.rawRequest.headers["user-agent"]) || "").slice(0, 400)), v: typeof req.data.v === "string" ? req.data.v.replace(/[^\w.-]/g, "").slice(0, 20) : "" }] : []));
}
const ACILIS_RE = /^ac_(tel|tab|pc)_(h|n|m)_(1|2|3|5|8|15|99)$/;
exports.misafirOlay = onCallK("misafirOlay", { enforceAppCheck: false, maxInstances: 5 }, async (req) => {
  const o = req.data && req.data.olay;
  if (["duvar", "kayitAc", "ilkTepki", "ilkItiraf", "ilkBegeni", "ilkBitti", "webview", "tarayiciAc", "tgGeldi", "uyumSayfa", "uyumKatil", "cevapSayfa", "gTik", "gOk", "gHata", "aTik", "aOk", "aHata", "kodIste", "kodGitti", "kodHata", "kodAg", "kodGirdi", "obAdim0", "obAdim1", "obAdim2", "obAdim3", "obAdim4", "obGenc", "obBitti", "obHata", "playEkran", "playBant", "playTik", "playWeb", "playTanit", "apsBant", "apsTanit", "apsTik", "uygKurulum", "uygActi", "iosKurulum", "iosActi", "igPop", "igTik", "igZaten", "puanPop", "puanTik", "puanNot", "puanVerdi", "rkGor", "rkTik", "rkTakip", "rkKapat", "bldGor", "bldAc", "bldRed", "bldSonra", "bldMagaza"].includes(o)
    || (typeof o === "string" && o.startsWith("k_") && KAYNAK_RE.test(o.slice(2)))) await Promise.all([say(o), sayTekil(o, req.data.cid), misafirCanli(o, req.data.cid, req)]);
  // açılış süresi (20 Aralık 2026): cihaz türü + açılış şekli + saniye kovası, sadece sayı (tekil sayılmaz)
  else if (typeof o === "string" && ACILIS_RE.test(o)) await say(o);
  return { ok: true };
});

// ---------------- Tepki rekorları ----------------
// Bir itirafın toplam tepkisi 5, 10, 25, 50, 100, 250'yi geçince yazara bir kez haber verilir (anonim itiraflarda da).
const ESIKLER = [5, 10, 25, 50, 100, 250];
// Yorum sayısı (posts.cm) üyenin telefonundan artırılıp azaltılıyor: her değiştiğinde gerçek yorumlar sayılır, tutmuyorsa düzeltilir (29 Aralık 2026).
// Askıdaki üyenin anonim yorumları askidaAnon'da bekler (hesap açılınca geri gelir), onlar da sayılır ki sayı oynamasın.
async function yorumSayDuzelt(pid) {
  const ref = db.doc(`posts/${pid}`), on = `posts/${pid}/comments/`;
  return db.runTransaction(async tx => {
    const [p, c, s] = await Promise.all([tx.get(ref), tx.get(ref.collection("comments").count()), tx.get(db.collection("askidaAnon").where("yol", ">=", on).where("yol", "<", on + "\uf8ff").count())]);
    if (!p.exists) return null;
    const n = c.data().count + s.data().count;
    if ((p.data().cm || 0) === n) return null;
    tx.update(ref, { cm: n });
    return n;
  });
}
// Tepki sayısı (posts.r) da üyenin telefonundan yazılıyor: değişen türlerde gerçekte kaç kişi bastıysa o yazılır (2 Ocak 2027, Berk).
// Sayı tutuyorsa hiçbir şey yazılmaz ve itiraf kilitlenmez; kilitli okuma sadece fark görülünce yapılır. Doğru sayıyı döndürür, itiraf silindiyse null. Test: tests/sunucu/guvenlik.cjs
const tepkiFarki = (a, b) => [...new Set([...Object.keys(a || {}), ...Object.keys(b || {})])].filter(k => ((a || {})[k] || 0) !== ((b || {})[k] || 0));
async function tepkiSayDuzelt(pid, turler) {
  const ref = db.doc(`posts/${pid}`), sor = turler.map(t => ref.collection("reactions").where("k", "==", t).count());
  const fark = async oku => {
    const [p, ...c] = await Promise.all([oku(ref), ...sor.map(oku)]); if (!p.exists) return { r: null };
    const r = { ...(p.data().r || {}) }, yaz = {}; turler.forEach((t, i) => { const n = c[i].data().count; if ((r[t] || 0) !== n) yaz["r." + t] = r[t] = n; });
    return { r, yaz: Object.keys(yaz).length ? yaz : null };
  };
  const ilk = await fark(x => x.get()); if (!ilk.yaz) return ilk.r;
  return db.runTransaction(async tx => { const s = await fark(x => tx.get(x)); if (s.yaz) { tx.update(ref, s.yaz); logger.info("tepkiSayDuzelt", { n: Object.keys(s.yaz).length }); } return s.r; });
}
exports.tepkiRekoru = onDocumentUpdated("posts/{pid}", async (event) => {
  const a = event.data.before.data() || {}, b = event.data.after.data() || {};
  if ((a.cm || 0) !== (b.cm || 0)) await yorumSayDuzelt(event.params.pid).then(n => { if (n != null) logger.info("yorumSayDuzelt", { n }); }).catch(e => logger.warn("yorumSayDuzelt", { err: String(e && e.message).slice(0, 200) }));
  if (a.t !== b.t && b.ed) await DN.canli("itiraf", b.anon ? "anonDuzen" : "duzen", b.anon ? null : b.uid);
  const top = r => Object.values(r || {}).reduce((x, y) => x + (+y || 0), 0);
  const degisen = tepkiFarki(a.r, b.r);
  let sayi = b.r; if (degisen.length) sayi = await tepkiSayDuzelt(event.params.pid, degisen).catch(e => { logger.warn("tepkiSayDuzelt", { err: String(e && e.message).slice(0, 200) }); return b.r; });
  if (!sayi) return;
  const once = top(a.r), simdi = Math.min(top(b.r), top(sayi)); // kutlama bildirimi de gerçek sayıya bakar
  const esik = ESIKLER.filter(e => once < e && simdi >= e).pop();
  if (!esik) return;
  let uid = b.uid;
  if (b.anon) { const o = await db.doc(`anonOwners/${event.params.pid}`).get().catch(() => null); uid = o && o.exists ? o.data().uid : null; }
  if (!uid || uid === "anon") return;
  await db.collection(`users/${uid}/notifs`).add({ type: "kilometre", text: `${itirafMi(b) ? "İtirafına" : "Selfie'ne"} ${esik} kişi tepki verdi 🎉 Yorumlara bir bak.`, go: { post: event.params.pid }, ts: FV.serverTimestamp(), read: false });
});

// Anonim itirafa yorum gelince sahibine bildirim. Tarayıcı anonim itirafın sahibini bilmediği (bilmemesi gerektiği) için
// bu bildirimi sunucu bırakır; sahibin kim olduğu yorumu yazana hiçbir şekilde dönmez.
exports.anonimYorumBildirimi = onDocumentCreated("posts/{pid}/comments/{cid}", async (event) => {
  const c = event.data && event.data.data();
  if (c && (c.uid || c.anon) && Date.now() - (zamanMs(c.ts) || Date.now()) < 5 * 60e3) await DN.canli("itiraf", c.anon ? "anonYorum" : "yorum", c.anon ? null : c.uid);
  if (!c || !c.uid || c.anon) return;                      // anonim yorumun bildirimini anonimYorum fonksiyonu gönderir
  // anonim bir yoruma takma adla cevap gelince: anonim yorumun sahibine haber (sahibin kim olduğu cevap yazana dönmez)
  if (c.re && c.re.id) {
    const rc = await db.doc(`posts/${event.params.pid}/comments/${c.re.id}`).get().catch(() => null);
    if (rc && rc.exists && rc.data().anon) {
      const ao = await db.doc(`anonCmOwners/${c.re.id}`).get().catch(() => null), as = ao && ao.exists ? ao.data().uid : null;
      if (as && as !== c.uid && !(await db.doc(`users/${as}/blocks/${c.uid}`).get().then(x => x.exists).catch(() => false)))
        await db.collection(`users/${as}/notifs`).add({ from: c.uid, type: "cm", text: `${rc.data().adm ? "admin" : "anonim"} yorumuna cevap verdi: “${String(c.t || "").slice(0, 60)}”`, go: { post: event.params.pid }, ts: FV.serverTimestamp(), read: false });
    }
  }
  const p = await db.doc(`posts/${event.params.pid}`).get().catch(() => null);
  if (!p || !p.exists || !p.data().anon) return;
  const o = await db.doc(`anonOwners/${event.params.pid}`).get().catch(() => null);
  const sahip = o && o.exists ? o.data().uid : null;
  if (!sahip || sahip === c.uid) return;                     // kendi itirafına kendi yorumu
  if (await db.doc(`users/${sahip}/blocks/${c.uid}`).get().then(x => x.exists).catch(() => false)) return;
  await db.collection(`users/${sahip}/notifs`).add({ from: c.uid, type: "cm", text: `anonim itirafına yorum yaptı: “${String(c.t || "").slice(0, 60)}”`, go: { post: event.params.pid }, ts: FV.serverTimestamp(), read: false });
});

// ---------------- Sen yokken: geri çağırma ----------------
// Her akşam 19:40 (Türkiye): 2-6 gündür girmeyen ve okumadığı bildirimi olan ya da akışta yeni itiraf birikmiş kişilere
// tek bir hatırlatma gider. Aynı kişiye en fazla 5 günde bir. Ayarlardan "Hatırlatmalar" kapatılabilir; sessiz saatlere uyar.
exports.senYokken = onSchedule({ schedule: "40 19 * * *", timeZone: "Europe/Istanbul", region: "europe-west1", timeoutSeconds: 300 }, async () => {
  if (!EMU_FN) await YS.temizle().then(x => logger.info("yasal-temizle", x)).catch(e => logger.error("yasal-temizle", { err: String(e && e.message) })); // saklama süresi dolanlar
  await SLB.temizle().then(x => logger.info("silme-bekle", x)).catch(e => logger.error("silme-bekle", { err: String(e && e.message) })); // 90 günü dolan hesaplar
  await silinenTemizle().catch(e => logger.warn("silinenTemizle", { err: String(e && e.message) }));
  const simdi = Date.now(), G = 864e5;
  const us = await db.collection("users")
    .where("lastSeen", "<=", FTS.fromMillis(simdi - 2 * G))
    .where("lastSeen", ">=", FTS.fromMillis(simdi - 6 * G)).limit(500).get();
  const yeniItiraf = (await db.collection("posts").where("ts", ">=", FTS.fromMillis(simdi - 2 * G)).select("cat").get()).docs.filter(d => d.get("cat") !== "selfie").length;
  let gitti = 0;
  for (const u of us.docs) {
    const uid = u.id;
    const st = await settingsOf(uid);
    if (st.songor === false) continue;                 // son görülmesini gizleyenin "girmedi" bilgisi güvenilmez
    if (st.n && st.n.hatirla === false) continue;
    if (inQuiet(st)) continue;
    const m = await db.doc(`users/${uid}/meta/hatirla`).get();
    if (m.exists && m.data().at && simdi - m.data().at.toMillis() < 5 * G) continue;
    const ok = (await db.collection(`users/${uid}/notifs`).where("read", "==", false).count().get()).data().count;
    let body;
    if (ok > 0) body = `Sen yokken ${ok} yeni bildirimin oldu. Kim ne demiş, gel bir bak 👀`;
    else if (yeniItiraf >= 3) body = `Son iki günde ${yeniItiraf} yeni itiraf yazıldı. Kim neler anlatmış, gel bak.`;
    else continue;
    const toks = await db.collection(`users/${uid}/push`).limit(1).get();
    if (toks.empty) continue;
    await sendPush(uid, { title: TITLES.hatirla, body, link: SITE, tag: "hatirla" }, 6 * 3600);
    await db.doc(`users/${uid}/meta/hatirla`).set({ at: FV.serverTimestamp() });
    gitti++;
  }
  // Günlük seri: dün de bir şey yapmış ama bugün henüz yapmamış, serisi en az 3 gün olanlara akşam hatırlatma
  let seriGitti = 0;
  try {
    const dun = new Date(simdi + 3 * 36e5 - G).toISOString().slice(0, 10);
    const ss = await db.collection("seriler").where("gun", "==", dun).limit(500).get();
    for (const d of ss.docs) {
      const n = d.data().n || 0;
      if (n < 3) continue;
      const st = await settingsOf(d.id);
      if (st.n && st.n.hatirla === false) continue;
      if (inQuiet(st)) continue;
      const toks = await db.collection(`users/${d.id}/push`).limit(1).get();
      if (toks.empty) continue;
      await sendPush(d.id, { title: TITLES.seri, body: `${n} günlük seri bu gece bitiyor 🔥 Bir itirafa tepki bırakman yeter.`, link: SITE + "?git=akis", tag: "seri" }, 5 * 3600);
      seriGitti++;
    }
  } catch (e) { logger.warn("seri", String(e && e.message)); }
  // Kurucu görevi: dün itiraf yazmış, bugün yazmamış, 3 farklı gün itiraf görevini henüz bitirmemiş olana hatırlatma (günde en fazla bir)
  let gorevGitti = 0;
  try {
    if (await acilisAcik() && !(await gorevKapali())) {
      const bugun = trGun(simdi), dun = trGun(simdi - G);
      const ps = await db.collection("posts").where("ts", ">=", FTS.fromMillis(simdi - 3 * G)).limit(1000).get();
      const gunler = {};
      for (const p of ps.docs) {
        const v = p.data(); if (!v.ts || !itirafMi(v) || String(v.t || "").trim().length < GOREV_ITIRAF_MIN) continue;
        let uid = v.uid;
        if (!uid) { const o = await db.doc(`anonOwners/${p.id}`).get().catch(() => null); uid = o && o.exists ? o.data().uid : null; }
        if (!uid) continue;
        (gunler[uid] = gunler[uid] || new Set()).add(trGun(v.ts.toMillis()));
      }
      for (const [uid, set] of Object.entries(gunler)) {
        if (!set.has(dun) || set.has(bugun)) continue;
        const g = await db.doc(`users/${uid}/private/gorev`).get();
        if (g.exists && g.data().tamam) continue;
        const st = await settingsOf(uid);
        if (st.n && st.n.hatirla === false) continue;
        if (inQuiet(st)) continue;
        const m = await db.doc(`users/${uid}/meta/gorevHatirla`).get();
        if (m.exists && m.data().gun === bugun) continue;
        const toks = await db.collection(`users/${uid}/push`).limit(1).get();
        if (toks.empty) continue;
        const r = await gorevHesapla(uid, g.exists ? g.data() : {});
        if (r.gorevler.itiraf) continue;
        await sendPush(uid, { title: "Kurucu görevi", body: r.itirafGun === 2 ? "İtiraf görevinde 2/3 gündesin. Bugün bir itiraf daha yaz, görev tamam ✅" : "Dün itiraf yazdın, harika. Bugün de yaz, 2/3 gün olsun.", link: SITE + "?git=itiraf", tag: "gorev" }, 5 * 3600);
        await db.doc(`users/${uid}/meta/gorevHatirla`).set({ gun: bugun });
        gorevGitti++;
      }
    }
  } catch (e) { logger.warn("gorevHatirla", String(e && e.message)); }
  logger.info("senYokken", { aday: us.size, gitti, seriGitti, gorevGitti });
});

// ---------------- Misafir vitrini ----------------
// Üye olmayan ziyaretçiye en çok tepki alan 5 itiraf. Yazarın hesap kimliği (uid) asla gönderilmez.
let VITRIN = { at: 0, list: [] };
// günlük sayaç (kişisel bilgi yok, sadece sayı): istatistik/YYYY-AA-GG
const gunId = () => new Date(Date.now() + 3 * 36e5).toISOString().slice(0, 10); // Türkiye günü
// saatlik dökümü de tutulur (sa.<alan>.<SS>): panel "dün bu saate göre" kıyas yapsın
const saatOf = t => new Date(t + 3 * 36e5).toISOString().slice(11, 13); // Türkiye saati "00"-"23"
const saatInc = (alanlar, t) => { const o = {}; alanlar.forEach(a => { o[a] = { [saatOf(t)]: FV.increment(1) }; }); return o; };
const say = (alan) => db.doc(`istatistik/${gunId()}`).set({ [alan]: FV.increment(1), sa: saatInc([alan], Date.now()) }, { merge: true }).catch(() => {});
// tekil kişi: cihazın rastgele kimliği (kişisel bilgi değil) o gün o adımda ilk kez görülüyorsa "<alan>_t" bir artar
const sayTekil = async (alan, cid) => {
  if (typeof cid !== "string" || !/^[a-z0-9]{8,32}$/.test(cid)) return;
  const g = gunId();
  try { await db.doc(`istatistik/${g}/tekil/${alan}_${cid}`).create({ ts: Date.now() }); await db.doc(`istatistik/${g}`).set({ [alan + "_t"]: FV.increment(1) }, { merge: true }); } catch (e) { /* zaten sayılmış */ }
};
// ---------------- Huni sayımı: tek kural (18 Aralık 2026) ----------------
// Paneldeki bütün ziyaretçi/huni sayıları buradan gelir. Kural: seçilen zaman aralığında her cihaz her adımda BİR kez sayılır
// (aynı kişi 3 gün geldiyse dönemde 1 kişi). Kaynak: istatistik/<gün>/tekil/<adım>_<cihaz> kayıtları (ilk görüldüğü an).
// Biten günlerin cihaz listesi istatistik/<gün>/ozet/cid belgesine bir kez yazılır, sonraki sorgular ucuzlar.
// Tekil kaydı olmayan eski günlerde (sayaç o gün yoktu) günlük sayaç kullanılır ve "yaklasik" listesinde döner.
// Üyeler ve "hangi kaynaktan üye oldu": sayaçtan değil, doğrudan hesap kayıtlarından (users.createdAt + private/info.k).
async function gunCihazlari(g, bugun) {
  if (g < bugun) {
    const oz = await db.doc(`istatistik/${g}/ozet/cid`).get().catch(() => null);
    if (oz && oz.exists && typeof oz.data().j === "string") { try { return JSON.parse(oz.data().j); } catch (e) { /* yeniden okunur */ } }
  }
  const s = await db.collection(`istatistik/${g}/tekil`).get();
  const m = {};
  s.docs.forEach(d => { const id = d.id, i = id.lastIndexOf("_"); if (i < 1) return; const alan = id.slice(0, i), cid = id.slice(i + 1);
    if (/^kw\d+$/.test(alan)) return; const x = d.data() || {}; (m[alan] || (m[alan] = {}))[cid] = alan === "sehir" ? [x.ts || 0, x.il || ""] : (x.ts || 0); });
  if (g < bugun && s.size) await db.doc(`istatistik/${g}/ozet/cid`).set({ j: JSON.stringify(m), n: s.size, at: Date.now() }).catch(() => {});
  return m;
}
exports.huniHesap = onCallK("huniHesap", { enforceAppCheck: false, maxInstances: 2, timeoutSeconds: 120, memory: "512MiB" }, async (req) => {
  const me = req.auth && req.auth.uid;
  if (!me) throw new HttpsError("unauthenticated", "giris");
  if (!(await rolesOf(me)).admin) throw new HttpsError("permission-denied", "yetki");
  const simdi = Date.now(), G = 864e5;
  let bas = +req.data.bas || 0, bit = +req.data.bit || simdi;
  if (bit > simdi) bit = simdi; if (!bas || bas >= bit) throw new HttpsError("invalid-argument", "aralik");
  if (bit - bas > 400 * G) bas = bit - 400 * G;
  const bugun = gunOf(simdi), gunler = [];
  for (let t = bas; gunOf(t) <= gunOf(bit - 1); t += G) { const g = gunOf(t); if (!gunler.includes(g)) gunler.push(g); }
  if (!gunler.includes(gunOf(bit - 1))) gunler.push(gunOf(bit - 1));
  const kume = {}, gun = {}, sehir = {}, yaklasik = [], yerler = {}, hareketli = new Set();
  const ilk = await Promise.all(gunler.map(g => gunCihazlari(g, bugun).catch(() => ({}))));
  const sayacGun = {};
  for (let i = 0; i < gunler.length; i++) {
    const g = gunler[i], m = ilk[i], gg = {};
    if (!Object.keys(m).length) {           // bu gün için tekil kayıt yok: kişi kişi sayımdan önceki eski günse günlük sayaç
      const d = await db.doc(`istatistik/${g}`).get().catch(() => null), x = d && d.exists ? d.data() : {};
      if (Object.keys(x).some(k => k.endsWith("_t"))) { gun[g] = {}; continue; } // o gün tekil sayım vardı, sadece kimse gelmemiş
      sayacGun[g] = 1; if (Object.keys(x).length) yaklasik.push(g);
      Object.keys(x).forEach(k => { if (k === "sa" || k === "sehir" || /^(e_|g_|uye_k_|kw)/.test(k) || k.endsWith("_t") || typeof x[k] !== "number") return;
        const v = x[k + "_t"] != null ? x[k + "_t"] : x[k]; gg[k] = v; kume[k] = kume[k] || new Set(); kume[k].ek = (kume[k].ek || 0) + v; });
      if (x.sehir && typeof x.sehir === "object") Object.entries(x.sehir).forEach(([il, v]) => { if (il !== KONUM.YD) sehir[il] = (sehir[il] || 0) + (+v || 0); });
      gun[g] = gg; continue;
    }
    for (const [alan, cl] of Object.entries(m)) {
      const k = kume[alan] || (kume[alan] = new Set());
      let n = 0;
      for (const [cid, v] of Object.entries(cl)) {
        const ts = Array.isArray(v) ? v[0] : v;
        if (ts < bas || ts >= bit) continue;
        n++;
        if (alan === "sehir") { if (v[1]) (yerler[cid] || (yerler[cid] = new Set())).add(v[1]); } else if (!KONUM.SADECE_ACTI.has(alan)) hareketli.add(cid);
        k.add(cid);
      }
      gg[alan] = n;
    }
    gun[g] = gg;
  }
  Object.entries(KONUM.sehirTopla(yerler, hareketli)).forEach(([il, n]) => { sehir[il] = (sehir[il] || 0) + n; });
  const say = {};
  Object.entries(kume).forEach(([a, k]) => { say[a] = k.size + (k.ek || 0); });
  // üyeler: hesap kayıtlarından (silinen hesaplar sayılmaz)
  const FS = require("firebase-admin/firestore");
  const us = await db.collection("users").where("createdAt", ">=", FS.Timestamp.fromMillis(bas)).where("createdAt", "<", FS.Timestamp.fromMillis(bit)).select("createdAt", "guest").get();
  const uye = { toplam: 0, kaynak: {}, google: 0, eposta: 0, gun: {}, kaynakGun: {} };
  await Promise.all(us.docs.map(async d => {
    if (d.get("guest")) return;
    const t = zamanMs(d.get("createdAt")), g = gunOf(t);
    const p = await db.doc(`users/${d.id}/private/info`).get().catch(() => null), x = p && p.exists ? p.data() : {};
    uye.toplam++; uye.gun[g] = (uye.gun[g] || 0) + 1;
    if (x.provider === "google") uye.google++; else uye.eposta++;
    if (typeof x.k === "string" && KAYNAK_RE.test(x.k)) { uye.kaynak[x.k] = (uye.kaynak[x.k] || 0) + 1; uye.kaynakGun[g] = (uye.kaynakGun[g] || 0) + 1; }
  }));
  return { say, gun, sehir, ydKayit: KONUM.yurtdisiKayit(yerler, kume.obBitti), uye, yaklasik, gunler, bas, bit, at: simdi };
});
// ---------------- Etkileşim sayaçları (yönetici paneli > İstatistik > Etkileşim) ----------------
// Günlük sayı: eşleşme, mesaj isteği, perde isteği/açılan perde, sesli/görüntülü arama (başlatılan/bağlanan), mesaj ve mesajlaşan kişi.
// Canlı sayaç "e_<ad>" alanına, bir kerelik geçmiş sayımı "g_<ad>" alanına yazılır; panel ikisini toplar.
// Çift sayım olmasın: geçmiş sayımı istatistik/etk_durum.basla anını koyar; canlı sayaç sadece bu andan sonrasını sayar.
// Kişisel bilgi yok: mesajlaşan kişi, hesap kimliğinin özetiyle (geri çevrilemez) günde bir kez sayılır.
const gunOf = t => new Date(t + 3 * 36e5).toISOString().slice(0, 10); // Türkiye günü
let ETK_BAS = 0;
async function etkBasla() {
  if (ETK_BAS) return ETK_BAS;
  const d = await db.doc("istatistik/etk_durum").get().catch(() => null);
  const b = d && d.exists && d.data().basla ? d.data().basla.toMillis() : 0;
  if (b) ETK_BAS = b; // sadece bulununca önbelleğe alınır; geçmiş sayımı bitene kadar her seferinde bakılır
  return b;
}
const zamanMs = x => (x && typeof x.toMillis === "function") ? x.toMillis() : (typeof x === "number" ? x : 0);
async function etkSay(alanlar, t, tekilUid) {
  try {
    const b = await etkBasla();
    if (!b || !t || t < b) return; // geçmiş sayımına girdi (ya da henüz başlamadı)
    const g = gunOf(t), inc = {};
    alanlar.forEach(a => { inc["e_" + a] = FV.increment(1); });
    inc.sa = saatInc(alanlar, t);
    await db.doc(`istatistik/${g}`).set(inc, { merge: true });
    if (tekilUid) {
      try {
        await db.doc(`istatistik/${g}/tekil/mk_${ozet("mk:" + tekilUid).slice(0, 24)}`).create({ ts: t });
        await db.doc(`istatistik/${g}`).set({ e_mk: FV.increment(1), sa: saatInc(["mk"], t) }, { merge: true });
      } catch (e) { /* bugün zaten sayıldı */ }
    }
  } catch (e) { logger.warn("etkSay", String(e && e.message)); }
}
const olayMs = ev => { const t = Date.parse(ev && ev.time); return isNaN(t) ? Date.now() : t; };
const sayilanMesaj = m => !!(m && m.uid && !m.mod && !m.ss && m.kind !== "call"); // ss: ekran görüntüsü haberi, mesaj sayılmaz
exports.etkSohbet = onDocumentCreated("chats/{cid}", async (event) => {
  const c = event.data && event.data.data();
  if (!c) return;
  await etkSay([c.match === true ? "esles" : "istek"], olayMs(event));
  await DN.canli(c.match === true ? "esles" : "sohbet", c.match === true ? "eslesti" : "istek", c.reqBy);
});
exports.etkPerde = onDocumentWritten("perde/{id}", async (event) => {
  const once = event.data.before.exists ? event.data.before.data() : null, sonra = event.data.after.exists ? event.data.after.data() : null;
  if (!sonra) return;
  const al = [];
  if (!once) al.push("perdeIstek");
  if (sonra.status === "acik" && (!once || once.status !== "acik")) al.push("perde");
  if (al.length) await etkSay(al, olayMs(event));
  if (al.length) await DN.canli("sohbet", al.includes("perde") ? "perdeAcik" : "perdeIstek", sonra.by);
});
exports.etkArama = onDocumentUpdated("calls/{id}", async (event) => {
  const once = event.data.before.data() || {}, sonra = event.data.after.data() || {};
  // arama artık çalmıyor (cevaplandı, reddedildi, arayan vazgeçti): telefonda çalan bildirim sussun
  if (once.status === "ring" && sonra.status !== "ring" && sonra.to) {
    const ts = await db.collection(`users/${sonra.to}/push`).get().catch(() => null), l = ts ? ts.docs.filter(d => String(d.get("ua") || "").startsWith("kulis-app ar1")).map(d => d.id) : [];
    if (l.length) await aramaVeri(l, { tag: "call-bitti", call: event.params.id }, 60).catch(e => logger.warn("aramaBitti", String(e && e.message).slice(0, 160)));
  }
  // aranan kişi başka aramadaydı (28 Aralık 2026): "seni aradı" bildirimi. Kimliği aramanın kendisi, aynı arama için ikinci kez yazılamaz
  if (once.status === "ring" && sonra.status === "decline" && sonra.answer && sonra.answer.mesgul === true && sonra.from && sonra.to) {
    await db.doc(`users/${sonra.to}/notifs/arama_${event.params.id}`).create({ from: sonra.from, type: "call", text: `seni ${sonra.type === "video" ? "görüntülü" : "sesli"} aradı`, go: { chat: sonra.from }, read: false, ts: FV.serverTimestamp() })
      .catch(e => { if (e && e.code !== 6) logger.warn("mesgulArama", String(e.message).slice(0, 160)); });
    return;
  }
  if (sonra.status !== "accept" || once.status === "accept") return;
  await etkSay([sonra.type === "video" ? "vidOk" : "sesOk"], zamanMs(sonra.ts) || olayMs(event)); // aramanın başladığı güne yazılır
});
// Bir kerelik geçmiş sayımı. Yönetici paneli Etkileşim sekmesi ilk açılışta çağırır; tekrar çağrılırsa aynı sonucu yeniden yazar (çift saymaz).
exports.etkGecmis = onCallK("etkGecmis", { enforceAppCheck: false, maxInstances: 1, timeoutSeconds: 540, memory: "1GiB" }, async (req) => {
  const me = req.auth && req.auth.uid;
  if (!me) throw new HttpsError("unauthenticated", "giris");
  if (!(await rolesOf(me)).admin) throw new HttpsError("permission-denied", "yetki");
  const dRef = db.doc("istatistik/etk_durum");
  const b = await db.runTransaction(async tx => {
    const d = await tx.get(dRef);
    if (d.exists && d.data().basla) return d.data().basla.toMillis();
    const simdi = Date.now();
    tx.set(dRef, { basla: require("firebase-admin/firestore").Timestamp.fromMillis(simdi), durum: "sayiliyor" }, { merge: true });
    return simdi;
  });
  ETK_BAS = b;
  const gun = {}, kisi = {};
  const ekle = (t, a) => { if (!t || t >= b) return; const g = gunOf(t); (gun[g] || (gun[g] = {}))[a] = (gun[g][a] || 0) + 1; };
  const sayac = { sohbet: 0, perde: 0, arama: 0, mesaj: 0 };
  // eşleşme ve mesaj istekleri: sohbetin açıldığı an (belgenin oluşturulma zamanı)
  const sohbetler = await db.collection("chats").select("match").get();
  sohbetler.docs.forEach(d => { sayac.sohbet++; ekle(d.createTime.toMillis(), d.get("match") === true ? "esles" : "istek"); });
  // perde: kapatılan perdeler silindiği için geçmişte sadece hâlâ duranlar sayılabilir
  const perdeler = await db.collection("perde").select("status", "ts").get();
  perdeler.docs.forEach(d => { sayac.perde++; const t = zamanMs(d.get("ts")) || d.createTime.toMillis(); ekle(t, "perdeIstek"); if (d.get("status") === "acik") ekle(t, "perde"); });
  // aramalar: cevaplanan aramada "answer" alanı vardır
  const aramalar = await db.collection("calls").select("type", "ts", "status", "answer.type").get();
  aramalar.docs.forEach(d => { sayac.arama++; const t = zamanMs(d.get("ts")) || d.createTime.toMillis(), v = d.get("type") === "video";
    ekle(t, v ? "vid" : "ses"); if (d.get("answer.type") || d.get("status") === "accept") ekle(t, v ? "vidOk" : "sesOk"); });
  // mesajlar: sadece kişilerin yazdıkları (sistem, moderatör ve arama kayıtları hariç)
  await new Promise((ok, hata) => {
    db.collectionGroup("messages").select("uid", "ts", "mod", "kind", "ss").stream()
      .on("data", d => {
        if (!d.ref.parent.parent || d.ref.parent.parent.parent.id !== "chats") return;
        const m = { uid: d.get("uid"), mod: d.get("mod"), kind: d.get("kind"), ss: d.get("ss") };
        if (!sayilanMesaj(m)) return;
        sayac.mesaj++;
        const t = zamanMs(d.get("ts")) || d.createTime.toMillis();
        if (t >= b) return;
        ekle(t, "mesaj");
        const g = gunOf(t);
        (kisi[g] || (kisi[g] = new Set())).add(m.uid);
      })
      .on("end", ok).on("error", hata);
  });
  Object.entries(kisi).forEach(([g, s]) => { (gun[g] || (gun[g] = {})).mk = s.size; });
  const ADLAR = ["esles", "istek", "perdeIstek", "perde", "ses", "sesOk", "vid", "vidOk", "mesaj", "mk"];
  let batch = db.batch(), n = 0;
  for (const [g, x] of Object.entries(gun)) {
    const veri = {};
    ADLAR.forEach(a => { veri["g_" + a] = x[a] || 0; });
    batch.set(db.doc(`istatistik/${g}`), veri, { merge: true });
    if (++n % 400 === 0) { await batch.commit(); batch = db.batch(); }
  }
  await batch.commit();
  await dRef.set({ durum: "tamam", bitti: FV.serverTimestamp(), gunSay: Object.keys(gun).length, okunan: sayac }, { merge: true });
  logger.info("etkGecmis", { basla: b, gun: Object.keys(gun).length, ...sayac });
  return { basla: b, gun: Object.keys(gun).length, okunan: sayac };
});
// ---------------- Şehir sayacı ----------------
// Her cihaz günde bir kez çağırır. IP adresinden yaklaşık il bulunur ve sadece il bazında toplam artırılır;
// IP ve saat dilimi hiçbir yere yazılmaz (gizlilik metninde yazdığı gibi). Yer kuralı, bot ayıklama: konum.js. IP-şehir veritabanı (geoip-lite) ilk çağrıda yüklenir.
let GEOIP = null;
const KONUM = require("./konum");
const IL_ADI = [null, "Adana", "Adıyaman", "Afyonkarahisar", "Ağrı", "Amasya", "Ankara", "Antalya", "Artvin", "Aydın", "Balıkesir", "Bilecik", "Bingöl", "Bitlis", "Bolu", "Burdur", "Bursa", "Çanakkale", "Çankırı", "Çorum", "Denizli", "Diyarbakır", "Edirne", "Elazığ", "Erzincan", "Erzurum", "Eskişehir", "Gaziantep", "Giresun", "Gümüşhane", "Hakkari", "Hatay", "Isparta", "Mersin", "İstanbul", "İzmir", "Kars", "Kastamonu", "Kayseri", "Kırklareli", "Kırşehir", "Kocaeli", "Konya", "Kütahya", "Malatya", "Manisa", "Kahramanmaraş", "Mardin", "Muğla", "Muş", "Nevşehir", "Niğde", "Ordu", "Rize", "Sakarya", "Samsun", "Siirt", "Sinop", "Sivas", "Tekirdağ", "Tokat", "Trabzon", "Tunceli", "Şanlıurfa", "Uşak", "Van", "Yozgat", "Zonguldak", "Aksaray", "Bayburt", "Karaman", "Kırıkkale", "Batman", "Şırnak", "Bartın", "Ardahan", "Iğdır", "Yalova", "Karabük", "Kilis", "Osmaniye", "Düzce"];
exports.sehirSay = onCallK("sehirSay", { enforceAppCheck: false, maxInstances: 3, memory: "512MiB" }, async (req) => {
  const cid = req.data && req.data.cid;
  if (typeof cid !== "string" || !/^[a-z0-9]{8,32}$/.test(cid)) return { ok: true };
  if (KONUM.botMu(req.rawRequest && req.rawRequest.headers["user-agent"])) return { ok: true };
  const g = gunId();
  try { await db.doc(`istatistik/${g}/tekil/sehir_${cid}`).create({ ts: Date.now() }); } catch (e) { return { ok: true }; }
  let il = "Bilinmiyor";
  try {
    const ip = ipOf(req);
    if (!GEOIP) GEOIP = require("geoip-lite");
    const l = ip ? GEOIP.lookup(ip) : null;
    // bölge kodu plaka numarasıdır (TR-35 = İzmir); ilçe adı yerine il adı yazılır
    il = KONUM.konumAdi(l, req.data.tr, IL_ADI);
  } catch (e) { logger.warn("sehir-hata", { err: String(e && e.message || e).slice(0, 120) }); }
  il = String(il).replace(/[.\/~*\[\]`]/g, "").slice(0, 40) || "Bilinmiyor";
  await Promise.all([db.doc(`istatistik/${g}`).set({ sehir: { [il]: FV.increment(1) } }, { merge: true }).catch(() => {}),
    db.doc(`istatistik/${g}/tekil/sehir_${cid}`).set({ il }, { merge: true }).catch(() => {})]);// son 24 saat şehir dağılımı için
  return { ok: true };
});

// Hız: sayaçlar ile liste aynı anda hazırlanır (sıra beklemez). Yeni açılan (soğuk) sunucu 150 itirafı baştan
// taramak yerine son hazırlanan vitrini onbellek/vitrin belgesinden tek okumada alır.
const VITRIN_SURE = 5 * 60e3;
async function vitrinHazirla() {
  if (Date.now() - VITRIN.at < VITRIN_SURE && VITRIN.list.length) return VITRIN.list;
  const ref = db.doc("onbellek/vitrin");
  const kayit = await ref.get().catch(() => null);
  if (kayit && kayit.exists && Date.now() - (kayit.get("at") || 0) < VITRIN_SURE && Array.isArray(kayit.get("list")) && kayit.get("list").length) {
    VITRIN = { at: kayit.get("at"), list: kayit.get("list") };
    return VITRIN.list;
  }
  const s = await db.collection("posts").orderBy("ts", "desc").limit(150).get();
  const sum = r => Object.values(r || {}).reduce((a, b) => a + (+b || 0), 0);
  const list = s.docs.map(d => ({ id: d.id, ...d.data() }))
    .filter(p => typeof p.t === "string" && p.t.length >= 15 && p.cat !== "soru" && itirafMi(p))
    .sort((a, b) => (sum(b.r) * 2 + (b.cm || 0)) - (sum(a.r) * 2 + (a.cm || 0)) || ((b.ts && b.ts.toMillis()) || 0) - ((a.ts && a.ts.toMillis()) || 0))
    .slice(0, 5)
    .map((p, i) => {
      const a = p.a || {};
      return {
        id: p.id, k: p.anon ? "anon" : "m" + (i + 1), anon: !!p.anon, t: p.t, ...(Number.isInteger(p.kart) ? { kart: p.kart } : {}), cat: p.cat, cm: p.cm || 0,
        r: { bende: (p.r && p.r.bende) || 0, saril: (p.r && p.r.saril) || 0, yok: (p.r && p.r.yok) || 0, guldum: (p.r && p.r.guldum) || 0, sevindim: (p.r && p.r.sevindim) || 0, begen: (p.r && p.r.begen) || 0 },
        ts: (p.ts && p.ts.toMillis && p.ts.toMillis()) || Date.now(),
        a: p.anon ? { g: a.g || null } : { n: a.n || "", c: a.c || "#FF8A65", s: a.s || "koc", g: a.g || null, age: a.age || "", av: (a.av && String(a.av).startsWith("preset:")) ? a.av : null }
      };
    });
  VITRIN = { at: Date.now(), list };
  await ref.set({ at: VITRIN.at, list }).catch(() => {});
  return list;
}
exports.misafirAkis = onCallK("misafirAkis", { enforceAppCheck: false, maxInstances: 5 }, async (req) => {
  const [list] = await Promise.all([vitrinHazirla(), (req.data && req.data.test) ? null : say("misafir"), (req.data && req.data.test) ? null : sayTekil("misafir", req.data && req.data.cid)]);
  return { list };
});

// ---------------- Davet ödülü ----------------
// Davetle gelen kişi: hesabını açınca 1 hafta Premium.
// Davet eden: davet ettiği kişi Kulis'e 2 farklı gün girince 1 hafta Premium (ayda en fazla 4 ödül).
// Açılış döneminde herkes zaten Premium olduğu için kazanılan günler premiumBanka/{uid} içinde birikir,
// açılış kapanınca (config/genel.acilis false olunca) hesaplara eklenir.
// Hile engeli: davet linki sadece hesap ilk açılırken (1 saat içinde) geçerli, her kişi bir kez sayılır.
const ODUL_GUN = 7, DAVET_AY_SINIR = 4;
function premiumGunYaz(tx, uid, p, gun) {
  const d = p.exists ? p.data() : {}, cur = (d.until || 0) > Date.now() ? d.until : Date.now();
  tx.set(p.ref, { active: true, until: cur + gun * 864e5, productId: d.productId && d.productId !== "davet" ? d.productId : "davet", state: d.state && d.state !== "DAVET_ODULU" ? d.state : "DAVET_ODULU", updatedAt: FV.serverTimestamp() }, { merge: true });
  tx.set(db.doc(`users/${uid}`), { prem: true }, { merge: true });
}
async function premiumGunEkle(uid, gun, neden) {
  if (await acilisAcik()) {
    await db.doc(`premiumBanka/${uid}`).set({ gun: FV.increment(gun), son: neden, updatedAt: FV.serverTimestamp() }, { merge: true });
    return "banka";
  }
  await db.runTransaction(async tx => premiumGunYaz(tx, uid, await tx.get(db.doc(`users/${uid}/private/premium`)), gun));
  return "hesap";
}
const bildirimBirak = (to, from, text) => db.collection(`users/${to}/notifs`).add({ from, type: "like", text, go: null, read: false, ts: FV.serverTimestamp() }).catch(() => {});
// Reklam/tanıtım kaynak kodları: b1-b12 burç sayfaları, tt1-tt6 TikTok öne çıkarma, fb1-fb3 Facebook grupları, ig kendi Instagram'ımız, r1-r20 ücretli Instagram reklamları
const KAYNAK_RE = /^(b([1-9]|1[0-2])|tt[1-6]|fb[1-3]|ig|r([1-9]|1[0-9]|20))$/;
exports.davetOdulu = onDocumentCreated("users/{uid}/private/info", async (event) => {
  const d = event.data && event.data.data();
  const uid = event.params.uid;
  await DN.canli("uyelik", "uye", uid, d && typeof d.k === "string" && KAYNAK_RE.test(d.k) ? d.k : "");
  if (d && typeof d.k === "string" && KAYNAK_RE.test(d.k)) await say("uye_k_" + d.k); // hangi kaynaktan üye geldi (sadece sayı)
  const ref = d && typeof d.ref === "string" ? d.ref.trim() : "";
  if (!ref || ref === uid || !/^[A-Za-z0-9]{10,40}$/.test(ref)) return;
  const [refUser, me] = await Promise.all([db.doc(`users/${ref}`).get(), db.doc(`users/${uid}`).get()]);
  if (!refUser.exists || !me.exists) return;
  const ca = me.data().createdAt, created = ca && ca.toMillis ? ca.toMillis() : 0;
  if (!created || Date.now() - created > 36e5) return; // davet sadece yeni açılan hesapta geçerli
  const myRef = db.doc(`users/${uid}/private/ref`), cntRef = db.doc(`users/${ref}/private/ref`);
  const yeni = await db.runTransaction(async tx => {
    const [m, c] = await Promise.all([tx.get(myRef), tx.get(cntRef)]);
    if (m.exists && m.data().geldi) return false;
    const list = c.exists ? (c.data().uids || []) : [];
    if (list.includes(uid)) return false;
    tx.set(myRef, { geldi: ref, geldiTs: FV.serverTimestamp() }, { merge: true });
    tx.set(cntRef, { uids: [...list, uid].slice(-500), count: list.length + 1, bekleyen: FV.arrayUnion(uid), updatedAt: FV.serverTimestamp() }, { merge: true });
    return true;
  });
  if (!yeni) return;
  const nerede = await premiumGunEkle(uid, ODUL_GUN, "davetle-katildi");
  await bildirimBirak(uid, ref, nerede === "banka"
    ? "seni Kulis'e davet etti. Hoş geldin hediyen 1 hafta Premium; açılış döneminde her şey zaten açık, Premium satışı başlayınca hesabına eklenecek."
    : "seni Kulis'e davet etti. Hoş geldin hediyen 1 hafta Premium hesabında!");
  await bildirimBirak(ref, uid, "davetinle Kulis'e katıldı. 2 farklı gün girince sen de 1 hafta Premium kazanacaksın.");
});
// Davetle gelen kişi 2. farklı gününe girince davet edene ödül (gorevDurum çağırır)
async function davetAktif(uid) {
  const myRef = db.doc(`users/${uid}/private/ref`);
  const m = await myRef.get();
  if (!m.exists || !m.data().geldi || m.data().aktifSayildi) return;
  const ref = m.data().geldi, cntRef = db.doc(`users/${ref}/private/ref`);
  const sonuc = await db.runTransaction(async tx => {
    const [m2, c] = await Promise.all([tx.get(myRef), tx.get(cntRef)]);
    if (!m2.exists || m2.data().aktifSayildi) return null;
    const cd = c.exists ? c.data() : {}, ay = trGun(Date.now()).slice(0, 7);
    const ayOdul = cd.odulAy === ay ? (cd.odulAySay || 0) : 0, ver = ayOdul < DAVET_AY_SINIR;
    tx.set(myRef, { aktifSayildi: true }, { merge: true });
    tx.set(cntRef, { bekleyen: FV.arrayRemove(uid), aktif: FV.increment(1), updatedAt: FV.serverTimestamp(),
      ...(ver ? { odulAy: ay, odulAySay: ayOdul + 1, kazanilanHafta: FV.increment(1) } : {}) }, { merge: true });
    return ver;
  });
  if (sonuc === null) return;
  const userOk = await db.doc(`users/${ref}`).get();
  if (!userOk.exists) return;
  if (!sonuc) { await bildirimBirak(ref, uid, `davetinle geldi ve aktif oldu. Bu ayki ${DAVET_AY_SINIR} davet ödülünü doldurdun, yeni ödüller gelecek ay.`); return; }
  const nerede = await premiumGunEkle(ref, ODUL_GUN, "davet");
  await bildirimBirak(ref, uid, nerede === "banka"
    ? "davetinle gelip Kulis'te 2. gününü tamamladı. 1 hafta Premium kazandın, Premium satışı başlayınca hesabına eklenecek."
    : "davetinle gelip Kulis'te 2. gününü tamamladı. 1 hafta Premium kazandın!");
}
// Açılış dönemi kapanınca biriken Premium günlerini hesaplara ekle
// Bir üyenin günleri tek işlemde bankadan hesaba geçer: yarıda kalırsa ne kaybolur ne iki kez eklenir, yeniden çalışınca kalanlardan sürer.
exports.premiumBankaUygula = onDocumentWritten({ document: "config/genel", timeoutSeconds: 540 }, async (event) => {
  const once = event.data && event.data.before && event.data.before.exists ? event.data.before.data() : {};
  const sonra = event.data && event.data.after && event.data.after.exists ? event.data.after.data() : {};
  if (!(once.acilis === true && sonra.acilis !== true)) return;
  const s = await db.collection("premiumBanka").get();
  const aktar = async d => {
    try {
      const b = await db.runTransaction(async tx => {
        const [x, p] = await tx.getAll(d.ref, db.doc(`users/${d.id}/private/premium`));
        if (!x.exists) return null;
        if ((x.data().gun || 0) > 0) premiumGunYaz(tx, d.id, p, x.data().gun);
        tx.delete(d.ref);
        return x.data();
      });
      const gun = (b && b.gun) || 0;
      if (gun <= 0) return;
      // hediye edilen gün varsa (functions/premium-hediye.js) hafta değil gün yazılır
      if (b.hediye > 0 || b.sahne > 0) await db.collection(`users/${d.id}/notifs`).add({ type: "hediye", bas: "Premium'un başladı 🎁", text: `Sana hediye ettiğimiz Premium başladı. Toplam ${gun} gün hesabında.`, go: null, read: false, ts: FV.serverTimestamp() }).catch(() => {});
      else await bildirimBirak(d.id, d.id, `biriktirdiğin ${Math.round(gun / 7)} hafta Premium hesabına eklendi!`);
    } catch (e) { logger.warn("premiumBanka", { uid: d.id, err: String(e && e.message) }); }
  };
  for (let i = 0; i < s.docs.length; i += 10) await Promise.all(s.docs.slice(i, i + 10).map(aktar));
});

// ---------------- Arama aktarma sunucusu (TURN) ----------------
// TURN bilgisi herkese açık ayar belgesinden değil, buradan verilir: sadece doğrulanmış, banlı olmayan,
// karşı tarafla açık sohbeti olan ve engellenmemiş kişiye, arama anında.
exports.turnAl = onCallK("turnAl", { enforceAppCheck: false, maxInstances: 10 }, async (req) => {
  const me = req.auth && req.auth.uid;
  if (!me || !(req.auth.token && req.auth.token.email_verified)) throw new HttpsError("unauthenticated", "giris");
  const peer = String((req.data && req.data.peer) || "");
  if (!/^[A-Za-z0-9]{10,40}$/.test(peer) || peer === me) throw new HttpsError("invalid-argument", "peer");
  const cid = me < peer ? `${me}_${peer}` : `${peer}_${me}`;
  const [c, b1, b2, ban, t] = await Promise.all([db.doc(`chats/${cid}`).get(), db.doc(`users/${peer}/blocks/${me}`).get(),
    db.doc(`users/${me}/blocks/${peer}`).get(), db.doc(`bans/${me}`).get(), db.doc("config/turn").get()]);
  if (banAktif(ban) || !c.exists || c.data().status !== "open" || b1.exists || b2.exists) throw new HttpsError("permission-denied", "sohbet");
  const d = t.exists ? t.data() : {};
  if (!Array.isArray(d.urls) || !d.u || !d.p) return {};
  return { urls: d.urls, u: d.u, p: d.p };
});

// ---------------- Perde ----------------
// Perde arkasındaki gerçek fotoğraf ve kapağı sadece perdesi açık olan kişiye (ya da sahibine) verir.
// Dosyalar herkese açık bağlantıyla değil, buradan veri olarak gönderilir; böylece bağlantı sızsa bile açılamaz.
const BUCKET = "kulis-1647d.firebasestorage.app";
// gizle: ekibin kararını bekleyen şüpheli fotoğraflar (icerik-denetim.js); sahibi ve yönetici yine görür
const ICD = require("./icerik-denetim.js")({ db, FV, admin, logger, BUCKET });
Object.assign(exports, ICD.ex);
async function gercekFotoOku(uid, gizle, alan = ["av", "banner"]) {
  const [g, bek] = await Promise.all([db.doc(`users/${uid}/gizli/foto`).get(), gizle ? ICD.bekleyen(uid) : {}]);
  if (!g.exists) return {};
  const bucket = admin.storage().bucket(BUCKET), out = {};
  for (const k of alan) {
    const path = g.data()[k];
    if (typeof path !== "string" || !path.startsWith(`r/${uid}/`) || bek[k] === path) continue;
    try {
      const f = bucket.file(path);
      const [[buf], [md]] = await Promise.all([f.download(), f.getMetadata()]);
      if (buf.length > 2 * 1024 * 1024) continue;
      out[k] = `data:${md.contentType || "image/jpeg"};base64,${buf.toString("base64")}`;
    } catch (e) { logger.warn("perdeFoto", { other: uid, k, err: String(e && e.message) }); }
  }
  return out;
}
exports.perdeFoto = onCallK("perdeFoto", { enforceAppCheck: false, memory: "256MiB" }, async (req) => {
  const me = req.auth && req.auth.uid;
  if (!me || !(req.auth.token && req.auth.token.email_verified)) throw new HttpsError("unauthenticated", "giris");
  const other = String((req.data && req.data.uid) || "");
  if (!/^[A-Za-z0-9]{10,40}$/.test(other)) throw new HttpsError("invalid-argument", "uid");
  if (await banli(me)) throw new HttpsError("permission-denied", "ban");
  if (other !== me) {
    const pid = me < other ? me + "_" + other : other + "_" + me;
    const p = await db.doc(`perde/${pid}`).get();
    if (!p.exists || p.data().status !== "acik") throw new HttpsError("permission-denied", "perde kapali");
    if ((await db.doc(`users/${other}/blocks/${me}`).get()).exists) throw new HttpsError("permission-denied", "perde kapali"); // engellenen, gerçek fotoğrafı göremez
  }
  return gercekFotoOku(other, other !== me);
});

// ---------------- Ban ----------------
const YH = require("./yeniden.js")({ db, admin, FV, FTS, logger, adminBildir: (...a) => adminBildir(...a) });
// Moderatör ve yöneticiler kural ihlali yapan kişiyi banlar: hesap kapatılır (giriş yapamaz),
// açık oturumları sonlandırılır, bans/{uid} kaydı açılır (kurallar banlı hesabın her işlemini reddeder).
async function rolesOf(uid) {
  const [a, m, md] = await Promise.all([db.doc("config/admins").get(), db.doc("config/mods").get(), db.doc("config/moderators").get()]);
  const admins = (a.exists && a.data().uids) || [], mods = (m.exists && m.data().uids) || [], moderators = (md.exists && md.data().uids) || [];
  const owner = admins.includes(uid), adm = owner || mods.includes(uid);
  // yönetici (config/mods) sahiple aynı yetkide; moderatör (config/moderators) sadece moderasyon yapar
  return { owner, admin: adm, mod: adm || moderators.includes(uid) };
}
// Süreler: 1 saat, 12 saat, 1 gün, 3 gün, 1 hafta, 1 ay, 1 yıl, sınırsız. Sebep açıklaması zorunlu (en az 10 karakter).
// Süreli banda hesap kapatılmaz: oturumlar sonlandırılır, kurallar süre bitene kadar her işlemi reddeder, kişi girişte bitiş tarihini görür.
// Sınırsız banda hesap kapatılır (giriş yapamaz). Süresi dolan kayıtlar mektupAc zamanlayıcısında temizlenir (ek zamanlayıcı yok).
const BAN_SURE = { "1s": 36e5, "12s": 12 * 36e5, "1g": 864e5, "3g": 3 * 864e5, "1h": 7 * 864e5, "1a": 30 * 864e5, "1y": 365 * 864e5, "sinirsiz": null };
const BAN_ACIKLAMA_MIN = 10;
const BAN_SURE_AD = { "1s": "1 saat", "12s": "12 saat", "1g": "1 gün", "3g": "3 gün", "1h": "1 hafta", "1a": "1 ay", "1y": "1 yıl" };
// Süresiz banda hesap kapanır, kişi sebebi giriş ekranında göremez: sebebi kayıtlı mailine bir kez yazılır (24 Aralık 2026).
// Konu ve önizleme sade (kilit ekranında, ortak bilgisayarda bir şey anlaşılmasın), sebep mailin içinde. Kimin banladığı ve kimin şikâyet ettiği yazmaz.
// Dönen: "gitti" ya da neden gitmediği. Mail gitmese de ban geçerlidir.
async function banMail(uid, reason, aciklama) {
  try {
    const m = await mailAyari();
    if (!m) return "mail ayarlı değil";
    const au = await admin.auth().getUser(uid).catch(() => null);
    if (!au || !au.email || !au.emailVerified) return "doğrulanmış mail adresi yok";
    if (!(await mailKota("islem"))) return "günlük mail sınırı doldu";
    // mail sunucusu yavaşsa banlayan kişi beklemesin
    let z; const sure = new Promise((_, ret) => { z = setTimeout(() => ret(new Error("zaman aşımı")), 20000); });
    try { await Promise.race([posta.postaGonder(m, { to: au.email, ...posta.banMaili(reason, aciklama) }, logger), sure]); } finally { clearTimeout(z); }
    return "gitti";
  } catch (e) { logger.warn("ban-mail", { uid, hata: String(e && e.message).slice(0, 200) }); return e && e.gecersiz ? "mail adresi geçersiz" : "gönderilemedi"; }
}
exports.banla = onCallK("banla", { enforceAppCheck: false }, async (req) => {
  const me = req.auth && req.auth.uid;
  if (!me) throw new HttpsError("unauthenticated", "giris");
  if (!(await rolesOf(me)).mod) throw new HttpsError("permission-denied", "yetki");
  const d = req.data || {}, uid = String(d.uid || ""), reason = String(d.reason || "Kural ihlali").slice(0, 80);
  const aciklama = KRR.temiz(d.aciklama, 600), sure = String(d.sure || "");
  if (!/^[A-Za-z0-9]{10,40}$/.test(uid) || uid === me) throw new HttpsError("invalid-argument", "uid");
  if (!Object.prototype.hasOwnProperty.call(BAN_SURE, sure)) throw new HttpsError("invalid-argument", "sure");
  if (aciklama.length < BAN_ACIKLAMA_MIN) throw new HttpsError("invalid-argument", "aciklama");
  if ((await rolesOf(uid)).mod) throw new HttpsError("failed-precondition", "yonetici banlanamaz");
  const [u, onceki] = await Promise.all([db.doc(`users/${uid}`).get(), db.doc(`bans/${uid}`).get()]), ms = BAN_SURE[sure];
  await db.doc(`bans/${uid}`).set({ by: me, reason, aciklama, sure, until: ms ? FTS.fromMillis(Date.now() + ms) : null, n: u.exists ? (u.data().n || "") : "", ts: FV.serverTimestamp() });
  try { await admin.auth().updateUser(uid, { disabled: !ms }); await admin.auth().revokeRefreshTokens(uid); } catch (e) { logger.warn("banla auth", { uid, err: String(e && e.message) }); }
  // aynı karar ikinci kez basılırsa mail tekrarlanmaz; ilkinde gidememişse yeniden denenir
  const ayniBan = onceki.exists && onceki.data().mail === true && onceki.data().sure === "sinirsiz" && onceki.data().reason === reason && onceki.data().aciklama === aciklama;
  const mail = ms ? null : ayniBan ? "daha önce gitti" : await banMail(uid, reason, aciklama);
  if (mail === "gitti" || ayniBan) await db.doc(`bans/${uid}`).update({ mail: true }).catch(() => {});
  // telefon kayıtları silinmeden önce son haber (23 Aralık 2026). Süreli banda sebep giriş ekranında yazar; kapatılan hesaba sebep mail atılır, mail gitmediyse itiraz adresi verilir.
  const banHaber = ms ? `Hesabınız ${BAN_SURE_AD[sure]} süreyle kapatıldı. Sebebini görmek için dokunun.` : mail === "gitti" ? "Hesabınız Topluluk Kuralları'na uymadığı için kapatıldı. Sebebini mail adresinize gönderdik." : "Hesabınız Topluluk Kuralları'na uymadığı için kapatıldı. İtiraz etmek isterseniz info@kulistr.com adresine yazabilirsiniz.";
  await sendPush(uid, { title: "Kulis Destek Ekibi", body: banHaber, link: SITE, tag: "ban" }).catch(e => logger.warn("banla push", { uid, err: String(e && e.message) }));
  const toks = await db.collection(`users/${uid}/push`).get();
  await Promise.all(toks.docs.map(x => x.ref.delete().catch(() => {})));
  logger.info("banla", { uid, by: me, reason, sure });
  await DN.kayit("ban", { by: me, he: uid, heN: u.exists ? u.data().n : "", d: [["Süre", { "1s": "1 saat", "12s": "12 saat", "1g": "1 gün", "3g": "3 gün", "1h": "1 hafta", "1a": "1 ay", "1y": "1 yıl", sinirsiz: "Süresiz" }[sure]], ["Sebep", reason], ["Açıklama", KRR.govde(aciklama)], ...(mail ? [["Sebep maili", mail === "gitti" ? "Gitti" : mail === "daha önce gitti" ? "Aynı ban için tekrar atılmadı" : "Gitmedi, " + mail]] : [])] });
  await DN.canli("denetim", "ban", me);
  await YH.izYaz(uid, ms ? Date.now() + ms : null).catch(e => logger.error("banIz", { uid, err: String(e && e.message) }));
  if (!ms && !(onceki.exists && onceki.data().sure === "sinirsiz")) await YH.engelHaber(uid).catch(e => logger.warn("engelHaber", { uid, err: String(e && e.message) }));
  return { ok: true, until: ms ? Date.now() + ms : null };
});
// kayda başlayan kişi: banlı biri mi (yeniden.js). Hata olursa kayıt durmaz.
exports.kayitKontrol = onCallK("kayitKontrol", { enforceAppCheck: false, maxInstances: 5 }, async (req) => {
  const a = req.auth; if (!a || !a.token.email_verified) throw new HttpsError("unauthenticated", "giris");
  try { return await YH.kontrol(a, req.data && req.data.no); } catch (e) { logger.error("kayitKontrol", { err: String(e && e.message).slice(0, 200) }); return {}; }
});
// süresi dolan banlar: kayıt silinir, hesap açık kalır (mektupAc her 30 dakikada çağırır)
async function banSuresiBitenler() {
  try {
    const q = await db.collection("bans").where("until", "<=", FTS.now()).limit(200).get();
    for (const d of q.docs) {
      await d.ref.delete().catch(() => {});
      await YH.izSil(d.id).catch(() => {});
      try { await admin.auth().updateUser(d.id, { disabled: false }); } catch (e) { /* hesap silinmiş olabilir */ }
      const bd = d.data() || {};
      await DN.kayit("banBitti", { he: d.id, heN: bd.n, id: "banb_" + d.id + "_" + zamanMs(bd.until), d: [["Sebep", bd.reason], ["Banı veren", await db.doc(`users/${bd.by || "yok"}`).get().then(x => x.exists ? x.data().n : "").catch(() => "")]] });
    }
    if (q.size) logger.info("banSuresiBitti", { n: q.size });
    await YH.izTemizle();
  } catch (e) { logger.warn("banSuresiBitenler", String(e && e.message)); }
}
exports.banKaldir = onCallK("banKaldir", { enforceAppCheck: false }, async (req) => {
  const me = req.auth && req.auth.uid;
  if (!me) throw new HttpsError("unauthenticated", "giris");
  if (!(await rolesOf(me)).admin) throw new HttpsError("permission-denied", "yetki");
  const uid = String((req.data && req.data.uid) || "");
  if (!/^[A-Za-z0-9]{10,40}$/.test(uid)) throw new HttpsError("invalid-argument", "uid");
  const eskiBan = await db.doc(`bans/${uid}`).get().catch(() => null);
  await db.doc(`bans/${uid}`).delete();
  await YH.izSil(uid).catch(e => logger.error("banIz-sil", { uid, err: String(e && e.message) }));
  try { await admin.auth().updateUser(uid, { disabled: false }); } catch (e) { logger.warn("banKaldir auth", { uid, err: String(e && e.message) }); }
  if (eskiBan && eskiBan.exists) {
    await DN.kayit("banKaldir", { by: me, he: uid, heN: eskiBan.data().n, d: [["Ban sebebi", eskiBan.data().reason], ["Açıklaması", eskiBan.data().aciklama]] });
    await DN.canli("denetim", "banKaldir", me);
  }
  return { ok: true };
});

// ---------------- Hesabımı askıya al (13 Aralık 2026) ----------------
// Kişi hesabını silmeden geçici olarak kapatır: profili, itirafları (anonimler dahil) ve yorumları başkalarına görünmez,
// Keşfet ve Eşleş'te çıkmaz, kimse ona yeni mesaj atamaz. Hiçbir şey silinmez. Tekrar giriş yapıp "Hesabımı aç" deyince her şey geri gelir.
// İşaretler: users/{uid}.askida (profil), askida/{uid} (herkesin dinlediği küçük liste), posts/{pid}.askida ve anonim yorumlarda comments/{cid}.askida.
// 23 Aralık 2026: anonim itiraf ve yorumlara işaret KONMAZ (askıdakinin anonimleri belli oluyordu). Askıda kaldıkları sürece
// askidaAnon/{id} belgesinde (kurallarda kapalı) beklerler, hesap açılınca aynen yerlerine döner. Taşıma tek işlemde: yarıda kalmaz, kaybolmaz.
async function anonSakla(uid) {
  const [an, acm] = await Promise.all([db.collection(`users/${uid}/anon`).get(), db.collection(`users/${uid}/anonCm`).get()]);
  const l = an.docs.map(d => ({ id: "p_" + d.id, yol: `posts/${d.id}` }));
  acm.docs.forEach(d => { const x = d.data() || {}; if (x.pid) l.push({ id: "c_" + d.id, yol: `posts/${x.pid}/comments/${d.id}` }); });
  let n = 0;
  for (const x of l) n += await db.runTransaction(async tx => {
    const ref = db.doc(x.yol), d = await tx.get(ref);
    if (!d.exists) return 0;
    const veri = d.data(); delete veri.askida;
    tx.set(db.doc(`askidaAnon/${x.id}`), { uid, yol: x.yol, veri, ts: FV.serverTimestamp() });
    tx.delete(ref);
    return 1;
  });
  return n;
}
async function anonGeriKoy(uid) {
  const s = await db.collection("askidaAnon").where("uid", "==", uid).get();
  let n = 0;
  for (const k of s.docs) n += await db.runTransaction(async tx => {
    const y = await tx.get(k.ref); if (!y.exists) return 0;
    const ref = db.doc(y.data().yol), d = await tx.get(ref);
    if (!d.exists) tx.set(ref, y.data().veri);
    tx.delete(k.ref);
    return 1;
  });
  return n;
}
async function askiIsaretle(uid, deger) {
  const isaret = deger ? true : FV.delete();
  // adıyla yazdıkları (uid görünür)
  const ps = await db.collection("posts").where("uid", "==", uid).get(), refs = ps.docs.map(d => d.ref);
  for (let i = 0; i < refs.length; i += 400) {
    const b = db.batch();
    refs.slice(i, i + 400).forEach(r => b.update(r, { askida: isaret }));
    await b.commit().catch(async () => { for (const r of refs.slice(i, i + 400)) await r.update({ askida: isaret }).catch(() => {}); });
  }
  return refs.length + (deger ? await anonSakla(uid) : await anonGeriKoy(uid));
}
exports.hesapAskiya = onCallK("hesapAskiya", { enforceAppCheck: false, maxInstances: 3, timeoutSeconds: 120 }, async (req) => {
  const me = req.auth && req.auth.uid;
  if (!me) throw new HttpsError("unauthenticated", "giris");
  const u = await db.doc(`users/${me}`).get();
  if (!u.exists) throw new HttpsError("failed-precondition", "profil");
  await db.doc(`users/${me}`).set({ askida: true, askidaTs: FV.serverTimestamp() }, { merge: true });
  await db.doc(`askida/${me}`).set({ ts: FV.serverTimestamp() });
  const n = await askiIsaretle(me, true);
  // telefon bildirimleri askıdayken gitmesin
  const toks = await db.collection(`users/${me}/push`).get();
  await Promise.all(toks.docs.map(d => d.ref.delete().catch(() => {})));
  logger.info("hesapAskiya", { uid: me, n });
  // "Hesabımı sil"e basıp askıya almayı seçti: panelde sayılır
  if (req.data && req.data.silerken === true) await db.doc(`ayrilis/${me}`).set({ tur: "aski", ts: FV.serverTimestamp() }).catch(e => logger.warn("ayrilis", { uid: me, err: String(e && e.message) }));
  // "Hesabımı sil": 90 gün gizli bekler, sonra kalıcı silinir (silme-bekle.js)
  const sil = req.data && req.data.sil === true ? await SLB.iste(me, req.data) : null;
  await DN.kayit("aski", { by: me, heN: "", ...(sil ? { d: [["Sebep", "Hesabını silmek istedi, 90 gün bekliyor"]] } : {}) }); await DN.canli("uyelik", "aski", me);
  return { ok: true, n, ...(sil ? { sil } : {}) };
});
exports.hesapAc = onCallK("hesapAc", { enforceAppCheck: false, maxInstances: 3, timeoutSeconds: 120 }, async (req) => {
  const me = req.auth && req.auth.uid;
  if (!me) throw new HttpsError("unauthenticated", "giris");
  // kalıcı silinmesi başlamış ya da bitmiş hesap yarım yamalak geri açılmasın
  await db.runTransaction(async tx => {
    const uR = db.doc(`users/${me}`), [u, a] = await Promise.all([tx.get(uR), tx.get(db.doc(`ayrilis/${me}`))]);
    if (!u.exists || (a.exists && a.get("tur") === "sil" && a.get("ist"))) throw new HttpsError("failed-precondition", "silindi");
    tx.update(uR, { askida: FV.delete(), askidaTs: FV.delete() });
  });
  await SLB.vazgec(me);
  await db.doc(`askida/${me}`).delete();
  const n = await askiIsaretle(me, false);
  await db.runTransaction(async tx => { const r = db.doc(`ayrilis/${me}`), a = await tx.get(r); if (a.exists && a.get("tur") === "aski") tx.update(r, { don: FV.serverTimestamp() }); }).catch(() => {});
  logger.info("hesapAc", { uid: me, n });
  await DN.kayit("askiAc", { by: me }); await DN.canli("uyelik", "askiAc", me);
  return { ok: true, n };
});

// ---------------- Sahne yolculuğu: alkış, basamak, roller, hediye alkış (13 Aralık 2026, v2) ----------------
// Alkışı sunucu hesaplar, kimse kendi basamağını ya da rolünü yazamaz. Günlük sınırlar var ki kimse mesaj yağdırarak öne geçmesin:
// uğradığın her gün +5 (günde bir), itiraf +10 (günde en fazla 2), gerçek sohbet +10 (açık sohbet, en az 6 mesaj),
// itirafına gelen her 2 tepki +1 (bir itiraftan en fazla 10), açılan her rol +25, eşleştiklerinin verdiği hediye alkış.
// Basamak hiç düşmez. Başkaları sadece basamağın adını ve taktığın rolü görür.
// Hediye alkış: herkesin haftalık 30 alkışlık kesesi var (Pazartesi dolar), itiraflara dokunarak 1'er alkış verir (itiraf başına en fazla 5);
// aynı kişiye haftada en fazla 10, bir kişi haftada en fazla 50 hediye alır. Verenin kendi alkışı düşmez.
const SAHNE_BASAMAK = [0, 100, 500, 1100, 2000, 3300, 5000];
const SAHNE_ROLLER = [
  ["mudavim", "gun", 7], ["demirbas", "gun", 30], ["perdearkasi", "gun", 100],
  ["ilkreplik", "itiraf", 1], ["anlatici", "itiraf", 10], ["yazar", "itiraf", 50],
  ["buzkiran", "sohbet", 1], ["sohbetustasi", "sohbet", 10], ["herkesindostu", "sohbet", 30],
  ["alkisalan", "tepki", 50], ["sahneninyildizi", "tepki", 300], ["ayaktaalkis", "tepki", 1000]];
const SAHNE_KESE = 30, SAHNE_KISI_SINIR = 10, SAHNE_ALMA_SINIR = 50;
const sahneHafta = (ms) => { const d = new Date(ms + 3 * 36e5); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); }; // Türkiye saatiyle haftanın Pazartesi'si
exports.sahneDurum = onCallK("sahneDurum", { enforceAppCheck: false, maxInstances: 10 }, async (req) => {
  const uid = req.auth && req.auth.uid;
  if (!uid) throw new HttpsError("unauthenticated", "giris");
  const ref = db.doc(`users/${uid}/private/sahne`), bugun = trGun(Date.now());
  // ilk hesaplamada geçmiş de sayılır: kurucu görevlerinin tuttuğu giriş günleri (private/gorev.gunler, 27 Kasım'dan beri)
  const gRef = db.doc(`users/${uid}/private/gorev`);
  const sd = await db.runTransaction(async tx => {
    const [s, gs] = await Promise.all([tx.get(ref), tx.get(gRef)]), d = s.exists ? s.data() : {};
    if (d.sonGun === bugun && d.gecmis) return d;
    let gunSay = (d.gunSay || 0) + (d.sonGun === bugun ? 0 : 1);
    if (!d.gecmis) { const gl = gs.exists && Array.isArray(gs.data().gunler) ? gs.data().gunler : []; gunSay = Math.max(gunSay, new Set([...gl.filter(x => typeof x === "string"), bugun]).size); }
    const yeni = { gunSay, sonGun: bugun, enYuksek: d.enYuksek || 0, gecmis: true };
    tx.set(ref, yeni, { merge: true });
    return { ...d, ...yeni };
  });
  const [posts, anon, chats, u] = await Promise.all([
    db.collection("posts").where("uid", "==", uid).limit(500).get(),
    db.collection(`users/${uid}/anon`).limit(300).get(),
    db.collection("chats").where("members", "array-contains", uid).limit(500).get(),
    db.doc(`users/${uid}`).get()
  ]);
  const hepsi = posts.docs.map(d => d.data()).filter(itirafMi);
  if (!anon.empty) { const aps = await db.getAll(...anon.docs.map(a => db.doc(`posts/${a.id}`))); aps.forEach(p => { if (p.exists) hepsi.push(p.data()); }); }
  const gunItiraf = {}; let itiraf = 0, tepkiHam = 0, tepkiAlkis = 0;
  hepsi.forEach(v => {
    const g = v.ts && v.ts.toMillis ? trGun(v.ts.toMillis()) : "x";
    gunItiraf[g] = (gunItiraf[g] || 0) + 1;
    const r = v.r || {}, n = Object.values(r).reduce((a, b) => a + (typeof b === "number" && b > 0 ? b : 0), 0);
    tepkiHam += n; tepkiAlkis += Math.min(10, Math.floor(n / 2));
  });
  Object.values(gunItiraf).forEach(n => { itiraf += Math.min(2, n); });
  let sohbet = 0;
  chats.docs.forEach(d => { const c = d.data(); if (c.status === "open" && (c.n || 0) >= 6) sohbet++; });
  const gun = sd.gunSay || 1, sayac = { gun, itiraf: hepsi.length, sohbet, tepki: tepkiHam };
  const roller = SAHNE_ROLLER.filter(([, k, e]) => sayac[k] >= e).map(([id]) => id);
  const hediye = Math.max(0, sd.hediye || 0);
  const alkis = gun * 5 + itiraf * 10 + sohbet * 10 + tepkiAlkis + roller.length * 25 + hediye;
  let b = 0; SAHNE_BASAMAK.forEach((t, i) => { if (alkis >= t) b = i; });
  b = Math.max(b, sd.enYuksek || 0);// basamak düşmez
  const yaz = {};
  if (b !== (sd.enYuksek || 0)) yaz.enYuksek = b;
  if ((sd.roller || []).join() !== roller.join()) yaz.roller = roller;
  if (Object.keys(yaz).length) await ref.set(yaz, { merge: true });
  const ud = u.exists ? u.data() : {}, uyaz = {};
  if (u.exists && ud.sahne !== b) uyaz.sahne = b;
  if (u.exists && ud.alkis !== alkis) uyaz.alkis = alkis; // herkese açık alkış sıralaması bu alandan okunur
  if (u.exists && ud.rol && !roller.includes(ud.rol)) uyaz.rol = FV.delete(); // artık açık olmayan rol takılı kalmaz
  if (Object.keys(uyaz).length) await db.doc(`users/${uid}`).set(uyaz, { merge: true });
  const hafta = sahneHafta(Date.now()), kese = sd.kese && sd.kese.hafta === hafta ? sd.kese : { n: 0 };
  return { alkis, b, sonraki: SAHNE_BASAMAK[b + 1] || null, parca: { gun, itiraf, sohbet, tepki: tepkiAlkis, rol: roller.length * 25, hediye },
    sayac, roller, rol: uyaz.rol ? null : (ud.rol || null), kese: { kalan: Math.max(0, SAHNE_KESE - (kese.n || 0)), toplam: SAHNE_KESE } };
});
// Açtığı rollerden birini profiline takar (rol: null ise çıkarır). Sadece sahneDurum'un açık saydığı roller takılabilir.
exports.sahneRolTak = onCallK("sahneRolTak", { enforceAppCheck: false, maxInstances: 5 }, async (req) => {
  const uid = req.auth && req.auth.uid;
  if (!uid) throw new HttpsError("unauthenticated", "giris");
  const rol = req.data && req.data.rol;
  if (rol === null || rol === undefined || rol === "") { await db.doc(`users/${uid}`).set({ rol: FV.delete() }, { merge: true }); return { ok: true, rol: null }; }
  if (typeof rol !== "string" || !SAHNE_ROLLER.some(([id]) => id === rol)) throw new HttpsError("invalid-argument", "rol");
  const s = await db.doc(`users/${uid}/private/sahne`).get();
  if (!s.exists || !(s.data().roller || []).includes(rol)) throw new HttpsError("failed-precondition", "kilitli");
  await db.doc(`users/${uid}`).set({ rol }, { merge: true });
  return { ok: true, rol };
});
// Hediye alkış artık profilden değil itiraflardan gönderiliyor (15 Aralık 2026). Eski sürümler için kapalı tutulur.
exports.alkisVer = onCallK("alkisVer", { enforceAppCheck: false, maxInstances: 2 }, async (req) => {
  if (!(req.auth && req.auth.uid)) throw new HttpsError("unauthenticated", "giris");
  throw new HttpsError("failed-precondition", "tasindi");
});
// İtirafa alkış (15 Aralık 2026): her dokunuş 1 alkış, bir itirafa en fazla 5. Haftalık 30'luk keseden gider, verenin kendi alkışı düşmez.
// Aynı kişinin itiraflarına haftada en fazla 10, bir kişi haftada en fazla 50 hediye alkış alır. Kendi itirafına, engel varsa,
// askıdaki/banlı hesaba verilemez; itirafı olmayan veremez. Anonim itirafta yazarın kimliği verene asla dönmez; anonim itirafa
// gelen alkış profil sayısına hemen değil, yazarın bir sonraki sahne hesabında eklenir (anlık artış kimliği ele vermesin diye).
const ALKIS_ITIRAF_SINIR = 5;
exports.itirafAlkis = onCallK("itirafAlkis", { enforceAppCheck: false, maxInstances: 10 }, async (req) => {
  const uid = req.auth && req.auth.uid;
  if (!uid) throw new HttpsError("unauthenticated", "giris");
  const pid = req.data && req.data.pid;
  if (typeof pid !== "string" || !/^[A-Za-z0-9_-]{1,60}$/.test(pid)) throw new HttpsError("invalid-argument", "yok");
  const pRef = db.doc(`posts/${pid}`), ps = await pRef.get();
  if (!ps.exists) throw new HttpsError("not-found", "yok");
  const pd = ps.data(), anon = !!pd.anon;
  let to = pd.uid;
  if (anon) { const o = await db.doc(`anonOwners/${pid}`).get(); to = o.exists ? o.data().uid : null; }
  if (typeof to !== "string" || !to || to === "anon") throw new HttpsError("not-found", "yok");
  if (to === uid) throw new HttpsError("invalid-argument", "kendine");
  const vRef = db.doc(`users/${uid}/private/sahne`), aRef = db.doc(`users/${to}/private/sahne`), kRef = db.doc(`posts/${pid}/alkis/${uid}`);
  const [tu, e1, e2, vs0] = await Promise.all([db.doc(`users/${to}`).get(), db.doc(`users/${to}/blocks/${uid}`).get(), db.doc(`users/${uid}/blocks/${to}`).get(), vRef.get()]);
  if (await banli(uid)) throw new HttpsError("permission-denied", "ban");
  // 23 Aralık 2026: anonim itirafta engel, askı, ban ve kişi sınırı HATA VERMEZ (hata, yazarın kim olduğunu ele verir).
  // Alkış verene her zamanki gibi görünür, sadece yazara yazılmaz ve bildirim gitmez.
  const kapali = !tu.exists || !!tu.data().askida || !!tu.data().guest || e1.exists || e2.exists || await banli(to);
  if (!anon) {
    if (!tu.exists || tu.data().askida || tu.data().guest) throw new HttpsError("not-found", "yok");
    if (e1.exists || e2.exists) throw new HttpsError("permission-denied", "engel");
    if (kapali) throw new HttpsError("not-found", "yok");
  }
  // itirafı olmayan alkış veremez (bir kez doğrulanınca işaretlenir, tekrar okunmaz)
  if (!(vs0.exists && vs0.data().itirafVar)) {
    const [p1, p2] = await Promise.all([db.collection("posts").where("uid", "==", uid).where("cat", "in", KARE.ITIRAF_CAT).limit(1).get(), db.collection(`users/${uid}/anon`).limit(1).get()]);
    if (p1.empty && p2.empty) throw new HttpsError("failed-precondition", "itirafsiz");
    await vRef.set({ itirafVar: true }, { merge: true });
  }
  const hafta = sahneHafta(Date.now());
  // Kime kaç alkış verildiği (kisi/kisiA) SADECE sunucuda: alkisKese/{uid} kurallarda kapalı. Üyenin okuyabildiği private/sahne'ye
  // alıcı kimliği asla yazılmaz (anonim itirafın yazarını ele verir). Anonim alkışlar ayrı sayılır (kisiA), adlı itirafın sınırını etkilemez.
  const gRef = db.doc(`alkisKese/${uid}`);
  const sonuc = await db.runTransaction(async tx => {
    const [vs, as, ks, gs] = await Promise.all([tx.get(vRef), tx.get(aRef), tx.get(kRef), tx.get(gRef)]);
    const v = vs.exists ? vs.data() : {}, a = as.exists ? as.data() : {}, kn = ks.exists ? (ks.data().n || 0) : 0;
    const kese = v.kese && v.kese.hafta === hafta ? v.kese : { hafta, n: 0 };
    const g = gs.exists && gs.data().hafta === hafta ? gs.data() : { hafta, kisi: {}, kisiA: {} };
    const alinan = a.alinan && a.alinan.hafta === hafta ? a.alinan : { hafta, n: 0, a: 0 };
    const alan = anon ? "kisiA" : "kisi", verdim = (g[alan] || {})[to] || 0;
    if (kn + 1 > ALKIS_ITIRAF_SINIR) throw new HttpsError("resource-exhausted", "itiraf");
    if ((kese.n || 0) + 1 > SAHNE_KESE) throw new HttpsError("resource-exhausted", "kese");
    if (!anon && verdim + 1 > SAHNE_KISI_SINIR) throw new HttpsError("resource-exhausted", "kisi");
    if (!anon && (alinan.n || 0) + 1 > SAHNE_ALMA_SINIR) throw new HttpsError("resource-exhausted", "dolu");
    const yazara = !anon || (!kapali && verdim < SAHNE_KISI_SINIR && (alinan.n || 0) + (alinan.a || 0) < SAHNE_ALMA_SINIR);
    tx.set(vRef, { kese: { hafta, n: (kese.n || 0) + 1, kisi: FV.delete() } }, { merge: true });
    tx.set(gRef, { hafta, kisi: g.kisi || {}, kisiA: g.kisiA || {}, [alan]: { ...(g[alan] || {}), [to]: verdim + 1 } });
    if (yazara) tx.set(aRef, { alinan: { hafta, n: (alinan.n || 0) + (anon ? 0 : 1), a: (alinan.a || 0) + (anon ? 1 : 0) }, hediye: FV.increment(1) }, { merge: true });
    tx.set(kRef, { n: kn + 1, ts: FV.serverTimestamp() });
    tx.set(pRef, { al: FV.increment(1) }, { merge: true });
    if (!anon) tx.set(db.doc(`users/${to}`), { alkis: FV.increment(1) }, { merge: true });
    return { n: kn + 1, kalan: SAHNE_KESE - (kese.n || 0) - 1, al: (pd.al || 0) + 1 };
  });
  // bildirim: aynı kişiden aynı itiraf için sadece ilk alkışta (dokunuş başına bildirim yağmasın)
  if (sonuc.n === 1 && !(anon && kapali)) await db.collection(`users/${to}/notifs`).add({ from: uid, type: "alkis", text: anon ? "anonim itirafını alkışladı 👏" : "itirafını alkışladı 👏", go: { post: pid }, ts: FV.serverTimestamp(), read: false }).catch(() => {});
  if (!anon) ALKIS_SIRA.ts = 0;
  return { ok: true, n: sonuc.n, kalan: sonuc.kalan, al: sonuc.al };
});
// Alkış sıralaması: herkes görür. En çok alkışı olan 50 kişi + çağıranın kendi sırası.
// Askıya alınmış, misafir ve banlı hesaplar listede çıkmaz. Liste 3 dakika önbellekte tutulur (okuma maliyeti).
const ALKIS_SIRA = { ts: 0, liste: [] };
exports.alkisSirasi = onCallK("alkisSirasi", { enforceAppCheck: false, maxInstances: 5 }, async (req) => {
  const uid = req.auth && req.auth.uid;
  if (!uid) throw new HttpsError("unauthenticated", "giris");
  if (Date.now() - ALKIS_SIRA.ts > 3 * 6e4) {
    const s = await db.collection("users").orderBy("alkis", "desc").limit(80).get();
    const aday = s.docs.filter(d => { const v = d.data(); return !v.askida && !v.guest && typeof v.alkis === "number" && v.alkis > 0; });
    const bans = aday.length ? await db.getAll(...aday.map(d => db.doc(`bans/${d.id}`))) : [];
    ALKIS_SIRA.liste = aday.filter((d, i) => !banAktif(bans[i])).slice(0, 50).map(d => { const v = d.data();
      return { u: d.id, n: v.n || "", c: v.c || null, s: v.s || null, g: v.g || null, av: v.av || null, alkis: v.alkis, b: typeof v.sahne === "number" ? v.sahne : 0, rol: v.rol || null }; });
    ALKIS_SIRA.ts = Date.now();
  }
  const ben = await db.doc(`users/${uid}`).get(), benA = ben.exists && typeof ben.data().alkis === "number" ? ben.data().alkis : 0;
  let sira = ALKIS_SIRA.liste.findIndex(x => x.u === uid) + 1;
  if (!sira && benA > 0) sira = (await db.collection("users").where("alkis", ">", benA).count().get()).data().count + 1;
  return { liste: ALKIS_SIRA.liste, ben: { sira: sira || null, alkis: benA } };
});

// ---------------- Geleceğe mektup: açılış bildirimi (13 Aralık 2026) ----------------
// mektupSaati/{uid_mid}: açılış zamanı gelen mektuplar için sahibine bildirim gider, takvim kaydı silinir.
exports.mektupAc = onSchedule({ schedule: "every 30 minutes", timeZone: "Europe/Istanbul", region: "europe-west1", timeoutSeconds: 120 }, async () => {
  if (!EMU_FN) await ALARM.nabiz().catch(e => logger.warn("nabiz", { err: String(e && e.message) })); // site açılıyor mu (en fazla ~50 sn)
  await DN.temizle(); // denetim kaydı 90 gün, canlı akış 7 gün
  await banSuresiBitenler(); // süreli banların süresi dolanlar (ayrı zamanlayıcı açmamak için burada)
  const s = await db.collection("mektupSaati").where("ac", "<=", FTS.now()).limit(300).get();
  for (const d of s.docs) {
    const { uid } = d.data() || {};
    try {
      if (uid) await db.collection(`users/${uid}/notifs`).add({ type: "mektup", text: "Geçmişteki sen sana bir mektup bırakmıştı. Mühür açıldı.", go: { mektup: d.id.split("_")[1] || 1 }, ts: FV.serverTimestamp(), read: false });
    } catch (e) { logger.warn("mektupAc", { id: d.id, err: String(e && e.message) }); }
    await d.ref.delete().catch(() => {});
  }
  if (s.size) logger.info("mektupAc", { n: s.size });
  await ICD.kalanlar(); // taranmamış profil fotoğrafları (en sonda: uzarsa mektuplar beklemesin)
});

// ---------------- Kulis Ekibi mesajı ----------------
// Ekipten (yönetici/moderatör) kullanıcıya mesaj gelince telefonuna bildirim gönder
exports.ekipMesaji = onDocumentCreated("ekip/{uid}/m/{mid}", async (event) => {
  const m = event.data && event.data.data();
  if (!m || !m.staff || m.kapat) return; // kapanış yazısının haberini destekKapandi verir
  const uid = event.params.uid;
  await sendPush(uid, { title: "Kulis Destek Ekibi", body: String(m.t || "").slice(0, 160), link: SITE + "?ekip=1", tag: "ekip" }, undefined, { art: 1 });
});

// ---------------- Admin bildirimi (13 Aralık 2026) ----------------
// Yöneticiyi ilgilendiren olaylar (şikâyet, astroloğa soru, Kulis Ekibi'ne mesaj, satın alma, ban) site sahibinin telefonuna
// "Admin" başlıklı ayrı bildirim olarak gider. Sahip, panelde (Sistem > Admin bildirimleri) hangi türlerin geleceğini ve
// kendisi dışında ekipten kimlere gideceğini seçer: config/adminBildirim { kapali: {tur:true}, uids: [ekipten uid] }.
// Ekipten çıkarılan kişiye bildirim gitmez (her gönderimde ekip listesiyle süzülür). Aynı türden üst üste gelenler telefonda
// tek bildirimde toplanır (aynı etiket), metinde bekleyen sayısı yazar.
const ADMIN_TUR = { sikayet: "Şikâyet", astro: "Astroloğa soru", ekip: "Canlı destek", satin: "Satın alma", ban: "Ban", alarm: "Site alarmı" };
const ADMIN_SEKME = { sikayet: "sikayet", astro: "astro", ekip: "destek", satin: "ana", ban: "uye", alarm: "hata" };
async function ekipListesi() {
  const [a, m, md] = await Promise.all([db.doc("config/admins").get(), db.doc("config/mods").get(), db.doc("config/moderators").get()]);
  const l = x => (x.exists && Array.isArray(x.data().uids) ? x.data().uids : []).filter(u => typeof u === "string");
  return { sahip: l(a), yonetici: l(m), moderator: l(md) };
}
async function adminBildir(tur, metin, haric) {
  try {
    const [e, ab] = await Promise.all([ekipListesi(), db.doc("config/adminBildirim").get()]);
    const ayar = ab.exists ? ab.data() : {};
    if (ayar.kapali && ayar.kapali[tur] === true) return 0;
    const ekip = new Set([...e.sahip, ...e.yonetici, ...e.moderator]);
    const alici = new Set([...e.sahip, ...(Array.isArray(ayar.uids) ? ayar.uids : []).filter(u => ekip.has(u))]);
    if (haric) alici.delete(haric); // kendi yaptığı işin bildirimi kendine gelmesin
    if (process.env.FUNCTIONS_EMULATOR === "true") await db.collection("_testAdminBildir").add({ tur, metin, alici: [...alici].sort() }); // sadece emülatör testinde
    const link = SITE + "?yonetim=" + ADMIN_SEKME[tur];
    await Promise.all([...alici].map(u => sendPush(u, { title: "🛡️ Admin · " + ADMIN_TUR[tur], body: String(metin || "").slice(0, 180), link, tag: "adm_" + tur }).catch(err => logger.warn("adminBildir", { u, err: String(err && err.message) }))));
    return alici.size;
  } catch (err) { logger.warn("adminBildir", { tur, err: String(err && err.message) }); return 0; }
}
// Site bozulunca haber (24 Aralık 2026): alarm.js
const ALARM = require("./alarm.js")({ db, logger, adminBildir, SITE });
Object.assign(exports, ALARM.ex);
// Kadın üyeleri koruyan işler (24 Aralık 2026): kadin.js
const KADIN = require("./kadin.js")({ db, FV, FTS, logger, adminBildir, ekipListesi, banli });
Object.assign(exports, KADIN.ex);
// Bize anlat: kiminle ilgili olduğu kendiliğinden bulunur (29 Aralık 2026): anlat-kisi.js
const ANK = require("./anlat-kisi.js").kur({ db, FV, admin, logger, BUCKET, HttpsError, onCallK, rolesOf, banli });
Object.assign(exports, ANK.ex);
Object.assign(exports, KRR.kur({ anlatKisi: ANK, db, FV, HttpsError, onCallK, logger, sendPush, rolesOf, banli, DN, SITE, ekipListesi, adminBildir }).ex);
const bekleyen = (q) => q.count().get().then(x => x.data().count).catch(() => null);
exports.adminSikayet = onDocumentCreated("reports/{rid}", async (event) => {
  const r = event.data && event.data.data(); if (!r) return;
  if (r.dikkat) return; // haberini kadin.js veriyor
  const n = await bekleyen(db.collection("reports").where("status", "==", "bekliyor"));
  const tur = { p: "itiraf", c: "yorum", u: "profil", k: "konuşma", b: "bize anlat" }[String(r.key || "").split(":")[0]];
  const det = String(r.detay || "").replace(/\s+/g, " ").trim();
  await DN.kayit("sikayet", { by: r.by, he: r.target, id: "e_" + event.id, d: [["Neyi", r.konu || (tur ? tur[0].toLocaleUpperCase("tr") + tur.slice(1) : "")], ["Sebep", r.reason], ["Anlatımı", det]] });
  await DN.canli("sorun", "sikayet", r.by, r.reason);
  await adminBildir("sikayet", `Yeni şikâyet: ${String(r.reason || "Sebep yok").slice(0, 60)}${tur ? ` (${tur})` : ""}${det ? `. “${det.length > 90 ? det.slice(0, 88).trim() + "…" : det}”` : ""}${n ? `. Bekleyen şikâyet: ${n}` : ""}`);
});
exports.adminAstro = onDocumentWritten("astro/{id}", async (event) => {
  const b = event.data.before && event.data.before.exists ? event.data.before.data() : null, a = event.data.after && event.data.after.exists ? event.data.after.data() : null;
  if (!a) return;
  const yeni = !b, ek = b && a.ek && (!b.ek || String(b.ek.t) !== String(a.ek.t));
  if (!yeni && !ek) return;
  await DN.canli("astro", yeni ? "soru" : "ekSoru", a.uid);
  const n = await bekleyen(db.collection("astro").where("durum", "==", "bekl"));
  const konu = { ask: "aşk", is: "iş", aile: "aile", genel: "genel", tarot: "tarot" }[a.konu] || "";
  await adminBildir("astro", `${yeni ? "Astroloğa yeni soru geldi" : "Bir soruya ek mesaj yazıldı"}${konu ? ` (${konu})` : ""}${n ? `. Cevap bekleyen: ${n}` : ""}`);
});
exports.adminEkipMesaji = onDocumentCreated("ekip/{uid}/m/{mid}", async (event) => {
  const m = event.data && event.data.data(); if (!m || m.staff) return;
  const u = await db.doc(`users/${event.params.uid}`).get().catch(() => null), ad = u && u.exists && u.data().n ? u.data().n : "Bir üye";
  await DN.canli("sorun", "destek", event.params.uid);
  await adminBildir("ekip", `${ad}: ${String(m.t || "fotoğraf").slice(0, 120)}`);
});
exports.adminSatinAlma = onDocumentCreated("purchases/{id}", async (event) => {
  const p = event.data && event.data.data(); if (!p) return;
  await DN.canli("uyelik", "satin", p.uid, p.productId);
  await adminBildir("satin", `Yeni satın alma: ${String(p.productId || "ürün")}`);
});
exports.adminBan = onDocumentCreated("bans/{uid}", async (event) => {
  const d = event.data && event.data.data(); if (!d) return;
  const [u, by] = await Promise.all([db.doc(`users/${event.params.uid}`).get().catch(() => null), d.by ? db.doc(`users/${d.by}`).get().catch(() => null) : null]);
  const ad = u && u.exists && u.data().n ? u.data().n : "Bir üye", kim = by && by.exists && by.data().n ? by.data().n : "Ekip";
  await adminBildir("ban", `${kim}, ${ad} adlı üyeyi banladı${d.reason ? ` (${String(d.reason).slice(0, 50)})` : ""}`, d.by || null);
});
// Panel: ayarları oku / kaydet. Okumayı bütün ekip yapabilir, değiştirmeyi sadece site sahibi.
exports.adminBildirimAyar = onCallK("adminBildirimAyar", { enforceAppCheck: false, maxInstances: 3 }, async (req) => {
  const me = req.auth && req.auth.uid;
  if (!me) throw new HttpsError("unauthenticated", "giris");
  const e = await ekipListesi(), sahip = e.sahip.includes(me);
  if (!sahip && !e.yonetici.includes(me) && !e.moderator.includes(me)) throw new HttpsError("permission-denied", "yetki");
  const ref = db.doc("config/adminBildirim"), d = req.data || {};
  if (d.kaydet) {
    if (!sahip) throw new HttpsError("permission-denied", "sahip");
    const ekip = new Set([...e.yonetici, ...e.moderator, ...e.sahip]);
    const uids = (Array.isArray(d.uids) ? d.uids : []).filter(u => typeof u === "string" && ekip.has(u) && !e.sahip.includes(u)).slice(0, 20);
    const kapali = {}; Object.keys(ADMIN_TUR).forEach(t => { if (d.kapali && d.kapali[t] === true) kapali[t] = true; });
    await ref.set({ uids, kapali, by: me, ts: FV.serverTimestamp() });
  }
  if (d.dene) { if (!sahip) throw new HttpsError("permission-denied", "sahip"); await sendPush(me, { title: "🛡️ Admin · Deneme", body: "Admin bildirimleri telefonuna böyle gelecek.", link: SITE + "?yonetim=ana", tag: "adm_dene" }); }
  const ab = await ref.get(), ayar = ab.exists ? ab.data() : {};
  const kisiler = [...new Set([...e.sahip, ...e.yonetici, ...e.moderator])];
  const docs = kisiler.length ? await db.getAll(...kisiler.map(u => db.doc(`users/${u}`))) : [];
  const ekipL = docs.map((x, i) => ({ uid: kisiler[i], n: x.exists ? (x.data().n || "") : "", rol: e.sahip.includes(kisiler[i]) ? "sahip" : e.yonetici.includes(kisiler[i]) ? "yonetici" : "moderator" }));
  return { sahip, turler: ADMIN_TUR, kapali: ayar.kapali || {}, uids: (ayar.uids || []).filter(u => kisiler.includes(u)), ekip: ekipL };
});

// ---------------- Dosya temizliği ----------------
// Silinen ya da kaldırılan içeriğin dosyaları depoda kalmasın (KVKK: "silinir" dediğimiz şey gerçekten silinsin)
const pathOfUrl = (u) => {
  const m = String(u || "").match(/\/o\/([^?]+)/);
  return m ? decodeURIComponent(m[1]) : null;
};
async function delPath(p) {
  if (!p || !/^(m|p|r)\/[A-Za-z0-9]+\/[A-Za-z0-9._-]+$/.test(p)) return;
  try { await admin.storage().bucket(BUCKET).file(p).delete({ ignoreNotFound: true }); } catch (e) { logger.warn("delPath", { p, err: String(e && e.message) }); }
  await sesKopyaSil(p);
}
// 26 Aralık 2026'dan önceki seslerin (webm) yanında iPhone için .m4a kopyası var: asıl dosya giderse kopya da gider
async function sesKopyaSil(p) {
  if (!/^m\/[A-Za-z0-9]+\/[A-Za-z0-9._-]+\.webm$/.test(p)) return;
  await admin.storage().bucket(BUCKET).file(p.replace(/\.webm$/, ".m4a")).delete({ ignoreNotFound: true }).catch(e => logger.warn("sesKopyaSil", String(e && e.message).slice(0, 160)));
}
// moderatör bildirilen fotoğraflı/sesli mesajı kaldırınca dosyası da silinir
exports.mesajDosyaTemizle = onDocumentUpdated("chats/{cid}/messages/{mid}", async (event) => {
  const b = event.data.before.data() || {}, a = event.data.after.data() || {};
  if (!a.mod && !a.sil) return;                          // moderatör ya da sahibi sildiyse dosya da gider
  await Promise.all([b.img, b.aud].filter(Boolean).map(u => delPath(pathOfUrl(u))));
});
// ---------------- Silinen sohbetler (23 Aralık 2026) ----------------
// Sohbet silinince iki tarafın ekranından kalkar ama mesajlar YOK OLMAZ: sohbetArsiv/{arsiv}/m/{mesaj} altına taşınır (şikâyette kanıt).
// Kurallarda kapalı: hiçbir üye, yönetici panelinden de kimse okuyamaz. Fotoğraf ve sesler arsiv/{arsiv}/ klasörüne gider, eski linkleri ölür.
// Saklanmayanlar: kabul edilmemiş istekler (reddedilen isteğin mesajı hemen silinir), açılmamış tek görünümlük fotoğraf, oyunlar, perde.
// Kopya, iki tarafın hesabı açıkken durur. Biri hesabını silerse o günden 2 yıl sonra gider (24 Aralık 2026, bkz. yasal-sakla.js).
const ARSIV_PARCA = 200;
async function dosyaArsivle(url, uid, aid) {
  const p = pathOfUrl(url);
  if (!p || !p.startsWith(`m/${uid}/`) || !/^m\/[A-Za-z0-9]+\/[A-Za-z0-9._-]+$/.test(p)) return null;
  const yeni = `arsiv/${aid}/${uid}_${p.split("/")[2]}`, kova = admin.storage().bucket(BUCKET);
  try {
    await kova.file(p).copy(kova.file(yeni));
    await kova.file(yeni).setMetadata({ metadata: { firebaseStorageDownloadTokens: null } }).catch(() => {});
    await kova.file(p).delete({ ignoreNotFound: true });
    await sesKopyaSil(p);
    return yeni;
  } catch (e) { logger.warn("dosyaArsivle", { err: String(e && e.message).slice(0, 160) }); return null; }
}
async function arsivYokEt(ref) {
  try { await admin.storage().bucket(BUCKET).deleteFiles({ prefix: `arsiv/${ref.id}/`, force: true }); } catch (e) { logger.warn("arsivYokEt", String(e && e.message).slice(0, 160)); }
  await db.recursiveDelete(ref);
}
const YS = require("./yasal-sakla.js")({ db, admin, FV, FTS, logger, BUCKET, arsivYokEt, onDocumentDeleted });
const SLB = require("./silme-bekle")({ db, admin, FV, FTS, logger }); // hesap silmede 90 gün bekleme
Object.assign(exports, YS.ex);
exports.sohbetTemizle = onDocumentDeleted({ document: "chats/{cid}", timeoutSeconds: 540, memory: "512MiB" }, async (event) => {
  const cid = event.params.cid, ref = db.collection(`chats/${cid}/messages`), c = (event.data && event.data.data()) || {};
  const uyeler = (Array.isArray(c.members) ? c.members : []).filter(u => typeof u === "string" && u);
  const an = Date.parse(event.time) || Date.now(), sakla = c.status === "open" && uyeler.length === 2;
  const aref = db.doc(`sohbetArsiv/${cid}_${an}`);
  let say = 0;
  if (sakla) {
    await aref.set({ members: uyeler, cid, match: c.match === true, reqBy: c.reqBy || null, n: c.n || 0, sonMesaj: c.lastAt || null, silindi: FTS.fromMillis(an) });
    // aynı iki kişi hemen yeniden yazışırsa yeni mesajlar taşınmaz: sadece silme anına kadar yazılanlar
    for (;;) {
      const s = await ref.where("ts", "<=", FTS.fromMillis(an)).orderBy("ts").limit(ARSIV_PARCA).get();
      if (s.empty) break;
      const veri = [];
      for (let i = 0; i < s.docs.length; i += 10) veri.push(...await Promise.all(s.docs.slice(i, i + 10).map(async d => {
        const v = { ...d.data() };
        if (v.tek && v.img) { await delPath(pathOfUrl(v.img)); delete v.img; }
        for (const k of ["img", "aud"]) if (v[k]) { const y = await dosyaArsivle(v[k], v.uid, aref.id); delete v[k]; if (y) v[k + "Yol"] = y; }
        return [d, v];
      })));
      const b = db.batch();
      veri.forEach(([d, v]) => { b.set(aref.collection("m").doc(d.id), v); b.delete(d.ref); });
      await b.commit(); say += veri.length;
    }
    await aref.update({ mesaj: say });
  } else {
    const s = await ref.where("ts", "<=", FTS.fromMillis(an)).get().catch(() => null);
    if (s) for (const d of s.docs) { await Promise.all([d.get("img"), d.get("aud")].filter(Boolean).map(u => delPath(pathOfUrl(u)).catch(() => {}))); await d.ref.delete().catch(() => {}); say++; }
  }
  await db.recursiveDelete(db.collection(`chats/${cid}/oyunlar`)).catch(e => logger.warn("sohbetTemizle-oyun", String(e && e.message)));
  await Promise.all([db.doc(`perde/${cid}`).delete(), db.doc(`perdeDurt/${cid}`).delete()].map(p => p.catch(() => {})));
  // hesap silinmişse kopyanın 2 yıllık süresi başlar. (Hesap bu işten sonra silinirse süreyi hesapDosyaTemizle yazar.)
  if (sakla) await YS.arsivSure(aref);
  logger.info("sohbetTemizle", { mesaj: say, sakla });
});
// perde fotoğrafı değişince ya da kaldırılınca eskisi silinir
exports.perdeDosyaTemizle = onDocumentWritten("users/{uid}/gizli/foto", async (event) => {
  const b = (event.data.before && event.data.before.data()) || {}, a = (event.data.after && event.data.after.data()) || {};
  const keep = new Set([a.av, a.banner].filter(Boolean));
  await Promise.all([b.av, b.banner].filter(p => p && !keep.has(p)).map(delPath));
});
// Silinenler listesi: takma ad ve yazdığı açıklama 30 gün sonra gider, sebep sayım için kalır. Silmesi yarıda kalanın sebebi de bir gün sonra silinir.
async function silinenTemizle(simdi = Date.now()) {
  const eski = await db.collection("silinenler").where("ts", "<", new Date(simdi - 30 * 864e5)).orderBy("ts", "desc").limit(200).get();
  await Promise.all(eski.docs.filter(d => d.get("n") || d.get("not")).map(d => d.ref.update({ n: "", ...(d.get("not") ? { not: "" } : {}) }).catch(() => {})));
  const yarim = await db.collection("ayrilis").where("tur", "==", "sil").limit(200).get();
  await Promise.all(yarim.docs.filter(d => { if (d.get("ist")) return false; const t = d.get("ts"); return !t || !t.toMillis || t.toMillis() < simdi - 864e5; }).map(d => d.ref.delete().catch(() => {})));
}
// hesap silinince kullanıcının bütün dosyaları silinir
exports.hesapDosyaTemizle = onDocumentDeleted({ document: "users/{uid}", timeoutSeconds: 540 }, async (event) => {
  const uid = event.params.uid;
  if (!/^[A-Za-z0-9]{10,40}$/.test(uid)) return;
  let kendisi = false;
  // Silinen hesaplar listesi (yönetici paneli): kimin, ne zaman, kaç gün üye kalıp gittiği. Gerçek ad/e-posta tutulmaz.
  // Takma ad 30 gün sonra kayıttan silinir (anonimleşir); tarih/cinsiyet/burç sayımı istatistik için kalır.
  try {
    const u = (event.data && event.data.data()) || {}, ref = db.doc(`silinenler/${uid}`), on = await ref.get();
    const tsMs = v => v && v.toMillis ? v.toMillis() : (typeof v === "number" ? v : 0);
    const uye = tsMs(u.createdAt), son = tsMs(u.lastSeen);
    // neden gittiği (kendisi sildiyse): ayrilis kaydı buraya taşınır
    const ayRef = db.doc(`ayrilis/${uid}`), ay = await ayRef.get(), kendi = !(on.exists && on.get("by"));
    kendisi = kendi; const gitti = kendi && ay.exists && tsMs(ay.get("ist")) || Date.now(); // 90 gün bekleyen: üyelik süresi istediği güne kadar
    const nd = kendi && ay.exists && ["sil", "bekle"].includes(ay.get("tur")) ? { neden: ay.get("neden") || "", not: String(ay.get("not") || "").slice(0, 500) } : {};
    await ref.set({ ...nd, n: u.n || "", g: u.g || "", s: u.s || "", uye: uye || null, son: son || null,
      gun: uye ? Math.max(0, Math.floor((gitti - uye) / 864e5)) : null,
      kim: on.exists && on.get("by") ? "yonetici" : "kendisi", ts: FV.serverTimestamp() }, { merge: true });
    if (ay.exists) await ayRef.delete();
    const yon = on.exists && on.get("by"), gunN = uye ? Math.max(0, Math.floor((gitti - uye) / 864e5)) : null;
    if (!u.guest) await DN.kayit(yon ? "hesapSilY" : "hesapSil", { ...(yon ? { by: yon, he: uid, heN: u.n } : { by: uid, byN: u.n }), id: "e_" + event.id, d: [["Üyelik süresi", gunN == null ? "" : gunN < 1 ? "1 günden az" : gunN + " gün"]] });
    await DN.akistanSil(uid);
    await silinenTemizle();
  } catch (e) { logger.warn("silinenler", { uid, err: String(e && e.message) }); }
  await ICD.hesapSil(uid);
  const bucket = admin.storage().bucket(BUCKET);
  for (const dir of ["p", "r", "d"]) { // d/: desteğe gönderdiği ekran görüntüleri. m/ (mesaj dosyaları) yasal-sakla.js: arşivleme bitince silinir
    try { await bucket.deleteFiles({ prefix: `${dir}/${uid}/`, force: true }); } catch (e) { logger.warn("hesapDosyaTemizle", { uid, dir, err: String(e && e.message) }); }
  }
  // yasal metin onay kayıtları hesaptan silinir, sürüm ve tarihi onaySakla'da 2 yıl durur (gizlilik metninde yazdığı gibi)
  try { const ds = await db.collection(`users/${uid}/private`).listDocuments(); await YS.onaySakla(uid, ds.filter(d => d.id.startsWith("onay_"))); await Promise.all(ds.filter(d => d.id.startsWith("onay_") || d.id === "cihaz").map(d => d.delete())); } catch (e) { logger.warn("hesapDosyaTemizle-onay", { uid, err: String(e && e.message) }); }
  // askıdayken hesabını sildiyse bekletilen anonim yazıları da gider; alkış sayaçları kalmaz (23 Aralık 2026)
  try { const ab = await db.collection("askidaAnon").where("uid", "==", uid).get(); await Promise.all(ab.docs.map(d => d.ref.delete())); } catch (e) { logger.warn("hesapDosyaTemizle-askida", { uid, err: String(e && e.message) }); }
  await db.doc(`alkisKese/${uid}`).delete().catch(() => {});
  await ITD.sil(uid).catch(() => {});
  await KARE.hesapSil(uid).catch(e => logger.warn("hesapDosyaTemizle-kare", { uid, err: String(e && e.message) })); // hikâyeleri ve takip listeleri
  await db.doc(`cihazKim/${uid}`).delete().catch(() => {}); // cihaz numaraları (yeniden.js)
  await Promise.all([`askida/${uid}`, `users/${uid}/private/silme`, `uyarilar/${uid}`, `destekEkip/${uid}`, `uyeSehir/${uid}`].map(p => db.doc(p).delete().catch(() => {})));
  // kendisi silenin e-postası giriş sisteminde kalmasın (27 Aralık 2026); banlının kaydı durur, yeniden üye olamasın
  if (kendisi && !(await banli(uid))) await admin.auth().deleteUser(uid).catch(e => { if (e.code !== "auth/user-not-found") logger.warn("hesapDosyaTemizle-giris", { uid, err: String(e && e.message) }); });
  // sohbetlerinin kopyası 2 yıl daha durur; şikâyete karıştıysa takma adı da saklanır
  try { await YS.hesapSilindi(uid, (event.data && event.data.data()) || {}); } catch (e) { logger.error("hesapDosyaTemizle-sakla", { uid, err: String(e && e.message) }); }
  try { const l = await db.collection("itirazBag").where("uid", "==", uid).get(); for (let i = 0; i < l.docs.length; i += 400) { const b = db.batch(); l.docs.slice(i, i + 400).forEach(d => b.delete(d.ref)); await b.commit(); } } catch (e) { logger.warn("hesapDosyaTemizle-itiraz", { uid, err: String(e && e.message) }); }
  await db.doc(`tanitim/${uid}`).delete().catch(() => {});  // yeni üye tanıtım serisi kaydı
  // engel kayıtları iki yönde de gider (blocks silinince aynası engelAynasi ile kalkar)
  try { for (const ad of ["blocks", "engelleyen"]) { const ds = await db.collection(`users/${uid}/${ad}`).listDocuments(); await Promise.all(ds.map(d => d.delete())); } } catch (e) { logger.warn("hesapDosyaTemizle-engel", { uid, err: String(e && e.message) }); }
  // sohbet ayarları (sabitle/arşiv/sessiz) ve cihazlar arası kayıtlar (görülenler, simgedeki sayı) da hesapla birlikte gider
  try { for (const ad of ["sohbetAyar", "senkron"]) { const ds = await db.collection(`users/${uid}/${ad}`).listDocuments(); await Promise.all(ds.map(d => d.delete())); } } catch (e) { logger.warn("hesapDosyaTemizle-sohbetAyar", { uid, err: String(e && e.message) }); }
  logger.info("hesapDosyaTemizle", { uid });
});

// Tek görünümlük fotoğraf açılınca (img alanı kalkınca) dosyası depodan silinir; kimse tekrar açamaz
exports.tekGorunumTemizle = onDocumentUpdated("chats/{cid}/messages/{mid}", async (event) => {
  const b = event.data.before.data() || {}, a = event.data.after.data() || {};
  if (!b.tek || !b.img || a.img) return;
  await delPath(pathOfUrl(b.img)).catch(e => logger.warn("tekGorunum", String(e && e.message)));
});

// Hikâye silinince (elle ya da süresi dolunca) dosyası ve görenler listesi de silinir
exports.hikayeTemizle = onDocumentDeleted("hikayeler/{hid}", async (event) => {
  const h = (event.data && event.data.data()) || {};
  if (h.url) await delPath(pathOfUrl(h.url)).catch(() => {});
  await db.recursiveDelete(db.collection(`hikayeGor/${event.params.hid}/k`)).catch(e => logger.warn("hikayeTemizle", String(e && e.message)));
});

// ---------------- Yöneticiden duyuru (toplu bildirim) ----------------
// Sadece yönetici. "deneme": yalnızca gönderene; "herkes": bütün üyelere. Her kişiye bir bildirim kaydı yazılır,
// telefona gönderimi bildirimTelefona yapar (kişinin "Kulis duyuruları" ayarına ve sessiz saatlerine uyar).
exports.duyuruGonder = onCallK("duyuruGonder", { enforceAppCheck: false, timeoutSeconds: 540 }, async (req) => {
  const me = req.auth && req.auth.uid;
  if (!me) throw new HttpsError("unauthenticated", "giris");
  if (!(await rolesOf(me)).admin) throw new HttpsError("permission-denied", "yetki");
  const d = req.data || {}, hedef = d.hedef;
  if (hedef === "herkes" && !(await rolesOf(me)).admin) throw new HttpsError("permission-denied", "sahip");  // herkese duyuru: yöneticiler (13 Aralık 2026)
  // kanal: "bildirim" (uygulama içi + telefon), "mail", "ikisi". Eski istemci: mail:true -> ikisi
  const kanal = ["bildirim", "mail", "ikisi"].includes(d.kanal) ? d.kanal : (d.mail === true ? "ikisi" : "bildirim");
  const bildirim = kanal !== "mail", mailIste = kanal !== "bildirim";
  const metin = String(d.metin || "").trim().slice(0, bildirim ? 180 : 600);
  const konu = String(d.konu || "").trim().slice(0, 80) || MAIL_KONU.duyuru;
  if (metin.length < 3) throw new HttpsError("invalid-argument", "metin");
  if (mailIste) { try { posta.kuralKontrol({ to: "kontrol@kulistr.com", konu, html: "x", text: "x", tur: "duyuru", kapat: SITE }); } catch (e) { throw new HttpsError("invalid-argument", String(e.message).replace("kural: ", "Mail konusu: ")); } }
  const dRef = db.collection("duyurular").doc();// kimlik önceden: bildirim ve mail linki kaç kişinin açtığını bu kimlikle sayar
  const kayit = { type: "duyuru", text: metin.slice(0, 180), go: null, ts: FV.serverTimestamp(), read: false, did: dRef.id };
  const mailAt = async (uid, havuz) => { try { return await mailDogrudan(uid, metin, konu, havuz, dRef.id); } catch (e) { logger.warn("mail-hata", { hata: String(e.message || e).slice(0, 200) }); return "hata"; } };
  if (hedef === "deneme") {
    delete kayit.did;
    if (d.pencere === true) { kayit.go = { anlat: 1 }; kayit.bas = KADIN.BASLIK; }
    if (d.play === true) kayit.go = { play: 1 };   // "Android web'dekiler" duyurusunu yönetici önce kendine dener
    if (bildirim) await db.collection(`users/${me}/notifs`).add(kayit);
    const mail = mailIste ? await mailAt(me) : null;
    return { gitti: 1, mail };
  }
  if (hedef === "kisi") {
    const uid = String(d.uid || "");
    if (!/^[A-Za-z0-9]{10,64}$/.test(uid)) throw new HttpsError("invalid-argument", "kisi");
    const u = await db.doc(`users/${uid}`).get();
    if (!u.exists) throw new HttpsError("not-found", "kisi");
    if (bildirim) await db.collection(`users/${uid}/notifs`).add(kayit);
    const tel = !(await db.collection(`users/${uid}/push`).limit(1).get()).empty;
    const mail = mailIste ? await mailAt(uid) : null;
    await dRef.set({ metin, kanal, ...(mailIste ? { konu, mail: mail || "yok" } : {}), by: me, kisi: 1, hedef: uid, hedefN: u.data().n || "", ts: FV.serverTimestamp() });
    logger.info("duyuru-kisi", { kanal, telefon: tel, mail });
    return { gitti: 1, telefon: bildirim && tel, mail };
  }
  // "android": Android telefondan TARAYICIYLA bildirime kayıtlı olup Android uygulamasını henüz kurmamış üyeler.
  // Bildirime dokununca sitede "Google Play'den indir" penceresi açılır (go.play). Sadece bildirim kanalı. (19 Aralık 2026)
  if (hedef === "android") {
    if (!bildirim) throw new HttpsError("invalid-argument", "kanal");
    const us = await db.collection("users").select().get();
    const kayit2 = { ...kayit, go: { play: 1 } };
    let b = db.batch(), n = 0, top = 0;
    for (const u of us.docs) {
      const p = await db.collection(`users/${u.id}/push`).get();
      const ua = p.docs.map(d => String(d.get("ua") || ""));
      if (!ua.some(x => /Android/i.test(x) && !x.startsWith("kulis-app")) || ua.some(x => x.startsWith("kulis-app"))) continue;
      if (await banli(u.id)) continue;
      b.set(db.collection(`users/${u.id}/notifs`).doc(), kayit2); n++; top++;
      if (n >= 400) { await b.commit(); b = db.batch(); n = 0; }
    }
    if (n) await b.commit();
    await dRef.set({ metin, kanal, by: me, kisi: top, hedef: "android", hedefN: `Android web'dekiler (${top})`, ts: FV.serverTimestamp() });
    logger.info("duyuru-android", { kisi: top });
    return { gitti: top };
  }
  // "kadin": bütün kadın üyeler. pencere:true ise bildirime dokununca Mesajlar'da "Tek başına uğraşma" penceresi açılır (24 Aralık 2026)
  if (hedef !== "herkes" && hedef !== "kadin") throw new HttpsError("invalid-argument", "hedef");
  if (hedef === "kadin" && d.pencere === true) { kayit.go = { anlat: 1 }; kayit.bas = KADIN.BASLIK; }
  const us = hedef === "kadin" ? await db.collection("users").where("g", "==", "Kadın").select().get() : await db.collection("users").select().get();
  let b = db.batch(), n = 0, top = 0, mailGitti = 0, mailKota = false;
  const HERKES_MAIL_TAVAN = 250;   // toplu mail 1 sn arayla akar: 250 kişi ~5 dakika (fonksiyon sınırı 9 dakika)
  for (const u of us.docs) {
    if (await banli(u.id)) continue;
    if (bildirim) { b.set(db.collection(`users/${u.id}/notifs`).doc(), kayit); n++; if (n >= 400) { await b.commit(); b = db.batch(); n = 0; } }
    top++;
    if (mailIste && !mailKota && mailGitti < HERKES_MAIL_TAVAN) {
      const r = await mailAt(u.id, "oto");
      if (r === "gitti") mailGitti++; else if (r === "kota" || r === "ayarsiz") mailKota = true;
    }
  }
  if (n) await b.commit();
  await dRef.set({ metin, kanal, ...(mailIste ? { konu, mailGitti } : {}), by: me, kisi: top, ...(hedef === "kadin" ? { hedef: "kadin", hedefN: `Kadın üyeler (${top})` } : {}), ts: FV.serverTimestamp() });
  logger.info("duyuru", { kanal, kisi: top, mailGitti });
  return { gitti: bildirim ? top : 0, mailGitti: mailIste ? mailGitti : null, mailDoldu: mailKota || mailGitti >= HERKES_MAIL_TAVAN };
});



// ---------------- Duyuru açılma sayacı ----------------
// Duyuru bildirimine dokunan ya da maildeki "Kulis'i aç" linkine basan kişi sayılır. Kişi başı kanal başına bir kez.
// Kimin açtığı panelde gösterilmez, sadece toplam sayı tutulur.
exports.duyuruAcildi = onCallK("duyuruAcildi", { enforceAppCheck: false, maxInstances: 5 }, async (req) => {
  const d = req.data || {}, did = String(d.did || ""), kanal = d.kanal === "mail" ? "mail" : "bildirim";
  if (!/^[A-Za-z0-9]{10,40}$/.test(did)) return { ok: false };
  const kim = (req.auth && req.auth.uid) || (typeof d.cid === "string" && /^[a-z0-9]{8,32}$/.test(d.cid) ? "c" + d.cid : null);
  if (!kim) return { ok: false };
  const ref = db.doc(`duyurular/${did}`);
  if (!(await ref.get()).exists) return { ok: false };
  try { await db.doc(`duyurular/${did}/acan/${kanal}_${kim}`).create({ ts: Date.now() }); } catch (e) { return { ok: true }; }
  await ref.set({ ["acildi_" + kanal]: FV.increment(1) }, { merge: true });
  return { ok: true };
});

// ---------------- Yasaklı kelime sayacı ----------------
// Bir üyenin yazısı yasaklı bir kelimeye takılınca o kelimenin günlük sayısı bir artar (kişi başı kelime başı günde bir kez).
// Yazının kendisi ve kimin yazdığı tutulmaz.
exports.kelimeYakala = onCallK("kelimeYakala", { enforceAppCheck: false, maxInstances: 3 }, async (req) => {
  const me = req.auth && req.auth.uid, i = req.data && req.data.i;
  if (!me || !Number.isInteger(i) || i < 0 || i > 2000) return { ok: false };
  const m = await db.doc("config/moderation").get();
  const words = (m.exists && Array.isArray(m.data().words)) ? m.data().words : [];
  const w = typeof words[i] === "string" ? words[i].trim().replace(/[.\/~*\[\]`]/g, "").slice(0, 60) : "";
  if (!w) return { ok: false };
  const g = gunId();
  try { await db.doc(`istatistik/${g}/tekil/kw${i}_${me}`).create({ ts: Date.now() }); } catch (e) { return { ok: true }; }
  await db.doc(`istatistik/${g}`).set({ kelime: { [w]: FV.increment(1) } }, { merge: true });
  const an = req.data.an !== false; // eski sürüm bu bilgiyi göndermez: emin değilsek adsız yaz
  await DN.kayit("kelime", { by: an ? null : me, d: [["Yazan", an ? "Anonim yazıyordu, adı kaydedilmedi" : ""], ["Kelime", w], ["Sonuç", "Gönderilmedi, engellendi"]] });
  await DN.canli("sorun", "kelime", an ? null : me);
  return { ok: true };
});

// ---------------- Anonim soru linki ----------------
// kulistr.com/?soru=takmaad: üye olmayan biri de o kişiye anonim soru sorabilir. Soran kişinin kimliği tutulmaz;
// kötüye kullanıma karşı IP'nin tek yönlü özeti ile saatlik sınır uygulanır (IP'nin kendisi saklanmaz).
exports.anonimSoru = onCallK("anonimSoru", { enforceAppCheck: false, maxInstances: 5 }, async (req) => {
  const nick = String((req.data && req.data.n) || "").trim().slice(0, 20);
  const t = String((req.data && req.data.t) || "").trim().replace(/\s+/g, " ");
  if (t.length < 3 || t.length > 300) throw new HttpsError("invalid-argument", "uzunluk");
  if (/https?:\/\/|www\./i.test(t)) throw new HttpsError("invalid-argument", "baglanti");
  const nk = await db.doc(`nicks/${nick}`).get();
  if (!nk.exists || !nk.data().uid) throw new HttpsError("not-found", "kisi");
  const uid = nk.data().uid;
  if (await db.doc(`bans/${uid}`).get().then(banAktif)) throw new HttpsError("not-found", "kisi");
  // itiraf cevap linkinden geldiyse (i = itiraf kimliği) soru, o itirafa cevap olarak işaretlenir
  let onEk = "";
  const iid = String((req.data && req.data.i) || "");
  if (/^[A-Za-z0-9]{10,40}$/.test(iid)) {
    const ps = await db.doc(`posts/${iid}`).get().catch(() => null);
    if (ps && ps.exists && ps.data().uid === uid && !ps.data().anon && !ps.data().gizli) {
      const it = String(ps.data().t || "").replace(/\s+/g, " "), kisa = it.length > 50 ? it.slice(0, 48).trim() + "…" : it;
      onEk = `↪ “${kisa}” itirafına: `;
    }
  }
  const st = await settingsOf(uid);
  if (st.soru === false) throw new HttpsError("failed-precondition", "kapali");
  const mod = await db.doc("config/moderation").get();
  const re = mod.exists ? mod.data().re : "";
  if (re && new RegExp(re, "s").test(t.toLocaleLowerCase("tr"))) throw new HttpsError("permission-denied", "kelime");
  const ip = ipOf(req);
  const h = require("crypto").createHash("sha256").update("kulis-soru:" + ip).digest("hex").slice(0, 32);
  const saat = new Date().toISOString().slice(0, 13);
  const rl = db.doc(`hiz/soru_${h}_${saat}`), hedef = db.doc(`hiz/soruHedef_${uid}_${gunId()}`);
  await db.runTransaction(async tx => {
    const [a, b] = await Promise.all([tx.get(rl), tx.get(hedef)]);
    if ((a.exists ? a.data().n : 0) >= 8) throw new HttpsError("resource-exhausted", "hiz");
    if ((b.exists ? b.data().n : 0) >= 200) throw new HttpsError("resource-exhausted", "hedef");
    tx.set(rl, { n: FV.increment(1), sil: FTS.fromMillis(Date.now() + 2 * 864e5) }, { merge: true });
    tx.set(hedef, { n: FV.increment(1), sil: FTS.fromMillis(Date.now() + 2 * 864e5) }, { merge: true });
    tx.set(db.collection(`users/${uid}/sorular`).doc(), { t: (onEk + t).slice(0, 380), ts: FV.serverTimestamp() });
    tx.set(db.collection(`users/${uid}/notifs`).doc(), { type: "soru", text: "Biri sana anonim bir soru sordu. Cevapla, istersen hikâyende paylaş.", go: { tab: "ben", soru: 1 }, ts: FV.serverTimestamp(), read: false });
  });
  await say("soru");
  return { ok: true };
});

// ---------------- Krediler: öne çıkarma ve süper beğeni ----------------
// users/{uid}/private/kredi: { oneCikar, superBegeni, sonBoost, sonSuper } — sadece sunucu yazar.
// Premium üyeye her 24 saatte 1 öne çıkarma ve 1 süper beğeni ücretsiz; fazlası satın alınan krediden düşer.
async function acilisAcik() {
  const g = await db.doc("config/genel").get().catch(() => null);
  return !!(g && g.exists && g.data().acilis === true);
}
// Kurucu görevleri kapandı mı (2 Ocak 2027, kurucu-odul.js açar)
async function gorevKapali() {
  const g = await db.doc("config/genel").get().catch(() => null);
  return !!(g && g.exists && g.data().gorevKapali === true);
}
async function premiumMu(uid) {
  if (await acilisAcik()) return true; // açılış döneminde herkes Kulis Tam
  const p = await db.doc(`users/${uid}/private/premium`).get();
  return p.exists && p.data().active === true && (p.data().until || 0) > Date.now();
}
async function krediHarca(uid, alan, sonAlan) {
  const ref = db.doc(`users/${uid}/private/kredi`), prem = await premiumMu(uid);
  return db.runTransaction(async tx => {
    const k = await tx.get(ref), d = k.exists ? k.data() : {};
    const son = d[sonAlan] ? d[sonAlan].toMillis() : 0;
    if (prem && Date.now() - son > 864e5) { tx.set(ref, { [sonAlan]: FV.serverTimestamp() }, { merge: true }); return "premium"; }
    if ((d[alan] || 0) < 1) throw new HttpsError("failed-precondition", "kredi");
    tx.set(ref, { [alan]: FV.increment(-1) }, { merge: true });
    return "kredi";
  });
}
exports.oneCikar = onCallK("oneCikar", { enforceAppCheck: false }, async (req) => {
  const me = req.auth && req.auth.uid;
  if (!me || !req.auth.token.email_verified) throw new HttpsError("unauthenticated", "giris");
  const pid = String((req.data && req.data.pid) || "");
  if (!/^[A-Za-z0-9]{10,40}$/.test(pid)) throw new HttpsError("invalid-argument", "pid");
  if (await banli(me)) throw new HttpsError("permission-denied", "ban");
  const p = await db.doc(`posts/${pid}`).get();
  if (!p.exists) throw new HttpsError("not-found", "itiraf");
  let sahip = p.data().uid === me;
  if (!sahip && p.data().anon) { const o = await db.doc(`anonOwners/${pid}`).get(); sahip = o.exists && o.data().uid === me; }
  if (!sahip) throw new HttpsError("permission-denied", "sahip");
  if ((p.data().feat || 0) > Date.now()) return { feat: p.data().feat, zaten: true };
  const kaynak = await krediHarca(me, "oneCikar", "sonBoost");
  const feat = Date.now() + 864e5;
  await p.ref.update({ feat });
  await say("oneCikar_" + kaynak);
  return { feat, kaynak };
});
exports.superBegen = onCallK("superBegen", { enforceAppCheck: false }, async (req) => {
  const me = req.auth && req.auth.uid;
  if (!me || !req.auth.token.email_verified) throw new HttpsError("unauthenticated", "giris");
  const to = String((req.data && req.data.to) || ""), pid = req.data && req.data.pid ? String(req.data.pid).slice(0, 40) : null;
  if (!/^[A-Za-z0-9]{10,40}$/.test(to) || to === me) throw new HttpsError("invalid-argument", "kisi");
  if (await banli(me)) throw new HttpsError("permission-denied", "ban");
  if (await db.doc(`users/${to}/blocks/${me}`).get().then(x => x.exists)) throw new HttpsError("permission-denied", "engel");
  if (await ITD.yazamaz(me) || await ITD.kilitli(to)) throw new HttpsError("failed-precondition", "itirafsiz");
  const kaynak = await krediHarca(me, "superBegeni", "sonSuper");
  await db.doc(`likes/${me}_${to}`).set({ from: me, to, pid, super: true, ts: FV.serverTimestamp() });
  await db.collection(`users/${to}/notifs`).add({ type: "super", from: me, text: "sana süper beğeni gönderdi ⭐ İtirafın ona çok dokunmuş.", go: { tab: "kesfet" }, ts: FV.serverTimestamp(), read: false });
  let cid = null;
  const back = await db.doc(`likes/${to}_${me}`).get();
  if (back.exists && await yasUyumlu(me, to)) {
    cid = me < to ? me + "_" + to : to + "_" + me;
    const c = db.doc(`chats/${cid}`);
    if (!(await c.get()).exists) await c.set({ members: [me, to].sort(), reqBy: me, status: "open", match: true, from: null, last: null, lastBy: me, lastAt: FV.serverTimestamp() });
  }
  await say("super_" + kaynak);
  return { cid, kaynak };
});
// Tek seferlik ürünler (Google Play): satın alma doğrulanır, kredi eklenir, ürün tüketilir (tekrar alınabilsin diye)
const KREDI_URUN = { kulis_one_cikar_1: { oneCikar: 1 }, kulis_one_cikar_3: { oneCikar: 3 }, kulis_super_begeni_5: { superBegeni: 5 } };
exports.verifyProduct = onRequest({ cors: ["https://kulistr.com", "https://www.kulistr.com"] }, async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "method" });
  try {
    const m = (req.get("authorization") || "").match(/^Bearer (.+)$/);
    if (!m) return res.status(401).json({ error: "giris" });
    const user = await admin.auth().verifyIdToken(m[1]);
    if (!user.email_verified) return res.status(403).json({ error: "dogrulanmamis" });
    const uid = user.uid, { productId, purchaseToken } = req.body || {};
    if (!KREDI_URUN[productId] || typeof purchaseToken !== "string" || purchaseToken.length < 10 || purchaseToken.length > 4096) return res.status(400).json({ error: "gecersiz" });
    const api = playApi();
    const { data: p } = await api.purchases.products.get({ packageName: PACKAGE, productId, token: purchaseToken });
    if (p.purchaseState !== 0) return res.status(402).json({ error: "odenmedi" });
    const tokenRef = db.collection("purchases").doc(require("crypto").createHash("sha256").update(purchaseToken).digest("hex"));
    const eklendi = await db.runTransaction(async tx => {
      const t = await tx.get(tokenRef);
      if (t.exists && t.data().credited) { if (t.data().uid !== uid) throw Object.assign(new Error("baska_hesap"), { kod: 409 }); return false; }
      const inc = {}; for (const [k, v] of Object.entries(KREDI_URUN[productId])) inc[k] = FV.increment(v);
      tx.set(db.doc(`users/${uid}/private/kredi`), inc, { merge: true });
      tx.set(tokenRef, { uid, productId, credited: true, orderId: p.orderId || null, updatedAt: FV.serverTimestamp() }, { merge: true });
      return true;
    });
    if (p.consumptionState === 0) await api.purchases.products.consume({ packageName: PACKAGE, productId, token: purchaseToken }).catch(e => logger.warn("consume", String(e && e.message)));
    if (eklendi) await say("urun_" + productId);
    const k = await db.doc(`users/${uid}/private/kredi`).get();
    return res.json({ eklendi, kredi: k.exists ? { oneCikar: k.data().oneCikar || 0, superBegeni: k.data().superBegeni || 0 } : {} });
  } catch (e) {
    if (e && e.kod === 409) return res.status(409).json({ error: "baska_hesap" });
    logger.error("verifyProduct", e);
    return res.status(e && e.code === 404 ? 404 : 500).json({ error: "sunucu" });
  }
});

// ---------------- Selfie ile profil doğrulama ----------------
// Kullanıcı uygulama içinden o an çekilmiş bir selfie gönderir (v/{uid}/...). Selfie herkese açık olmaz;
// moderatör, selfie ile kişinin perde arkasındaki fotoğrafını yan yana görüp onaylar ya da reddeder.
exports.dogrulamaFoto = onCallK("dogrulamaFoto", { enforceAppCheck: false, memory: "256MiB" }, async (req) => {
  const me = req.auth && req.auth.uid;
  if (!me || !(await rolesOf(me)).admin) throw new HttpsError("permission-denied", "yetki");  // perde arkası fotoğraf: sadece yönetici
  const uid = String((req.data && req.data.uid) || "");
  if (!/^[A-Za-z0-9]{10,40}$/.test(uid)) throw new HttpsError("invalid-argument", "uid");
  const d = await db.doc(`dogrulama/${uid}`).get();
  if (!d.exists) return {};
  const bucket = admin.storage().bucket(BUCKET), out = { poz: d.data().poz || null };
  const oku = async (path, k) => {
    if (typeof path !== "string") return;
    try { const f = bucket.file(path); const [[buf], [md]] = await Promise.all([f.download(), f.getMetadata()]);
      if (buf.length <= 3 * 1024 * 1024) out[k] = `data:${md.contentType || "image/jpeg"};base64,${buf.toString("base64")}`; } catch (e) { logger.warn("dogrulamaFoto", { uid, k }); }
  };
  const g = await db.doc(`users/${uid}/gizli/foto`).get();
  await Promise.all([oku(d.data().path && d.data().path.startsWith(`v/${uid}/`) ? d.data().path : null, "selfie"), oku(g.exists && String(g.data().av || "").startsWith(`r/${uid}/`) ? g.data().av : null, "profil")]);
  return out;
});
exports.dogrulamaSonuc = onDocumentUpdated("dogrulama/{uid}", async (event) => {
  const once = event.data.before.data() || {}, sonra = event.data.after.data() || {};
  if (once.durum === sonra.durum || !["onay", "ret"].includes(sonra.durum)) return;
  const uid = event.params.uid;
  const text = sonra.durum === "onay" ? "Profilin doğrulandı ✔ Artık adının yanında doğrulanmış rozeti var." : "Selfie'n doğrulanamadı. Yüzünün net göründüğü, istenen pozu verdiğin yeni bir selfie ile tekrar deneyebilirsin.";
  await db.collection(`users/${uid}/notifs`).add({ type: "dogrula", text, go: { tab: "ben" }, ts: FV.serverTimestamp(), read: false });
  if (typeof sonra.path === "string" && sonra.path.startsWith(`v/${uid}/`)) await admin.storage().bucket(BUCKET).file(sonra.path).delete().catch(() => {});
});

// ---------------- GIF arama (GIPHY) ----------------
// Anahtar GitHub secret'ından (GIPHY_KEY) yüklemede functions/.env'e yazılır.
// Beta anahtar saatte 100 istekle sınırlı: sonuçlar Firestore'da önbelleğe alınır (arama 6 saat, popüler 1 saat),
// kişi başı saatte 60 arama. İstemciye yalnızca GIF kimlikleri gider, adres istemcide kurulur.
exports.gifAra = onCallK("gifAra", { enforceAppCheck: false, maxInstances: 5 }, async (req) => {
  if (!req.auth) throw new HttpsError("unauthenticated", "giris");
  const KEY = process.env.GIPHY_KEY;
  if (!KEY) throw new HttpsError("failed-precondition", "anahtar");
  const q = String((req.data && req.data.q) || "").trim().toLocaleLowerCase("tr").replace(/\s+/g, " ").slice(0, 50);
  const saat = new Date().toISOString().slice(0, 13);
  const rl = db.doc(`hiz/gif_${req.auth.uid}_${saat}`);
  await db.runTransaction(async tx => {
    const s = await tx.get(rl), v = s.exists ? s.data().n : 0;
    if (v >= 60) throw new HttpsError("resource-exhausted", "hiz");
    tx.set(rl, { n: FV.increment(1), sil: FTS.fromMillis(Date.now() + 864e5) }, { merge: true });
  });
  const anahtar = q ? "q_" + require("crypto").createHash("sha1").update(q).digest("hex").slice(0, 24) : "populer";
  const ref = db.doc(`gifOnbellek/${anahtar}`), omur = q ? 6 * 36e5 : 36e5;
  const eski = await ref.get();
  if (eski.exists && Date.now() - eski.data().ts < omur) return { r: eski.data().r };
  const u = q
    ? `https://api.giphy.com/v1/gifs/search?api_key=${KEY}&q=${encodeURIComponent(q)}&limit=24&rating=pg-13&lang=tr`
    : `https://api.giphy.com/v1/gifs/trending?api_key=${KEY}&limit=24&rating=pg-13`;
  let r;
  try {
    const res = await fetch(u);
    if (!res.ok) throw new Error("giphy " + res.status);
    const j = await res.json();
    r = (j.data || []).map(g => {
      const f = (g.images && g.images.fixed_width) || {};
      return { id: g.id, w: +f.width || 200, h: +f.height || 200 };
    }).filter(g => /^[A-Za-z0-9]{4,40}$/.test(g.id));
  } catch (e) {
    logger.warn("gifAra", e.message);
    if (eski.exists) return { r: eski.data().r }; // kota dolduysa eski sonuç
    throw new HttpsError("unavailable", "giphy");
  }
  await ref.set({ r, ts: Date.now(), q }).catch(() => {});
  return { r };
});

// ---------------- Kurucu görevleri ----------------
// Açılış döneminde 6 görevi bitirene, Premium başlayınca 1 ay Premium. İtiraf görevi 3 farklı gün ister, üst üste şartı 2 Ocak 2027'de kalktı. İlerlemeyi sunucu hesaplar, kullanıcı yazamaz.
// users/{uid}/private/gorev: { gunler: ["2026-11-27", …], anaEkran, paylas, tamam, tamamTs }
const trGun = (ms) => new Date(ms + 3 * 36e5).toISOString().slice(0, 10);
const GOREV_GUN = 15, GOREV_ITIRAF_GUN = 3, GOREV_ITIRAF_MIN = 20;
exports.gorevDurum = onCallK("gorevDurum", { enforceAppCheck: false, maxInstances: 10 }, async (req) => {
  const uid = req.auth && req.auth.uid;
  if (!uid) throw new HttpsError("unauthenticated", "giris");
  const bildir = req.data && req.data.bildir;
  const ref = db.doc(`users/${uid}/private/gorev`), bugun = trGun(Date.now());
  // bugünü say, cihazın bildirdiği görevleri işaretle
  const g = await db.runTransaction(async tx => {
    const s = await tx.get(ref), d = s.exists ? s.data() : {};
    const gunler = Array.isArray(d.gunler) ? d.gunler : [];
    const yeni = {};
    if (!gunler.includes(bugun)) yeni.gunler = [...gunler, bugun].slice(-60);
    if (bildir === "anaEkran" && !d.anaEkran) yeni.anaEkran = true;
    if (bildir === "paylas" && !d.paylas) yeni.paylas = true;
    if (Object.keys(yeni).length) tx.set(ref, yeni, { merge: true });
    return { ...d, ...yeni, gunler: yeni.gunler || gunler };
  });
  if ((g.gunler || []).length >= 2) await davetAktif(uid).catch(e => logger.warn("davetAktif", { uid, err: String(e && e.message) }));
  const sonuc = await gorevHesapla(uid, g);
  if (await gorevKapali()) return { ...sonuc, kapali: true };   // görevler sona erdi: gün sayımı ve davet sürer, yeni bitiren olmaz
  if (sonuc.tamam && !g.tamam) await ref.set({ tamam: true, tamamTs: FV.serverTimestamp() }, { merge: true });
  // söz verilen 1 ay kendiliğinden yazılır, kişi başı bir kez. Eskiden bitirene de siteyi ilk açışında.
  if (sonuc.tamam && !g.odul) await PHD.gorevOdul(uid, g.tamam ? g.tamamTs : null).catch(e => logger.warn("gorevOdul", { uid, err: String(e && e.message) }));
  return sonuc;
});

// Bir üyenin görev durumunu hesaplar (yazmaz). g: users/{uid}/private/gorev verisi.
// Hem üyenin kendi gorevDurum çağrısı hem yöneticinin Kurucu görevleri tablosu bunu kullanır.
async function gorevHesapla(uid, g) {
  g = g || {};
  const [u, push, posts, anon, davet, gizliFoto] = await Promise.all([
    db.doc(`users/${uid}`).get(),
    db.collection(`users/${uid}/push`).limit(1).get(),
    db.collection("posts").where("uid", "==", uid).limit(300).get(),
    db.collection(`users/${uid}/anon`).limit(100).get(),
    db.doc(`users/${uid}/private/ref`).get(),
    db.doc(`users/${uid}/gizli/foto`).get()
  ]);
  const ud = u.exists ? u.data() : {};
  // itiraf günleri: kendi adıyla ve anonim yazdıkları, en az 20 karakter
  const gunSet = new Set();
  posts.docs.forEach(p => { const v = p.data(); if (v.ts && itirafMi(v) && String(v.t || "").trim().length >= GOREV_ITIRAF_MIN) gunSet.add(trGun(v.ts.toMillis())) });
  if (!anon.empty) {
    const aps = await db.getAll(...anon.docs.map(a => db.doc(`posts/${a.id}`)));
    aps.forEach(p => { if (!p.exists) return; const v = p.data(); if (v.ts && String(v.t || "").trim().length >= GOREV_ITIRAF_MIN) gunSet.add(trGun(v.ts.toMillis())) });
  }
  const gunlerSirali = [...gunSet].sort();
  let enUzun = 0, seri = 0, onceki = null;
  for (const gun of gunlerSirali) {
    const t = Date.parse(gun + "T00:00:00Z");
    seri = onceki !== null && t - onceki === 864e5 ? seri + 1 : 1; onceki = t; enUzun = Math.max(enUzun, seri);
  }
  const davetSay = davet.exists ? (davet.data().uids || []).length : 0;
  // profil: hazır görsel ya da kendi (perde arkası) fotoğrafı, hazır ya da kendi kapağı, en az 5 harflik bir cümle
  const gf = gizliFoto && gizliFoto.exists ? gizliFoto.data() : {};
  const profilEksik = [];
  if (!ud.av && !gf.av) profilEksik.push("gorsel");
  if (!ud.banner && !gf.banner) profilEksik.push("kapak");
  if (String(ud.bio || "").trim().length < 5) profilEksik.push("cumle");
  const gorevler = {
    profil: profilEksik.length === 0,
    anaEkran: !!g.anaEkran,
    bildirim: !push.empty,
    itiraf: gunSet.size >= GOREV_ITIRAF_GUN,
    gun: (g.gunler || []).length >= GOREV_GUN,
    paylas: !!g.paylas || davetSay > 0
  };
  const tamam = Object.values(gorevler).every(Boolean);
  return { gorevler, profilEksik, gunSay: (g.gunler || []).length, itirafSeri: enUzun, itirafGun: gunSet.size, tamam: tamam || !!g.tamam };
}

// ---------------- Yönetici: Kurucu görevleri tablosu ----------------
// Sadece yönetici. Her üyenin 6 görevden kaçını bitirdiği, hangilerinin eksik olduğu ve Premium'u hak edip etmediği.
// Sadece okur; üyenin kaydına bir şey yazmaz (gün sayımı üye siteyi açınca yapılır).
exports.adminGorevDurum = onCallK("adminGorevDurum", { enforceAppCheck: false, timeoutSeconds: 180, memory: "512MiB", maxInstances: 2 }, async (req) => {
  const me = req.auth && req.auth.uid;
  if (!me) throw new HttpsError("unauthenticated", "giris");
  if (!(await rolesOf(me)).admin) throw new HttpsError("permission-denied", "yetki");
  const us = await db.collection("users").select("n").get();
  const liste = [];
  const docs = us.docs;
  for (let i = 0; i < docs.length; i += 15) {
    await Promise.all(docs.slice(i, i + 15).map(async u => {
      try {
        const gs = await db.doc(`users/${u.id}/private/gorev`).get(), g = gs.exists ? gs.data() : {};
        const r = await gorevHesapla(u.id, g);
        const gl = Array.isArray(g.gunler) ? g.gunler : [];
        liste.push({ uid: u.id, n: u.data().n || "", gorevler: r.gorevler, profilEksik: r.profilEksik, gunSay: r.gunSay, itirafSeri: r.itirafSeri, itirafGun: r.itirafGun,
          tamam: r.tamam, tamamTs: g.tamamTs && g.tamamTs.toMillis ? g.tamamTs.toMillis() : null, sonGun: gl.length ? gl[gl.length - 1] : null });
      } catch (e) { logger.warn("adminGorevDurum", { uid: u.id, err: String(e && e.message) }); }
    }));
  }
  return { liste, ts: Date.now() };
});

// ---------------- Yönetici: kimin telefon bildirimi açık ----------------
// Sadece yönetici. Her üye için: bildirim kaydı var mı, hangi cihaz türleri. Token'ların kendisi gönderilmez.
exports.adminBildirimDurum = onCallK("adminBildirimDurum", { enforceAppCheck: false, timeoutSeconds: 120 }, async (req) => {
  const me = req.auth && req.auth.uid;
  if (!me) throw new HttpsError("unauthenticated", "giris");
  if (!(await rolesOf(me)).admin) throw new HttpsError("permission-denied", "yetki");
  const us = await db.collection("users").select().get();
  const durum = {};
  await Promise.all(us.docs.map(async u => {
    const p = await db.collection(`users/${u.id}/push`).get();
    const cihaz = [...new Set(p.docs.map(d => { const ua = String(d.data().ua || ""); return /Android/.test(ua) ? "Android" : /iPhone|iPad/.test(ua) ? "iPhone" : ua ? "Bilgisayar" : "?"; }))];
    durum[u.id] = { acik: !p.empty, cihaz };
  }));
  // nereden giriyor: en son girilenden başlayarak [[anahtar, zaman], …]
  for (let i = 0; i < us.docs.length; i += 300) {
    const l = await db.getAll(...us.docs.slice(i, i + 300).map(u => db.doc(`users/${u.id}/private/cihaz`)));
    l.forEach((d, j) => { if (d.exists) durum[us.docs[i + j].id].giris = Object.entries(d.data().l || {}).sort((x, y) => y[1] - x[1]).slice(0, 5); });
  }
  return { durum };
});


// ======================= Büyüme ve tutundurma (Aralık 2026) =======================
// İtiraf cevap linki sayfası: linke gelen (üye olmayan) kişiye itirafın metnini gösterir. Sadece adı görünen,
// gizlenmemiş itiraflar; yazarın kimliği yerine sadece takma adı döner.
exports.itirafOzet = onCallK("itirafOzet", { enforceAppCheck: false, maxInstances: 5 }, async (req) => {
  const pid = String((req.data && req.data.pid) || "");
  if (!/^[A-Za-z0-9]{10,40}$/.test(pid)) throw new HttpsError("invalid-argument", "pid");
  const p = await db.doc(`posts/${pid}`).get();
  if (!p.exists || p.data().anon || p.data().gizli) throw new HttpsError("not-found", "yok");
  const d = p.data(), u = await db.doc(`users/${d.uid}`).get();
  if (!u.exists || await db.doc(`bans/${d.uid}`).get().then(banAktif)) throw new HttpsError("not-found", "yok");
  await say("cevapSayfa");
  return { t: String(d.t || "").slice(0, 500), cat: d.cat || "", n: u.data().n || "", s: u.data().s || "" };
});

// Haftanın itirafı: her pazartesi 10:00'da son 7 günün en çok tepki alan itirafı seçilir.
// Yazarı Kadın ise "İtiraf Kraliçesi", Erkek ise "İtiraf Kralı" unvanı alır; config/haftanin'e yazılır, yazara haber gider.
exports.haftaninItirafi = onSchedule({ schedule: "0 10 * * 1", timeZone: "Europe/Istanbul", region: "europe-west1", timeoutSeconds: 120 }, async () => {
  const bas = FTS.fromMillis(Date.now() - 7 * 864e5);
  const s = await db.collection("posts").where("ts", ">=", bas).limit(1000).get();
  const top = r => Object.values(r || {}).reduce((x, y) => x + (+y || 0), 0);
  let en = null;
  s.docs.forEach(d => { const x = d.data(); if (x.gizli || !itirafMi(x)) return; const p = top(x.r) + 2 * (x.cm || 0); if (!en || p > en.p) en = { d, p }; });
  if (!en || en.p < 3) { logger.info("haftanin: aday yok"); return; }
  const x = en.d.data();
  let uid = x.uid, g = x.a && x.a.g, n = x.a && x.a.n;
  if (x.anon) { const o = await db.doc(`anonOwners/${en.d.id}`).get().catch(() => null); uid = o && o.exists ? o.data().uid : null; g = x.ag || g; n = null; }
  if (uid && uid !== "anon" && !g) { const u = await db.doc(`users/${uid}`).get().catch(() => null); g = u && u.exists ? u.data().g : null; }
  const unvan = g === "Kadın" ? "İtiraf Kraliçesi" : g === "Erkek" ? "İtiraf Kralı" : "İtiraf Yıldızı";
  await db.doc("config/haftanin").set({ pid: en.d.id, t: String(x.t || "").slice(0, 160), unvan, n: n || null, anon: !!x.anon, puan: en.p, hafta: gunId(), ts: FV.serverTimestamp() });
  if (uid && uid !== "anon") await db.collection(`users/${uid}/notifs`).add({ type: "haftanin", text: `Bu haftanın ${unvan} sensin 👑 İtirafın ${en.p} tepki aldı. Hikâyende paylaş!`, go: { post: en.d.id }, ts: FV.serverTimestamp(), read: false });
});

// Kulis Saati: her akşam 21:00'de bildirimi açık olanlara "şimdi herkes burada" bildirimi (ayarlardan "Hatırlatmalar" ile kapanır)
const KS_METIN = ["Kulis Saati başladı. Şu an herkes burada, bugünün sorusuna sen ne diyorsun?", "Saat 21:00, perde açıldı. Bugün içinde ne var, yaz rahatla.", "Kulis Saati: akış şimdi en hareketli halinde. Bir itiraf oku, bir tane de sen bırak.", "Herkes kulise geldi. Bugünün sorusunu kaçırma.", "Kulis Saati 🔴 Biri tam şu an senin gibi düşünüyor olabilir."];
const KS_ATLA = ["2026-12-29"];   // bu akşamlarda 21:00 bildirimi gitmez (29 Aralık: soru erken açıldı, Berk: "21.00'da bildirim atma bugün")
const KS_OZEL = { "2026-12-31": { bas: "Yılın son sorusu", text: "2026'da geride bırakmak istediğin tek şey ne? Cevabını Kulis'e yaz." } };   // o akşama özel 21:00 bildirimi (Berk 31 Aralık 00:08)
exports.kulisSaati = onSchedule({ schedule: "0 21 * * *", timeZone: "Europe/Istanbul", region: "europe-west1", timeoutSeconds: 300 }, async () => {
  if (KS_ATLA.includes(gunId())) { logger.info("kulisSaati", { atlandi: gunId() }); return; }
  if ((await db.doc("config/genel").get().catch(() => null))?.data()?.kulisSaati === false) return;
  const t = await db.collectionGroup("push").get();
  const uids = [...new Set(t.docs.map(d => d.ref.parent.parent && d.ref.parent.parent.id).filter(Boolean))];
  const ozel = KS_OZEL[gunId()] || null, metin = ozel ? ozel.text : KS_METIN[new Date().getUTCDate() % KS_METIN.length];
  for (let i = 0; i < uids.length; i += 50) {
    await Promise.all(uids.slice(i, i + 50).map(async uid => {
      if (await db.doc(`bans/${uid}`).get().then(banAktif).catch(() => true)) return;
      await db.collection(`users/${uid}/notifs`).add({ type: "kulissaati", ...(ozel ? { bas: ozel.bas } : {}), text: metin, go: null, ts: FV.serverTimestamp(), read: false }).catch(() => {});
    }));
  }
  logger.info("kulisSaati", { kisi: uids.length });
});

// Tek seferlik: 31 Aralık 2026 20:30, bütün üyelere yılbaşı kutlaması (metni Berk 31 Aralık 00:08'de onayladı). Uzun metin uygulamadaki bildirimde,
// kısası (tel, en fazla 180 karakter) telefonda görünür. Mail gitmez. Yükleme ya da çalışma gecikirse 20:49'a kadar yeniden dener, kaydı tanitim/_yilbasi20261231:
// o varken tekrar gitmez. Durdurmak için config/genel.yilbasi = false. Sonra silinebilir. Test: tests/sunucu/yilbasi.cjs
const YILBASI_BAS = "Mutlu yıllar! Kulis'te yeni bir sayfa açılıyor 🎭";
const YILBASI_TEL = "Bir yıl daha geride kalıyor. Kimi güldü, kimi sustu, kimi anlatamadıklarını içinde biriktirdi. 2027 hepimize iyi gelsin ❤️ Gece 12'den sonra uğra, perde açılıyor.";
const YILBASI_METIN = "Bir yıl daha geride kalıyor. Kimi güldü, kimi sustu, kimi anlatamadıklarını içinde biriktirdi...\n\nBelki bu yıl aradığını bulamadın, belki de hiç beklemediğin güzelliklerle karşılaştın.\n\nYeni yılda daha çok tanışmak, daha çok gülmek ve daha güzel hikâyeler biriktirmek dileğiyle...\n\n2027 hepimize iyi gelsin! ❤️\n\nHerkesin bir kulisi var. Gece 12'den sonra uğra, perde açılıyor. 🎭";
const YILBASI_AN = process.env.YILBASI_TEST ? Date.now() - 1000 : Date.parse("2026-12-31T20:30:00+03:00");
exports.yilbasiKutlama = onSchedule({ schedule: "30-49 20 31 12 *", timeZone: "Europe/Istanbul", region: "europe-west1", timeoutSeconds: 540, maxInstances: 1 }, async () => {
  if (Date.now() < YILBASI_AN || Date.now() > YILBASI_AN + 20 * 6e4) return;
  if ((await db.doc("config/genel").get().catch(() => null))?.data()?.yilbasi === false) return;
  const kayit = db.doc("tanitim/_yilbasi20261231");
  try { await kayit.create({ ts: Date.now() }); } catch (e) { logger.info("yilbasiKutlama", { zaten: true }); return; }
  const us = await db.collection("users").get();
  let gitti = 0;
  for (let i = 0; i < us.docs.length; i += 25) {
    await Promise.all(us.docs.slice(i, i + 25).map(async u => {
      try {
        const v = u.data();
        if (v.guest || v.askida || v.resmi || await banli(u.id)) return;
        await db.collection(`users/${u.id}/notifs`).add({ type: "duyuru", bas: YILBASI_BAS, text: YILBASI_METIN, tel: YILBASI_TEL, go: null, ts: FV.serverTimestamp(), read: false });
        gitti++;
      } catch (e) { logger.warn("yilbasiKutlama", { uid: u.id, err: String(e && e.message) }); }
    }));
  }
  await kayit.set({ gitti }, { merge: true });
  logger.info("yilbasiKutlama", { gitti });
});
// Android uygulamasında yılbaşı görselini paylaşma sayfası (yilbasi-gorsel.js)
exports.yilbasiGorsel = onRequest({ region: "europe-west1", maxInstances: 3 }, (req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") { res.status(405).end(); return; }
  res.set("Cache-Control", "public, max-age=600").set("X-Content-Type-Options", "nosniff").type("html").send(require("./yilbasi-gorsel.js").SAYFA);
});
// Android uygulamasında "Doğduğun gecenin göğü" görselini paylaşma sayfası (gok-gorsel.js). Veritabanına dokunmaz
exports.gokGorsel = onRequest({ region: "europe-west1", maxInstances: 3 }, (req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") { res.status(405).end(); return; }
  res.set("Cache-Control", "public, max-age=3600").set("Referrer-Policy", "no-referrer").set("X-Content-Type-Options", "nosniff").type("html").send(require("./gok-gorsel.js").SAYFA);
});

// Tek seferlik (29 Aralık 2026 akşamı; metni Berk 19:50'de onayladı): soru 21:00'den önce değişti, o akşamki Kulis Saati bildiriminin yerine gider (KS_ATLA).
// Tam 20:00'de bir kez gider (Berk 19:54); yükleme gecikirse ilk dakikada. Kaydı: tanitim/_soru20261229, o varken tekrar gitmez. 20:45'ten sonra ve başka gün hiç gitmez. Sonra silinebilir.
const SORU_ERKEN = "Soracak olursanız dünkü soruyu yazan arkadaş hâlâ ofiste, biraz da üzüldü. Bugünkü soruyu Hafize teyzeye danıştık. Bir ilişkide asla affetmeyeceğin şey ne?";
exports.soruErken = onSchedule({ schedule: "* 20 29 12 *", timeZone: "Europe/Istanbul", region: "europe-west1", timeoutSeconds: 300, maxInstances: 1 }, async () => {
  if (Date.now() < Date.parse("2026-12-29T20:00:00+03:00") || Date.now() > Date.parse("2026-12-29T20:45:00+03:00")) return;
  const kayit = db.doc("tanitim/_soru20261229");
  try { await kayit.create({ ts: Date.now() }); } catch (e) { logger.info("soruErken", { zaten: true }); return; }
  const t = await db.collectionGroup("push").get();
  const uids = [...new Set(t.docs.map(d => d.ref.parent.parent && d.ref.parent.parent.id).filter(Boolean))];
  let gitti = 0;
  for (let i = 0; i < uids.length; i += 50) {
    await Promise.all(uids.slice(i, i + 50).map(async uid => {
      if (await db.doc(`bans/${uid}`).get().then(banAktif).catch(() => true)) return;
      await db.collection(`users/${uid}/notifs`).add({ type: "kulissaati", bas: "Günün sorusu", text: SORU_ERKEN, go: null, ts: FV.serverTimestamp(), read: false }).then(() => { gitti++; }).catch(() => {});
    }));
  }
  await kayit.set({ gitti }, { merge: true });
  logger.info("soruErken", { gitti });
});

// Astrolog masası (her sabah 10:00): bildirimi açık üyelere "masa açıldı" bildirimi. Ayarlardan "Hatırlatmalar" ile kapanır.
// Cevap bekleyen sorusu olana ya da bugünkü soru hakkını kullanmış olana gitmez. config/genel.astroMasa === false ise hiç gitmez.
const AM_METIN = ["Astrolog masası açıldı ☕ Aklını kurcalayan ne varsa yaz, burcuna ve haritana bakıp sana özel yorumlayalım.", "Günaydın 🌙 Astrolog masası açık. Aşk, iş, aile… Derdini anlat, cevabı sadece sen gör.", "Yıldızlar bugün sana ne diyor? Kulis Astroloğu'na sor, sana özel yorum gelsin.", "Astrolog masası 10:00'da açıldı 🔮 Aşk mı, iş mi, aile mi? Sorunu yaz, haritana bakalım.", "Kimseye soramadığın bir şey mi var? Astrolog masası açık, burcuna ve haritana bakalım."];
exports.astroMasa = onSchedule({ schedule: "0 10 * * *", timeZone: "Europe/Istanbul", region: "europe-west1", timeoutSeconds: 300 }, async () => {
  if ((await db.doc("config/genel").get().catch(() => null))?.data()?.astroMasa === false) return;
  // bugün doğum günü olana 10:00'da sadece kutlama gider (dogum-gunu.js)
  const [dogan, t, bek, yakin] = await Promise.all([
    require("./dogum-gunu.js").bugunDoganlar(db).catch(() => []),
    db.collectionGroup("push").get(),
    db.collection("astro").where("durum", "==", "bekl").limit(2000).get(),
    db.collection("astroGun").where("gun", "==", ackGun()).limit(5000).get()]);
  const atla = new Set([...dogan.map(d => d.uid), ...bek.docs.map(d => d.get("uid")), ...yakin.docs.map(d => d.id)].filter(Boolean));
  const uids = [...new Set(t.docs.map(d => d.ref.parent.parent && d.ref.parent.parent.id).filter(Boolean))].filter(u => !atla.has(u));
  const metin = AM_METIN[new Date().getUTCDate() % AM_METIN.length];
  for (let i = 0; i < uids.length; i += 50) {
    await Promise.all(uids.slice(i, i + 50).map(async uid => {
      if (await db.doc(`bans/${uid}`).get().then(banAktif).catch(() => true)) return;
      await db.collection(`users/${uid}/notifs`).add({ type: "astromasa", text: metin, go: null, ts: FV.serverTimestamp(), read: false }).catch(() => {});
    }));
  }
  logger.info("astroMasa", { kisi: uids.length, atlanan: atla.size });
});

// ---------------- Tanıtım takvimi: Instagram ve puanlama (23 Aralık 2026, düzenli hâli 26 Aralık 2026) ----------------
// Berk: "Sürekli gidecek şekilde düzene sokalım. Tıklayıp takip edenlere tekrar gitmesin."
// Her akşam 18:30. Üye olunan gün = 0 (Türkiye takvimi). Bir akşam kaçarsa ertesi akşam gider, bir kişiye günde en fazla bir tane.
//  Instagram: 1, 3, 5. gün, sonra 7 günde bir. Her seferinde başka bir Reels'in özeti. "Takip et" ya da "Zaten takip ediyorum"a basana gitmez.
//  Puanlama : 2, 4. gün, sonra 7 günde bir. Sadece Android uygulamasını kurana. Mağazaya giden ya da "Puan verdim" diyene gitmez.
//  Seriden (TANITIM_BAS) önce üye olanlar doğrudan haftalık düzenden başlar.
// iPhone uygulaması olana puanlama bildirimi YOK: Apple kendi puan isteğimizi yasaklıyor (5.6.1), orada sadece Apple'ın penceresi çıkar.
// "Kulis duyuruları"nı kapatana ve 30 gündür girmeyene hiç gitmez. Sessiz saatler geçerli.
// Kapatmak için: config/genel.yeniUyeSeri = false. Kim ne aldı: tanitim/{uid} (sadece sunucu): igN/igSon/igR, pN/pSon, takip, puanTik, kapali.
const TANITIM_BAS = +process.env.TANITIM_BAS_TEST || Date.UTC(2026, 11, 22, 21, 0);   // 23 Aralık 2026 00:00 Türkiye
const TANITIM_IG_ILK = "Kısa filmlerimiz Instagram'da. @kulistrsohbet hesabını takip et, yenisi çıkınca gör.";
// En yenisi başta. src/js/h10-akis-reklam.js'teki RK_REELS ile aynı kodlar olmalı (build/derle.mjs kontrol eder).
const TANITIM_REELS = [
  ["DhYbsO4ub7D", "Teyze, gülünce yer kaydıran doktoru üç aydır arıyor. Adam meğer Kulis'teymiş. Videosu Instagram'da."],
  ["DhVxSPiBkyr", "Engellendiği gece sohbeti en başa kadar kaydırıyor. 02:11'e iki kere bak. Videosu Instagram'da."],
  ["DhTQ_fKgKUO", "Saat 02:13. Yazıyor, siliyor, yine yazıyor. En son kime yazıp sildin? Videosu Instagram'da."],
  ["DhQvalEB8E5", "Metroda ağlayana peçeteyi uzatamadı, akşam yazdı. Altına biri “o bendim” dedi. Videosu Instagram'da."],
  ["DhIYZdFRpTu", "Bir hafta her akşam 22.10'da yazıştılar. Yedinci akşam perde isteği geldi. Videosu Instagram'da."],
  ["DhIYTXNxXGc", "Gece 03:04, iki yabancı iki ayrı balkonda. Yıldız kayınca aynı anda yazdılar. Videosu Instagram'da."],
  ["DhIYFX0xl-_", "Her gece aynı şarkıyla uyuyordu. Bir yabancı “söyleme, tahmin edicem” dedi. Videosu Instagram'da."],
  ["Dg-m7B4xZAA", "“Selam”, “iyi sen”, “hmm”, “aynen”… Sohbet ölmeden araya bir oyun giriyor. Videosu Instagram'da."],
  ["Dg-nEUDA9Fm", "Saat 23:58, seri bitti bitecek. Tek bir nokta atıp kurtarıyor. Videosu Instagram'da."],
];
const TANITIM_PUAN = {
  k: ["Kulis'e gelmeye çekinen bir kadın önce mağazadaki puanımıza bakıyor. Bir dakikan varsa sen de puanını bırak 💜",
    "Mağazadaki puanın sayesinde belki biri daha içini döker. Bir dakikan varsa sen de puanını bırak 💜"],
  e: ["Yeni gelen üyeler önce puanımıza bakıyor. Senin dönüşün bizim için çok kıymetli. Bir dakikan varsa puanını bırak.",
    "Bir dakikan varsa mağazaya puanını bırak. Yeni gelenler ona bakıyor, dönüşün bizim için çok kıymetli."],
};
const trGunNo = t => Math.floor((t + 3 * 36e5) / 864e5);
// Bugün bu üyeye ne gitmeli: "ig", "puan" ya da "" (saf fonksiyon)
function tanitimDurum(d, eski) {
  return { igN: d.igN ?? (eski ? 3 : (d.ig1 ? 1 : 0) + (d.ig2 ? 1 : 0)), igSon: d.igSon ?? (eski ? Date.UTC(2026, 11, 25, 6, 0) : Math.max(d.ig1 || 0, d.ig2 || 0)),
    pN: d.pN ?? (eski ? 2 : d.puan ? 1 : 0), pSon: d.pSon ?? (d.puan || 0), takip: !!(d.takip || d.igTik), puanTik: !!d.puanTik };
}
function tanitimSirasi(gun, x, androidUyg, simdi) {
  if (gun < 1) return "";
  const fark = t => t ? trGunNo(simdi) - trGunNo(t) : 1e6;
  if (fark(Math.max(x.igSon, x.pSon)) < 1) return "";                      // bugün zaten bir tane gitti
  const vade = (n, son, gunler) => n < gunler.length ? gun >= gunler[n] && fark(son) >= 2 : fark(son) >= 7;
  const ig = !x.takip && vade(x.igN, x.igSon, [1, 3, 5]), pu = androidUyg && !x.puanTik && vade(x.pN, x.pSon, [2, 4]);
  if (ig && pu) return x.igN < 3 || x.pN < 2 ? (x.igN <= x.pN ? "ig" : "puan") : (x.igSon <= x.pSon ? "ig" : "puan");
  return ig ? "ig" : pu ? "puan" : "";
}
exports.yeniUyeSeri = onSchedule({ schedule: "30 18 * * *", timeZone: "Europe/Istanbul", region: "europe-west1", timeoutSeconds: 540 }, async () => {
  if ((await db.doc("config/genel").get().catch(() => null))?.data()?.yeniUyeSeri === false) return;
  const simdi = +process.env.TANITIM_SIMDI_TEST || Date.now(), gitti = { ig: 0, puan: 0, kapali: 0 };   // test: günleri ileri sarar
  const say1 = (alan, uid) => sayTekil(alan, ozet("tn:" + uid).slice(0, 24));   // paneldeki sayı: kişi başına bir, kimliksiz
  const gz = await gizliSon();
  const bir = async (u, d) => {
    const v = u.data(), c = v.createdAt && v.createdAt.toMillis ? v.createdAt.toMillis() : 0;
    if (!c || v.guest || v.askida || v.resmi) return;
    const sg = gercekSon(u.id, v.lastSeen && v.lastSeen.toMillis ? v.lastSeen.toMillis() : 0, gz);
    if (sg && simdi - sg > 30 * 864e5) return;
    const gun = trGunNo(simdi) - trGunNo(c), x = tanitimDurum(d, c < TANITIM_BAS), ref = db.doc(`tanitim/${u.id}`);
    if (!tanitimSirasi(gun, x, true, simdi)) return;                       // Android'i olsa bile bugün sırası değil: boşuna okuma yok
    const ps = await db.collection(`users/${u.id}/push`).get(), ua = ps.docs.map(p => String(p.get("ua") || "")).filter(a => a.startsWith("kulis-app"));
    const android = ua.some(a => /Android/i.test(a)) && !ua.some(a => /iPhone|iPad|iPod/i.test(a));
    const k = tanitimSirasi(gun, x, android, simdi);
    if (!k || await banli(u.id)) return;
    const st = await settingsOf(u.id);
    if (st.n && st.n.duyuru === false) { if (!d.kapali) { await ref.set({ kapali: simdi }, { merge: true }); await say1("duyKapat", u.id); gitti.kapali++; } return; }
    const kayit = d.kapali ? { kapali: FV.delete() } : {}, n = { type: k, go: null, ts: FV.serverTimestamp(), read: false };
    if (k === "ig") {
      let gor = Array.isArray(d.igR) ? d.igR : [];
      if (x.igN === 0) n.text = TANITIM_IG_ILK;
      else {
        let r = TANITIM_REELS.find(y => !gor.includes(y[0])); if (!r) { gor = gor.slice(-1); r = TANITIM_REELS.find(y => !gor.includes(y[0])); }
        n.text = r[1]; n.r = r[0]; gor = gor.concat(r[0]);
      }
      Object.assign(kayit, { igN: x.igN + 1, igSon: simdi, igR: gor });
    } else { const l = TANITIM_PUAN[v.g === "Kadın" ? "k" : "e"]; n.text = l[x.pN % l.length]; Object.assign(kayit, { pN: x.pN + 1, pSon: simdi }); }
    await ref.set(kayit, { merge: true });                                 // önce işaretle: hata olursa iki kez gitmesin
    await db.collection(`users/${u.id}/notifs`).add(n);
    await say1(k === "ig" ? "igBld" : "puanBld", u.id);
    gitti[k]++;
  };
  let son = null;
  for (;;) {
    let q = db.collection("users").orderBy("createdAt").limit(300); if (son) q = q.startAfter(son);
    const us = await q.get(); if (us.empty) break;
    const ds = await db.getAll(...us.docs.map(u => db.doc(`tanitim/${u.id}`)));
    for (let i = 0; i < us.docs.length; i += 25) await Promise.all(us.docs.slice(i, i + 25).map((u, j) => bir(u, ds[i + j].exists ? ds[i + j].data() : {}).catch(e => logger.warn("yeniUyeSeri", { uid: u.id, err: String(e && e.message) }))));
    son = us.docs[us.docs.length - 1]; if (us.docs.length < 300) break;
  }
  logger.info("yeniUyeSeri", gitti);
});
// Tek seferlik (25 Aralık 2026 Cuma 09:00; Berk 24 Aralık 22:09: "bugün atma, yarın sabah 9'da at"): "Dört kere sildin" Reels'i için seriden önce üye olan herkese bir bildirim.
// Reels 23 Aralık'ta paylaşıldı. Yeni üyeler (TANITIM_BAS sonrası) almaz, onların serisi var.
// Durdurmak için: config/genel.reelsDuyuru = false. Bir kez gidince tanitim/_reels20261224 yazılır, tekrar gitmez. Sonra silinebilir.
const REELS_GUN = process.env.REELS_GUN_TEST || "2026-12-25";
exports.reelsDuyuru = onSchedule({ schedule: "0 9 25 12 *", timeZone: "Europe/Istanbul", region: "europe-west1", timeoutSeconds: 540 }, async () => {
  if (gunId() !== REELS_GUN) return;
  if ((await db.doc("config/genel").get().catch(() => null))?.data()?.reelsDuyuru === false) return;
  try { await db.doc("tanitim/_reels20261224").create({ ts: Date.now() }); } catch (e) { logger.info("reelsDuyuru", { zaten: true }); return; }
  const us = await db.collection("users").where("createdAt", "<", FTS.fromMillis(TANITIM_BAS)).get();
  let gitti = 0;
  for (let i = 0; i < us.docs.length; i += 25) {
    await Promise.all(us.docs.slice(i, i + 25).map(async u => {
      try {
        const v = u.data();
        if (v.guest || v.askida || v.resmi || await banli(u.id)) return;
        await db.collection(`users/${u.id}/notifs`).add({ type: "ig", text: "“Dört kere sildin” yayında. Gece ikide yazıp silenler için. Dokun, Instagram'da izle.", go: null, ts: FV.serverTimestamp(), read: false });
        gitti++;
      } catch (e) { logger.warn("reelsDuyuru", { uid: u.id, err: String(e && e.message) }); }
    }));
  }
  await db.doc("tanitim/_reels20261224").set({ gitti }, { merge: true });
  logger.info("reelsDuyuru", { gitti });
});
// Üye "Takip et"e bastı ya da mağazaya puana gitti (veya "zaten yaptım" dedi): o konuda bir daha bildirim gitmez
exports.tanitimTik = onCallK("tanitimTik", { enforceAppCheck: false, maxInstances: 5 }, async (req) => {
  const uid = req.auth && req.auth.uid;
  if (!uid) throw new HttpsError("unauthenticated", "giris");
  await db.doc(`tanitim/${uid}`).set(req.data && req.data.tur === "puan" ? { puanTik: Date.now() } : { takip: Date.now() }, { merge: true });
  return { ok: true };
});

// Perde hatırlatması (her akşam 20:00):
// - 24 saattir cevaplanmamış perde isteği: karşı tarafa bir kez "perde sırası sende"
// - 3 günden eski, en az 30 mesajlı ama perdesi hiç açılmamış sohbet: iki tarafa bir kez "perdeyi açmaya ne dersiniz?"
exports.perdeHatirlat = onSchedule({ schedule: "0 20 * * *", timeZone: "Europe/Istanbul", region: "europe-west1", timeoutSeconds: 300 }, async () => {
  // süresi dolan Kulis Hikâyeleri: belge silinir, dosya ve "görenler" kaydı hikayeTemizle ile gider
  try { await KARE.temizle(); } catch (e) { logger.warn("hikaye-temizle", String(e && e.message)); } // üye hikâyeleri (kare.js)
  try { const eski = await db.collection("hikayeler").where("bitis", "<", new Date()).limit(100).get(); await Promise.all(eski.docs.map(d => d.ref.delete().catch(() => {}))); } catch (e) { logger.warn("hikaye-temizle", String(e && e.message)); }
  const gun = 864e5, simdi = Date.now();
  const ist = await db.collection("perde").where("status", "==", "istek").limit(500).get();
  for (const d of ist.docs) {
    const x = d.data(), ts = x.ts && x.ts.toMillis ? x.ts.toMillis() : simdi;
    if (simdi - ts < gun || x.hatirlatildi) continue;
    const hedef = (x.members || []).find(m => m !== x.by);
    if (!hedef) continue;
    await db.collection(`users/${hedef}/notifs`).add({ from: x.by, type: "perde", text: "perdeyi açmanı bekliyor. Sıra sende 🎭", go: { chat: x.by }, ts: FV.serverTimestamp(), read: false }).catch(() => {});
    await db.doc(`perdeDurt/${d.id}`).set({ istek: true, ts: FV.serverTimestamp() }, { merge: true });
    await d.ref.update({ hatirlatildi: true }).catch(() => {});
  }
  const ch = await db.collection("chats").where("n", ">=", 30).limit(500).get();
  for (const d of ch.docs) {
    const x = d.data();
    if (x.status !== "open") continue;
    const ac = x.lastAt && x.lastAt.toMillis ? x.lastAt.toMillis() : 0;
    if (!ac || simdi - ac > 7 * gun) continue;            // ölü sohbetlere yazma
    const [p, dr] = await Promise.all([db.doc(`perde/${d.id}`).get(), db.doc(`perdeDurt/${d.id}`).get()]);
    if (p.exists || (dr.exists && dr.data().sohbet)) continue;
    const [a, b] = x.members || [];
    if (!a || !b) continue;
    await Promise.all([
      db.collection(`users/${a}/notifs`).add({ from: b, type: "perde", text: "ile epey konuştunuz. Perdeyi açmaya ne dersin? 🎭", go: { chat: b }, ts: FV.serverTimestamp(), read: false }),
      db.collection(`users/${b}/notifs`).add({ from: a, type: "perde", text: "ile epey konuştunuz. Perdeyi açmaya ne dersin? 🎭", go: { chat: a }, ts: FV.serverTimestamp(), read: false })
    ]).catch(() => {});
    await db.doc(`perdeDurt/${d.id}`).set({ sohbet: true, ts: FV.serverTimestamp() }, { merge: true });
  }
});


// ---------------- Yönetici: App Check durumu ve zorunluluk anahtarı ----------------
// { zorla: true/false } gelirse ayarı değiştirir. Her durumda son 7 günün sayılarını döner.
exports.adminAppCheck = onCall({ enforceAppCheck: false, maxInstances: 2 }, async (req) => {
  const me = req.auth && req.auth.uid;
  if (!me) throw new HttpsError("unauthenticated", "giris");
  if (!(await rolesOf(me)).admin) throw new HttpsError("permission-denied", "yetki");
  const d = req.data || {};
  if (typeof d.zorla === "boolean" && !(await rolesOf(me)).admin) throw new HttpsError("permission-denied", "sahip");  // bot korumasını yöneticiler açıp kapatır
  if (typeof d.zorla === "boolean") { await db.doc("config/appcheck").set({ zorla: d.zorla, by: me, ts: FV.serverTimestamp() }, { merge: true }); ACK = { v: d.zorla, t: Date.now() }; }
  const cfg = await db.doc("config/appcheck").get();
  const gunler = [];
  for (let i = 0; i < 7; i++) gunler.push(new Date(Date.now() + 3 * 3600e3 - i * 864e5).toISOString().slice(0, 10));
  const snaps = await Promise.all(gunler.map(g => db.doc(`istatistik/appcheck_${g}`).get()));
  return { zorla: !!(cfg.exists && cfg.data().zorla === true), gunler: snaps.map((x, i) => ({ g: gunler[i], ok: (x.exists && x.data().ok) || 0, eksik: (x.exists && x.data().eksik) || 0, fn: (x.exists && x.data().eksikFn) || {} })) };
});

// ============ KULİS ASTROLOĞU (13 Aralık 2026) ============
// Üye derdini anlatır (konu: aşk, iş, aile, genel); cevabı yönetim ekibi panelden yazar.
// Soru ve cevap astro/{id} belgesinde durur; sadece soran ve yönetim ekibi okur (kural). Akış'a düşmez.
// Akış: bekl (cevap bekliyor) → cevap (yanıtlandı, bir ek soru hakkı var) → bekl (ek soru) → kapali.
// Sınır: aynı anda en fazla 2 cevap bekleyen soru; günde 1 yeni soru (Türkiye günü, astroGun/{uid}; soru silinse de hak geri gelmez).
// Ek soru her soruda 1 kez ve günlük hakka sayılmaz. Şimdilik herkese açık (sonra Premium).
const ASTRO_KONU = ["ask", "is", "aile", "genel"]; // 14 Aralık 2026: tarot kaldırıldı; eski uygulamadan "tarot" gelirse "genel" sayılır
// Doğum haritası (13 Aralık 2026): soru sorulduğu an doğum tarihinden (varsa saat ve ilden) hesaplanıp soruya yazılır.
// Gezegen konumları astronomy-engine (ücretsiz, açık kaynak) ile; yükselen için saat ve doğum yeri gerekir.
// Türkiye'deki eski yaz saati uygulamaları Europe/Istanbul saat dilimi kayıtlarından alınır. Saat bilinmiyorsa öğlen 12:00 alınır.
const ASTRO_IL = {"Adana":[37.00,35.32],"Adıyaman":[37.76,38.28],"Afyonkarahisar":[38.76,30.54],"Ağrı":[39.72,43.05],"Aksaray":[38.37,34.03],"Amasya":[40.65,35.83],"Ankara":[39.93,32.86],"Antalya":[36.89,30.71],"Ardahan":[41.11,42.70],"Artvin":[41.18,41.82],"Aydın":[37.85,27.85],"Balıkesir":[39.65,27.88],"Bartın":[41.63,32.34],"Batman":[37.88,41.13],"Bayburt":[40.26,40.23],"Bilecik":[40.14,29.98],"Bingöl":[38.88,40.50],"Bitlis":[38.40,42.11],"Bolu":[40.74,31.61],"Burdur":[37.72,30.29],"Bursa":[40.19,29.06],"Çanakkale":[40.15,26.41],"Çankırı":[40.60,33.62],"Çorum":[40.55,34.95],"Denizli":[37.78,29.09],"Diyarbakır":[37.91,40.24],"Düzce":[40.84,31.16],"Edirne":[41.68,26.56],"Elazığ":[38.67,39.22],"Erzincan":[39.75,39.49],"Erzurum":[39.90,41.27],"Eskişehir":[39.78,30.52],"Gaziantep":[37.07,37.38],"Giresun":[40.91,38.39],"Gümüşhane":[40.46,39.48],"Hakkari":[37.58,43.74],"Hatay":[36.20,36.16],"Iğdır":[39.92,44.05],"Isparta":[37.76,30.55],"İstanbul":[41.01,28.98],"İzmir":[38.42,27.14],"Kahramanmaraş":[37.58,36.94],"Karabük":[41.20,32.63],"Karaman":[37.18,33.22],"Kars":[40.60,43.10],"Kastamonu":[41.38,33.78],"Kayseri":[38.73,35.48],"Kırıkkale":[39.85,33.51],"Kırklareli":[41.73,27.22],"Kırşehir":[39.15,34.16],"Kilis":[36.72,37.12],"Kocaeli":[40.77,29.92],"Konya":[37.87,32.48],"Kütahya":[39.42,29.98],"Malatya":[38.35,38.31],"Manisa":[38.61,27.43],"Mardin":[37.31,40.74],"Mersin":[36.81,34.64],"Muğla":[37.22,28.36],"Muş":[38.74,41.49],"Nevşehir":[38.62,34.71],"Niğde":[37.97,34.68],"Ordu":[40.98,37.88],"Osmaniye":[37.07,36.25],"Rize":[41.02,40.52],"Sakarya":[40.78,30.40],"Samsun":[41.29,36.33],"Siirt":[37.93,41.94],"Sinop":[42.03,35.15],"Sivas":[39.75,37.02],"Şanlıurfa":[37.16,38.79],"Şırnak":[37.52,42.46],"Tekirdağ":[40.98,27.51],"Tokat":[40.31,36.55],"Trabzon":[41.00,39.72],"Tunceli":[39.11,39.55],"Uşak":[38.68,29.41],"Van":[38.49,43.38],"Yalova":[40.65,29.27],"Yozgat":[39.82,34.81],"Zonguldak":[41.45,31.79],"KKTC":[35.19,33.36]};
const ASTRO_BURC = ["koc", "boga", "ikizler", "yengec", "aslan", "basak", "terazi", "akrep", "yay", "oglak", "kova", "balik"];
const ASTRO_EL = ["ates", "toprak", "hava", "su"]; // Koç ateş, Boğa toprak, İkizler hava, Yengeç su, ...
const astroBurcu = elon => ASTRO_BURC[Math.floor((((elon % 360) + 360) % 360) / 30)];
// Türkiye yerel saatini (o tarihteki yaz saatiyle) UTC'ye çevir
function astroUtc(y, m, d, sa, dk) {
  let t = Date.UTC(y, m - 1, d, sa, dk);
  const fmt = new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Istanbul", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
  for (let i = 0; i < 3; i++) {
    const p = Object.fromEntries(fmt.formatToParts(new Date(t)).map(x => [x.type, x.value]));
    const yerel = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute);
    t -= yerel - Date.UTC(y, m - 1, d, sa, dk);
  }
  return new Date(t);
}
function astroHarita(b, dg) {
  try {
    if (!b || !b.d || !b.m || !b.y) return null;
    const A = require("astronomy-engine");
    const saatVar = !!(dg && typeof dg.saat === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(dg.saat));
    const [sa, dk] = saatVar ? dg.saat.split(":").map(Number) : [12, 0];
    const t = astroUtc(+b.y, +b.m, +b.d, sa, dk);
    const gl = (body, an) => body === "Sun" ? A.SunPosition(an).elon : body === "Moon" ? A.EclipticGeoMoon(an).lon : A.Ecliptic(A.GeoVector(body, an, true)).elon;
    const h = { saatVar, il: (dg && dg.il) || "", yaklasik: !!(dg && dg.yak) };
    const govde = { gunes: "Sun", merkur: "Mercury", venus: "Venus", mars: "Mars", jupiter: "Jupiter", saturn: "Saturn", uranus: "Uranus", neptun: "Neptune", pluton: "Pluto" };
    for (const [k, body] of Object.entries(govde)) h[k] = astroBurcu(gl(body, t));
    // Ay: saat bilinmiyorsa günün başında ve sonunda bak, burç değiştiyse ikisini de yaz
    if (saatVar) h.ay = astroBurcu(gl("Moon", t));
    else { const a1 = astroBurcu(gl("Moon", astroUtc(+b.y, +b.m, +b.d, 0, 0))), a2 = astroBurcu(gl("Moon", astroUtc(+b.y, +b.m, +b.d, 23, 59))); h.ay = a1; if (a2 !== a1) h.ay2 = a2; }
    // Yükselen: yerel yıldız zamanı + enlem (doğum saati ve ili gerekli)
    const yer = dg && ASTRO_IL[dg.il];
    if (saatVar && yer) {
      const eps = 23.4393 * Math.PI / 180, lst = ((A.SiderealTime(t) + yer[1] / 15) % 24) * 15 * Math.PI / 180, fi = yer[0] * Math.PI / 180;
      const asc = Math.atan2(Math.cos(lst), -(Math.sin(lst) * Math.cos(eps) + Math.tan(fi) * Math.sin(eps))) * 180 / Math.PI;
      h.yukselen = astroBurcu(asc);
    }
    const el = { ates: 0, toprak: 0, hava: 0, su: 0 };
    ["gunes", "ay", "yukselen", "merkur", "venus", "mars", "jupiter", "saturn"].forEach(k => { if (h[k]) el[ASTRO_EL[ASTRO_BURC.indexOf(h[k]) % 4]]++; });
    h.element = el;
    // yaşam yolu sayısı (11, 22, 33 usta sayılar korunur)
    let n = String(b.d) + String(b.m) + String(b.y);
    let s2 = [...n].reduce((a, c) => a + +c, 0);
    while (s2 > 9 && ![11, 22, 33].includes(s2)) s2 = [...String(s2)].reduce((a, c) => a + +c, 0);
    h.yasamYolu = s2;
    // Çin burcu (Çin yeni yılı Ocak sonu-Şubat ortası; 4 Şubat'tan önce doğanlar bir önceki yıl sayılır, yaklaşık)
    const cy = (+b.m < 2 || (+b.m === 2 && +b.d < 4)) ? +b.y - 1 : +b.y;
    h.cin = ["Fare", "Öküz", "Kaplan", "Tavşan", "Ejderha", "Yılan", "At", "Keçi", "Maymun", "Horoz", "Köpek", "Domuz"][(((cy - 1900) % 12) + 12) % 12];
    // soru sorulduğu günün gökyüzü
    const simdi = new Date();
    h.bugunAy = astroBurcu(gl("Moon", simdi));
    h.bugunGunes = astroBurcu(gl("Sun", simdi));
    return h;
  } catch (e) { logger.warn("astroHarita", { err: String(e && e.message) }); return null; }
}
const astroMetin = (v, en, boy) => {
  const t = String(v || "").replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, " ").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
  if (t.length < en || t.length > boy) throw new HttpsError("invalid-argument", "uzunluk");
  return t;
};
async function astroKelime(t) {
  const mod = await db.doc("config/moderation").get().catch(() => null);
  const re = mod && mod.exists ? mod.data().re : "";
  if (re && new RegExp(re, "s").test(t.toLocaleLowerCase("tr"))) throw new HttpsError("permission-denied", "kelime");
}
// (20 Aralık 2026) Kulis Astroloğu arşivi: soru, ek soru ve cevaplar astroArsiv/{id} belgesine de yazılır.
// Üye sorusunu ya da hesabını silse de 2 yıl saklanır (Kullanım Koşulları md. 14, KVKK saklama süresi);
// olası şikâyet ve hukuki taleplerde kanıt. İstemci yazamaz; sadece yönetici okur. Süresi dolanlar cevap yazılırken ara ara silinir.
const ASTRO_ARSIV_GUN = 730;
const astroArsivRef = id => db.doc(`astroArsiv/${id}`);
const astroArsivDel = () => FTS.fromMillis(Date.now() + ASTRO_ARSIV_GUN * 864e5);
function astroArsivVeri(d) { const x = Object.assign({}, d); delete x.bakan; delete x.okundu; return x; }
exports.astroSor = onCallK("astroSor", { enforceAppCheck: false, maxInstances: 5 }, async (req) => {
  const a = req.auth;
  if (!a || !a.token.email_verified) throw new HttpsError("unauthenticated", "giris");
  if (await banli(a.uid)) throw new HttpsError("permission-denied", "ban");
  let konu = String((req.data && req.data.konu) || "");
  if (konu === "tarot") konu = "genel";
  if (!ASTRO_KONU.includes(konu)) throw new HttpsError("invalid-argument", "konu");
  const metin = astroMetin(req.data && req.data.metin, 15, 1500);
  await astroKelime(metin);
  const [u, p, dgD, eski] = await Promise.all([db.doc(`users/${a.uid}`).get(), db.doc(`users/${a.uid}/private/info`).get(), db.doc(`users/${a.uid}/private/dogum`).get(), db.collection("astro").where("uid", "==", a.uid).limit(60).get()]);
  if (!u.exists) throw new HttpsError("failed-precondition", "profil");
  const simdi = Date.now();
  const l = eski.docs.map(d => d.data());
  if (l.filter(x => x.durum === "bekl").length >= 2) throw new HttpsError("resource-exhausted", "acik");
  const bugun = ackGun(), gunRef = db.doc(`astroGun/${a.uid}`);
  if ((await gunRef.get()).get("gun") === bugun) throw new HttpsError("resource-exhausted", "gunluk");
  const ud = u.data(), b = (p.exists && p.data().b) || null, dg = dgD.exists ? dgD.data() : null;
  let dogum = "", yas = null;
  if (b && b.d && b.m && b.y) {
    dogum = `${b.d}.${b.m}.${b.y}`;
    const n = new Date(), dt = new Date(+b.y, +b.m - 1, +b.d);
    yas = n.getFullYear() - dt.getFullYear() - ((n.getMonth() < dt.getMonth() || (n.getMonth() === dt.getMonth() && n.getDate() < dt.getDate())) ? 1 : 0);
  }
  const ref = db.collection("astro").doc();
  const veri = ({
    uid: a.uid, n: String(ud.n || "Üye").slice(0, 20), s: String(ud.s || ""), g: String(ud.g || ""), dogum, yas,
    konu, metin, ts: FV.serverTimestamp(), durum: "bekl", okundu: true, son: FV.serverTimestamp(),
    saat: dg && dg.saat ? dg.saat : null, il: dg && dg.il ? dg.il : "", harita: astroHarita(b, dg)
  });
  // aynı anda iki istek gelirse ikisi birden geçmesin: günlük hak ve soru tek işlemde yazılır
  await db.runTransaction(async tx => {
    if ((await tx.get(gunRef)).get("gun") === bugun) throw new HttpsError("resource-exhausted", "gunluk");
    tx.set(gunRef, { gun: bugun, ts: FV.serverTimestamp() });
    tx.set(ref, veri);
    tx.set(astroArsivRef(ref.id), Object.assign(astroArsivVeri(veri), { del: astroArsivDel() }));
  });
  logger.info("astroSor", { uid: a.uid, id: ref.id, konu });
  return { id: ref.id };
});
exports.astroEk = onCallK("astroEk", { enforceAppCheck: false, maxInstances: 5 }, async (req) => {
  const a = req.auth;
  if (!a || !a.token.email_verified) throw new HttpsError("unauthenticated", "giris");
  if (await banli(a.uid)) throw new HttpsError("permission-denied", "ban");
  const id = String((req.data && req.data.id) || "");
  if (!/^[A-Za-z0-9]{10,40}$/.test(id)) throw new HttpsError("invalid-argument", "id");
  const metin = astroMetin(req.data && req.data.metin, 5, 600);
  await astroKelime(metin);
  const ref = db.doc(`astro/${id}`);
  await db.runTransaction(async tx => {
    const d = await tx.get(ref);
    if (!d.exists || d.get("uid") !== a.uid) throw new HttpsError("not-found", "yok");
    if (d.get("durum") !== "cevap" || d.get("ek")) throw new HttpsError("failed-precondition", "ek");
    tx.update(ref, { ek: { t: metin, ts: FV.serverTimestamp() }, durum: "bekl", okundu: true, son: FV.serverTimestamp() });
    tx.set(astroArsivRef(id), Object.assign(astroArsivVeri(d.data()), { ek: { t: metin, ts: FV.serverTimestamp() }, durum: "bekl", del: astroArsivDel() }), { merge: true });
  });
  return { ok: true };
});
const ASTRO_BEKLE_MS = 60 * 60e3;
exports.astroCevap = onCallK("astroCevap", { enforceAppCheck: false, maxInstances: 5 }, async (req) => {
  const me = req.auth && req.auth.uid;
  if (!me) throw new HttpsError("unauthenticated", "giris");
  if (!(await rolesOf(me)).mod) throw new HttpsError("permission-denied", "yetki");
  const id = String((req.data && req.data.id) || "");
  if (!/^[A-Za-z0-9]{10,40}$/.test(id)) throw new HttpsError("invalid-argument", "id");
  const metin = astroMetin(req.data && req.data.metin, 5, 3000);
  const ref = db.doc(`astro/${id}`);
  const sonuc = await db.runTransaction(async tx => {
    const d = await tx.get(ref);
    if (!d.exists) throw new HttpsError("not-found", "yok");
    if (d.get("durum") !== "bekl") throw new HttpsError("failed-precondition", "cevaplanmis");
    // (14 Aralık 2026) gelen soru ya da ek soru ilk 1 saat cevaplanamaz; "son" soru/ek sorunun geldiği an
    const son = d.get("son"), sonMs = son && son.toMillis ? son.toMillis() : 0;
    if (Date.now() - sonMs < ASTRO_BEKLE_MS) throw new HttpsError("failed-precondition", "bekleme");
    const ilk = !d.get("cevap");
    const alan = ilk ? "cevap" : "ekCevap";
    tx.update(ref, { [alan]: { t: metin, ts: FV.serverTimestamp(), by: me }, durum: ilk ? "cevap" : "kapali", okundu: false, son: FV.serverTimestamp(), bakan: FV.delete() });
    // arşiv: soru ve önceki yazışma da kopyalanır (arşivden önce sorulmuş sorular için de tam kayıt olsun)
    tx.set(astroArsivRef(id), Object.assign(astroArsivVeri(d.data()), { [alan]: { t: metin, ts: FV.serverTimestamp(), by: me }, durum: ilk ? "cevap" : "kapali", del: astroArsivDel() }), { merge: true });
    tx.delete(db.doc(`astroTaslak/${id}`)); // (19 Aralık 2026) ekibin ortak taslağı cevapla birlikte silinir
    return { uid: d.get("uid"), ilk };
  });
  await db.collection(`users/${sonuc.uid}/notifs`).add({ from: null, type: "astro", text: sonuc.ilk ? "Kulis Astroloğu soruna cevap yazdı 🔮" : "Kulis Astroloğu ek sorunu da yanıtladı 🔮", go: { astro: id }, ts: FV.serverTimestamp(), read: false }).catch(() => {});
  if (Math.random() < 0.05) { // süresi (2 yıl) dolan arşiv kayıtlarını ara ara temizle
    const eski = await db.collection("astroArsiv").where("del", "<", FTS.now()).limit(200).get().catch(() => null);
    if (eski && !eski.empty) { const b = db.batch(); eski.docs.forEach(x => b.delete(x.ref)); await b.commit().catch(() => {}); }
  }
  logger.info("astroCevap", { id, by: me, ilk: sonuc.ilk });
  await DN.kayit("astroCevap", { by: me, he: sonuc.uid, d: [["Ne", sonuc.ilk ? "İlk soru" : "Ek soru"]] });
  await DN.canli("astro", "astroCevap", me);
  return { ok: true };
});

// ---------------- Sohbet serisi (iki kişi arasında) ----------------
// İki taraf da aynı gün (Türkiye saatiyle) birbirine en az bir mesaj yazınca o gün sayılır. Dün de sayıldıysa seri büyür,
// bir gün atlanırsa 1'den başlar. Sohbet belgesinde "seri" alanı: {n, gun, en, g:{uid:son yazdığı gün}, kopan?, kurt?}.
// Sadece sunucu yazar (kurallar istemcinin bu alanı değiştirmesine izin vermez). Seri 3. günden itibaren görünür.
// Tam bir gün kaçırılıp bugün yeniden 1'e düşerse eski sayı "kopan" olarak saklanır: kişi ayda bir "Seriyi kurtar" diyebilir.
const SERI_GOR = 3;
function seriIsle(s0, uid, members, bugun, dun, evvel) {
  const s = Object.assign({ n: 0, gun: "", en: 0 }, s0 || {});
  s.g = {}; for (const u of members) if (s0 && s0.g && s0.g[u]) s.g[u] = s0.g[u];
  if (s.g[uid] === bugun) return null;                 // bu kişi bugün zaten sayıldı
  s.g[uid] = bugun;
  if (members.length === 2 && members.every(u => s.g[u] === bugun) && s.gun !== bugun) {
    if (s.gun === dun) s.n = (s.n || 0) + 1;
    else {
      if ((s.n || 0) >= SERI_GOR && s.gun === evvel) s.kopan = { n: s.n, gun: bugun };
      s.n = 1;
    }
    s.gun = bugun; s.en = Math.max(s.en || 0, s.n);
  }
  if (s.kopan && s.kopan.gun !== bugun) delete s.kopan;
  return s;
}
// kurtarılabilir mi: "a" = dün kaçtı, bugün henüz kimse tamamlamadı; "b" = dün kaçtı, bugün 1'den başladı
function seriKurtarilir(s, bugun, evvel) {
  if (!s) return "";
  if ((s.n || 0) >= SERI_GOR && s.gun === evvel) return "a";
  if (s.kopan && s.kopan.gun === bugun && (s.kopan.n || 0) >= SERI_GOR) return "b";
  return "";
}
exports.sohbetSeri = onDocumentCreated("chats/{cid}/messages/{mid}", async (event) => {
  const m = event.data && event.data.data();
  if (!m || !m.uid || m.mod || m.sil || m.ss || m.kind === "call") return;
  await DN.canli("sohbet", m.oy && m.oy.tip === "davet" ? "oyun" : "mesaj", m.uid); // içerik ve kiminle yazıştığı yazılmaz
  const ms = zamanMs(m.ts) || olayMs(event) || Date.now(), G = 864e5;
  const bugun = trGun(ms), dun = trGun(ms - G), evvel = trGun(ms - 2 * G);
  const ref = db.doc(`chats/${event.params.cid}`);
  await db.runTransaction(async tx => {
    const c = await tx.get(ref);
    if (!c.exists) return;
    const d = c.data();
    if (d.status !== "open" || !Array.isArray(d.members) || !d.members.includes(m.uid)) return;
    const s = seriIsle(d.seri, m.uid, d.members, bugun, dun, evvel);
    if (s) tx.update(ref, { seri: s });
  }).catch(e => logger.warn("sohbetSeri", String(e && e.message)));
});
exports.seriKurtar = onCallK("seriKurtar", { enforceAppCheck: false, maxInstances: 5 }, async (req) => {
  const uid = req.auth && req.auth.uid;
  if (!uid) throw new HttpsError("unauthenticated", "giris");
  const cid = String((req.data || {}).cid || "");
  if (!/^[A-Za-z0-9]{1,128}_[A-Za-z0-9]{1,128}$/.test(cid)) throw new HttpsError("invalid-argument", "sohbet");
  const simdi = Date.now(), G = 864e5, bugun = trGun(simdi), dun = trGun(simdi - G), evvel = trGun(simdi - 2 * G), ay = bugun.slice(0, 7);
  const ref = db.doc(`chats/${cid}`), hak = db.doc(`users/${uid}/meta/seriKurtar`);
  const r = await db.runTransaction(async tx => {
    const c = await tx.get(ref), h = await tx.get(hak);
    if (!c.exists) throw new HttpsError("not-found", "sohbet");
    const d = c.data();
    if (!(d.members || []).includes(uid) || d.status !== "open") throw new HttpsError("permission-denied", "uye");
    if (h.exists && h.data().ay === ay) throw new HttpsError("resource-exhausted", "hak");
    const s = Object.assign({}, d.seri || {});
    const tur = seriKurtarilir(s, bugun, evvel);
    if (!tur) throw new HttpsError("failed-precondition", "kurtarilamaz");
    if (tur === "a") s.gun = dun;
    else { s.n = s.kopan.n + 1; s.gun = bugun; s.en = Math.max(s.en || 0, s.n); }
    delete s.kopan; s.kurt = { by: uid, gun: bugun };
    tx.update(ref, { seri: s });
    tx.set(hak, { ay, cid, ts: FV.serverTimestamp() });
    return { n: tur === "a" ? s.n : s.n, to: (d.members || []).find(x => x !== uid) };
  });
  if (r.to) await db.collection(`users/${r.to}/notifs`).add({ from: uid, type: "seri", text: `serinizi kurtardı 🔥 ${r.n} gün, devam!`, go: { chat: uid }, ts: FV.serverTimestamp(), read: false }).catch(() => {});
  return { n: r.n };
});
// Akşam hatırlatması: dün sayılmış (seri canlı) ama bugün henüz tamamlanmamış, en az 3 günlük serilerde
// bugün yazmamış tarafa tek bildirim. Ayarlardaki "hatırlatmalar" kapalıysa ya da sessiz saatteyse gitmez.
exports.seriHatirlat = onSchedule({ schedule: "10 20 * * *", timeZone: "Europe/Istanbul", region: "europe-west1", timeoutSeconds: 300 }, async () => {
  const simdi = Date.now(), G = 864e5, bugun = trGun(simdi), dun = trGun(simdi - G);
  const ss = await db.collection("chats").where("seri.gun", "==", dun).limit(1000).get();
  let gitti = 0;
  for (const c of ss.docs) {
    const d = c.data(), s = d.seri || {};
    if ((s.n || 0) < SERI_GOR || d.status !== "open" || !Array.isArray(d.members) || d.members.length !== 2) continue;
    for (const u of d.members) {
      if (s.g && s.g[u] === bugun) continue;            // bu taraf bugün yazmış
      const o = d.members.find(x => x !== u);
      try {
        const st = await settingsOf(u);
        if (st.n && st.n.hatirla === false) continue;
        if (inQuiet(st)) continue;
        const od = await db.doc(`users/${o}`).get().catch(() => null);
        const ad = (od && od.exists && od.data().n) || "Sohbet ettiğin kişi";
        const nid = `seri_${c.id}`;
        await db.doc(`users/${u}/notifs/${nid}`).set({ from: o, type: "seri", srv: true, text: `ile ${s.n} günlük seri bu gece bitiyor 🔥 Bir mesaj yazman yeter.`, go: { chat: o }, ts: FV.serverTimestamp(), read: false });
        await sendPush(u, { title: TITLES.seri, body: `${ad} ile ${s.n} günlük seri bu gece bitiyor 🔥`, link: SITE + "?nf=" + encodeURIComponent(nid), tag: nid }, 4 * 3600);
        gitti++;
      } catch (e) { logger.warn("seriHatirlat", String(e && e.message)); }
    }
  }
  logger.info("seriHatirlat", { sohbet: ss.size, gitti });
});

// ---------------- Kaydı yarım kalanlara hatırlatma (16 Aralık 2026) ----------------
// Yarım saatte bir bakar, her kişiye EN FAZLA BİR KEZ mail atar (hatirlatma/{e-posta özeti} kaydı):
//  A) Kodu girip hesabı açılmış ama profilini (takma ad, doğum tarihi, cinsiyet) tamamlamamış olanlar
//  B) Giriş kodu isteyip hiç girmemiş, hesabı hiç açılmamış olanlar
// Kişi işlemden en az 1 saat sonra, en geç 14 gün içinde hatırlatma alır. Ekip, inceleme hesabı ve banlılar atlanır.
// Otomatik mail havuzundan harcar (mailKota "oto"), giriş kodu mailleri için her gün yer kalır. Bir çalışmada en fazla 40 mail.
const HATIRLAT_EN_AZ = process.env.HATIRLAT_TEST_MS ? +process.env.HATIRLAT_TEST_MS : 36e5, HATIRLAT_EN_COK = 14 * 864e5, HATIRLAT_TUR_BASI = 40;
const HATIRLAT_METIN = {
  A: { konu: "Kulis'te yerin hazır, 1 dakikan kaldı", baslik: "Profilin yarım kaldı",
    metin: "Selam, Kulis'e girişini yapmışsın ama profilin yarım kaldı.\nTakma adını seçip birkaç bilgiyi tamamlayınca itirafları okuyabilir, eşleşebilir, sohbet edebilirsin. Gerçek adın hiçbir yerde görünmez.\nE-postanla girersen kaldığın yerden devam eder." },
  B: { konu: "Kulis giriş kodun ulaştı mı?", baslik: "Giriş kodun sende mi?",
    metin: "Selam, Kulis'e katılmak için giriş kodu istemiştin ama giriş yapılmamış.\nKod gelmediyse Spam ya da Gereksiz klasörüne bak. Kodun süresi dolduysa sorun değil, Kulis'i açıp e-postanla yenisini isteyebilirsin. Şifre yok, 30 saniye sürer." }
};
async function hatirlatmaGonder(m, email, tur) {
  const t = HATIRLAT_METIN[tur], link = SITE + "?src=mail-hatirlat" + tur;
  const alt = "Bu maili Kulis'e katılmak için giriş kodu istediğin için aldın. Bu tek seferlik bir hatırlatma, bir daha göndermeyeceğiz.";
  const html = mailHTML(t.baslik, t.metin, "", alt, link, { on: tur === "A" ? "Takma adını seçmen yeter." : "Kod gelmediyse Spam klasörüne bak." });
  // tek seferlik hatırlatma: "bir daha gönderme" linki yerine mailto (bir daha zaten gitmez)
  await posta.postaGonder(m, { to: email, konu: t.konu, tur: "hatirlat-" + tur, kapat: `mailto:${posta.CEVAP}?subject=unsubscribe`, toplu: true,
    html, text: `${t.metin}\n\nKulis'i aç: ${link}\n\n${alt}\n\nKulis · kulistr.com` }, logger);
}
const BUYUK_SAGLAYICI = /@(gmail\.com|googlemail\.com|hotmail\.com|hotmail\.com\.tr|outlook\.com|outlook\.com\.tr|live\.com|msn\.com|icloud\.com|me\.com|yahoo\.com|yandex\.com)$/;
async function hatirlatmaAdaylari(simdi) {
  const ekip = new Set();
  for (const y of ["config/admins", "config/mods"]) { const d = await db.doc(y).get().catch(() => null); ((d && d.exists && d.data().uids) || []).forEach(u => ekip.add(u)); }
  const inc = await db.doc("incelemeGiris/ayar").get().catch(() => null), incMail = inc && inc.exists && String(inc.data().email || "").toLowerCase();
  const atla = e => !e || e === incMail || /@(test\.kulis|example\.com)$/.test(e);
  const aday = new Map();
  // A) hesabı açık, profili yok
  let sayfa;
  do {
    const r = await admin.auth().listUsers(1000, sayfa); sayfa = r.pageToken;
    for (const u of r.users) {
      const c = Date.parse(u.metadata.creationTime), e = String(u.email || "").toLowerCase();
      if (!(simdi - c >= HATIRLAT_EN_AZ && simdi - c <= HATIRLAT_EN_COK) || u.disabled || ekip.has(u.uid) || atla(e)) continue;
      const p = await db.doc(`users/${u.uid}`).get();
      // hesabını silen "yarım kalmış" değildir: giriş kaydı durduğu için 27 Aralık 2026'ya kadar ona da mail gidiyordu
      if (!p.exists && !(await banli(u.uid)) && !(await db.doc(`silinenler/${u.uid}`).get()).exists) aday.set(e, "A");
    }
  } while (sayfa);
  // B) kod istemiş, hiç girmemiş, hesabı yok
  const k = await db.collection("epostaKod").get();
  for (const d of k.docs) {
    const v = d.data(), e = String(v.email || "").toLowerCase(), t = v.ts && v.ts.toMillis ? v.ts.toMillis() : 0;
    if (t && simdi - t > KOD_SAKLA) { await d.ref.delete().catch(() => {}); continue; }   // TTL'den önce kalan eski kayıtlar
    if (atla(e) || aday.has(e) || !t || simdi - t < HATIRLAT_EN_AZ || simdi - t > HATIRLAT_EN_COK || v.exp > simdi) continue;
    // B: adres hiç doğrulanmadı (kod girilmedi). Yanlış yazılmış adres ve spam tuzağı riski yüzünden sadece büyük sağlayıcılar.
    if (!BUYUK_SAGLAYICI.test(e)) continue;
    const var0 = await admin.auth().getUserByEmail(e).catch(() => null);
    if (!var0) aday.set(e, "B");
  }
  return aday;
}
async function hatirlatmaCalistir(kuru) {
  const m = await mailAyari();
  if (!m && !kuru) return { gitti: 0, neden: "mail ayarı yok" };
  const aday = await hatirlatmaAdaylari(Date.now());
  let gitti = 0, atlandi = 0; const tur = { A: 0, B: 0 };
  for (const [email, t] of aday) {
    if (gitti >= HATIRLAT_TUR_BASI) break;
    const ref = db.doc(`hatirlatma/${ozet("hatirlat:" + email).slice(0, 40)}`);
    if ((await ref.get()).exists) { atlandi++; continue; }
    if (kuru) { tur[t]++; gitti++; continue; }
    if (!(await mailKota("oto"))) { logger.warn("hatirlat-kota-doldu"); break; }
    try { await ref.create({ tur: t, ts: FV.serverTimestamp() }); } catch (e) { atlandi++; continue; } // aynı anda iki çalışma olursa ikinci atlar
    try { await hatirlatmaGonder(m, email, t); gitti++; tur[t]++; }
    catch (e) { logger.warn("hatirlat-hata", { hata: String(e.message || e).slice(0, 120) }); }
  }
  logger.info("hatirlat", { kuru: !!kuru, aday: aday.size, gitti, atlandi, A: tur.A, B: tur.B });
  return { aday: aday.size, gitti, atlandi, A: tur.A, B: tur.B };
}
exports.kayitHatirlat = onSchedule({ schedule: "every 30 minutes", timeZone: "Europe/Istanbul", region: "europe-west1", timeoutSeconds: 300 }, async () => {
  if (EMU_FN) return;
  await hatirlatmaCalistir(false);
  const m = await mailAyari();
  if (m && otoAcik(m, "seri")) await hosGeldinCalistir(m).catch(e => logger.warn("hosgeldin-hata", String(e && e.message)));
});

// ---------------- Hoş geldin serisi, geri çağırma, Android maili (20 Aralık 2026) ----------------
// Hepsi "oto" havuzundan harcar (son 24 saatte en fazla 400), toplu akar (1 sn ara), kişi başı bir kez (mailDurum bayrakları).
// Banlıya, doğrulanmamış adrese, ekip/inceleme hesabına, mailleri ya da "haber" maillerini kapatana gitmez.
// Kapatma linki "haber" (Kulis Saati + haber mailleri birlikte kapanır; mesaj/eşleşme mailleri devam eder).
const SERI_TUR_BASI = 40, PLAY_LINK = "https://play.google.com/store/apps/details?id=com.kulistr.app";
const SERI_METIN = {
  hg1: { konu: "Kulis'e hoş geldin", baslik: "Artık sen de kulistesin", on: "Gerçek adın burada hiçbir yerde görünmez.",
    metin: "Burada herkes takma adla yazıyor, gerçek adın hiçbir yerde görünmez.\nİlk itirafını bıraktığında beğeni, yorum ve mesajlar gelmeye başlar. İçinden geçeni birkaç cümleyle yazman yeter, istersen tamamen anonim de yazabilirsin.\nHer akşam 21:00'de Kulis Saati var, akış en kalabalık o saatte." },
  hg1k: { konu: "Kulis'e hoş geldin", baslik: "Artık sen de kulistesin", on: "Burada kimse kim olduğunu bilmez.",
    metin: "Burada herkes takma adla yazıyor. Gerçek adın hiçbir yerde görünmez, fotoğrafın da sen \"Perdeyi aç\" demeden kimseye açılmaz.\nSana gelen mesajlar önce istek olarak düşer. Sen kabul etmeden kimse seninle sohbete başlayamaz, rahatsız eden olursa tek dokunuşla engellersin.\nİlk itirafını bıraktığında akış seninle tanışır. İstersen tamamen anonim de yazabilirsin." },
  hg2: { konu: "İlk itirafın seni bekliyor", baslik: "Henüz bir itiraf bırakmadın", on: "Birkaç cümle yeter.",
    metin: "Kulis'e katılalı birkaç gün oldu ama henüz bir itiraf bırakmadın. Kulis'te beğeni, yorum ve sohbet ilk itirafla başlıyor.\nUzun olmasına gerek yok, birkaç cümle yeter. İstersen tamamen anonim yaz, takma adın bile görünmez." },
  geri1: { konu: "Bir süredir görünmüyorsun", baslik: "Kulis'te yerin duruyor", on: "Hesabın ve sohbetlerin olduğu gibi duruyor.",
    metin: "Kulis'e en son birkaç hafta önce girdin. O zamandan beri akışa yeni itiraflar düştü, Kulis Saati'nde yeni sorular soruldu.\nHesabın, sohbetlerin ve itirafların olduğu gibi duruyor. Bir göz atmak istersen kaldığın yerden devam edebilirsin." },
  geri2: { konu: "Kulis hâlâ burada", baslik: "Bu son hatırlatmamız", on: "Seni rahatsız etmek istemiyoruz.",
    metin: "Bir aydır uğramadın. Seni rahatsız etmek istemiyoruz, bu sana göndereceğimiz son hatırlatma.\nBir gün kimseye söyleyemediğin bir şey olursa Kulis'te yerin hazır." },
  android: { konu: "Kulis artık Google Play'de", baslik: "Kulis'in Android uygulaması çıktı", on: "Hesabın aynı, aynı e-postayla girersin.", buton: "Uygulamayı indir",
    metin: "Kulis'i artık telefonuna uygulama olarak kurabilirsin. Bildirimler daha hızlı geliyor, Kulis tek dokunuşla açılıyor.\nHesabın aynı, uygulamaya aynı e-postayla girersin. Sohbetlerin ve itirafların seni bekliyor." }
};
async function ekipSeti() {
  const ekip = new Set();
  for (const y of ["config/admins", "config/mods"]) { const d = await db.doc(y).get().catch(() => null); ((d && d.exists && d.data().uids) || []).forEach(u => ekip.add(u)); }
  const inc = await db.doc("incelemeGiris/ayar").get().catch(() => null);
  const incMail = inc && inc.exists && String(inc.data().email || "").toLowerCase();
  return { ekip, incMail };
}
// kişiye seri maili: uygunsa gönderir, mailDurum'a bayrak yazar. Dönen: true gitti / false gitmedi / "kota"
// oz: listede olmayan, kişiye özel metin (doğum günü)
async function seriGonder(m, uid, anahtar, metinAnahtari, ek, oz) {
  const { ekip, incMail } = ek;
  if (ekip.has(uid) || await banli(uid)) return false;
  const st = await settingsOf(uid);
  if (st.mail === false || st.mailHaber === false) return false;
  const au = await admin.auth().getUser(uid).catch(() => null);
  if (!au || !au.email || !au.emailVerified || au.disabled) return false;
  const e = au.email.toLowerCase();
  if (e === incMail || /@(test\.kulis|example\.com)$/.test(e)) return false;
  const dref = db.doc(`mailDurum/${uid}`);
  const ok = await db.runTransaction(async tx => { const d = await tx.get(dref); if (d.exists && d.data()[anahtar]) return false; tx.set(dref, { [anahtar]: Date.now() }, { merge: true }); return true; });
  if (!ok) return false;
  if (!(await mailKota("oto"))) { await dref.set({ [anahtar]: FV.delete() }, { merge: true }); return "kota"; }
  const t = oz || SERI_METIN[metinAnahtari];
  try {
    await mailGonder(m, au.email, t.konu, t.metin, kapatLinki(m, uid, "haber"), { etiket: anahtar, baslik: t.baslik, on: t.on, buton: t.buton, toplu: true,
      link: t.link || (t.buton ? PLAY_LINK : null), alt: t.alt || "Bu maili Kulis üyesi olduğun için aldın.", kapatYazi: "Bu tür mailleri bir daha gönderme" });
    return true;
  } catch (er) {
    logger.warn("seri-mail-hata", { anahtar, hata: String(er.message || er).slice(0, 120) });
    if (!er.gecersiz) await dref.set({ [anahtar]: FV.delete() }, { merge: true });   // gitmediyse sonra tekrar denesin
    return false;
  }
}
const itirafVarMi = async uid => {
  const [p1, p2] = await Promise.all([db.collection("posts").where("uid", "==", uid).where("cat", "in", KARE.ITIRAF_CAT).limit(1).get(), db.collection(`users/${uid}/anon`).limit(1).get()]);
  return !p1.empty || !p2.empty;
};
// Hoş geldin: profil açıldıktan 1 saat sonra 1. mail; 3. gün (72-120 saat) hâlâ itiraf yoksa 2. mail
async function hosGeldinCalistir(m) {
  const simdi = Date.now(), ek = await ekipSeti();
  const us = await db.collection("users").where("createdAt", ">=", FTS.fromMillis(simdi - 5 * 864e5)).limit(500).get();
  let gitti = 0;
  for (const u of us.docs) {
    if (gitti >= SERI_TUR_BASI) break;
    const v = u.data(), c = v.createdAt && v.createdAt.toMillis ? v.createdAt.toMillis() : 0;
    if (!c || v.guest || v.askida) continue;
    const yas = simdi - c;
    let r = false;
    if (yas >= 36e5 && yas < 48 * 36e5) r = await seriGonder(m, u.id, "hg1", v.g === "Kadın" ? "hg1k" : "hg1", ek);
    else if (yas >= 72 * 36e5 && yas < 120 * 36e5) {
      const d = (await db.doc(`mailDurum/${u.id}`).get()).data() || {};
      if (d.hg1 && !d.hg2 && !(await itirafVarMi(u.id))) r = await seriGonder(m, u.id, "hg2", "hg2", ek);
    }
    if (r === "kota") break;
    if (r === true) gitti++;
  }
  if (gitti) logger.info("hosgeldin", { gitti });
  return gitti;
}
// Geri çağırma (14 gündür girmeyen, 1 mail; 30 gün sonra hâlâ girmediyse son 1 mail) + Android uygulaması maili (tek seferlik)
async function gunlukSeriCalistir(m) {
  const simdi = Date.now(), G = 864e5, ek = await ekipSeti();
  let geri = 0, android = 0; const gz = await gizliSon();
  const us = await db.collection("users").where("lastSeen", "<=", FTS.fromMillis(simdi - 14 * G)).where("lastSeen", ">=", FTS.fromMillis(simdi - 120 * G)).limit(1000).get();
  for (const u of us.docs) {
    if (geri >= SERI_TUR_BASI) break;
    const d = (await db.doc(`mailDurum/${u.id}`).get()).data() || {}, is = geriKarar(gercekSon(u.id, u.data().lastSeen.toMillis(), gz), d, simdi);
    if (!is || (!gz[u.id] && (await settingsOf(u.id)).songor === false)) continue;   // son görülmesini kapatmış ve gerçek saati bilinmiyor: girmiyor sayma
    if (is === "bastan") await db.doc(`mailDurum/${u.id}`).set({ geri1: FV.delete(), geri2: FV.delete() }, { merge: true });  // geri döndü, sonra yine kayboldu: seri baştan
    const tur = is === "geri2" ? "geri2" : "geri1", r = await seriGonder(m, u.id, tur, tur, ek);
    if (r === "kota") break;
    if (r === true) geri++;
  }
  // Android: telefonundan tarayıcıyla bildirime kayıtlı, uygulamayı kurmamış üye (duyurudaki "android" hedefiyle aynı ölçüt)
  const hepsi = await db.collection("users").select().get();
  for (const u of hepsi.docs) {
    if (android >= SERI_TUR_BASI) break;
    const d = (await db.doc(`mailDurum/${u.id}`).get()).data() || {};
    if (d.android) continue;
    const p = await db.collection(`users/${u.id}/push`).get();
    const ua = p.docs.map(x => String(x.get("ua") || ""));
    if (!ua.some(x => /Android/i.test(x) && !x.startsWith("kulis-app")) || ua.some(x => x.startsWith("kulis-app"))) continue;
    const r = await seriGonder(m, u.id, "android", "android", ek);
    if (r === "kota") break;
    if (r === true) android++;
  }
  logger.info("gunluk-seri", { geri, android });
  return { geri, android };
}
exports.mailGunluk = onSchedule({ schedule: "10 19 * * *", timeZone: "Europe/Istanbul", region: "europe-west1", timeoutSeconds: 540 }, async () => {
  if (EMU_FN) return;
  const m = await mailAyari();
  if (!m || !otoAcik(m, "seri")) return;
  await gunlukSeriCalistir(m);
});

// ---------------- Geri dönen mailler (20 Aralık 2026) ----------------
// Hostinger'ın "teslim edilemedi" mailleri info@kulistr.com'a düşer. Saatte bir info@ kutusu (IMAP) okunur:
//  - teslim edilemedi raporu: kesin hata (5.x.x, adres yok) -> adres ölü; geçici hata (4.x.x ya da kutu dolu 5.2.2) -> 3 kez olunca ölü.
//    Ölü adrese işlem maili (giriş kodu) dışında hiçbir şey gitmez (posta.js adresOlu).
//  - "unsubscribe" konulu mail (List-Unsubscribe mailto): gönderen üyenin bildirim mailleri kapanır.
//  - DMARC raporları (dmarc@ takma adına gelen): "DMARC" klasörüne taşınır.
// İşlenen mailler "Kulis-Otomatik" klasörüne taşınır, info@ gelen kutusu temiz kalır. Şifre yoksa çalışmaz.
exports.geriDonenler = onSchedule({ schedule: "every 60 minutes", timeZone: "Europe/Istanbul", region: "europe-west1", timeoutSeconds: 300 }, async () => {
  if (EMU_FN || !posta.smtpVar()) return;
  const r = await require("./geri-donen.js").calistir({ db, admin, FV, logger, posta });
  logger.info("geri-donen", r);
});

// ---------------- Kulis Destek Ekibi (19 Aralık 2026): asistan + ekibe aktarma, bkz. destek.js ----------------
Object.assign(exports, require("./destek.js")({ db, FV, FTS, admin, onCallK, onDocumentCreated, onDocumentUpdated, HttpsError, logger, sendPush, gunId, banAktif, SITE }));
// iPhone widget'ı: herkese açık toplam sayılar (kişisel bilgi yok)
// Panel > Üyeler: mesaj sayıları ve gerçek fotoğraf denetimi (sadece yönetici)
Object.assign(exports, require("./uye-denetim.js")({ db, FTS, onCallK, HttpsError, logger, rolesOf, fotoOku: (uid, alan) => gercekFotoOku(uid, false, alan), DN, gizliSon }));
Object.assign(exports, require("./donen-uye.js")({ db, FTS, onCallK, HttpsError, logger, rolesOf, gizliSon, rt: fmRt })); // panel: Geri dönenler
Object.assign(exports, require("./itiraf-kat.js")({ db, onCallK, HttpsError, logger, rolesOf }));
Object.assign(exports, KARE.ex);
Object.assign(exports, require("./anonim-yazan.js")({ db, onCallK, HttpsError, rolesOf }));
const PHD = require("./premium-hediye.js")({ db, FV, onCallK, onDocumentDeleted, HttpsError, logger, rolesOf, banAktif, DN });
Object.assign(exports, PHD.ex);
// Kulis Sahne Görevleri (2 Ocak 2027)
Object.assign(exports, require("./sahne-gorev.js")({ db, FV, admin, onCallK, onDocumentCreated, HttpsError, logger, banAktif, rolesOf, itirafMi }).ex);
// Kurucu görevlerinin kapanışı, tek seferlik (2 Ocak 2027)
Object.assign(exports, require("./kurucu-odul.js").kur({ db, FV, admin, onDocumentCreated, logger, gorevHesapla, gorevOdul: PHD.gorevOdul, banAktif, settingsOf, gizliSon, gercekSon, mailAyari, mailKota, mailGonder, kapatLinki, SITE }).ex);
Object.assign(exports, require("./paylasim-takvim.js")({ db, onCallK, HttpsError, logger, rolesOf, kova: () => admin.storage().bucket(BUCKET), metin: { KS_METIN, KS_OZEL, KS_ATLA, AM_METIN } }));
Object.assign(exports, require("./yorum-begeni.js")({ db, FV, logger }));
Object.assign(exports, require("./tepki-veren.js")({ db, onCallK, HttpsError, logger, banAktif }));
Object.assign(exports, require("./astro-taslak.js")({ db, FV, logger })); // astrolog cevap taslağını Gemini yazar
Object.assign(exports, require("./admin-modu.js")({ db, FV, onCallK, HttpsError, logger, rolesOf, banli, fmRt, FM_SOHBET_MAX, DN }));
Object.assign(exports, require("./dogum-gunu.js")({ db, FV, logger, onSchedule, onRequest, banli, mailAyari, otoAcik, seriGonder, ekipSeti }));
Object.assign(exports, require("./widget.js")({ db, FTS, onRequest, logger }));
