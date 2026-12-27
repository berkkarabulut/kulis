// Şehir/ülke sayacı istemcisi (27 Aralık 2026): gerçek adreste ne gönderiyor, otomatik testte ve betada susuyor mu.
// Canlıya istek gitmez: kulistr.com adresi yerel derlemeden karşılanır. HEDEF_URL=http://localhost:8765/ node tests/site/sehir-sayac.mjs
import { chromium } from "playwright";
const YEREL = (process.env.HEDEF_URL || "http://localhost:8765/").replace(/\/$/, "");
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}); let kotu = 0;
const k = (ad, ok, not = "") => { console.log((ok ? "✅ " : "❌ ") + ad + (ok ? "" : " — " + not)); if (!ok) kotu++; };
async function dene(saat, robot, yol = "/") {
  const ctx = await b.newContext({ timezoneId: saat, serviceWorkers: "block", viewport: { width: 390, height: 844 } }), giden = [];
  await ctx.addInitScript(r => Object.defineProperty(Navigator.prototype, "webdriver", { get: () => r }), robot);
  await ctx.route("**/*", async r => {
    const u = new URL(r.request().url());
    if (/sehirSay/.test(u.pathname)) { giden.push(JSON.parse(r.request().postData()).data); return r.fulfill({ status: 200, headers: { "access-control-allow-origin": "*" }, contentType: "application/json", body: '{"result":{"ok":true}}' }); }
    if (u.hostname !== "kulistr.com") return r.abort();
    const y = await fetch(YEREL + u.pathname.replace(/^\/beta/, "") + u.search).catch(() => null);
    return y ? r.fulfill({ status: y.status, contentType: y.headers.get("content-type") || "text/html", body: Buffer.from(await y.arrayBuffer()) }) : r.abort();
  });
  const p = await ctx.newPage(), hata = []; p.on("pageerror", e => { if (!/dynamically imported|Failed to fetch/.test(String(e))) hata.push(String(e)); });
  await p.goto("https://kulistr.com" + yol, { waitUntil: "domcontentloaded" }); await p.waitForTimeout(8500);
  if (!robot && yol === "/") { await p.reload({ waitUntil: "domcontentloaded" }); await p.waitForTimeout(7000); }
  await ctx.close(); return { giden, hata };
}
let r = await dene("Europe/Istanbul", false); k("Türkiye saatli telefon: günde bir kez, tr=1", r.giden.length === 1 && r.giden[0].tr === 1 && /^[a-z0-9]{8,32}$/.test(r.giden[0].cid), JSON.stringify(r));
k("Gönderilen tek bilgi cihaz kodu ve 1/0, saat dilimi adı gitmiyor", r.giden[0] && Object.keys(r.giden[0]).sort().join() === "cid,tr", JSON.stringify(r.giden));
r = await dene("Europe/Berlin", false); k("Almanya saatli telefon: tr=0", r.giden.length === 1 && r.giden[0].tr === 0, JSON.stringify(r));
r = await dene("America/New_York", true); k("Otomatik test tarayıcısı hiç sayılmıyor", r.giden.length === 0, JSON.stringify(r));
r = await dene("Europe/Istanbul", false, "/beta/"); k("Beta sayılmıyor", r.giden.length === 0, JSON.stringify(r));
await b.close(); console.log(kotu ? kotu + " SORUN" : "HEPSİ TEMİZ"); process.exit(kotu ? 1 : 0);
