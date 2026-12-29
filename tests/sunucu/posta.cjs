// Mail kuralları ve gönderici testi (20 Aralık 2026). Çalıştır: node tests/sunucu/posta.cjs
// Sahte bir SMTP sunucusu açar; Hostinger yolu, Brevo yedeği ve kural kontrolleri denenir.
// Gereken paketler: smtp-server, mailparser (NODE_PATH ile verilebilir)
const assert = require("assert");
const { SMTPServer } = require("smtp-server");
const { simpleParser } = require("mailparser");
const path = require("path");

let gelen = [], reddet = false;
const sunucu = new SMTPServer({
  authOptional: true, disabledCommands: ["STARTTLS"],
  onAuth(a, s, cb) { cb(null, { user: a.username }); },
  onRcptTo(a, s, cb) { if (reddet) { const e = new Error("geçici hata"); e.responseCode = 451; return cb(e); } cb(); },
  onData(stream, s, cb) { simpleParser(stream).then(m => { gelen.push({ m, kim: s.user, zarf: s.envelope }); cb(); }).catch(cb); }
});
const brevo = [];
global.fetch = async (u, o) => { if (String(u).includes("api.brevo.com")) { brevo.push(JSON.parse(o.body)); return { ok: true, status: 201, text: async () => "" }; } throw new Error("beklenmeyen fetch " + u); };

const kapat = "https://europe-west1-kulis-1647d.cloudfunctions.net/mailKapat?u=abc&t=def";
const html = t => `<p>${t}</p><a href="https://kulistr.com/?src=mail">Kulis'i aç</a><a href="${kapat}">Bu mailleri bir daha gönderme</a>`;
const m = { key: "brevo-test" };
const log = { info() {}, warn() {} };

sunucu.listen(2525, "127.0.0.1", async () => {
  let hata = 0;
  const dene = async (ad, fn) => { try { await fn(); console.log("✓", ad); } catch (e) { hata++; console.log("✗", ad, "→", e.message); } };
  try {
    // 1) Şifre yok: Brevo'dan gider, gönderen yine Bildirim@kulistr.com
    delete process.env.SMTP_SIFRE;
    let P = require(path.join(__dirname, "../../functions/posta.js"));
    await dene("şifre yokken Brevo yedeği", async () => {
      assert.equal(await P.postaGonder(m, { to: "a@gmail.com", konu: "Kulis'te sana yeni bir mesaj geldi", tur: "mesaj", kapat, html: html("x"), text: "x" }, log), "brevo");
      const b = brevo.pop();
      assert.equal(b.sender.email, "bildirim@kulistr.com"); assert.equal(b.sender.name, "Kulis"); assert.equal(b.replyTo.email, "info@kulistr.com");
      assert.ok(b.textContent && b.htmlContent); assert.match(b.headers["List-Unsubscribe"], /mailKapat/); assert.equal(b.headers["List-Unsubscribe-Post"], "List-Unsubscribe=One-Click");
    });

    // 2) Şifre var: Hostinger (sahte sunucu)
    delete require.cache[require.resolve(path.join(__dirname, "../../functions/posta.js"))];
    Object.assign(process.env, { SMTP_SIFRE: "test", SMTP_TEST_HOST: "127.0.0.1", SMTP_TEST_PORT: "2525" });
    P = require(path.join(__dirname, "../../functions/posta.js"));
    await dene("bildirim maili Hostinger'dan, bütün başlıklar tam", async () => {
      assert.equal(await P.postaGonder(m, { to: "a@gmail.com", konu: "Kulis'te sana yeni bir mesaj geldi", tur: "mesaj", kapat, html: html("x"), text: "düz yazı" }, log), "hostinger");
      const g = gelen.pop(), h = g.m.headers;
      assert.equal(g.kim, "info@kulistr.com");
      assert.equal(g.m.from.value[0].address, "Bildirim@kulistr.com"); assert.equal(g.m.from.value[0].name, "Kulis");
      assert.equal(g.m.replyTo.value[0].address, "info@kulistr.com");
      assert.ok(g.m.html && g.m.text.includes("düz yazı"));
      const satir = k => (g.m.headerLines.find(l => l.key === k) || {}).line || "";
      assert.match(satir("list-unsubscribe"), /mailKapat/); assert.match(satir("list-unsubscribe"), /mailto:info@kulistr\.com/);
      assert.match(satir("list-unsubscribe-post"), /List-Unsubscribe=One-Click/);
      assert.match(g.m.messageId, /@kulistr\.com>?$/i);
      assert.equal(h.get("x-kulis-tur"), "mesaj");
      assert.ok(!h.get("sender"), "Sender başlığı olmamalı (Outlook 'adına' yazar)");
      assert.ok(!h.get("precedence"), "tekil bildirimde Precedence olmaz");
    });
    await dene("giriş kodu: çıkış linki yok, Auto-Submitted var", async () => {
      await P.postaGonder(m, { to: "b@hotmail.com", konu: "Kulis giriş kodun: 123456", tur: "giris-kod", html: "<p>kod</p>", text: "kod" }, log);
      const g = gelen.pop(), h = g.m.headers;
      assert.ok(!g.m.headerLines.some(l => l.key === "list-unsubscribe")); assert.equal(h.get("auto-submitted"), "auto-generated");
    });
    await dene("toplu mail: Precedence bulk + 1 sn ara", async () => {
      const t0 = Date.now();
      await P.postaGonder(m, { to: "c@outlook.com", konu: "Bu akşam 21:00'de Kulis Saati", tur: "ks", kapat, toplu: true, html: html("y"), text: "y" }, log);
      assert.ok(Date.now() - t0 >= 1000); assert.equal(gelen.pop().m.headers.get("precedence"), "bulk");
    });
    await dene("tek seferlik hatırlatma: mailto ile çıkış", async () => {
      await P.postaGonder(m, { to: "d@gmail.com", konu: "Kulis giriş kodun ulaştı mı?", tur: "hatirlat-B", kapat: "mailto:info@kulistr.com?subject=unsubscribe", html: "<p>z</p>", text: "z" }, log);
      const g = gelen.pop(); assert.ok(!g.m.headerLines.some(l => l.key === "list-unsubscribe-post")); assert.ok(g.m.headerLines.some(l => l.key === "list-unsubscribe"));
    });
    await dene("Hostinger hata verirse BİLDİRİM maili Brevo'ya kaçmaz, durur", async () => {
      reddet = true; const once = brevo.length;
      await assert.rejects(P.postaGonder(m, { to: "f@gmail.com", konu: "Kulis'te yeni bildirimin var", tur: "mesaj", kapat, html: html("x"), text: "x" }, log));
      reddet = false; assert.equal(brevo.length, once);
    });
    await dene("ölü adrese (geri dönmüş) bildirim gitmez ama giriş kodu gider", async () => {
      const bellek = {};
      P.kur({ doc: y => ({ get: async () => ({ exists: !!bellek[y], data: () => bellek[y] }) }) });
      bellek["mailGecersiz/" + P.adresOzet("olu@gmail.com")] = { sert: true };
      await assert.rejects(P.postaGonder(m, { to: "olu@gmail.com", konu: "Kulis'te yeni bildirimin var", tur: "mesaj", kapat, html: html("x"), text: "x" }, log), /gecersiz/);
      await P.postaGonder(m, { to: "olu@gmail.com", konu: "Kulis giriş kodun: 111222", tur: "giris-kod", html: "<p>k</p>", text: "k" }, log);
      assert.equal(gelen.pop().m.subject, "Kulis giriş kodun: 111222");
      bellek["mailGecersiz/" + P.adresOzet("yumusak@gmail.com")] = { y: 2 };
      await P.postaGonder(m, { to: "yumusak@gmail.com", konu: "Kulis'te yeni bildirimin var", tur: "mesaj", kapat, html: html("x"), text: "x" }, log);
      gelen.pop(); P.kur(null);
    });
    await dene("son 24 saat sayacı: 900'de durur, gece yarısı sıfırlanmaz", async () => {
      const bellek = {}, sa = Math.floor(Date.now() / 36e5);
      const db = { doc: y => ({ y }), runTransaction: async fn => fn({ get: async r => ({ exists: !!bellek[r.y], data: () => bellek[r.y] }), set: (r, v, o) => { bellek[r.y] = o && o.merge ? { ...(bellek[r.y] || {}), ...v } : v; } }) };
      bellek["mailSayac/kayan"] = { s: { [sa - 23]: { t: 799, o: 10 }, [sa - 30]: { t: 500, o: 0 } } };
      const kota = P.kotaKur(db);
      assert.equal(await kota("islem"), true);
      assert.equal(await kota("islem"), false, "son 100 üyenin giriş kodu için ayrılır");
      assert.equal(await kota("yeni"), false); assert.equal(await kota("uye"), true, "üyenin giriş kodu ayrılan paydan gider");
      bellek["mailSayac/kayan"] = { s: { [sa - 2]: { t: 899, o: 0 } } };
      assert.equal(await kota("uye"), true); assert.equal(await kota("uye"), false, "900'de herkes durur");
      bellek["mailSayac/kayan"] = { s: { [sa - 2]: { t: 460, o: 0, y: 449 } } };
      assert.equal(await kota("yeni"), true); assert.equal(await kota("yeni"), false, "üye olmayanın payı dolar"); assert.equal(await kota("uye"), true); assert.equal(await kota("islem"), true);
      assert.ok(!bellek["mailSayac/kayan"].s[sa - 30], "24 saatten eski saat silinir");
      bellek["mailSayac/kayan"] = { s: { [sa - 2]: { t: 100, o: 400 } } };
      assert.equal(await kota("oto"), false); assert.equal(await kota("islem"), true);
    });
    await dene("ortak şablon: önizleme satırı, koyu mod, resim yok, kurallara uyuyor", async () => {
      const h = P.kalip({ on: "Ayrıntısı Kulis'te", govde: P.baslikSatir("Başlık") + P.metinSatir("a\nb") + P.satir(P.buton("https://kulistr.com/?src=mail", "Kulis'i aç")), alt: "alt", kapat });
      assert.match(h, /color-scheme/); assert.match(h, /bgcolor="#0B1220"/); assert.match(h, /Ayrıntısı Kulis/); assert.ok(!/undefined/.test(h)); assert.ok(!/<img/i.test(h));
      assert.ok(!/düğme/i.test(h));
      P.kuralKontrol({ to: "a@gmail.com", konu: "Kulis'e hoş geldin", tur: "hg1", kapat, html: h, text: "x" });
    });
    await dene("teslim raporu okunur (kesin / geçici)", async () => {
      const G = require(path.join(__dirname, "../../functions/geri-donen.js"));
      const r = G.raporOku("Content-Type: multipart/report\r\n\r\nReporting-MTA: dns; mx\r\n\r\nFinal-Recipient: rfc822; Yok@Gmail.com\r\nAction: failed\r\nStatus: 5.1.1\r\n\r\nFinal-Recipient: rfc822; dolu@hotmail.com\r\nAction: failed\r\nStatus: 5.2.2\r\n");
      assert.deepEqual(r, [{ adres: "yok@gmail.com", durum: "5.1.1" }, { adres: "dolu@hotmail.com", durum: "5.2.2" }]);
      assert.equal(G.kesinMi("5.1.1"), true); assert.equal(G.kesinMi("5.2.2"), false); assert.equal(G.kesinMi("4.4.1"), false);
    });
    await dene("Hostinger geçici hata verirse Brevo'ya düşer", async () => {
      reddet = true;
      assert.equal(await P.postaGonder(m, { to: "e@gmail.com", konu: "Kulis giriş kodun: 654321", tur: "giris-kod", html: "<p>k</p>", text: "k" }, log), "brevo");
      reddet = false; assert.equal(brevo.pop().subject, "Kulis giriş kodun: 654321");
    });
    await dene("süresiz ban maili: sebep içeride, konu sade, çıkış linki yok, Hostinger'dan", async () => {
      assert.equal(await P.postaGonder(m, { to: "a@gmail.com", ...P.banMaili("Taciz / tehdit", 'Üç kişiye "tehdit" <b>mesajı</b> attı') }, log), "hostinger");
      const g = gelen.pop(), t = g.m.text;
      assert.equal(g.m.subject, "Kulis hesabınız hakkında"); assert.equal(g.m.replyTo.value[0].address, "info@kulistr.com");
      assert.ok(t.includes("Taciz / tehdit") && t.includes('"tehdit" <b>mesajı</b>')); assert.ok(!/<b>mesajı/.test(g.m.html) && /&lt;b&gt;mesajı/.test(g.m.html));
      assert.ok(!g.m.headerLines.some(l => l.key === "list-unsubscribe")); assert.equal(g.m.headers.get("auto-submitted"), "auto-generated");
      assert.ok(!/undefined|düğme/.test(g.m.html + t)); const on = g.m.html.match(/display:none[^>]*>([^&]*)/)[1]; assert.ok(!/tehdit|ban|kapat/i.test(on), on);
    });
    await dene("süresiz ban maili: Hostinger reddederse Brevo'ya kaçmaz, ölü adrese gitmez", async () => {
      reddet = true; const once = brevo.length;
      await assert.rejects(P.postaGonder(m, { to: "a@gmail.com", ...P.banMaili("Sahte hesap", "Başkasının fotoğrafını kullandı") }, log)); reddet = false; assert.equal(brevo.length, once);
      P.kur({ doc: () => ({ get: async () => ({ exists: true, data: () => ({ sert: true }) }) }) });
      await assert.rejects(P.postaGonder(m, { to: "olu@gmail.com", ...P.banMaili("Sahte hesap", "Başkasının fotoğrafını kullandı") }, log), /gecersiz/); P.kur(null);
    });
    // 3) Kurallar
    const kotu = async (ad, p, re) => dene(ad, async () => { await assert.rejects(P.postaGonder(m, { to: "a@gmail.com", tur: "mesaj", kapat, html: html("x"), text: "x", konu: "Kulis'te yeni mesaj", ...p }, log), re); });
    await kotu("düz yazısı olmayan mail gitmez", { text: "" }, /düz yazı/);
    await kotu("bildirimde çıkış linki şart", { kapat: undefined }, /bir daha gönderme/);
    await kotu("konuda spam kelimesi gitmez", { konu: "Bedava Premium kazan" }, /spam kelimesi/);
    await kotu("konuda büyük harfle bağırma gitmez", { konu: "ACİL Kulis'e gir" }, /BÜYÜK/);
    await kotu("başka siteye link gitmez", { html: '<a href="https://bit.ly/x">x</a>' }, /izinsiz link/);
    await kotu("mailde resim gitmez", { html: '<img src="https://kulistr.com/a.png">' }, /resim/);
    await dene("konudaki emoji ve !!! temizlenir", async () => {
      await P.postaGonder(m, { to: "a@gmail.com", tur: "mesaj", kapat, html: html("x"), text: "x", konu: "Kulis Saati başladı 🔴!!!" }, log);
      assert.equal(gelen.pop().m.subject, "Kulis Saati başladı !");
    });
  } finally {
    sunucu.close();
    console.log(hata ? `\n${hata} test BAŞARISIZ` : "\nBütün mail testleri geçti");
    process.exit(hata ? 1 : 0);
  }
});
