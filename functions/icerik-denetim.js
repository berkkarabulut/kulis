// İçerik denetimi (24 Aralık 2026). İstek (Berk): "özel konuşmalarda fotolar bizi ilgilendirmez ama pp yapılanları inceleyelim düzenli olarak."
// - Yeni yüklenen gerçek profil fotoğrafı ve kapak bir kez otomatik taranır (Google Cloud Vision, SafeSearch).
// - Çıplaklık ya da şiddet şüphesi varsa fotoğraf, ekip karar verene kadar perdesi açık üyelere de gösterilmez ve Şikâyetler'e düşer.
// - Kendiliğinden silinmez, kimse kendiliğinden banlanmaz: kararı hep ekip verir.
// - ÖZEL SOHBETTE GÖNDERİLEN FOTOĞRAFLARA (m/{uid}/...) BAKILMAZ. Burada sadece r/{uid}/ altındaki profil fotoğrafı ve kapak okunur.
// - MASRAF: Vision ayda ilk 1000 taramada ücretsiz. Sayaç AY_SINIR'a gelince tarama o ay durur, ücretli kademeye asla geçilmez.
// fotoTarama/{uid} = { av, banner: taranan dosyanın yolu, bekle: { av?, banner? } }. Kurallarda tanımlı değil: siteden kimse okuyamaz.
const crypto = require("crypto");
const { onDocumentWritten, onDocumentUpdated } = require("firebase-functions/v2/firestore");
const AY_SINIR = 900, PARTI = 20, K = ["av", "banner"], DERECE = ["UNKNOWN", "VERY_UNLIKELY", "UNLIKELY", "POSSIBLE", "LIKELY", "VERY_LIKELY"];
module.exports = ({ db, FV, admin, logger, BUCKET }) => {
  const EMU = process.env.FUNCTIONS_EMULATOR === "true", ex = {};
  const ay = () => new Date(Date.now() + 3 * 36e5).toISOString().slice(0, 7);
  const uygun = (uid, p) => typeof p === "string" && p.startsWith(`r/${uid}/`) && !p.includes("..");
  // o ayki hakkı önceden düşer: aynı anda gelen taramalar sınırı aşamaz
  const hakAl = () => db.runTransaction(async tx => {
    const r = db.doc("onbellek/fotoTarama_" + ay()), d = await tx.get(r), n = (d.exists && d.get("n")) || 0;
    if (n >= AY_SINIR) return false;
    tx.set(r, { n: n + 1, ts: FV.serverTimestamp() }); return true;
  });
  async function bak(path) {
    if (EMU) { const d = await db.doc("_testFoto/sonuc").get(); if (d.exists && d.get("hata")) throw new Error("test hatası"); return (d.exists && d.data()) || {}; }
    const [buf] = await admin.storage().bucket(BUCKET).file(path).download();
    const { access_token } = await admin.credential.applicationDefault().getAccessToken();
    const y = await fetch("https://vision.googleapis.com/v1/images:annotate", { method: "POST", signal: AbortSignal.timeout(20000),
      headers: { Authorization: "Bearer " + access_token, "Content-Type": "application/json" },
      body: JSON.stringify({ requests: [{ image: { content: buf.toString("base64") }, features: [{ type: "SAFE_SEARCH_DETECTION" }] }] }) });
    const j = await y.json().catch(() => ({})), r = (j.responses || [])[0] || {};
    if (!y.ok || r.error || !r.safeSearchAnnotation) throw new Error(`vision ${y.status} ${String((j.error || r.error || {}).message || "").slice(0, 160)}`);
    return r.safeSearchAnnotation;
  }
  // Sadece güçlü şüphe: "racy" (dekolte, mayo) tek başına sayılmaz, normal fotoğraflar takılmasın
  const supheli = s => { const d = k => DERECE.indexOf(s[k] || "UNKNOWN"); return d("adult") >= 4 ? "Cinsel içerik olabilecek fotoğraf" : d("violence") >= 4 ? "Şiddet içerebilecek fotoğraf" : null; };

  // Döner: "tamam" | "sinir" | "hata"
  async function tara(uid) {
    const [g, t] = await Promise.all([db.doc(`users/${uid}/gizli/foto`).get(), db.doc(`fotoTarama/${uid}`).get()]);
    if (!g.exists) { if (t.exists) await t.ref.delete(); return "tamam"; }
    const once = (t.exists && t.data()) || {}, tr = db.doc(`fotoTarama/${uid}`);
    for (const k of K) {
      const p = g.get(k) || null;
      if (!uygun(uid, p)) { if (once[k]) await tr.set({ [k]: null, bekle: { [k]: FV.delete() } }, { merge: true }); continue; }
      if (once[k] === p) continue;
      if (!(await hakAl())) { logger.warn("fotoTara: ücretsiz aylık sınır doldu, tarama durdu"); return "sinir"; }
      let neden; try { neden = supheli(await bak(p)); } catch (e) { logger.warn("fotoTara", { uid, k, err: String(e && e.message).slice(0, 200) }); return "hata"; }
      // tarama sürerken fotoğraf değiştiyse eski sonuç yazılmaz, yenisinin kendi taraması var
      await db.runTransaction(async tx => {
        const s = await tx.get(g.ref); if (!s.exists || s.get(k) !== p) return;
        tx.set(tr, { [k]: p, bekle: { [k]: neden ? p : FV.delete() }, ts: FV.serverTimestamp() }, { merge: true });
        if (neden) tx.set(db.doc(`reports/foto_${uid}_${crypto.createHash("md5").update(p).digest("hex").slice(0, 12)}`), {
          key: "u:" + uid, target: uid, reason: neden, konu: "Gerçek fotoğrafı", ekip: true, fk: k, fp: p, status: "bekliyor", ts: FV.serverTimestamp(),
          detay: `${k === "av" ? "Profil fotoğrafını" : "Kapağını"} otomatik kontrol şüpheli buldu. Sen karar verene kadar diğer üyeler göremez. Fotoğrafa bakıp karar ver.` });
      });
    }
    return "tamam";
  }
  ex.fotoTara = onDocumentWritten({ document: "users/{uid}/gizli/foto", maxInstances: 3, timeoutSeconds: 90, memory: "256MiB" }, async ev => { await tara(ev.params.uid); });

  // Ekip "sorun yok" ya da "gerekeni yaptım" deyip kapatınca fotoğraf yeniden görünür. Kaldırıldıysa dosya zaten silinir. Yeniden açılırsa yine gizlenir.
  ex.fotoKarar = onDocumentUpdated("reports/{rid}", async ev => {
    const a = ev.data.before.data() || {}, b = ev.data.after.data() || {};
    if (b.ekip !== true || !K.includes(b.fk) || a.status === b.status) return;
    const tr = db.doc(`fotoTarama/${b.target}`), t = await tr.get(); if (!t.exists || t.get(b.fk) !== b.fp) return;
    const acik = b.status === "yoksayildi" || (b.status === "kapandi" && !b.silindi);
    await tr.set({ bekle: { [b.fk]: acik ? FV.delete() : b.fp } }, { merge: true });
  });

  // diğer üyelere gösterilmeyecek alanlar
  async function bekleyen(uid) { const t = await db.doc(`fotoTarama/${uid}`).get(); return (t.exists && t.get("bekle")) || {}; }
  // Kaçanlar ve bu özellikten önce yüklenmiş fotoğraflar: 30 dakikada bir en fazla PARTI üye
  async function kalanlar() {
    try {
      const [g, t] = await Promise.all([db.collectionGroup("gizli").get(), db.collection("fotoTarama").get()]), v = {}; t.docs.forEach(d => { v[d.id] = d.data(); });
      const l = g.docs.filter(d => d.id === "foto").map(d => [d.ref.parent.parent.id, d.data()]).filter(([u, f]) => K.some(k => uygun(u, f[k]) && (v[u] || {})[k] !== f[k]));
      let n = 0; for (const [u] of l.slice(0, PARTI)) { const s = await tara(u); if (s !== "tamam") break; n++; }
      if (l.length) logger.info("fotoTara-kalan", { bekleyen: l.length, taranan: n });
    } catch (e) { logger.warn("fotoTara-kalan", String(e && e.message).slice(0, 200)); }
  }
  const hesapSil = uid => db.doc(`fotoTarama/${uid}`).delete().catch(() => {});
  return { ex, bekleyen, kalanlar, hesapSil };
};
