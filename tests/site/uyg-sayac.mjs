// Uygulama kurulum/açılış sayaçları (23 Aralık 2026): iPhone kendi sayacına, Android kendi sayacına gidiyor mu; web hiç saymıyor mu.
// Derlenmiş dosyalar kulistr.com adresiymiş gibi tarayıcıya verilir (sayaçlar sadece orada çalışır). İstekler yakalanır, canlıya hiçbir sayı gitmez.
// Kullanım: DIST=dist node tests/site/uyg-sayac.mjs   (repo kökünden ya da tests/site içinden)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pw from "playwright";
const KOK = path.join(path.dirname(fileURLToPath(import.meta.url)), "../.."), DIST = path.resolve(KOK, process.env.DIST || "dist");
const TIP = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".png": "image/png", ".webmanifest": "application/json" };
const IOS = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)", AND = "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";
const HEP = ["uygKurulum", "uygActi", "iosKurulum", "iosActi"];
const br = await pw.chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
let kalan = 0; const kaydet = (ad, ok, not = "") => { console.log(`${ok ? "✅" : "❌"} ${ad}${ok ? "" : " — " + not}`); if (!ok) kalan++; };
async function ortam(ad, ua, plat, yol, ilk, ikinci) {
  const ctx = await br.newContext({ userAgent: ua, viewport: { width: 390, height: 800 }, isMobile: true, hasTouch: true, serviceWorkers: "block", locale: "tr-TR" });
  let giden = [];
  await ctx.route("**/*", r => {
    const u = new URL(r.request().url());
    if (/misafirOlay/.test(u.pathname)) { try { giden.push(JSON.parse(r.request().postData()).data.olay) } catch (e) {} return r.fulfill({ contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: "{}" }); }
    if (u.hostname !== "kulistr.com") return r.abort();
    const f = [DIST, KOK].map(d => path.join(d, u.pathname === "/" ? "index.html" : decodeURIComponent(u.pathname))).find(x => x.startsWith(KOK) || x.startsWith(DIST) ? fs.existsSync(x) && fs.statSync(x).isFile() : false);
    return f ? r.fulfill({ contentType: TIP[path.extname(f)] || "application/octet-stream", body: fs.readFileSync(f) }) : r.fulfill({ status: 404, body: "" });
  });
  await ctx.addInitScript(p => {
    Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false });
    if (p) window.Capacitor = { isNativePlatform: () => true, getPlatform: () => p, Plugins: {}, isPluginAvailable: () => false };
  }, plat);
  const say = async () => { giden = []; const p = await ctx.newPage(); await p.goto("https://kulistr.com" + yol, { waitUntil: "load" });
    await p.waitForFunction(() => typeof uygSay === "function" && typeof cihazAnahtar === "function", null, { timeout: 20000 }); await p.waitForTimeout(1500); await p.close();
    return giden.filter(o => HEP.includes(o)).sort().join(",") };
  const a = await say(); kaydet(`${ad}: ilk açılış → ${ilk || "hiçbiri"}`, a === ilk, a);
  const b = await say(); kaydet(`${ad}: ikinci açılış → ${ikinci || "hiçbiri"}`, b === ikinci, b);
  await ctx.close();
}
await ortam("iPhone uygulaması", IOS + " Mobile/15E148 KulisIOS/11", "ios", "/?src=cap", "iosActi,iosKurulum", "iosActi");
await ortam("Android uygulaması", AND, "android", "/?src=cap", "uygActi,uygKurulum", "uygActi");
await ortam("iPhone Safari", IOS + " Version/18.1 Mobile/15E148 Safari/604.1", null, "/", "", "");
await ortam("Android Chrome", AND, null, "/", "", "");
await br.close();
console.log(kalan ? `\n❌ ${kalan} sorun` : "\n✅ Hepsi geçti"); process.exit(kalan ? 1 : 0);
