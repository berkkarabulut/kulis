// Site alarmı (24 Aralık 2026): site bozulunca yöneticinin telefonuna haber gider. O sabah küfür filtresi yüzünden 25 dakika
// kimse itiraf atamadı, hatalar kaydedildi ama kimseye haber gitmedi.
// 1) Üyelerin cihazından gelen hata kayıtları (errors) türüne göre sayılır: aynı tür son 30 dakikada yeterince FARKLI kişide görülürse alarm.
//    Tek kişinin telefonundaki sorun alarm çalmaz. Aynı tür 2 saat içinde ikinci kez çalmaz.
// 2) Yarım saatte bir (mektupAc içinden) site dışarıdan açılmaya çalışılır; iki deneme üst üste olmazsa alarm, düzelince "düzeldi" haberi.
// Bildirimde kimin başına geldiği ve hatanın ham metni yazmaz, ayrıntı panelde Hatalar'da. Sayaç: alarm/{tür} (kurallarda kapalı, sadece sunucu).
const { onDocumentCreated } = require("firebase-functions/v2/firestore");
const PENCERE = 30 * 60e3, SUS = 2 * 36e5;
const TURLER = {
  itiraf: { esik: 2, metin: n => `Son yarım saatte ${n} kişi itiraf gönderemedi. Site itirafları reddediyor olabilir.` },
  mesaj: { esik: 3, metin: n => `Son yarım saatte ${n} kişinin mesajı gitmedi. Sohbette sorun olabilir.` },
  yorum: { esik: 3, metin: n => `Son yarım saatte ${n} kişi yorum yazamadı.` },
  akis: { esik: 3, metin: n => `Son yarım saatte ${n} kişide akış takıldı. Bağlantıda sorun olabilir.` },
  arama: { esik: 4, metin: n => `Son yarım saatte ${n} kişinin araması düştü.` },
  kod: { esik: 5, metin: n => `Son yarım saatte ${n} kişinin ekranında aynı hata çıktı. Son sürümde sorun olabilir.` },
};
// hatanın türü; kod hatasında metin de ayırt eder (aynı hata mı, herkes başka bir şey mi)
function turu(h) {
  const w = String(h.where || ""), m = String(h.msg || "");
  if (w === "itiraf") return ["itiraf", ""];
  if (w === "mesaj") return ["mesaj", ""];
  if (w === "yorum") return ["yorum", ""];
  if (w === "bekci") return ["akis", ""];
  if (w === "arama") return /meşgul|eski/.test(m) ? null : ["arama", ""]; // meşgul ve süresi geçmiş arama arıza değil
  if (w !== "js" && w !== "promise") return null;
  // internet kopması ve tarayıcı eklentisi gürültüsü alarm sayılmaz
  if (/unavailable|network|offline|load failed|failed to fetch|timeout|zaman aşımı|abort|cancel|popup|ResizeObserver|Script error|extension|quota|IndexedDb|database connection/i.test(m)) return null;
  return ["kod", m.replace(/\d+/g, "").slice(0, 80)];
}
module.exports = ({ db, logger, adminBildir, SITE }) => {
  const ozet = s => { let h = 0; for (const c of s) h = (Math.imul(h, 31) + c.charCodeAt(0)) | 0; return (h >>> 0).toString(36); };
  async function hataGeldi(h, simdi = Date.now()) {
    const t = turu(h); if (!t || !h.uid) return null;
    const [tur, ek] = t, ref = db.doc(`alarm/${tur}${ek ? "_" + ozet(ek) : ""}`), T = TURLER[tur];
    const n = await db.runTransaction(async tx => {
      const s = await tx.get(ref), d = s.exists ? s.data() : {}, k = {};
      for (const [u, z] of Object.entries(d.kisi || {})) if (simdi - z < PENCERE) k[u] = z;
      k[h.uid] = simdi;
      const say = Object.keys(k).length, cal = say >= T.esik && simdi - (d.son || 0) > SUS;
      tx.set(ref, { kisi: k, son: cal ? simdi : d.son || 0, ts: simdi });
      return cal ? say : 0;
    });
    if (n) { logger.error("alarm", { tur, kisi: n }); await adminBildir("alarm", T.metin(n)); }
    return n;
  }
  async function dene(getir) {
    const al = async u => { const r = await getir(u, { cache: "no-store", signal: AbortSignal.timeout(8000) }); if (!r.ok) throw new Error("kod " + r.status); return r.text(); };
    const h = await al(SITE + "?nabiz=" + Date.now()), js = (h.match(/(?:src|href)="([^"]*assets\/app\.[^"]+\.js)"/) || [])[1];
    if (!/name="kulis-ver"/.test(h) || !js) throw new Error("sayfa eksik geldi");
    const k = await al(new URL(js, SITE).href); if (k.length < 100000) throw new Error("kod dosyası eksik geldi");
  }
  // site dışarıdan açılıyor mu
  async function nabiz({ getir = fetch, bekle = 15000, simdi = Date.now() } = {}) {
    let hata = null;
    for (let i = 0; i < 2; i++) { try { await dene(getir); hata = null; break; } catch (e) { hata = String(e && e.message || e).slice(0, 80); if (!i) await new Promise(r => setTimeout(r, bekle)); } }
    const ref = db.doc("alarm/site"), s = await ref.get(), d = s.exists ? s.data() : {};
    if (hata) {
      if (!d.kapali || simdi - (d.son || 0) > SUS) { await ref.set({ kapali: d.kapali || simdi, son: simdi, hata }); logger.error("alarm", { tur: "site", hata }); await adminBildir("alarm", `Site açılmıyor (${hata}). Uygulamalar da etkilenir.`); return "kapali"; }
      return "suruyor";
    }
    if (d.kapali) { await ref.set({ kapali: null, son: 0 }); await adminBildir("alarm", `Site yeniden açılıyor. Yaklaşık ${Math.max(1, Math.round((simdi - d.kapali) / 60e3))} dakika kapalı kaldı.`); return "duzeldi"; }
    return "acik";
  }
  return { nabiz, hataGeldi, turu, ex: { alarmHata: onDocumentCreated({ document: "errors/{eid}", maxInstances: 3 }, async ev => { const h = ev.data && ev.data.data(); if (h) await hataGeldi(h).catch(e => logger.warn("alarmHata", { err: String(e && e.message) })); }) } };
};
