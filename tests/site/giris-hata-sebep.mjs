// Giriş hatasının sebebi (28 Aralık 2026): Google, Apple ve e-posta kodu hata verince sayaçla birlikte hatanın kodu ve site sürümü gidiyor mu; vazgeçen kişi hata sayılmıyor mu; kişinin yazdığı e-posta gitmiyor mu; ekranda gördüğü aynı mı.
// Derlenmiş dosyalar kulistr.com adresiymiş gibi verilir, istekler yakalanır, canlıya hiçbir şey gitmez.  Kullanım: DIST=dist node tests/site/giris-hata-sebep.mjs
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import pw from "playwright";
const KOK = path.join(path.dirname(fileURLToPath(import.meta.url)), "../.."), DIST = path.resolve(KOK, process.env.DIST || "dist");
const TIP = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".png": "image/png", ".webmanifest": "application/json" };
const IOS = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 KulisIOS/12", AND = "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";
const br = await pw.chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
let kalan = 0; const k = (ad, ok, not = "") => { console.log(`${ok ? "✅" : "❌"} ${ad}${ok ? "" : " — " + not}`); if (!ok) kalan++; };
const D = [
  ["Google, tarayıcı, internet yok", AND, null, "google", "auth/network-request-failed", "Firebase: Error (auth/network-request-failed).", "gHata", /^auth\/network-request-failed$/, /Google ile giriş olmadı/],
  ["Google, pencere engellendi", AND, null, "google", "auth/popup-blocked", "Firebase: Error (auth/popup-blocked).", "gHata", /^auth\/popup-blocked$/, /penceresi engellendi/],
  ["Google, Android uygulaması", AND, "android", "google", undefined, "10: No credentials available", "gHata", /^10: No credentials available$/, /E-postanı yaz/],
  ["Google, kişi vazgeçti", AND, null, "google", "auth/popup-closed-by-user", "kapandı", "gHata", null, null],
  ["Google, uygulamada kapandı", AND, "android", "google", "auth/popup-closed-by-user", "kapandı", "gHata", null, /olmadıysa e-postanı yaz/],
  ["Apple, iPhone uygulaması", IOS, "ios", "apple", "auth/internal-error", "The operation failed 1000", "aHata", /^auth\/internal-error: The operation failed 1000$/, /Apple ile giriş olmadı/],
  ["Apple, kişi vazgeçti", IOS, "ios", "apple", "auth/popup-closed-by-user", "x", "aHata", null, null],
  ["E-posta kodu gitmedi", AND, null, "kod", "functions/internal", "kota", "kodHata", /^functions\/internal: kota$/, /kod gönderemiyoruz/],
];
for (const [ad, ua, plat, yol, code, message, olay, bek, yazi] of D) for (const vp of [{ width: 360, height: 640 }, { width: 412, height: 915 }]) {
  const ctx = await br.newContext({ userAgent: ua, viewport: vp, isMobile: true, hasTouch: true, serviceWorkers: "block", locale: "tr-TR" }), giden = [], pe = [];
  await ctx.route("**/*", r => { const u = new URL(r.request().url());
    if (/misafirOlay/.test(u.pathname)) { try { giden.push(JSON.parse(r.request().postData()).data) } catch (e) {} return r.fulfill({ contentType: "application/json", headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*" }, body: "{}" }); }
    if (u.hostname !== "kulistr.com") return r.abort();
    const f = [DIST, KOK].map(d => path.join(d, u.pathname === "/" ? "index.html" : decodeURIComponent(u.pathname))).find(x => fs.existsSync(x) && fs.statSync(x).isFile());
    return f ? r.fulfill({ contentType: TIP[path.extname(f)] || "application/octet-stream", body: fs.readFileSync(f) }) : r.fulfill({ status: 404, body: "" }); });
  await ctx.addInitScript(p => { Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false }); if (p) window.Capacitor = { isNativePlatform: () => true, getPlatform: () => p, Plugins: { FirebaseAuthentication: {} }, isPluginAvailable: () => false }; }, plat);
  const p = await ctx.newPage(); p.on("pageerror", e => { if (!/dynamically imported|Failed to fetch/.test(String(e))) pe.push(String(e).slice(0, 160)) });
  await p.goto("https://kulistr.com/" + (plat ? "?src=cap" : ""), { waitUntil: "load" }); await p.waitForFunction(() => typeof msfSay === "function" && typeof drawOnb === "function", null, { timeout: 20000 }); await p.waitForTimeout(1800);
  const t = await p.evaluate(async ({ yol, code, message }) => {
    const t = []; new MutationObserver(() => document.querySelectorAll("[class*=toast],#toast").forEach(x => { const s = (x.textContent || "").trim(); if (s && !t.includes(s)) t.push(s) })).observe(document.body, { subtree: true, childList: true, characterData: true });
    const h = () => Promise.reject(Object.assign(new Error(message), code ? { code } : {}));
    window.KDB = window.KDB || {}; Object.assign(window.KDB, { google: h, apple: h, kodGonder: h, appleVar: () => true });
    document.querySelector("#onb").hidden = false; ob.provider = null; ob.step = 0; drawOnb();
    if (yol === "kod") { ob.provider = "eposta"; ob.kimMod = "eposta"; ob.kim = "gizli.kisi@example.com"; drawOnb(); await kodIste() }
    else { const b = document.querySelector(`#onb [data-prov="${yol}"]`); if (!b) return ["BUTON YOK"]; b.click() }
    await new Promise(r => setTimeout(r, 900)); return t }, { yol, code, message });
  const g = giden.filter(x => x.olay === olay), y = g[0] || {}, a = `${ad} (${vp.width})`;
  if (bek) k(a + ": sebep ve sürüm gidiyor", g.length === 1 && bek.test(y.neden || "") && !!y.v, JSON.stringify(g));
  else k(a + ": hata sayılmıyor", !g.length, JSON.stringify(g));
  k(a + ": başka adımda sebep yok, yazılan e-posta gitmiyor", giden.every(x => x.olay === olay || !("neden" in x)) && !/gizli\.kisi|example/.test(JSON.stringify(giden)), JSON.stringify(giden));
  k(a + ": ekranda gördüğü aynı", yazi ? t.some(s => yazi.test(s)) : !t.some(s => /giriş olmadı|engellendi|BUTON/.test(s)), JSON.stringify(t));
  k(a + ": sayfa hatası yok", !pe.length, pe.join(" | ")); await ctx.close();
}
await br.close(); console.log(kalan ? `\n❌ ${kalan} sorun` : "\n✅ Hepsi geçti"); process.exit(kalan ? 1 : 0);
