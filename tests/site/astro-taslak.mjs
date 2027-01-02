// Astrolog masasında Gemini taslağı (2 Ocak 2027): kutu dolu açılır, kimin yazdığı görünür, sonuna kadar kaydırılmadan Gönder göndermez (kendi yazdığında aranmaz); taslak ekran açıkken düşerse kendiliğinden gelir, acil konuda uyarı çıkar.
import { chromium, devices } from "playwright";
const ADRES = process.env.HEDEF_URL || "http://localhost:8765/", CIKTI = process.env.CIKTI || ".";
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), sorun = [];
const T = "Merhaba ayışığı\n\n" + "Haritanda sabırlı bir taraf var, bunu iyi kullan. ".repeat(45).trim() + "\n\nİkinci paragraf burada.\n\nSevgiler, Kulis Astroloğu";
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
  const btn = () => page.evaluate(() => { const g = document.querySelector(".as-gon"), m = document.querySelector("[data-asgo]:not([data-sonraki])"), t = document.querySelector("#asCvp"); return { y: g.textContent, k: g.classList.contains("as-oku"), d: g.disabled, m: m.disabled, top: Math.round(t.scrollTop), giden: GIDEN.length, tas: g.scrollWidth > g.clientWidth + 1 } });
  const bas = () => page.evaluate(() => document.querySelector(".as-gon").click()), kay = y => page.evaluate(y => { const t = document.querySelector("#asCvp"); t.scrollTop = y < 0 ? t.scrollHeight : y }, y);
  await page.evaluate(() => asAc("q1")); await page.waitForTimeout(600); let u = await btn(); k("okunmadan kilitli", u.k && u.m && /sonuna kadar oku/.test(u.y) && !u.tas, u);
  await bas(); await page.waitForTimeout(900); u = await btn(); k("kilitliyken basınca gitmez, pencere baştan açılır", u.giden === 0 && u.k && u.top === 0 && await page.evaluate(() => document.querySelector("#asYz").classList.contains("acik")), u); await page.screenshot({ path: `${CIKTI}/taslak-${ad}-4kilit.png` });
  await kay(150); await page.waitForTimeout(300); await page.evaluate(() => openAdminRemote()); await page.waitForTimeout(700); u = await btn(); k("yarıda hâlâ kilitli, panel yenilenince kaldığı yerde", u.k && Math.abs(u.top - 150) < 8, u);
  await page.keyboard.press("Control+Enter").catch(() => {}); await kay(-1); await page.waitForTimeout(400); u = await btn(); k("sona inince açıldı", !u.k && !u.d && !u.m && u.y === "Gönder ve sıradakine geç" && u.giden === 0 && !u.tas, u); await page.screenshot({ path: `${CIKTI}/taslak-${ad}-5acik.png` });
  await page.evaluate(t => TSK({ q1: { t: t.replace("İkinci", "Yepyeni"), by: "m2", n: "mod", ts: Date.now() } }), T); await page.waitForTimeout(700); u = await btn(); k("taslak değişince yeniden okunur", u.k, u);
  await page.evaluate(t => TSK({ q1: { t, by: "gemini", n: "Gemini", ts: Date.now() } }), T); await page.waitForTimeout(600); await kay(0); await kay(-1); await page.waitForTimeout(400); u = await btn(); k("yeniden okununca açıldı", !u.k, u);
  await page.evaluate(() => { const t = document.querySelector("#asCvp"); t.value = t.value.replace("İkinci paragraf", "İkinci düzeltilmiş paragraf"); t.dispatchEvent(new Event("input")) }); u = await btn(); k("okuduktan sonra düzeltince kilitlenmez", !u.k, u);
  await page.evaluate(() => asAc("q2")); await page.waitForTimeout(300); await page.evaluate(() => { const t = document.querySelector("#asCvp"); t.value = "Merhaba\n\n" + "kendi yazdığım cevap. ".repeat(80); t.dispatchEvent(new Event("input")) }); u = await btn(); k("kendi yazdığında okuma aranmaz", !u.k && !u.d, u);
  await page.evaluate(() => document.querySelector('[data-aststemiz]').click()); await page.evaluate(() => asAc("q1")); await page.waitForTimeout(300);
  const SON = T.replace("İkinci paragraf", "İkinci düzeltilmiş paragraf"); await bas(); await page.waitForTimeout(300);
  const g = await page.evaluate(() => GIDEN); k("gönderilen metin aynen kutudaki", g.length === 1 && g[0][0] === "q1" && g[0][1] === SON, g);
  k("sayfa hatası", !pe.filter(x => !/KDB\.|kulis-db|Failed to fetch/.test(x)).length, pe); await ctx.close();
}
await browser.close(); if (sorun.length) { console.error("❌ Astrolog taslağı:\n - " + sorun.join("\n - ")); process.exit(1) } console.log("✅ Astrolog taslağı testi geçti");
