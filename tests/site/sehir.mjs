// Yaşadığın şehir (31 Aralık 2026): Profili düzenle'de listeden seçilir, "Profilimde gözüksün" kapalı gelir; gizliyken başka üye görmez, panelde görünür.
// Sunucu gerekmez: sahte KDB'yi akis-sira.mjs'deki ac() fonksiyonundan alır. Kullanım: HEDEF_URL=http://localhost:8765/ node tests/site/sehir.mjs   (GORUNTU=klasör)
import pw from "playwright";
import fs from "node:fs";
const { chromium, devices } = pw, SITE = process.env.HEDEF_URL || "http://localhost:8765/", kod = fs.readFileSync(new URL("./akis-sira.mjs", import.meta.url), "utf8");
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const bas = kod.indexOf("async function ac("), ac = new Function("browser", "SITE", `${kod.slice(bas, kod.indexOf("\n}\n", bas) + 2)};return ac`)(browser, SITE);
let hata = 0; const say = (ad, ok, not = "") => { if (!ok) hata++; console.log(`${ok ? "✅" : "❌"} ${ad}${ok || not === "" ? "" : " · " + not}`) };
const mob = (w, h) => ({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true });
for (const [cad, c, tema] of [["iPhone 13", devices["iPhone 13"], "dark"], ["320", mob(320, 568), "light"], ["Pixel 7", devices["Pixel 7"], "dark"], ["tablet", mob(820, 1180), "light"], ["bilgisayar", { viewport: { width: 1280, height: 800 } }, "light"]]) {
  const { ctx, p } = await ac({ ...c, colorScheme: tema }), on = `[${cad}] `, b = t => p.waitForTimeout(t), R = a => process.env.GORUNTU && p.screenshot({ path: `${process.env.GORUNTU}/sehir-${cad.replace(/ /g, "")}-${a}.png` });
  try {
    await p.evaluate(() => { window.__y = []; window.__kayit = null; window.__bozuk = false; KDB.sehirOku = async () => { await uyu(300); return __kayit }; KDB.sehirKaydet = async x => { if (__bozuk) throw Object.assign(new Error("x"), { code: "unavailable" }); __y.push({ ...x }) }; SHR.v = null; SHR.is = null; state.tab = "ben"; render() });
    await p.waitForSelector("[data-pfsehir]"); say(on + "Profilim'de 'Şehrini seç' çıkıyor", await p.textContent("[data-pfsehir]") === "Şehrini seç");
    await p.click("[data-pfsehir]"); await p.waitForSelector("#shIl"); await b(900); await R("bos");
    const d0 = await p.evaluate(() => ({ g: document.querySelector("#shGor").offsetParent === null, s: document.querySelector("#sv").disabled, n: document.querySelector("#shIl").options.length, v: (() => { const r = document.querySelector("#secSehir").getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight })() }));
    say(on + "Düzenleme şehir bölümünde açılıyor, seçilmeden işaret görünmüyor, Kaydet kapalı", d0.g && d0.s && d0.n === 84 && d0.v, JSON.stringify(d0));
    await p.selectOption("#shIl", "Kahramanmaraş"); await b(150);
    const d1 = await p.evaluate(() => { const g = document.querySelector("#shGor"), r = g.getBoundingClientRect(), s = document.querySelector("#sheet"); return { a: g.getAttribute("aria-checked"), gor: r.height >= 44 && r.left >= 0 && r.right <= innerWidth, tas: s.scrollWidth <= s.clientWidth, k: !document.querySelector("#sv").disabled, t: g.innerText } });
    say(on + "Seçince işaret kapalı geliyor, Kaydet açılıyor, taşma yok", d1.a === "false" && d1.gor && d1.tas && d1.k && /diğer üyeler görmez/.test(d1.t), JSON.stringify(d1)); await R("gizli");
    await p.fill("#bioIn", "deneme cümlesi"); await p.evaluate(() => document.querySelector("[data-sc]").click()); await b(150);
    say(on + "Başka alan değişince şehir seçimi kaybolmuyor", await p.inputValue("#shIl") === "Kahramanmaraş" && await p.inputValue("#bioIn") === "deneme cümlesi");
    await p.evaluate(() => tryCloseSheet()); await b(300); say(on + "Kaydetmeden kapatana soruyor", await p.evaluate(() => !!document.querySelector("#lv3"))); await p.click("#lv3"); await b(200);
    await p.click("#sv"); await b(700); let y = await p.evaluate(() => __y);
    say(on + "Gizli kaydediliyor, Profilim'de (gizli) yazıyor", y.length === 1 && y[0].il === "Kahramanmaraş" && y[0].gor === false && await p.textContent("[data-pfsehir]") === "Kahramanmaraş (gizli)", JSON.stringify(y)); await R("profilim");
    await p.click("[data-pfsehir]"); await p.waitForSelector("#shGor"); await b(700); await p.click("#shGor"); await b(300); await R("acik"); await p.click("#sv"); await b(700); y = await p.evaluate(() => __y);
    say(on + "İşaretleyince herkese açık kaydediliyor", y.length === 2 && y[1].gor === true && await p.textContent("[data-pfsehir]") === "Kahramanmaraş", JSON.stringify(y));
    await p.click("#pfDuzenle"); await p.waitForSelector("#bioIn"); await p.fill("#bioIn", "başka cümle"); await p.click("#sv"); await b(600); say(on + "Şehre dokunmadan kaydeden için şehir yeniden yazılmıyor", (await p.evaluate(() => __y)).length === 2);
    await p.evaluate(() => { __bozuk = true }); await p.click("[data-pfsehir]"); await p.waitForSelector("#shIl"); await b(600); await p.selectOption("#shIl", "Ankara"); await p.click("#sv"); await b(700);
    say(on + "Kaydedilemezse haber veriyor, eski şehir duruyor", await p.textContent("[data-pfsehir]") === "Kahramanmaraş" && /kaydedilemedi/i.test(await p.evaluate(() => document.body.innerText)));
    await p.evaluate(() => { __bozuk = false }); await p.click("[data-pfsehir]"); await p.waitForSelector("#shIl"); await b(600); await p.selectOption("#shIl", "Yurt dışı"); await p.click("#sv"); await b(700); y = await p.evaluate(() => __y);
    say(on + "Şehrini değiştirebiliyor", y.at(-1).il === "Yurt dışı" && await p.textContent("[data-pfsehir]") === "Yurt dışı", JSON.stringify(y.at(-1)));
    await p.click("[data-pfsehir]"); await p.waitForSelector("#shIl"); await b(500); say(on + "Seçilmiş şehir boşaltılamıyor", await p.evaluate(() => document.querySelector("#shIl").options[0].disabled)); await p.evaluate(() => { sheetGuard = null; closeSheet() }); await b(400);
    // başka üyenin profili
    const bak = s => p.evaluate(async s => { putUser("u5", { ...S.uye[5], sehir: s }); showProfile("u5"); await uyu(400); return [...document.querySelectorAll("#sheet .cips>span")].map(x => x.textContent) }, s);
    const v1 = await bak("İzmir"); await R("baskasi"); const v2 = await bak(""), v3 = await bak("<img src=x onerror=alert(1)>");
    say(on + "Açık şehir başka üyeye görünüyor, gizli ve sahte olan görünmüyor", v1.includes("İzmir") && !v2.includes("İzmir") && v2.length === v1.length - 1 && v3.length === v2.length, JSON.stringify([v1, v2, v3]));
    await p.evaluate(() => { closeSheet(); __kayit = { il: "Van", gor: true }; SHR.v = null; state.tab = "akis"; render(); state.tab = "ben"; render() }); await b(800); say(on + "Kayıtlı şehir girişte geliyor", await p.textContent("[data-pfsehir]") === "Van");
    // okunamazsa üstüne yazılmasın
    await p.evaluate(() => { SHR.v = null; SHR.is = null; KDB.sehirOku = async () => { throw new Error("yok") }; showEditProfile() }); await b(700); say(on + "Kayıt okunamazsa seçim kapalı, eskisinin üstüne yazılmıyor", await p.evaluate(() => document.querySelector("#shIl").disabled && document.querySelector("#sv").disabled));
    say(on + "Sayfada hata yok", !p._hata.length, p._hata.join(" | "));
  } catch (e) { say(on + "test yarıda kaldı", false, String(e).slice(0, 400)) } finally { await ctx.close() }
}
await browser.close(); console.log(hata ? `❌ ${hata} sorun` : "✅ hepsi temiz"); process.exit(hata ? 1 : 0);
