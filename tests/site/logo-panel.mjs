// Logoya 5 kez dokununca yönetim açılır, "Kulis" yazısı seçilmez (Berk, 29 Aralık 2026: telefon yazıyı seçip kopyalama menüsü açıyordu, panele giremiyordu).
// Elle: HEDEF_URL=http://localhost:8765/ CHROME=/usr/bin/google-chrome node tests/site/logo-panel.mjs
import { chromium } from "playwright";
const SITE = process.env.HEDEF_URL || "https://kulistr.com/beta/", kaynak = new URL(SITE).origin;
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}); let kalan = 0;
const k = (ad, ok, not = "") => { console.log(`${ok ? "✅" : "❌"} ${ad}${ok ? "" : " — " + JSON.stringify(not)}`); if (!ok) kalan++ };
for (const [w, h, dok] of [[390, 844, 1], [320, 640, 1], [820, 1180, 1], [1280, 800, 0]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, locale: "tr-TR", serviceWorkers: "block", ...(dok ? { isMobile: true, hasTouch: true } : {}) });
  await ctx.route("**/*", r => { const u = r.request().url(); if (/kulis-db/.test(u)) return r.fulfill({ status: 200, contentType: "text/javascript", body: "" }); return u.startsWith(kaynak) || /^(data|blob):/.test(u) ? r.continue() : r.abort() });
  const p = await ctx.newPage(), hata = []; p.on("pageerror", e => { const t = String(e.stack || e); if (!/dynamically imported/.test(t)) hata.push(t.slice(0, 200)) });
  await p.goto(SITE + "?_=" + Date.now(), { waitUntil: "load" }); await p.waitForFunction(() => typeof openAdmin === "function" && typeof R !== "undefined");
  await p.evaluate(() => { const o = document.querySelector("#onb"); if (o) o.hidden = true; document.querySelectorAll("#ckb,.ply-bant").forEach(x => x.remove()); window.AC = 0; openAdmin = () => { AC++ }; state.me = state.me || { n: "deneme" } });
  for (const s of [".brand-ic", ".logo", ".tagline"]) {
    if (!await p.locator(s).first().isVisible()) continue;
    const r = await p.locator(s).first().boundingBox(), x = r.x + r.width / 2, y = r.y + r.height / 2;
    const bas = async (n, ara) => { await p.evaluate(() => { AC = 0; getSelection().removeAllRanges() }); await p.waitForTimeout(1100); for (let i = 0; i < n; i++) { dok ? await p.touchscreen.tap(x, y) : (await p.mouse.move(x, y), await p.mouse.down({ clickCount: i + 1 }), await p.mouse.up({ clickCount: i + 1 })); await p.waitForTimeout(ara) } return p.evaluate(() => [AC, String(getSelection())]) };
    let d = await bas(5, 90); k(`${w} ${s}: hızlı 5 dokunuş paneli bir kez açıyor, yazı seçilmiyor`, d[0] === 1 && !d[1], d);
    d = await bas(5, 750); k(`${w} ${s}: yavaş 5 dokunuş da açıyor`, d[0] === 1 && !d[1], d);
    d = await bas(4, 90); k(`${w} ${s}: 4 dokunuş açmıyor`, d[0] === 0, d);
  }
  const st = await p.evaluate(() => [...document.querySelectorAll(".brand,.brand *")].every(e => getComputedStyle(e).userSelect === "none"));
  k(`${w}: logonun hiçbir parçası seçilemiyor`, st); k(`${w}: sayfa hatası yok`, !hata.length, hata); await ctx.close();
}
await b.close(); console.log(kalan ? `${kalan} sorun` : "hepsi temiz"); process.exit(kalan ? 1 : 0);
