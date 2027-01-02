// Telefon avatar resmini çizemeyince selfie, hikâye, çıkartma ve "Dışarıda paylaş" sessizce ölmesin (2 Ocak 2027, hata kaydı: "The source image cannot be decoded").
// Resim açma bozulur: bir-iki kere bozulunca üye hiç fark etmez, hep bozulursa sebebi yazar, ekran kilitlenmez, panele Türkçe kayıt düşer. Sahte KDB akis-sira.mjs'deki ac()'tan.
// Kullanım: HEDEF_URL=http://localhost:8765/ node --import ./perde-yok.mjs selfie-cizim.mjs (GORUNTU=klasör, MOTOR=webkit)
import pw from "playwright"; import fs from "node:fs";
const { chromium, webkit } = pw, SITE = process.env.HEDEF_URL || "http://localhost:8765/", WK = process.env.MOTOR === "webkit", kod = fs.readFileSync(new URL("./akis-sira.mjs", import.meta.url), "utf8");
const browser = await (WK ? webkit : chromium).launch(process.env.CHROME && !WK ? { executablePath: process.env.CHROME } : {});
const bas = kod.indexOf("async function ac("), ac = new Function("browser", "SITE", `${kod.slice(bas, kod.indexOf("\n}\n", bas) + 2)};return ac`)(browser, SITE);
let hata = 0; const say = (ad, ok, not) => { if (!ok) hata++; console.log(`${ok ? "✅" : "❌"} ${ad}${ok ? "" : " · " + JSON.stringify(not)}`) };
for (const [cad, c] of [["telefon", { viewport: { width: 390, height: 844 }, isMobile: !WK || undefined, hasTouch: true }], ["bilgisayar", { viewport: { width: 1280, height: 800 } }]]) {
  const { ctx, p } = await ac({ ...c, colorScheme: "dark" }), on = `[${cad}] `, b = t => p.waitForTimeout(t); p.setDefaultTimeout(9000);
  await ctx.route("**/icons/logo.svg", r => r.fulfill({ contentType: "image/svg+xml", body: fs.readFileSync(new URL("../../icons/logo.svg", import.meta.url)) })); // derlenen klasörde icons yok
  const R = a => process.env.GORUNTU && p.screenshot({ path: `${process.env.GORUNTU}/cizim-${cad}-${a}.png` });
  const boz = n => p.evaluate(n => { BOZ = n; KAYIT.length = 0; SAHIPSIZ.length = 0 }, n), dur = () => p.evaluate(() => ({ k: [...KAYIT], s: [...SAHIPSIZ] }));
  const gorunur = s => p.evaluate(s => { const e = document.querySelector("#kareKutu").shadowRoot.querySelector(s); return !!e && !e.hidden && e.getBoundingClientRect().height > 0 }, s);
  const yazi = t => p.waitForFunction(t => [document.querySelector("#kareKutu").shadowRoot.querySelector("#tst"), document.querySelector("#toast"), document.querySelector(".toast")].some(e => e && e.textContent.includes(t)), t, { timeout: 6000 }).then(() => true, () => false);
  const kapat = () => p.evaluate(() => { for (let i = 0; i < 6 && krMesgul(); i++) { const r = document.querySelector("#kareKutu").shadowRoot, e = r.querySelector("[data-e=susv]"); if (e) e.click(); else document.querySelector("#kareKutu")._geri() } closeSheet() });
  const turkce = (x, ad) => x.k.length === 1 && x.k[0][1] === "cizim" && x.k[0][0].includes(ad) && /telefon resmi çizemedi/.test(x.k[0][0]) && !x.s.length;
  try {
    await p.evaluate(() => { const A = AVY, kod = A.kodla({ ...A.TABAN, sac: 3 }), fo = { x: 180, yy: 318, k: 1, r: 0 }, o = { poz: 3, ifade: 2, yer: 4, fil: 0, x: 0, y: 0, z: 1, ayna: 0, v: kod }; S.uye[1].av = "preset:" + kod; state.me.photo = "preset:" + kod;
      window.BOZ = 0; window.KAYIT = []; window.SAHIPSIZ = []; reportError = (m, w) => { KAYIT.push([String(m), String(w)]) };
      addEventListener("unhandledrejection", e => { SAHIPSIZ.push(String(e.reason && e.reason.message || e.reason)); e.preventDefault() });
      const d0 = HTMLImageElement.prototype.decode; HTMLImageElement.prototype.decode = function () { if (BOZ > 0 && this.src.startsWith("data:image/svg")) { BOZ--; return Promise.reject(new DOMException("The source image cannot be decoded.", "EncodingError")) } return d0.call(this) };
      S.itiraf.unshift({ id: "selfieB1", uid: "u1", t: "Çay", cat: "selfie", kare: o, r: { bende: 0, saril: 0, yok: 0 }, cm: 0, ts: Date.now() - 5e4, a: null });
      const t = Date.now(), v = JSON.stringify({ o, fo, zem: 0, cz: [], og: [] }); KDB.kareIs = async is => is === "akis" ? { tk: ["u1"], l: [{ id: "hikA000000001", k: "u_ben", v, ts: t - 2e6, bitis: t + 6e7 }] } : { ok: 1 }; yay("listenUsers"); yay("listenPosts") });
    await p.evaluate(() => krYukle(true)); await p.waitForFunction(() => KR.acik); await b(600);
    const ac1 = async n => { await p.evaluate(n => kareAc(n), n); await p.waitForSelector("#kareKutu #cek"); await b(600) };
    for (const [ne, ek, ad] of [["gonderi", "#pay", "Selfie"], ["hikaye", "#sus", "Hikâye"]]) {
      await ac1(ne); await boz(2); await p.click("#kareKutu #cek"); await b(1900); let x = await dur();
      say(on + `${ad}: iki kere bozulunca kendi düzeliyor, kimse fark etmiyor`, await gorunur(ek) && !x.k.length && !x.s.length, x); await kapat(); await b(300);
      await ac1(ne); await boz(1e6); await p.click("#kareKutu #cek"); const y = await yazi("Selfie hazırlanamadı, tekrar dener misin?"); await R(ne); x = await dur();
      say(on + `${ad}: hep bozulursa üyeye yazıyor, kamera açık kalıyor`, y && await gorunur("#cek") && !await gorunur(ek), [y, x]); say(on + `${ad}: panele Türkçe kayıt`, turkce(x, "selfie"), x);
      await boz(0); await p.click("#kareKutu #cek"); await b(1200); say(on + `${ad}: sonra yeniden çekilebiliyor`, await gorunur(ek)); await kapat(); await b(300);
    }
    // dışarıda paylaş
    await boz(1e6); await p.evaluate(() => showShare("selfieB1")); const y = await yazi("Görsel hazırlanamadı, tekrar dener misin?"); let x = await dur(); say(on + "Dışarıda paylaş: bozulunca yazıyor, panele düşüyor", y && turkce(x, "paylaşılacak görsel"), [y, x]);
    await boz(0); await p.evaluate(() => showShare("selfieB1")); await b(1500); say(on + "Dışarıda paylaş: sonra açılıyor", await gorunur("#kgt")); await p.evaluate(() => document.querySelector("#kareKutu")._geri()); await kapat(); await b(300);
    // çıkartma listesi: biri bozuksa ötekiler gelir
    await ac1("hikaye"); await p.click("#kareKutu #cek"); await p.waitForSelector("#kareKutu #sus .sta"); await b(400); await p.click("#kareKutu #sus [data-e=ciks]"); await b(200); const av = p.locator("#kareKutu #kgt [data-e=avh]").first();
    await boz(3); await av.click(); await b(3500); x = await dur(); const a = await p.evaluate(() => { const l = [...document.querySelector("#kareKutu").shadowRoot.querySelectorAll(".av4 button")]; return { n: l.length, dolu: l.filter(e => e.querySelector("img")).length, bos: l.filter(e => !e.querySelector("img") && e.getBoundingClientRect().height > 0).length } }); await R("cikartma");
    say(on + "Çıkartmalar: biri bozulunca ötekiler geliyor, boş kutu kalmıyor", a.n === 16 && a.dolu === 15 && !a.bos && turkce(x, "avatar çıkartması"), [a, x]);
    await kapat(); say(on + "Sayfada hata yok", !p._hata.length, p._hata);
  } catch (e) { await R("YARIM"); say(on + "test yarıda kaldı", false, String(e.stack || e).slice(0, 600)) } finally { await ctx.close() }
}
await browser.close(); console.log(hata ? `❌ ${hata} sorun` : "✅ hepsi temiz"); process.exit(hata ? 1 : 0);
