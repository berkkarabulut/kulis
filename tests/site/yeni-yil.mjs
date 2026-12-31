// 2027 açılış perdesi (31 Aralık 2026): 1 Ocak 00:00 ile 3 Ocak 00:00 arası her üyeye 1 kez; sohbeti, pencereyi, yazı yazanı, aramayı bölmez.
// Sunucu gerekmez: sahte KDB'yi akis-sira.mjs'deki ac() fonksiyonundan alır. Kullanım: HEDEF_URL=http://localhost:8765/ node tests/site/yeni-yil.mjs   (GORUNTU=klasör)
import pw from "playwright";
import fs from "node:fs";
const { chromium, devices } = pw;
const SITE = process.env.HEDEF_URL || process.env.SITE || "http://localhost:8765/", kod = fs.readFileSync(new URL("./akis-sira.mjs", import.meta.url), "utf8");
const browser = await chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const bas = kod.indexOf("async function ac("), ac = new Function("browser", "SITE", `${kod.slice(bas, kod.indexOf("\n}\n", bas) + 2)};return ac`)(browser, SITE);
let hata = 0; const say = (ad, ok, not = "") => { if (!ok) hata++; console.log(`${ok ? "✅" : "❌"} ${ad}${not !== "" ? " · " + not : ""}`) };
const T = s => Date.parse(s + "+03:00"), GECE = T("2027-01-01T00:40:00"), iP = devices["iPhone 13"];
const yeniCtx = browser.newContext.bind(browser);
browser.newContext = async o => { const { _an, _yer, _gl, ...k } = o, c = await yeniCtx(k);
  await c.addInitScript(([an, yer, gl]) => { const f = an - Date.now(), D = Date; window.Date = class extends D { constructor(...a) { a.length ? super(...a) : super(D.now() + f) } static now() { return D.now() + f } };
    if (gl) { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t) { return /webgl/.test(t) ? null : g.apply(this, arguments) } }
    try { for (const [a, b] of Object.entries({ kulis_aps_tanit: "1", ...(yer || {}) })) if (localStorage.getItem(a) === null) localStorage.setItem(a, b) } catch (e) {} }, [_an, _yer, _gl]); return c };
const VAR = "#perdeOv.yy.yy-gor", cik = (p, ms = 16000) => p.waitForSelector(VAR, { timeout: ms }).then(() => true).catch(() => false), yok = p => p.evaluate(() => !document.querySelector("#perdeOv"));
const git = async (ad, o, f) => { try { const { ctx, p } = await ac(o); try { await f(p); if (p._hata.length) say(ad + ": kod hatası yok", false, p._hata.join()) } finally { await ctx.close() } } catch (e) { say(ad, false, String(e).slice(0, 300)) } };
const EKRAN = [["iPhone 13", iP], ["320x460", { viewport: { width: 320, height: 460 }, isMobile: true, hasTouch: true }], ["360x640", { viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true }], ["yan 844x390", { viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true }], ["tablet", { viewport: { width: 820, height: 1180 }, isMobile: true, hasTouch: true }], ["bilgisayar", { viewport: { width: 1280, height: 800 } }]];
for (const [ad, c] of EKRAN) await git(ad, { ...c, _an: GECE }, async p => {
  if (!await cik(p)) return say(ad + ": perde çıkıyor", false);
  await p.waitForSelector("#perdeOv.yy-soz", { timeout: 60000 }); await p.waitForTimeout(1900);
  const r = await p.evaluate(() => { const k = s => { const e = document.querySelector("#perdeOv " + s), b = e.getBoundingClientRect(); return { u: b.top, a: b.bottom, l: b.left, r: b.right } }, y = k(".yy-yazi b"), s = k(".yy-yazi span"), g = k(".yy-gec button"), d = k('[data-k="7"] img'), alt = Math.max(y.a, s.a);
    return { sirali: d.a <= y.u + 14 && alt <= g.u && g.a <= innerHeight, icte: d.r <= innerWidth && y.l >= 0 && y.r <= innerWidth, alti: getComputedStyle(document.querySelector('#perdeOv [data-k="6"]')).visibility, d: Math.round(d.a), y: Math.round(y.u), alt: Math.round(alt), g: Math.round(g.u), kutlama: document.querySelector("#perdeOv .yy-yazi b").textContent === "Mutlu yıllar", ustte: !!document.elementFromPoint(innerWidth / 2, innerHeight / 2).closest("#perdeOv") } });
  say(ad + ": 2027, yazı ve buton üst üste binmiyor", r.sirali && r.icte && r.alti === "hidden" && r.kutlama && r.ustte, JSON.stringify(r));
  if (process.env.GORUNTU) await p.screenshot({ path: `${process.env.GORUNTU}/yy-${ad.replace(/\W+/g, "-")}.png` });
  await p.click("#perdeOv .yy-gec button"); await p.waitForTimeout(1300); say(ad + ": butonla kapanıyor, akış yerinde", await yok(p) && await p.evaluate(() => !!document.querySelector("article.it"))) });
await git("bir kez", { ...iP, _an: GECE }, async p => { const v = await cik(p); await p.waitForTimeout(900);
  const y = await p.evaluate(() => ({ c: hkGorOku().has("yy-2027"), h: (SNK.son && SNK.son.hk || S.senkron && S.senkron.hk || []).includes("yy-2027") })); say("Görüldüğü cihaza ve hesaba yazılıyor", v && y.c && y.h, JSON.stringify(y));
  await p.mouse.click(180, 300); await p.waitForTimeout(1300); const k = await yok(p); await p.waitForTimeout(4000); say("Dokununca geçiyor, ikinci kez çıkmıyor", k && await yok(p)) });
await git("geri", { ...iP, _an: GECE }, async p => { await cik(p); const u = p.url(), v = await p.evaluate(() => { const v = !!document.querySelector("#perdeOv.yy"), b = Date.now(); ustKapat("geri"); return { v, kapaniyor: document.querySelector("#perdeOv.yy").classList.contains("yy-git"), b } });
  // yavaş makinede kareler geç çizilir: sabit süre yerine perdenin gitmesi beklenir
  const g = await p.waitForSelector("#perdeOv", { state: "detached", timeout: 15000 }).then(() => true).catch(() => false), ms = await p.evaluate(b => Date.now() - b, v.b); say("Geri tuşu perdeyi kapatıyor, siteden çıkarmıyor", v.v && v.kapaniyor && g && p.url() === u, JSON.stringify({ ...v, g, ms, ayni: p.url() === u })) });
await git("başka cihaz", { ...iP, _an: GECE, _yer: { kulis_hk_gor: '["yy-2027"]' } }, async p => say("İzleyene çıkmıyor", !await cik(p, 7000)));
for (const [ad, an] of [["31 Aralık 23:30'da", "2026-12-31T23:30:00"], ["3 Ocak 00:01'de", "2027-01-03T00:01:00"]]) await git(ad, { ...iP, _an: T(an) }, async p => say(ad + " çıkmıyor", !await cik(p, 7000)));
await git("2 Ocak", { ...iP, _an: T("2027-01-02T23:00:00") }, async p => say("2 Ocak 23:00'te hâlâ çıkıyor", await cik(p)));
await git("gece yarısı", { ...iP, _an: T("2026-12-31T23:59:40") }, async p => { const s = () => p.evaluate(() => Date.now()); const once = await yok(p) && await s() < T("2027-01-01T00:00:00"); const v = await cik(p, 30000), z = await s() - T("2027-01-01T00:00:00"); say("Sitede bekleyene 00:00'da açılıyor", once && v && z >= 0 && z < 9000, z + " ms sonra") });
await git("sohbet", { ...iP, _an: T("2026-12-31T23:59:48") }, async p => { await p.evaluate(() => { state.tab = "mesajlar"; render(); openChat(0) }); const a = await cik(p, 20000); await p.evaluate(() => closeChat()); say("Sohbeti bölmüyor, çıkınca açılıyor", !a && await cik(p, 9000)) });
await git("pencere", { ...iP, _an: T("2026-12-31T23:59:48") }, async p => { await p.evaluate(() => openSheet("<h2>x</h2><textarea id=dnm></textarea>")); const a = await cik(p, 20000); await p.evaluate(() => closeSheet()); say("Açık pencereyi bölmüyor, kapanınca açılıyor", !a && await cik(p, 9000)) });
await git("arama", { ...iP, _an: GECE }, async p => { await cik(p); await p.evaluate(() => { try { showIncoming({ id: "a1", from: "u1", to: "u_ben", type: "voice", status: "ring" }) } catch (e) {} }); say("Arama gelince perde kalkıyor", await yok(p)) });
await git("webgl yok", { ...iP, _an: GECE, _gl: true }, async p => { const v = await cik(p); await p.waitForTimeout(600); const d = await p.evaluate(() => { const c = document.querySelector("#perdeOv .yy-perde"), x = c.getContext("2d").getImageData(c.width >> 2, c.height >> 1, 1, 1).data; return x[0] > 40 && x[3] === 255 }); if (process.env.GORUNTU) await p.screenshot({ path: `${process.env.GORUNTU}/yy-duz.png` }); say("WebGL yoksa düz perde çiziliyor", v && d) });
{ const c = await browser.newContext({ ...iP, locale: "tr-TR", serviceWorkers: "block", _an: GECE }), p = await c.newPage(); await c.route(/gstatic|googleapis|cloudfunctions|google|facebook|run\.app/, r => r.abort()); await p.goto(SITE); say("Misafire çıkmıyor", !await cik(p, 8000)); await c.close() }
await browser.close(); console.log(hata ? `❌ ${hata} sorun` : "✅ hepsi temiz"); process.exit(hata ? 1 : 0);
