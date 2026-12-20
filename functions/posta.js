// ---------------- Kulis mail göndericisi (20 Aralık 2026) ----------------
// Kulis'ten giden HER mail buradan geçer. Kurallar MAIL-KURALLARI.md dosyasında; burada kod olarak uygulanır,
// kurala uymayan mail gönderilmez (hata verir). Yeni bir mail eklerken mutlaka postaGonder kullan, başka yoldan mail atma.
//
// Yol: Hostinger SMTP (smtp.hostinger.com:465), info@kulistr.com hesabıyla giriş, gönderen "Kulis" <Bildirim@kulistr.com>
// (info@'nun takma adı). Şifre: SMTP_SIFRE ortam değişkeni (GitHub secret -> functions/.env). Şifre yoksa ya da Hostinger
// geçici hata verirse aynı mail Brevo'dan gider (yedek), giriş kodları asla takılmasın.
const nodemailer = require("nodemailer");

const GONDEREN_AD = "Kulis";
const GONDEREN = "Bildirim@kulistr.com";
const CEVAP = "info@kulistr.com";
const SMTP_KULLANICI = "info@kulistr.com";
// Hostinger: kutu başına son 24 saatte 1000 mail. Payı bırakıp 900'de dururuz; otomatik/toplu mailler en fazla 400 harcar.
const TAVAN = 900, OTO_TAVAN = 400;
// İşlem mailleri (kişinin kendi isteğiyle giden: giriş kodu, giriş bağlantısı). Bunlarda abonelikten çıkma linki olmaz.
const ISLEM = new Set(["giris", "giris-kod", "deneme-giris"]);
// Konu satırında spam filtrelerinin sevmediği kelimeler (büyük/küçük harf fark etmez)
const YASAK_KELIME = /\b(bedava|ücretsiz|ucretsiz|kazan(dın|din)?|acele|son şans|son sans|tıkla|tikla|hemen al|indirim|kampanya|para kazan|garanti)\b/i;
// Mailde sadece bu adreslere link verilebilir (kısaltılmış link, başka site yok)
const IZINLI_LINK = /^https:\/\/(kulistr\.com|europe-west1-kulis-1647d\.cloudfunctions\.net|play\.google\.com|kulis-1647d\.firebaseapp\.com)(\/|\?|$)/;

// List-Unsubscribe: https linki varsa tek tıkla çıkış (Gmail/Yahoo istiyor) + mailto; sadece mailto varsa o
function cikisBasliklari(kapat) {
  if (/^mailto:/.test(kapat)) return { "List-Unsubscribe": `<${kapat}>` };
  return { "List-Unsubscribe": `<${kapat}>, <mailto:${CEVAP}?subject=unsubscribe>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" };
}

let tasiyici = null;
// Şifre .env'e base64 yazılır (özel karakterler .env'i bozmasın); testte düz SMTP_SIFRE de olur
const smtpSifre = () => process.env.SMTP_SIFRE_B64 ? Buffer.from(process.env.SMTP_SIFRE_B64, "base64").toString("utf8") : (process.env.SMTP_SIFRE || "");
function smtp() {
  const sifre = smtpSifre();
  if (!sifre) return null;
  if (!tasiyici) {
    tasiyici = nodemailer.createTransport({
      host: process.env.SMTP_TEST_HOST || "smtp.hostinger.com", port: +(process.env.SMTP_TEST_PORT || 465), secure: !process.env.SMTP_TEST_HOST,
      ...(process.env.SMTP_TEST_HOST ? { ignoreTLS: true } : {}),
      auth: { user: SMTP_KULLANICI, pass: sifre },
      pool: true, maxConnections: 2, maxMessages: 50,
      connectionTimeout: 15000, greetingTimeout: 15000, socketTimeout: 30000
    });
  }
  return tasiyici;
}
const smtpVar = () => !!smtpSifre();

// Kural kontrolü: uymayan mail gönderilmez. Dönen değer: temizlenmiş konu.
function kuralKontrol(p) {
  if (!p.to || !/^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/.test(p.to)) throw new Error("kural: alıcı adresi geçersiz");
  if (!p.html || !p.text) throw new Error("kural: her mailin hem HTML hem düz yazı hali olmalı");
  if (!p.tur) throw new Error("kural: mail türü (tur) yazılmalı");
  let konu = String(p.konu || "").replace(/\s+/g, " ").trim();
  if (konu.length < 3) throw new Error("kural: konu boş");
  if (konu.length > 80) konu = konu.slice(0, 79).trim() + "…";
  if (/[!?]{2,}/.test(konu)) konu = konu.replace(/([!?])[!?]+/g, "$1");           // "!!!" yok
  if (/(^|[^\p{L}])\p{Lu}{4,}(?=$|[^\p{L}])/u.test(konu.replace(/KUL[Iİ]S/g, ""))) throw new Error("kural: konuda BÜYÜK HARFLE bağırma yok");
  if (YASAK_KELIME.test(konu)) throw new Error("kural: konuda spam kelimesi var (" + konu.match(YASAK_KELIME)[0] + ")");
  konu = konu.replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, "").replace(/\s+/g, " ").trim();   // konuda emoji yok
  if (konu.length < 3) throw new Error("kural: konu boş");
  const islem = ISLEM.has(p.tur);
  if (!islem && !p.kapat) throw new Error("kural: bildirim/duyuru/hatırlatma maillerinde 'bir daha gönderme' linki şart");
  const linkler = (String(p.html).match(/href="([^"]*)"/g) || []).map(h => h.slice(6, -1)).filter(Boolean);
  if (p.kapat && !/^mailto:info@kulistr\.com/.test(p.kapat) && !IZINLI_LINK.test(p.kapat)) throw new Error("kural: izinsiz kapatma linki");
  for (const l of linkler) if (!IZINLI_LINK.test(l)) throw new Error("kural: izinsiz link " + l.slice(0, 60));
  if (/<img\b/i.test(p.html)) throw new Error("kural: mailde resim yok (sadece yazı)");
  if (Buffer.byteLength(p.html) > 60000) throw new Error("kural: mail çok büyük (Gmail 100 KB'tan sonra keser)");
  return { konu, islem };
}

// Sayaç: son 24 saat değil gün bazında tutulur (Türkiye günü). 900 sınırı Hostinger'ın 1000'inin altında kalır.
function kotaKur(db) {
  const gun = () => new Date(Date.now() + 3 * 36e5).toISOString().slice(0, 10);
  return async function kota(havuz) {
    const ref = db.doc(`mailSayac/${gun()}`);
    return db.runTransaction(async tx => {
      const d = await tx.get(ref), v = d.exists ? d.data() : {};
      const top = v.top || 0, oto = v.oto || 0;
      if (top >= TAVAN) return false;
      if (havuz === "oto" && oto >= OTO_TAVAN) return false;
      tx.set(ref, { top: top + 1, ...(havuz === "oto" ? { oto: oto + 1 } : {}) }, { merge: true });
      return true;
    });
  };
}

const bekle = ms => new Promise(r => setTimeout(r, ms));

async function brevoGonder(m, p, konu) {
  if (!m || !m.key) throw new Error("brevo anahtarı yok");
  const r = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": m.key, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({
      sender: { name: GONDEREN_AD, email: GONDEREN.toLowerCase() }, replyTo: { email: CEVAP }, to: [{ email: p.to }], subject: konu,
      htmlContent: p.html, textContent: p.text,
      ...(p.kapat ? { headers: cikisBasliklari(p.kapat) } : {}),
      tags: [p.tur]
    })
  });
  if (!r.ok) throw new Error("brevo " + r.status + " " + (await r.text()).slice(0, 200));
}

// p: { to, konu, html, text, tur, kapat?, toplu? }  m: config/mail (Brevo yedeği için)
// toplu: true ise gönderimden sonra 1 sn beklenir (toplu gönderim yavaş aksın, Hostinger hesabı kısıtlamasın)
async function postaGonder(m, p, logger) {
  const { konu, islem } = kuralKontrol(p);
  const t = smtp();
  let yol = "hostinger";
  if (t) {
    try {
      await t.sendMail({
        from: { name: GONDEREN_AD, address: GONDEREN },
        // "Sender" başlığı yazılmaz: Outlook "info@ adına Bildirim@" diye gösterir, güven kaybettirir
        replyTo: CEVAP,
        to: p.to,
        subject: konu,
        html: p.html,
        text: p.text,
        messageId: undefined,             // nodemailer kendisi <...@kulistr.com> üretir (gönderen domaini)
        headers: {
          "X-Kulis-Tur": p.tur,
          ...(islem ? { "Auto-Submitted": "auto-generated" } : {
            ...cikisBasliklari(p.kapat),
            "List-Id": `Kulis ${p.tur} <${p.tur}.kulistr.com>`,
            ...(p.toplu ? { "Precedence": "bulk" } : {})
          })
        }
      });
    } catch (e) {
      const kod = e && (e.responseCode || 0);
      // 5xx alıcı hatası (adres yok vb.): Brevo'ya atmanın anlamı yok
      if (kod >= 550 && kod < 560 && /recipient|mailbox|user/i.test(String(e.response || ""))) throw e;
      if (logger) logger.warn("smtp-hata-brevoya", { kod, hata: String(e.message || e).slice(0, 160) });
      yol = "brevo";
      await brevoGonder(m, p, konu);
    }
  } else { yol = "brevo"; await brevoGonder(m, p, konu); }
  if (logger) logger.info("posta", { tur: p.tur, yol });
  if (p.toplu) await bekle(1000);
  return yol;
}

module.exports = { postaGonder, kuralKontrol, kotaKur, smtpVar, GONDEREN, GONDEREN_AD, CEVAP, TAVAN, OTO_TAVAN };
