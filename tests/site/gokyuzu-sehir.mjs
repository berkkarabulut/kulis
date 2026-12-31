// Şehrinin gökyüzü (31 Aralık 2026): Gökyüzü'nde şehir seçilir, profile işler, gün doğumu ve gezegen saati o şehre göre değişir.
// Sunucu gerekmez: sahte KDB akis-sira.mjs'deki ac() fonksiyonundan. Kullanım: HEDEF_URL=http://localhost:8765/ node tests/site/gokyuzu-sehir.mjs   (GORUNTU=klasör)
import pw from "playwright";
import fs from "node:fs";
const { chromium, devices } = pw, SITE = process.env.HEDEF_URL || "http://localhost:8765/", oku = f => fs.readFileSync(new URL(f, import.meta.url), "utf8"), kod = oku("./akis-sira.mjs");
const ASTRO = JSON.parse(oku("../../functions/index.js").match(/const ASTRO_IL = (\{.*?\});/)[1]);
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const bas = kod.indexOf("async function ac("), ac = new Function("browser", "SITE", `${kod.slice(bas, kod.indexOf("\n}\n", bas) + 2)};return ac`)(browser, SITE);
let hata = 0; const say = (ad, ok, not = "") => { if (!ok) hata++; console.log(`${ok ? "✅" : "❌"} ${ad}${ok || not === "" ? "" : " · " + not}`) };
const mob = (w, h) => ({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true });
for (const [cad, c, tema] of [["iPhone 13", devices["iPhone 13"], "dark"], ["320", mob(320, 568), "light"], ["Pixel 7", devices["Pixel 7"], "light"], ["tablet", mob(820, 1180), "dark"], ["bilgisayar", { viewport: { width: 1280, height: 800 } }, "dark"]]) {
  const { ctx, p } = await ac({ ...c, colorScheme: tema }), on = `[${cad}] `, b = t => p.waitForTimeout(t), R = a => process.env.GORUNTU && p.screenshot({ path: `${process.env.GORUNTU}/gs-${cad.replace(/ /g, "")}-${a}.png` });
  const metin = s => p.evaluate(s => document.querySelector(s)?.innerText.replace(/\s+/g, " ") || "", s), tasma = () => p.evaluate(() => { const s = document.querySelector("#sheet"); return s.scrollWidth <= s.clientWidth });
  try {
    await p.evaluate(() => { window.__y = []; window.__kayit = null; window.__bozuk = false; KDB.sehirOku = async () => { await uyu(300); return __kayit }; KDB.sehirKaydet = async x => { if (__bozuk) throw Object.assign(new Error("x"), { code: "unavailable" }); __y.push({ ...x }) }; SHR.v = null; SHR.is = null; showGokyuzu() });
    say(on + "Kayıt okunmadan soru görünmüyor", await metin("#gkSor") === ""); await b(1100);
    say(on + "Şehri olmayana soruyor, Ankara gösteriyor", /Sen hangi şehirdesin/.test(await metin("#gkSor")) && /Ankara'da bugün/i.test(await metin("#gkYer")) && await tasma()); await R("1-sor");
    const ank = await p.evaluate(() => gkGunes(Date.UTC(2026, 11, 31, 9)));
    await p.click("#gkSor [data-gksehir]"); await p.waitForSelector("#shIl"); await b(500); say(on + "Seçmeden Kaydet kapalı", await p.isDisabled("#gkSOk"));
    await p.selectOption("#shIl", "Van"); await b(200); say(on + "Profilde gözüksün kapalı geliyor, taşma yok", await p.getAttribute("#shGor", "aria-checked") === "false" && await tasma()); await R("2-sec");
    await p.evaluate(() => { __bozuk = true }); await p.click("#gkSOk"); await b(500); say(on + "Kaydedilemezse pencere duruyor, eski hâl kalıyor", await p.evaluate(() => !!$("#gkSOk") && !$("#gkSOk").disabled && gkIl() === "Ankara")); await p.evaluate(() => { __bozuk = false });
    await p.click("#gkSOk"); await b(900); const van = await p.evaluate(() => gkGunes(Date.UTC(2026, 11, 31, 9))), fark = Math.round((ank.dogus - van.dogus) / 6e4);
    say(on + "Kaydedince Gökyüzü'ne dönüyor, Van yazıyor, soru gidiyor", /Van'da bugün/i.test(await metin("#gkYer")) && /Van$/.test(await metin("#gkSaatK")) && await metin("#gkSor") === "" && await tasma(), await metin("#gkYer")); await b(3000); await R("3-van"); await p.evaluate(() => $("#gkYer").scrollIntoView({ block: "center" })); await b(300); await R("4-van-alt");
    say(on + "Van'da güneş Ankara'dan erken doğuyor", fark > 30 && fark < 50, fark + " dk");
    say(on + "Profile işledi, gizli", await p.evaluate(() => __y.length === 1 && __y[0].il === "Van" && __y[0].gor === false && sehrim().il === "Van"));
    await p.click('#gkSaatK'); await b(400); say(on + "Gezegen saati sayfası da Van", /Van'da bugün/.test(await metin("#sheet"))); await p.click("#gkGeri"); await b(500);
    await p.click("#gkYer [data-gksehir]"); await b(500); say(on + "Değiştirirken eski şehir seçili, Kaydet kapalı", await p.inputValue("#shIl") === "Van" && await p.isDisabled("#gkSOk")); await p.click("#gkGeri"); await b(500); say(on + "Vazgeç Gökyüzü'ne dönüyor", !!await p.$("#gkYer"));
    await p.evaluate(async () => { await sehirYaz({ il: "Yurt dışı", gor: false }); gkYerCiz() }); say(on + "Yurt dışı: Ankara'ya göre olduğunu yazıyor, soru yok", /Ankara'ya göre/.test(await metin("#gkYer")) && await metin("#gkSor") === "");
    if (cad === "320") {
      const uz = await p.evaluate(() => { const k = [], o = SHR.v; for (const i of DOGUM_IL) { SHR.v = { il: i, gor: false }; gkYerCiz(); const s = $("#sheet"), g = gkSaat(), h = $("#gkYer h4"); if (s.scrollWidth > s.clientWidth || h.scrollWidth > h.clientWidth + 1 || !/^\d\d:\d\d$/.test(g.dogus) || !/^\d\d:\d\d$/.test(g.batis) || g.dogus >= g.batis) k.push(i) } SHR.v = o; return k });
      say(on + "84 şehrin hepsi sığıyor, saatleri geçerli", !uz.length, uz.join());
      const y = await p.evaluate(() => Object.fromEntries(DOGUM_IL.slice(0, -1).map((i, n) => [i, GK_YER[n]]))); const ay = Object.keys(ASTRO).filter(i => String(y[i]) !== String(ASTRO[i])); say(on + "Koordinatlar sunucuyla aynı", !ay.length && Object.keys(y).length === 82, ay.join());
      const e = await p.evaluate(() => ["Van", "İzmir", "Muş", "Gaziantep", "Zonguldak", "Hakkari", "Kahramanmaraş", "KKTC", "İstanbul", "Iğdır", "Ordu", "Siirt"].map(gkEk).join()); say(on + "Ekler doğru", e === "Van'da,İzmir'de,Muş'ta,Gaziantep'te,Zonguldak'ta,Hakkari'de,Kahramanmaraş'ta,KKTC'de,İstanbul'da,Iğdır'da,Ordu'da,Siirt'te", e);
    }
    say(on + "Sayfada hata yok", !p._hata.length, p._hata.join(" | "));
  } catch (e) { say(on + "test yarıda kaldı", false, String(e).slice(0, 400)) } finally { await ctx.close() }
}
await browser.close(); console.log(hata ? `❌ ${hata} sorun` : "✅ hepsi temiz"); process.exit(hata ? 1 : 0);
