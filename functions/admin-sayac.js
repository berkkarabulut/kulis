// Admin karnesi: denetim kaydına düşen her ekip işini yapan kişinin kalıcı sayacına ekler (31 Aralık 2026).
// Denetim kaydı 90 günde silindiği için sayı oradan okunmaz. adminSayac/{uid} = { ay: { "2026-12": { ban, uyari, silinen, sikayet, seb: {sebep: n} } }, top: aynısı, son: [son 8 iş] }
// Aynı kayıt iki kez gelirse bir kez sayılır (denetim/{id}.say). Üye yazamaz ve okuyamaz, kuralı yok (kapalı).
const TUR = { ban: "ban", uyar: "uyari", itirafSil: "silinen", yorumSil: "silinen", mesajSil: "silinen", fotoSil: "silinen", profilSil: "silinen", astroSil: "silinen", hikayeSil: "silinen", sikSonuc: "sikayet" };
const ms = v => v && v.toMillis ? v.toMillis() : typeof v === "number" ? v : Date.now();
const ayi = t => new Date(t + 3 * 36e5).toISOString().slice(0, 7);
const detay = (d, a) => { const x = (d.d || []).find(y => y && y.a === a); return x ? String(x.v || "") : ""; };
async function sayaca(db, ref) {
  return db.runTransaction(async tx => {
    const s = await tx.get(ref); if (!s.exists) return false;
    const d = s.data(), k = TUR[d.k]; if (!k || !d.by || d.say) return false;
    const cr = db.doc(`adminSayac/${d.by}`), c = await tx.get(cr), v = c.exists ? c.data() : {}, t = ms(d.ts), sebep = detay(d, "Sebep").slice(0, 40);
    const ekle = o => { const y = { ...(o || {}) }; y[k] = (y[k] || 0) + 1; if (k === "ban") { y.seb = { ...(y.seb || {}) }; const b = sebep || "Diğer"; y.seb[b] = (y.seb[b] || 0) + 1; } return y; };
    const son = [...(v.son || []), { k: d.k, n: String(d.heN || "").slice(0, 30), s: sebep, x: d.k === "ban" ? detay(d, "Süre") : "", t }].sort((a, b) => b.t - a.t).slice(0, 8), a = ayi(t);
    tx.set(cr, { ay: { ...(v.ay || {}), [a]: ekle((v.ay || {})[a]) }, top: ekle(v.top), son });
    tx.update(ref, { say: true });
    return true;
  });
}
module.exports = { sayaca, ayi, TUR };
