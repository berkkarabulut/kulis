// Apple ile giriş butonu testi (20 Aralık 2026): sadece iPhone uygulamasında görünmeli; Android uygulaması ve web'de yok.
import { chromium, devices } from "playwright";
const URL = process.env.HEDEF_URL || "http://localhost:8765/";
const CIKTI = process.env.CIKTI || ".";
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const sorun = [];
const ortamlar = [["ios", "iPhone 13"], ["ios", "iPhone SE"], ["android", "Pixel 7"], ["web", "iPhone 13"], ["web", "Pixel 7"], ["webmasa", null]];
for (const tema of ["dark", "light"]) for (const [ort, cihazAd] of ortamlar) {
  const cihaz = cihazAd ? devices[cihazAd] : { viewport: { width: 1366, height: 820 } };
  const ctx = await browser.newContext({ ...cihaz, locale: "tr-TR", colorScheme: tema });
  const page = await ctx.newPage(); const pe = [];
  page.on("pageerror", e => { const m = String(e); if (!/dynamically imported module|Failed to fetch/.test(m)) pe.push(m.slice(0, 200)) });
  await page.route(/gstatic\.com|googleapis|firebase/, r => r.abort());
  await page.addInitScript(o => {
    const taban = { ready: true, isLink: () => false, onAuth: () => () => {}, googleDonus: () => Promise.resolve(null), appleVar: () => o === "ios", apple: async () => { window.__apple = (window.__apple || 0) + 1; throw Object.assign(new Error("x"), { code: "auth/account-exists-with-different-credential" }) } };
    window.KDB = new Proxy(taban, { get: (t, k) => k in t ? t[k] : (typeof k === "string" ? () => Promise.resolve(null) : undefined), set: (t, k, v) => (t[k] = v, true) });
    if (o === "ios" || o === "android") window.Capacitor = { isNativePlatform: () => true, getPlatform: () => o, Plugins: {}, isPluginAvailable: () => false };
  }, ort);
  await page.goto(URL + "?_=" + Date.now(), { waitUntil: "load" }); await page.waitForTimeout(2000);
  await page.evaluate(t => { document.documentElement.dataset.theme = t; ob.provider = null; ob.step = 0; document.querySelector("#onb").hidden = false; drawOnb() }, tema);
  await page.waitForTimeout(400);
  const d = await page.evaluate(() => {
    const b = document.querySelector('#onb [data-prov="apple"]'), g = document.querySelector('#onb [data-prov="google"]');
    const r = b && b.getBoundingClientRect(), rg = g && g.getBoundingClientRect(), onb = document.querySelector("#onb");
    return { apple: !!b, google: !!g, w: r && Math.round(r.width), gw: rg && Math.round(rg.width), tasma: !!(r && (r.left < 0 || r.right > innerWidth)), yazi: b && b.textContent.trim() };
  });
  const ad = `${tema}/${ort}/${cihazAd || "masa"}`;
  if (!d.google) sorun.push(`${ad}: Google butonu yok`);
  if (ort === "ios" && !d.apple) sorun.push(`${ad}: iPhone uygulamasında Apple butonu yok`);
  if (ort !== "ios" && d.apple) sorun.push(`${ad}: Apple butonu görünmemesi gereken yerde görünüyor`);
  if (d.apple && d.w !== d.gw) sorun.push(`${ad}: Apple butonu Google'la aynı genişlikte değil (${d.w}/${d.gw})`);
  if (d.apple && d.yazi !== "Apple ile kaydol") sorun.push(`${ad}: buton yazısı ${d.yazi}`);
  if (d.tasma) sorun.push(`${ad}: Apple butonu ekrandan taşıyor`);
  if (d.apple) {
    await page.click('#onb [data-prov="apple"]'); await page.waitForTimeout(600);
    const t = await page.evaluate(() => ({ n: window.__apple || 0, toast: (document.querySelector("#toast") || {}).textContent || "" }));
    if (t.n !== 1) sorun.push(`${ad}: Apple girişi çağrılmadı (${t.n})`);
    if (!/zaten üyesin/.test(t.toast)) sorun.push(`${ad}: aynı mail uyarısı çıkmadı (${t.toast})`);
  }
  await page.screenshot({ path: `${CIKTI}/${tema}-${ort}-${(cihazAd || "masa").replace(/\s/g, "")}.png` });
  // Premium ekranı: iPhone uygulamasında fiyat / Google Play yok; diğerlerinde eski ekran
  await page.evaluate(() => { try { closeSheet() } catch (e) {} document.querySelector("#onb").hidden = true; showPremiumRemote("test") }); await page.waitForTimeout(500);
  const pr = await page.evaluate(() => { const sh = document.querySelector("#sheet"); return { t: sh ? sh.innerText : "", ayar: 0 } });
  if (ort === "ios") {
    if (/Google Play|₺|abone ol/i.test(pr.t)) sorun.push(`${ad}: iPhone'da Premium ekranında fiyat/Google Play var`);
    if (!/henüz yok/.test(pr.t)) sorun.push(`${ad}: iPhone Premium bilgi ekranı açılmadı`);
    await page.screenshot({ path: `${CIKTI}/${tema}-${ort}-${(cihazAd || "masa").replace(/\s/g, "")}-premium.png` });
  } else if (!/₺/.test(pr.t)) sorun.push(`${ad}: Premium ekranı bozuldu (fiyat yok)`);
  const ckb = await page.evaluate(() => (document.querySelector("#ckb") || {}).innerText || "");
  if (ckb && ort === "ios" && /Meta/.test(ckb)) sorun.push(`${ad}: iPhone'da çerez penceresi Meta Pikseli diyor`);
  if (ckb && ort !== "ios" && !/Meta/.test(ckb)) sorun.push(`${ad}: çerez penceresinden Meta cümlesi düşmüş`);
  const ios = await page.evaluate(() => typeof IOS_UYG !== "undefined" && IOS_UYG);
  if (ios !== (ort === "ios")) sorun.push(`${ad}: IOS_UYG yanlış (${ios})`);
  if (pe.length) sorun.push(`${ad}: sayfa hatası ${pe.join(" | ")}`);
  await ctx.close();
}
await browser.close();
if (sorun.length) { console.log("SORUN:\n" + sorun.join("\n")); process.exit(1); }
console.log("Apple giriş testi: hepsi tamam (2 tema x 6 ortam)");
