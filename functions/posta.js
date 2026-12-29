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
// Üyenin giriş kodu dışındaki hiçbir mail son 100'ü harcayamaz; henüz üye olmayan adreslere giden kodlar da ayrıca sınırlıdır (29 Aralık 2026).
const TAVAN = 900, OTO_TAVAN = 400, UYE_PAY = 100, YENI_TAVAN = 450;
// İşlem mailleri (kişinin kendi isteğiyle giden: giriş kodu, giriş bağlantısı). Bunlarda abonelikten çıkma linki olmaz.
const ISLEM = new Set(["giris", "giris-kod", "deneme-giris"]);
// Hesap kararı mailleri (24 Aralık 2026): süresiz kapatılan hesabın sebebi. Kişi başına bir karar için bir kez gider, kapatılacak bir abonelik
// olmadığı için çıkış linki olmaz. İşlem mailinden farkı: Brevo yedeğine kaçmaz, ölü adrese gitmez.
const HESAP = new Set(["ban"]);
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
  if (!islem && !HESAP.has(p.tur) && !p.kapat) throw new Error("kural: bildirim/duyuru/hatırlatma maillerinde 'bir daha gönderme' linki şart");
  const linkler = (String(p.html).match(/href="([^"]*)"/g) || []).map(h => h.slice(6, -1)).filter(Boolean);
  if (p.kapat && !/^mailto:info@kulistr\.com/.test(p.kapat) && !IZINLI_LINK.test(p.kapat)) throw new Error("kural: izinsiz kapatma linki");
  for (const l of linkler) if (!IZINLI_LINK.test(l)) throw new Error("kural: izinsiz link " + l.slice(0, 60));
  if (/<img\b/i.test(p.html)) throw new Error("kural: mailde resim yok (sadece yazı)");
  if (Buffer.byteLength(p.html) > 60000) throw new Error("kural: mail çok büyük (Gmail 100 KB'tan sonra keser)");
  return { konu, islem };
}

// Sayaç Hostinger gibi SON 24 SAATE bakar (gece yarısı sıfırlanmaz): mailSayac/kayan içinde saat saat sayılar tutulur,
// son 24 saatin toplamı 900'ü (otomatikler 400'ü) geçemez. Yönetici paneli için Türkiye günü sayacı (mailSayac/<gün>) da artar.
function kotaKur(db) {
  const gun = () => new Date(Date.now() + 3 * 36e5).toISOString().slice(0, 10);
  return async function kota(havuz) {
    const kRef = db.doc("mailSayac/kayan"), gRef = db.doc(`mailSayac/${gun()}`);
    const saat = Math.floor(Date.now() / 36e5);
    return db.runTransaction(async tx => {
      const [k, g] = await Promise.all([tx.get(kRef), tx.get(gRef)]);
      const s = (k.exists && k.data().s) || {}, yeni = {};
      let top = 0, oto = 0, yn = 0;
      for (const [h, v] of Object.entries(s)) if (+h > saat - 24) { yeni[h] = v; top += v.t || 0; oto += v.o || 0; yn += v.y || 0; }
      if (top >= (havuz === "uye" ? TAVAN : TAVAN - UYE_PAY)) return false;
      if (havuz === "yeni" && yn >= YENI_TAVAN) return false;
      if (havuz === "oto" && oto >= OTO_TAVAN) return false;
      const b = yeni[saat] || { t: 0, o: 0, y: 0 };
      yeni[saat] = { t: (b.t || 0) + 1, o: (b.o || 0) + (havuz === "oto" ? 1 : 0), y: (b.y || 0) + (havuz === "yeni" ? 1 : 0) };
      tx.set(kRef, { s: yeni, son24: top + 1, son24oto: oto + (havuz === "oto" ? 1 : 0) });
      const gv = g.exists ? g.data() : {};
      tx.set(gRef, { top: (gv.top || 0) + 1, ...(havuz === "oto" ? { oto: (gv.oto || 0) + 1 } : {}) }, { merge: true });
      return true;
    });
  };
}

const bekle = ms => new Promise(r => setTimeout(r, ms));
const crypto = require("crypto");
const adresOzet = e => crypto.createHash("sha256").update("posta:" + String(e).trim().toLowerCase()).digest("hex").slice(0, 40);
let DB = null;
function kur(db) { DB = db; }
// Geri dönen (bounce) adres: kesin hata (adres yok) bir kez, geçici hata üst üste 3 kez -> o adrese işlem maili dışında hiçbir şey gitmez
async function adresOlu(email) {
  if (!DB) return false;
  const d = await DB.doc(`mailGecersiz/${adresOzet(email)}`).get().catch(() => null);
  if (!d || !d.exists) return false;
  const v = d.data();
  return v.sert === true || (v.y || 0) >= 3;
}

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
  if (!islem && await adresOlu(p.to)) { const e = new Error("gecersiz-adres"); e.gecersiz = true; throw e; }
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
          ...(islem || HESAP.has(p.tur) ? { "Auto-Submitted": "auto-generated" } : {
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
      // Brevo yedeği SADECE işlem maillerinde (giriş kodu/bağlantısı). Toplu/bildirim maili Hostinger reddederse durur, Brevo'ya kaçmaz.
      if (!islem) { if (logger) logger.error("smtp-hata-durdu", { tur: p.tur, kod, hata: String(e.message || e).slice(0, 160) }); throw e; }
      if (logger) logger.warn("smtp-hata-brevoya", { kod, hata: String(e.message || e).slice(0, 160) });
      yol = "brevo";
      await brevoGonder(m, p, konu);
    }
  } else { yol = "brevo"; await brevoGonder(m, p, konu); }
  if (logger) logger.info("posta", { tur: p.tur, yol });
  if (p.toplu) await bekle(1000);
  return yol;
}

// ---------------- Ortak şablon (bütün mailler) ----------------
// Koyu Kulis tasarımı. Koyu renkler Gmail/Outlook'ta ters dönmesin diye color-scheme + bgcolor; buton Outlook'ta da düzgün
// (tablo hücresi); gelen kutusu önizleme satırı (on); kapatma linki parmakla basılacak büyüklükte, ayrı satırda.
const kac = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
function buton(link, yazi) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" bgcolor="#FF8A65" style="background:#FF8A65;border-radius:14px">
<a href="${link}" style="display:inline-block;padding:15px 30px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:18px;font-weight:bold;color:#1A0E0A;text-decoration:none;border-radius:14px">${kac(yazi)}</a></td></tr></table>`;
}
function kalip(o) {
  const on = kac(o.on || "");
  return `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark"><meta name="supported-color-schemes" content="dark"><meta name="format-detection" content="telephone=no,date=no,address=no,email=no">
<title>Kulis</title><style>:root{color-scheme:dark;supported-color-schemes:dark}a[x-apple-data-detectors]{color:inherit!important;text-decoration:none!important}</style></head>
<body style="margin:0;padding:0;background:#0B1220" bgcolor="#0B1220">
<div style="display:none;max-height:0;max-width:0;overflow:hidden;opacity:0;font-size:1px;line-height:1px;color:#0B1220">${on}${"&#847;&zwnj;&nbsp;".repeat(40)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#0B1220" style="background:#0B1220"><tr><td align="center" style="padding:32px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#141B2D" style="max-width:480px;background:#141B2D;border-radius:20px"><tr><td style="padding:32px 28px;color:#F4EEE6;font-family:Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
<tr><td style="font-family:Georgia,'Times New Roman',serif;font-style:italic;font-size:30px;line-height:34px;color:#F4EEE6;padding-bottom:18px">Kulis<span style="color:#FF8A65">.</span></td></tr>
${o.govde}
<tr><td style="font-size:13px;line-height:1.55;color:#9AA0AC;padding-top:28px;border-top:1px solid #232C42">${kac(o.alt || "")}${o.kapat ? `<br><a href="${o.kapat}" style="display:inline-block;padding:12px 0;color:#C9C3BA;text-decoration:underline">${kac(o.kapatYazi || "Bu mailleri bir daha gönderme")}</a>` : ""}<br><span style="color:#6E7486">Kulis · <a href="https://kulistr.com/" style="color:#6E7486;text-decoration:none">kulistr.com</a></span></td></tr>
</table></td></tr></table></td></tr></table></body></html>`;
}
const satir = (html, stil) => `<tr><td style="${stil || ""}">${html}</td></tr>`;
const baslikSatir = t => satir(kac(t), "font-size:21px;font-weight:bold;line-height:1.35;color:#F4EEE6;padding-bottom:12px");
const metinSatir = t => satir(kac(t).replace(/\n/g, "<br><br>"), "font-size:16px;line-height:1.6;color:#C9C3BA;padding-bottom:26px");

// Süresiz kapatılan hesabın sebebi (24 Aralık 2026). Konu ve önizleme sade, sebep mailin içinde. Cevap info@'ya düşer.
function banMaili(sebep, aciklama) {
  // Panelin hazır metni "Merhaba," ile başlar ve imzasını içinde taşır (27 Aralık 2026); eski kayıtlarda sadece kısa açıklama vardır.
  const g = String(aciklama || "").replace(/\s*Kulis Destek Ekibi\.?\s*$/, "").trim();
  const metin = `${/^Merhaba/.test(g) ? `${g}\nSebebi: ${sebep}` : `Merhaba, hesabınızı Topluluk Kuralları'na uymadığı için kapattık.\nSebebi: ${sebep}\nAçıklama: ${g}`}\nBir yanlışlık olduğunu düşünüyorsanız bu maili yanıtlayın, kararı yeniden inceleyelim.\nKulis Destek Ekibi`;
  const alt = "Bu maili hesabınızla ilgili bir karar verildiği için gönderdik.", link = "https://kulistr.com/kurallar.html";
  return {
    konu: "Kulis hesabınız hakkında", tur: "ban",
    html: kalip({ on: "Hesabınızla ilgili bir bilgi var.", govde: baslikSatir("Hesabınız kapatıldı") + metinSatir(metin.replace(/\n+/g, "\n")) + satir(buton(link, "Kuralları oku"), "padding-bottom:4px"), alt }),
    text: `Hesabınız kapatıldı\n\n${metin.replace(/\n+/g, "\n\n")}\n\nKuralları oku: ${link}\n\n${alt}\n\nKulis · kulistr.com`
  };
}

module.exports = { banMaili, kalip, buton, kac, satir, baslikSatir, metinSatir, kur, adresOzet, postaGonder, kuralKontrol, kotaKur, smtpVar, GONDEREN, GONDEREN_AD, CEVAP, TAVAN, OTO_TAVAN };
