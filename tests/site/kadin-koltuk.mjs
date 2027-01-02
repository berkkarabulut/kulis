// Kadınlara koltuk kartı (28 Aralık 2026): kadın ve yönetici görür, 3 kez çıkar, 48 saat sonra gider, her ekranda üst bar ile alt menü arasına sığar.
// Sunucu gerekmez: sahte KDB'yi akis-sira.mjs'deki ac() fonksiyonundan alır. Kart kalkınca (31 Aralık 2026 00:30) saat geri alınarak yine çalışır.
// Kullanım: HEDEF_URL=http://localhost:8765/ CHROME=/usr/bin/google-chrome node tests/site/kadin-koltuk.mjs   (GORUNTU=klasör: ekran görüntüsü)
import pw from "playwright";
import fs from "node:fs";
const { chromium, devices } = pw;
const SITE = process.env.HEDEF_URL || process.env.SITE || "http://localhost:8765/", kod = fs.readFileSync(new URL("./akis-sira.mjs", import.meta.url), "utf8");
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const bas = kod.indexOf("async function ac("), sade = kod.slice(bas, kod.indexOf("\n}\n", bas) + 2), CIN = 'g: "Erkek", age: "25-34"';
if (sade.split(CIN).length !== 2) throw new Error("akis-sira.mjs değişmiş, ac() içindeki üye bulunamadı");
const kur = g => new Function("browser", "SITE", `${sade.replace(CIN, `g: "${g}", age: "25-34"`)};return ac`)(browser, SITE), acK = kur("Kadın"), acE = kur("Erkek");
const YON = "isAdmin: async () => false"; if (sade.split(YON).length !== 2) throw new Error("akis-sira.mjs değişmiş, isAdmin bulunamadı");
const acY = new Function("browser", "SITE", `${sade.replace(YON, "isAdmin: async () => true")};return ac`)(browser, SITE);
const b64 = a => fs.readFileSync(new URL(`./yazi/figtree-${a}.woff2`, import.meta.url)).toString("base64");
const YAZI = [["latin-ext", "U+0100-02BA,U+1E00-1E9F,U+20A0-20C0"], ["latin", "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122"]].map(([a, u]) => `@font-face{font-family:Figtree;font-weight:300 900;unicode-range:${u};src:url(data:font/woff2;base64,${b64(a)}) format("woff2")}`).join("");
let hata = 0; const say = (ad, ok, not = "") => { if (!ok) hata++; console.log(`${ok ? "✅" : "❌"} ${ad}${not !== "" ? " · " + not : ""}`) };
// Kartın yayında olduğu bir an: bitişten 1 gün önce. Saat, site kodu çalışmadan önce ayarlanır.
const YAYIN = Date.parse("2026-12-30T00:30:00+03:00"), BITTI = Date.parse("2026-12-31T00:31:00+03:00");
const cihaz = (c, an = YAYIN, cihazda) => ({ ...c, _an: an, _yer: cihazda });
const yeniCtx = browser.newContext.bind(browser);
browser.newContext = async o => { const { _an, _yer, ...k } = o, c = await yeniCtx(k); await c.addInitScript(([an, yer]) => { const f = an - Date.now(), D = Date; window.Date = class extends D { constructor(...a) { a.length ? super(...a) : super(D.now() + f) } static now() { return D.now() + f } }; for (const [x, y] of Object.entries(yer || {})) if (!localStorage.getItem(x)) localStorage.setItem(x, y) }, [_an, _yer]); return c };
const tel = (w, h) => ({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const bekleKart = p => p.waitForSelector("#view .kltk", { timeout: 9000 }).then(() => true).catch(() => false);
const olcu = p => p.evaluate(async () => {
  const bant = [...document.querySelectorAll("body *")].filter(x => /Kulis App Store.da|Google Play/.test(x.textContent) && x.offsetHeight < 110 && x.offsetWidth > 250 && getComputedStyle(x).position === "fixed"); bant.forEach(x => x.style.setProperty("display", "none", "important"));
  const e = document.querySelector(".kltk"), u = document.querySelector("header.top").getBoundingClientRect(), n = document.querySelector(".nav .nav-in").getBoundingClientRect(), pc = n.top < innerHeight / 2;
  const ust = u.width > innerWidth * .6 ? u.bottom : 0, alt = pc ? innerHeight : n.top;
  scrollBy({ top: e.getBoundingClientRect().top - ust - 6, behavior: "instant" }); await new Promise(r => setTimeout(r, 350));
  const r = e.getBoundingClientRect(), tasan = [...e.querySelectorAll("h3,h3 *,p,button")].filter(x => x.offsetWidth && (x.scrollWidth > x.clientWidth + 1 && x.clientWidth || x.getBoundingClientRect().right > r.right + 1 || x.getBoundingClientRect().left < r.left - 1)).map(x => x.className || x.tagName);
  const h = e.querySelector("h3").getBoundingClientRect(), s = e.querySelector(".kltk-s").getBoundingClientRect(), olcek = Math.max(s.width / 1074, s.height / 660), koltuk = s.bottom - (660 - 395) * olcek;
  return { sigdi: r.top >= Math.min(0, u.top) && r.bottom <= alt + .5 && r.top >= ust - .5, boy: Math.round(r.height), yer: Math.round(alt - ust), sinif: e.className, tasan, yan: document.documentElement.scrollWidth - innerWidth, bosluk: Math.round(koltuk - h.bottom), kesik: Math.round((1074 * olcek - s.width) / 2 / olcek) } });
const EKRAN = [["iPhone SE eski, Safari 320x460", tel(320, 460)], ["320x568", tel(320, 568)], ["Küçük Android 360x560", tel(360, 560)], ["360x640", tel(360, 640)], ["iPhone SE Safari 375x553", tel(375, 553)], ["iPhone SE 375x667", tel(375, 667)], ["iPhone 13", devices["iPhone 13"]], ["Android 412x780", tel(412, 780)], ["iPhone Pro Max 430x932", tel(430, 932)], ["iPad 820x1180", tel(820, 1180)], ["Bilgisayar 1280x800", { viewport: { width: 1280, height: 800 } }], ["Bilgisayar 1366x650", { viewport: { width: 1366, height: 650 } }]];
try {
  for (const [ad, c] of EKRAN) { const { ctx, p } = await acK(cihaz(c)); await p.addStyleTag({ content: YAZI }); await p.evaluate(() => Promise.all([400, 700].map(k => document.fonts.load(k + " 14px Figtree", "aşğıİ"))));
    if (!await bekleKart(p)) { say(ad, false, "kart çıkmadı"); await ctx.close(); continue }
    await p.evaluate(() => { document.querySelectorAll("#ckb").forEach(x => x.remove()); kkSigdir() });
    const o = await olcu(p); say(`${ad}: tek ekrana sığıyor`, o.sigdi && !o.tasan.length && o.yan <= 0 && o.bosluk >= -2 && o.kesik <= 20 && !p._hata.length, `boy ${o.boy}, yer ${o.yer}, ${o.sinif}, başlık-koltuk ${o.bosluk}, yandan kesilen ${o.kesik}${o.tasan.length ? ", taşan " + o.tasan : ""}${p._hata.length ? ", hata " + p._hata : ""}`);
    if (process.env.GORUNTU) await p.screenshot({ path: `${process.env.GORUNTU}/${ad.replace(/\W+/g, "-")}.png` }); await ctx.close() }
  { const { ctx, p } = await acE(cihaz(devices["iPhone 13"])); say("Erkek üyede çıkmıyor", !await bekleKart(p) && await p.evaluate(() => state.me.g === "Erkek" && !!document.querySelector("article.it"))); await ctx.close() }
  { const { ctx, p } = await acY(cihaz(devices["iPhone 13"])); const v = await bekleKart(p); if (v) { await olcu(p); await p.waitForTimeout(2300) }
    const r = await p.evaluate(async () => { const g = hkGorOku().has(KK_ID), m = state.me.g; state.tab = "mesajlar"; render(); const satir = !!document.querySelector("#kdRow"); showSettings(); const ayar = !!document.querySelector("#kdSet"); closeSheet(); state.tab = "akis"; render(); await new Promise(x => setTimeout(x, 400)); return { m, g, satir, ayar, yine: !!document.querySelector(".kltk") } });
    say("Erkek yönetici: kart çıkıyor, Bize anlat Mesajlar'da ve Ayarlar'da var", v && r.m === "Erkek" && r.g && r.satir && r.ayar && r.yine && !p._hata.length, JSON.stringify(r)); await ctx.close() }
  { const { ctx, p } = await acE(cihaz(devices["iPhone 13"])); say("Yönetici olmayan erkekte Bize anlat yok", await p.evaluate(() => { state.tab = "mesajlar"; render(); const a = !document.querySelector("#kdRow"); showSettings(); return a && !document.querySelector("#kdSet") })); await ctx.close() }
  { const { ctx, p } = await acK(cihaz(devices["iPhone 13"], BITTI)); say("48 saat dolunca çıkmıyor", !await bekleKart(p)); await ctx.close() }
  { const { ctx, p } = await acK(cihaz(devices["iPhone 13"], BITTI - 60e3 - 14e3)); const v = await bekleKart(p); await p.waitForTimeout(12000); say("Süre açıkken dolarsa ekrandan kalkıyor", v && await p.evaluate(() => !document.querySelector(".kltk"))); await ctx.close() }
  { const { ctx, p } = await acK(cihaz(devices["iPhone 13"])); await bekleKart(p); const d = () => p.evaluate(() => ({ n: document.querySelectorAll(".kltk").length, g: hkGorOku().has(KK_ID), s: (S.senkron && S.senkron.hk || []).includes(KK_ID), once: document.querySelector(".kltk")?.previousElementSibling?.className }));
    let a = await d(); say("Aşağıdayken görüldü sayılmıyor, 1. itirafın altında", a.n === 1 && !a.g && /it|boost|feat/.test(a.once), JSON.stringify(a));
    await olcu(p); await p.waitForTimeout(2300); a = await d(); say("Görünce cihaza ve hesaba yazılıyor, okurken duruyor", a.n === 1 && a.g && a.s, JSON.stringify(a));
    await p.evaluate(() => { render(); vAkis() }); say("Akış yeniden çizilince tek kart", (await d()).n === 1);
    await p.evaluate(() => { state.tab = "kesfet"; render() }); await p.waitForTimeout(300); await p.evaluate(() => { state.tab = "akis"; render() }); await p.waitForTimeout(500); say("Akıştan çıkıp dönünce kart yerinde", (await d()).n === 1);
    // 3 gösterim: her birinin arasında 31 dakika geçer
    const tur = await p.evaluate(async () => { const s = []; for (let i = 0; i < 4; i++) { localStorage.setItem(KK_SON, String(Date.now() - 31 * 6e4)); state.tab = "kesfet"; render(); await uyu(150); state.tab = "akis"; render(); await uyu(250); const e = document.querySelector(".kltk"); if (e) { scrollBy({ top: e.getBoundingClientRect().top - 90, behavior: "instant" }); await uyu(1700) } s.push([!!e, kkKac()]) } return s });
    say("Toplam 3 kez çıkıyor, 4.'de çıkmıyor", JSON.stringify(tur) === "[[true,2],[true,3],[false,3],[false,3]]", JSON.stringify(tur)); say("Hata yok", !p._hata.length, p._hata.join()); await ctx.close() }
  { const { ctx, p } = await acK(cihaz(devices["iPhone 13"], YAYIN, { kulis_hk_gor: '["kk-koltuk-16","kk-koltuk-16-2","kk-koltuk-16-3"]' })); say("3 kez görene çıkmıyor", !await bekleKart(p)); await ctx.close() }
  { const { ctx, p } = await acK(cihaz(devices["iPhone 13"], YAYIN, { kulis_hk_gor: '["kk-koltuk-16"]' })); say("Eski sürümde 1 kez görene yeniden çıkıyor", await bekleKart(p)); await ctx.close() }
  { const { ctx, p } = await acK(cihaz(devices["iPhone 13"], YAYIN, { kulis_hk_gor: '["kk-koltuk-16","kk-koltuk-16-2","kk-koltuk-16-3"]', kulis_kk_son: String(YAYIN - 5 * 6e4) })); say("3. gösterimde sayfa yenilenince kart duruyor", await bekleKart(p)); await ctx.close() }
  { const { ctx, p } = await acK(cihaz(devices["iPhone 13"], YAYIN, { kulis_hk_gor: '["kk-koltuk-16","kk-koltuk-16-x"]', kulis_kk_son: String(YAYIN - 5 * 6e4) })); say("Çarpıya basana sonraki açılışta çıkmıyor", !await bekleKart(p)); await ctx.close() }
  { const { ctx, p } = await acK(cihaz(devices["iPhone 13"])); await p.evaluate(() => { document.querySelectorAll(".kltk").forEach(x => x.remove()); KK.el = null; KK.goruldu = false; localStorage.removeItem("kulis_hk_gor"); localStorage.removeItem(KK_SON); senkronGeldi({ hk: ["kk-koltuk-16", "kk-koltuk-16-2", "kk-koltuk-16-3"] }); vAkis() }); await p.waitForTimeout(4500); say("Başka cihazda 3 kez görene çıkmıyor", await p.evaluate(() => !document.querySelector(".kltk"))); await ctx.close() }
  for (const [sec, ad] of [[".kltk-x", "Çarpı: kart gidiyor"], [".kltk-a", "Bize anlat: form açılıyor, kart duruyor"]]) { const { ctx, p } = await acK(cihaz(devices["iPhone 13"])); await bekleKart(p); await olcu(p); await p.click(sec); await p.waitForTimeout(500); const r = await p.evaluate(() => { const f = !!document.querySelector("#sheet .kd-form"); closeSheet(); vAkis(); return { kart: !!document.querySelector(".kltk"), x: hkGorOku().has(KK_ID + "-x"), f } }), a = sec === ".kltk-a"; say(ad, r.kart === a && r.x === !a && r.f === a && !p._hata.length, JSON.stringify(r)); await ctx.close() }
  { const { ctx, p } = await acK(cihaz(devices["iPhone 13"])); await bekleKart(p); say("Arama ve kategoride çıkmıyor", await p.evaluate(() => { state.cat = "ask"; render(); const a = !document.querySelector(".kltk"); state.cat = "hepsi"; state.sort = "yeni"; render(); return a && !!document.querySelector(".kltk") })); await ctx.close() }
} catch (e) { say("Test yarıda kaldı", false, String(e.stack || e).slice(0, 500)) }
await browser.close(); console.log(hata ? `❌ ${hata} sorun` : "✅ hepsi temiz"); process.exit(hata ? 1 : 0);
