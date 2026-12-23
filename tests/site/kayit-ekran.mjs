// Kayıt ekranı baştan sona, 6 ekran boyutunda (22 Aralık 2026, "siteye kayıt itibariyle başla her şeyi test ederek git").
// Sunucu yerine sahte cevaplar kullanır, hesap açmaz, mail göndermez. Her adımda: ana buton ekranda ve üstü açık mı, sayfa yana kayıyor mu, kapatma işareti görünüyor mu.
// Kullanım: HEDEF_URL=http://127.0.0.1:8765/ node tests/site/kayit-ekran.mjs
import pw from "playwright";
const { chromium, devices } = pw;
const U = process.env.HEDEF_URL || "http://127.0.0.1:8765/";
const br = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
let gecen = 0, kalan = 0; const kaydet = (ad, ok, not = "") => { ok ? gecen++ : kalan++; if (!ok) console.log("❌ " + ad + (not ? " — " + not : "")) };
const list = Array.from({ length: 5 }, (_, i) => ({ id: "p" + i, k: "m" + i, anon: i==2, t: ["Üç yıldır aynı otobüste gördüğüm birine hâlâ selam veremedim.","Annem iyi olduğumu sanıyor, bozmadım.","İşten ayrıldığımı evde kimse bilmiyor","Eski sevgilimin yazdığı mesajı hâlâ silemedim","Kırk yaşındayım ve ilk kez tek başıma sinemaya gittim"][i], cat: "ask", cm: i, r: { bende: 1, saril: 4, yok: 0 }, ts: Date.now() - i * 36e5, a: { n: "kisi" + i, c: "#7CC4FF", s: "koc", g: "Kadın", age: "25-34", av: null } }));
const tel = (w, h) => ({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const S = [["320x568", tel(320, 568), "dark"], ["360x640", tel(360, 640), "light"], ["iPhone 13", devices["iPhone 13"], "light"], ["412x915", tel(412, 915), "dark"], ["tablet", tel(820, 1180), "light"], ["bilgisayar", { viewport: { width: 1280, height: 720 } }, "dark"]];
for (const [ad, o, tema] of S) {
  const ctx = await br.newContext({ ...o, colorScheme: tema, locale: "tr-TR", serviceWorkers: "block" });
  await ctx.route(/misafirAkis/, r => r.fulfill({ contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify({ result: { list } }) }));
  await ctx.route(/gstatic|googleapis|google|facebook|run\.app|misafirOlay/, r => r.abort());
  await ctx.route(/assets\/kulis-db|kulis-db\.js/, r => r.fulfill({ status: 200, contentType: "text/javascript", body: "" }));
  const p = await ctx.newPage(), he = []; p.on("pageerror", e => he.push(String(e.stack || e).replace(/\s+/g, " ").slice(0, 260)));
  const bak = async (adim, basilir) => { await p.waitForTimeout(350);
    const s = await p.evaluate(() => { const ust = e => { if (!e) return null; const r = e.getBoundingClientRect(), u = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return r.top >= 0 && r.bottom <= innerHeight + 1 && r.right <= innerWidth + 1 && (u === e || e.contains(u)) };
      return { kay: Math.max(document.documentElement.scrollWidth, document.querySelector("#onb").scrollWidth) - innerWidth, b: ust(document.querySelector("#obN:not([hidden])")), dis: (document.querySelector("#obN") || {}).disabled, x: document.querySelector("#msfGeri") && document.querySelector("#msfGeri").offsetWidth ? ust(document.querySelector("#msfGeri")) : "yok" } });
    kaydet(`[${ad}] ${adim}: ana buton ekranda, üstü açık`, s.b === true, JSON.stringify(s)); kaydet(`[${ad}] ${adim}: yana kayma yok`, s.kay <= 0, String(s.kay));
    kaydet(`[${ad}] ${adim}: kapatma işareti görünür`, s.x === true || s.x === "yok"); if (basilir !== undefined) kaydet(`[${ad}] ${adim}: buton ${basilir ? "açık" : "kapalı"}`, !s.dis === basilir);
    if (process.env.EKRAN_DIR) await p.screenshot({ path: `${process.env.EKRAN_DIR}/kayit-${ad}-${adim}.png`.replace(/ /g, "_") }) };
  try {
    await p.goto(U, { waitUntil: "load" }); await p.waitForFunction(() => typeof misafirKayit === "function" && [...document.querySelectorAll("button")].some(b => /Ücretsiz katıl/.test(b.innerText)), null, { timeout: 20000 }); await p.waitForTimeout(900);
    await p.evaluate(() => { const bos = () => { const s = Promise.resolve(null), f = () => {}; f.then = s.then.bind(s); f.catch = s.catch.bind(s); f.finally = s.finally.bind(s); return f };
      window.C = []; const g = { uid: null, owners: [], kodGonder: async k => { C.push(["gonder", k]); await new Promise(r => setTimeout(r, 500)); return { ref: "a".repeat(40), hedef: k, sure: 600 } },
        kodIleGir: async (r, k) => { if (k !== "123456") { const e = new Error("yanlis"); e.details = { kalan: 4 }; throw e } g.uid = "u_yeni"; return { yeni: true, user: { uid: "u_yeni", emailVerified: true, email: "ayse@gmail.com", providerData: [] } } },
        girisKoduIleGir: async () => { const e = new Error("gecersiz"); e.code = "functions/not-found"; throw e }, getProfile: async () => null, nickFree: async x => x !== "alinmis", createProfile: async (a, b) => { C.push(["profil", a, b]) }, getPrivate: async () => null, myBan: async () => null };
      window.KDB = new Proxy(g, { get: (o, k) => k in o ? o[k] : typeof k === "string" && k !== "then" ? bos : undefined, set: (o, k, v) => (o[k] = v, true) }) });
    await p.locator("button", { hasText: "Ücretsiz katıl" }).first().click(); await p.waitForTimeout(350); if (process.env.EKRAN_DIR) await p.screenshot({ path: `${process.env.EKRAN_DIR}/kayit-${ad}-kapi.png`.replace(/ /g, "_") }); await p.click('#onb [data-prov="eposta"]'); await bak("e-posta", false);
    await p.fill("#kim", "ayse@gmail.con"); await bak("adres önerisi", true); await p.click("#kimOneri"); kaydet(`[${ad}] öneri adresi düzeltiyor`, await p.inputValue("#kim") === "ayse@gmail.com");
    await p.click("#obN"); await p.waitForSelector("#epIn"); await bak("mail kodu", false);
    await p.type("#epIn", "111111", { delay: 5 }); await p.waitForTimeout(300); kaydet(`[${ad}] yanlış kodda kutu boşalıyor`, await p.inputValue("#epIn") === "");
    await p.click("#chg"); await p.waitForTimeout(400); kaydet(`[${ad}] giriş seçenekleri açılıyor`, await p.locator('#onb [data-prov="google"]').isVisible());
    await p.click('#onb [data-kapi="giris"]'); await p.click('#onb [data-prov="kod"]'); await bak("giriş kodu", false); await p.click("#gkMail"); await p.waitForSelector("#epIn"); await bak("mail koduna dönüş", false);
    await p.evaluate(() => { const i = document.querySelector("#epIn"); i.focus(); document.execCommand("insertText", false, "Kulis giriş kodun: 123 456") }); await p.waitForSelector("#soyad", { timeout: 8000 }); await bak("bilgiler", false);
    await p.fill("#ad", "Ayşe"); await p.fill("#soyad", "Yılmaz"); await p.click("#obN"); await p.waitForSelector("#nk"); await bak("takma ad", false);
    await p.fill("#nk", "alinmis"); await p.click("#obN"); await p.waitForTimeout(400); kaydet(`[${ad}] alınmış ad o adımda söyleniyor`, /alınmış/.test(await p.innerText("#nkBilgi")));
    await p.fill("#nk", "yeniayse"); await p.click("#obN"); await p.waitForSelector("#gun"); await bak("doğum tarihi", true); await p.click("#obN"); await bak("cinsiyet", false);
    await p.click('#onb [data-g="Kadın"]'); await p.click("#obN"); await bak("kurallar", false); await p.click("#ck .bx"); await bak("kurallar onaylı", true); await p.click("#obN");
    await p.waitForSelector("#cfY"); kaydet(`[${ad}] bilgi onay penceresi ekrana sığıyor ya da kayıyor`, await p.evaluate(() => { const b = document.querySelector("#cfY"); b.scrollIntoView({ block: "center" }); const r = b.getBoundingClientRect(); return r.bottom <= innerHeight && r.top >= 0 })); await p.click("#cfY");
    await p.waitForFunction(() => document.querySelector("#onb").hidden && state.me, null, { timeout: 8000 }); kaydet(`[${ad}] kayıt bitti, tek profil açıldı`, await p.evaluate(() => state.me.n === "yeniayse" && C.filter(x => x[0] === "profil").length === 1));
    // ipucu baloncuğu açıkken pencere gelirse baloncuk çekilmeli
    kaydet(`[${ad}] pencere açılınca ipucu baloncuğu kalkıyor`, await p.evaluate(async () => { closeSheet(); await new Promise(r => setTimeout(r, 400)); const h = document.querySelector("#auBurc") || document.querySelector("#auSira"); if (!IPB_ACIK) ipbGoster({ k: "deneme", t: "a", d: "b" }, h); await new Promise(r => setTimeout(r, 200)); const v = !!document.querySelector(".ipb"); openSheet("<p>x</p>"); await new Promise(r => setTimeout(r, 500)); return v && !document.querySelector(".ipb.acik") }));
  } catch (e) { kaydet(`[${ad}] yarıda kaldı`, false, String(e.message || e).replace(/\s+/g, " ").slice(0, 260)); if (process.env.EKRAN_DIR) await p.screenshot({ path: `${process.env.EKRAN_DIR}/kayit-${ad}-HATA.png`.replace(/ /g, "_") }) }
  kaydet(`[${ad}] sayfa hatası yok`, !he.length, he.slice(0, 2).join(" | ")); await ctx.close();
}
await br.close(); console.log(`${gecen}/${gecen + kalan} kontrol geçti`); process.exit(kalan ? 1 : 0);
