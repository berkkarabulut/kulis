// "Ücretsiz katıl" testi (21 Aralık 2026): Android uygulamasında önce Google/e-posta seçimi açılır,
// Google dolu (ana) buton olur. Web ve iPhone uygulamasında eskisi gibi direkt e-posta ekranı açılır.
import { chromium, devices } from "playwright";
const URL = process.env.HEDEF_URL || "http://localhost:8765/";
const CIKTI = process.env.CIKTI || ".";
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const sorun = [];
const ortamlar = [["android", "Pixel 7"], ["android", "Galaxy S9+"], ["ios", "iPhone 13"], ["web", "iPhone 13"], ["web", "Pixel 7"], ["webmasa", null]];
for (const tema of ["dark", "light"]) for (const [ort, cihazAd] of ortamlar) {
  const cihaz = cihazAd ? devices[cihazAd] : { viewport: { width: 1366, height: 820 } };
  const ctx = await browser.newContext({ ...cihaz, locale: "tr-TR", colorScheme: tema });
  const page = await ctx.newPage(); const pe = [];
  page.on("pageerror", e => { const m = String(e); if (!/dynamically imported module|Failed to fetch/.test(m)) pe.push(m.slice(0, 200)) });
  await page.route(/gstatic\.com|googleapis|firebase/, r => r.abort());
  await page.addInitScript(o => {
    const taban = { ready: true, isLink: () => false, onAuth: () => () => {}, googleDonus: () => Promise.resolve(null), appleVar: () => o === "ios", google: async () => { window.__g = (window.__g || 0) + 1; throw Object.assign(new Error("x"), { code: "auth/popup-closed-by-user" }) } };
    window.KDB = new Proxy(taban, { get: (t, k) => k in t ? t[k] : (typeof k === "string" ? () => Promise.resolve(null) : undefined), set: (t, k, v) => (t[k] = v, true) });
    if (o === "ios" || o === "android") window.Capacitor = { isNativePlatform: () => true, getPlatform: () => o, Plugins: {}, isPluginAvailable: () => false };
  }, ort);
  await page.goto(URL + "?_=" + Date.now(), { waitUntil: "load" }); await page.waitForTimeout(2000);
  const ad = `${tema}/${ort}/${cihazAd || "masa"}`;
  const hazir = await page.evaluate(t => { document.documentElement.dataset.theme = t; if (typeof MSF === "undefined") return "MSF yok";
    if (typeof REMOTE !== "undefined" && !REMOTE) return "REMOTE kapalı";
    document.querySelector("#onb").hidden = true; const ck = document.querySelector("#ckb"); if (ck) ck.hidden = true; ob.provider = null; ob.step = 0;
    MSF.on = true; MSF.hazir = true; state.me = null; R.mapped = R.mapped || [];
    if (!document.querySelector("[data-msf-hero]")) { try { vAkis() } catch (e) { return "vAkis: " + e } }
    return document.querySelector("[data-msf-hero]") ? "ok" : "hero yok" }, tema);
  if (hazir !== "ok") { sorun.push(`${ad}: ${hazir}`); await ctx.close(); continue }
  await page.click("[data-msf-hero]"); await page.waitForTimeout(900);
  const d = await page.evaluate(() => {
    const onb = document.querySelector("#onb"), g = onb.querySelector('[data-prov="google"]'), e = onb.querySelector('[data-prov="eposta"]'), em = onb.querySelector("#kim,#email");
    const ekranda = x => { if (!x) return false; const r = x.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight };
    const vis = x => !!(x && x.getBoundingClientRect().height > 0);
    return { acik: !onb.hidden, google: vis(g), eposta: vis(e), gAna: !!(g && !g.classList.contains("line")), eAna: !!(e && !e.classList.contains("line")), emailKutu: vis(em), prov: ob.provider,
      tasma: [g, e].some(x => x && (x.getBoundingClientRect().left < 0 || x.getBoundingClientRect().right > innerWidth)), kapat: !!document.querySelector("#msfGeri"), gEkranda: ekranda(g), gUstte: !!(g && e && g.getBoundingClientRect().top < e.getBoundingClientRect().top) };
  });
  if (!d.acik) sorun.push(`${ad}: kayıt ekranı açılmadı`);
  if (!d.kapat) sorun.push(`${ad}: kapat butonu yok`);
  if (ort === "android") {
    if (!d.google || !d.eposta) sorun.push(`${ad}: seçim ekranı yok (google ${d.google}, eposta ${d.eposta}, prov ${d.prov})`);
    if (!d.gAna || d.eAna) sorun.push(`${ad}: Google ana buton değil`);
    if (d.tasma) sorun.push(`${ad}: buton ekrandan taşıyor`);
    if (!d.gEkranda) sorun.push(`${ad}: Google butonu kaydırmadan görünmüyor`);
    if (!d.gUstte) sorun.push(`${ad}: Google butonu e-postanın üstünde değil`);
    await page.screenshot({ path: `${CIKTI}/${tema}-${ort}-${cihazAd.replace(/\W/g, "")}.png` });
    await page.click('#onb [data-prov="google"]'); await page.waitForTimeout(500);
    if ((await page.evaluate(() => window.__g || 0)) < 1) sorun.push(`${ad}: Google butonu girişi başlatmadı`);
    // e-posta yolu da açılıyor mu
    await page.evaluate(() => { ob.provider = null; ob.step = 0; drawOnb() }); await page.waitForTimeout(300);
    await page.click('#onb [data-prov="eposta"]'); await page.waitForTimeout(400);
    if (!(await page.evaluate(() => !!document.querySelector("#onb #email, #onb #kim")))) sorun.push(`${ad}: seçimden e-posta ekranına geçilmedi`);
  } else {
    if (d.prov !== "eposta" || !d.emailKutu) sorun.push(`${ad}: web/iPhone'da direkt e-posta ekranı açılmadı (prov ${d.prov})`);
    const w = await page.evaluate(() => { ob.provider = null; ob.step = 0; drawOnb(); const g = document.querySelector('#onb [data-prov="google"]'), e = document.querySelector('#onb [data-prov="eposta"]');
      return { eAna: !!(e && !e.classList.contains("line")), eUstte: !!(g && e && e.getBoundingClientRect().top < g.getBoundingClientRect().top) } });
    if (!w.eAna || !w.eUstte) sorun.push(`${ad}: web/iPhone seçim ekranı değişmiş (e-posta ana ve üstte olmalı)`);
  }
  if (pe.length) sorun.push(`${ad}: sayfa hatası ${pe.join(" | ")}`);
  await ctx.close();
}
await browser.close();
if (sorun.length) { console.log("SORUN:\n" + sorun.join("\n")); process.exit(1); }
console.log("Ücretsiz katıl testi: hepsi tamam (2 tema x 6 ortam)");
