// Geri dönen mailleri, mailto ile gelen çıkış isteklerini ve DMARC raporlarını info@kulistr.com kutusundan (IMAP) işler.
// index.js'teki geriDonenler zamanlı görevi saatte bir çağırır. Açıklama orada.
const { ImapFlow } = require("imapflow");

const KLASOR = "Kulis-Otomatik", DMARC_KLASOR = "DMARC";
const smtpSifre = () => process.env.SMTP_SIFRE_B64 ? Buffer.from(process.env.SMTP_SIFRE_B64, "base64").toString("utf8") : (process.env.SMTP_SIFRE || "");

// Teslim raporundan (DSN) alıcıları ve durum kodlarını çıkarır. Dönen: [{ adres, durum }]
function raporOku(kaynak) {
  const metin = String(kaynak);
  const sonuc = [];
  const bloklar = metin.split(/\r?\n\r?\n/);
  for (const b of bloklar) {
    const r = b.match(/Final-Recipient:\s*rfc822;\s*<?([^\s>]+@[^\s>]+)>?/i);
    const d = b.match(/^Status:\s*([245])\.(\d{1,3})\.(\d{1,3})/im);
    const a = b.match(/^Action:\s*(\w+)/im);
    if (r && d && (!a || /failed|delayed/i.test(a[1]))) sonuc.push({ adres: r[1].toLowerCase(), durum: `${d[1]}.${d[2]}.${d[3]}` });
  }
  if (!sonuc.length) {
    // bazı sunucular düz metin yazar: "<adres>: ... 550 5.1.1 ..."
    const m = metin.match(/<([^\s<>@]+@[^\s<>]+)>[^\n]*\n?[^\n]*?\b(5\.\d\.\d|4\.\d\.\d)\b/);
    if (m) sonuc.push({ adres: m[1].toLowerCase(), durum: m[2] });
  }
  return sonuc;
}
// kesin hata mı? 5.x.x evet, ama kutu dolu (5.2.2) ve geçici sayılanlar hayır
const kesinMi = durum => /^5\./.test(durum) && durum !== "5.2.2";

async function calistir({ db, admin, FV, logger, posta }) {
  const sifre = smtpSifre();
  if (!sifre) return { atlandi: "sifre-yok" };
  const c = new ImapFlow({ host: "imap.hostinger.com", port: 993, secure: true, auth: { user: "info@kulistr.com", pass: sifre }, logger: false });
  const say = { rapor: 0, olu: 0, cikis: 0, dmarc: 0 };
  await c.connect();
  try {
    for (const k of [KLASOR, DMARC_KLASOR]) { try { await c.mailboxCreate(k); } catch (e) { /* zaten var */ } }
    const kilit = await c.getMailboxLock("INBOX");
    try {
      const tasinacak = [], dmarcTasi = [];
      for await (const msg of c.fetch({ seen: false, since: new Date(Date.now() - 3 * 864e5) }, { envelope: true, source: true, uid: true }, { uid: true })) {
        const env = msg.envelope || {};
        const kimden = ((env.from && env.from[0] && env.from[0].address) || "").toLowerCase();
        const kime = (env.to || []).map(x => (x.address || "").toLowerCase());
        const konu = String(env.subject || "");
        const kaynak = msg.source ? msg.source.toString("utf8").slice(0, 200000) : "";
        // 1) DMARC raporu
        if (kime.includes("dmarc@kulistr.com") || /^report domain:/i.test(konu) || /dmarc/i.test(konu) && /report/i.test(konu)) { dmarcTasi.push(msg.uid); say.dmarc++; continue; }
        // 2) teslim edilemedi raporu
        if (/mailer-daemon|postmaster/.test(kimden) || /multipart\/report/i.test(kaynak.slice(0, 5000))) {
          const r = raporOku(kaynak);
          for (const { adres, durum } of r) {
            const ref = db.doc(`mailGecersiz/${posta.adresOzet(adres)}`);
            const kesin = kesinMi(durum);
            await ref.set({ ...(kesin ? { sert: true } : { y: FV.increment(1) }), durum, son: Date.now() }, { merge: true });
            if (kesin) say.olu++;
          }
          say.rapor++; tasinacak.push(msg.uid); continue;
        }
        // 3) mailto ile çıkış isteği ("unsubscribe" konulu)
        if (/^\s*unsubscribe\s*$/i.test(konu) && kimden) {
          const u = await admin.auth().getUserByEmail(kimden).catch(() => null);
          if (u) await db.doc(`users/${u.uid}/settings/main`).set({ mail: false, updatedAt: Date.now() }, { merge: true });
          say.cikis++; tasinacak.push(msg.uid); continue;
        }
        // diğer mailler (insanların yazdıkları) olduğu gibi kalır, okunmadı işareti bozulmaz
      }
      if (tasinacak.length) { await c.messageFlagsAdd(tasinacak, ["\\Seen"], { uid: true }); await c.messageMove(tasinacak, KLASOR, { uid: true }); }
      if (dmarcTasi.length) { await c.messageFlagsAdd(dmarcTasi, ["\\Seen"], { uid: true }); await c.messageMove(dmarcTasi, DMARC_KLASOR, { uid: true }); }
    } finally { kilit.release(); }
  } finally { await c.logout().catch(() => {}); }
  return say;
}

module.exports = { calistir, raporOku, kesinMi };
