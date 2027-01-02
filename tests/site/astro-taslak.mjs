// Astrolog masasında Gemini taslağı (2 Ocak 2027): kutu dolu açılır, kimin yazdığı görünür, Gönder açıktır; taslak ekran açıkken düşerse kendiliğinden gelir, acil konuda uyarı çıkar.
import { chromium, devices } from "playwright";
const ADRES = process.env.HEDEF_URL || "http://localhost:8765/", CIKTI = process.env.CIKTI || ".";
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), sorun = [];
const T = "Merhaba ayışığı\n\n" + "Haritanda sabırlı bir taraf var, bunu iyi kullan. ".repeat(20).trim() + "\n\nİkinci paragraf burada.\n\nSevgiler, Kulis Astroloğu";
for (const [ad, cihaz] of [["iphone", devices["iPhone 13"]], ["pixel", devices["Pixel 7"]], ["masaustu", { viewport: { width: 1366, height: 768 } }]]) {
  const ctx = await browser.newContext({ ...cihaz, locale: "tr-TR" }), page = await ctx.newPage(), pe = [], k = (n, ok, not) => { if (!ok) sorun.push(`${ad}: ${n} ${JSON.stringify(not ?? "")}`) };
  page.on("pageerror", e => pe.push(String(e).slice(0, 200)));
  await page.goto(ADRES + "?_=" + Date.now(), { waitUntil: "load" }); await page.waitForTimeout(2000);
  await page.addStyleTag({ content: "#onb,#ckb{display:none!important}" });
  await page.evaluate(async () => {
    window.KDB = window.KDB || {}; window.GIDEN = []; KDB.astroTaslakDinle = cb => { window.TSK = cb; cb({}) }; KDB.astroTaslakYaz = async () => {}; KDB.astroCevap = async (id, v) => { GIDEN.push([id, v]) };
    R.admin = true; R.owner = true; R.uid = "ben"; R.usersRaw = [{ id: "u1", n: "ayışığı", g: "Kadın", s: "yengec", createdAt: Date.now() - 864e5 }]; R.posts = [];
    R.astroAdm = ["q1", "q2"].map((id, i) => ({ id, uid: "u1", n: "ayışığı", metin: "Aşk bana ne kadar yakın, merak ediyorum", konu: "ask", s: "yengec", ts: Date.now() - (90 - i) * 6e4, durum: "bekl" }));
    try { await openAdmin() } catch (x) {} await new Promise(r => setTimeout(r, 1200)); R.asTskD = false; asTaslakBasla(); ADM.tab = "astro"; ADM.asId = "q1"; openAdminRemote();
  });
  await page.waitForTimeout(400);
  const oku = () => page.evaluate(() => ({ v: document.querySelector("#asCvp").value, b: document.querySelector("#asTskBilgi").textContent, g: document.querySelector(".as-gon").disabled, y: document.documentElement.scrollWidth > innerWidth + 1, o: document.querySelector(".as-yz-onz span").textContent }));
  let d = await oku(); k("taslak yokken kutu boş", d.v === "" && d.g, d);
  await page.evaluate(t => TSK({ q1: { t, by: "gemini", n: "Gemini", ts: Date.now() }, q2: { t: "", u: "Acil durum", by: "gemini", n: "Gemini", ts: Date.now() } }), T); await page.waitForTimeout(400);
  d = await oku(); k("taslak ekran açıkken geldi", d.v === T && /Gemini/.test(d.b) && !/aynı anda/.test(d.b) && !d.g && !d.y && /Merhaba ayışığı/.test(d.o), d);
  await page.screenshot({ path: `${CIKTI}/taslak-${ad}-1.png` });
  if (ad !== "masaustu") { await page.tap(".as-yz-onz"); await page.waitForTimeout(700); k("taslak baştan okunur", await page.evaluate(() => document.querySelector("#asCvp").scrollTop) === 0); await page.screenshot({ path: `${CIKTI}/taslak-${ad}-2.png` }); }
  await page.evaluate(() => asAc("q2")); await page.waitForTimeout(300); d = await oku(); k("acil uyarısı", await page.evaluate(() => { const b = document.querySelector(".as-acil"), r = b && b.getBoundingClientRect(); return !!r && r.height > 10 && r.top >= 0 && r.bottom <= innerHeight }) && d.v === "" && /Acil durum/.test(d.b) && d.g && !d.y, d); await page.screenshot({ path: `${CIKTI}/taslak-${ad}-3.png` });
  await page.evaluate(() => asAc(null)); await page.waitForTimeout(300); const l = await page.evaluate(() => document.querySelector(".as-liste").textContent); k("listede Gemini ve acil etiketi", /Taslak: Gemini/.test(l) && /Acil durum/.test(l), l);
  await page.evaluate(() => asAc("q1")); await page.waitForTimeout(300); await page.evaluate(() => document.querySelector(".as-gon").click()); await page.waitForTimeout(300);
  const g = await page.evaluate(() => GIDEN); k("gönderilen metin aynen taslak", g.length === 1 && g[0][0] === "q1" && g[0][1] === T, g);
  k("sayfa hatası", !pe.filter(x => !/KDB\.|kulis-db|Failed to fetch/.test(x)).length, pe); await ctx.close();
}
await browser.close(); if (sorun.length) { console.error("❌ Astrolog taslağı:\n - " + sorun.join("\n - ")); process.exit(1) } console.log("✅ Astrolog taslağı testi geçti");
