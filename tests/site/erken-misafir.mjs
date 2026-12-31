// İlk kez gelen misafir (30 Aralık 2026): karşılama ve ilk itiraflar büyük kod dosyası inmeden ekranda. Sahte sunucuyla çalışır.
// Bakılanlar: kod gelmeden görünüyor mu, asıl ekran gelince yerinden oynuyor mu, erken basılan buton açılıyor mu,
// üyeye / bilgisayara / uygulamaya / özel bağlantıya karışıyor mu, ziyaret sayacı tek mi kalıyor.
// Kullanım: HEDEF_URL=http://127.0.0.1:8765/ node tests/site/erken-misafir.mjs   (EKRAN_DIR verilirse ekran görüntüsü alır)
import pw from "playwright";
const motor = pw[process.env.MOTOR || "chromium"], U = process.env.HEDEF_URL || "http://127.0.0.1:8765/", ED = process.env.EKRAN_DIR;
const br = await motor.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
let gecen = 0, kalan = 0; const kaydet = (ad, ok, not = "") => { ok ? gecen++ : kalan++; if (!ok) console.log("❌ " + ad + (not ? " — " + not : "")) };
const uzun = "Nasıl anlatayım bilmiyorum. Herkes kendi yolunda, ben ilk adımı atamamışım gibi. ", S = 36e5;
const it = (id, t, r, o = {}) => ({ id, k: o.anon ? "anon" : "m" + id, anon: !!o.anon, t, cat: "ask", cm: 2, r: { bende: r, saril: 0, yok: 0, begen: 1 }, ts: Date.now() - (o.sa || 8) * S, a: o.anon ? { g: "Kadın" } : { n: "kisi" + id, c: "#7CC4FF", s: "aslan", g: "Kadın", age: "25", av: null }, ...(o.kart != null ? { kart: o.kart } : {}) });
const L1 = [it("p1", "Kısa & <img src=x onerror=window.KOTU=1> \"tırnaklı\" 'yazı'", 2), it("p2", uzun.repeat(2), 9, { anon: true, sa: 30 }), it("p3", uzun.repeat(5), 5), it("p4", "Dördüncü itiraf, orta boy bir yazı.", 1, { sa: 1 }), it("p5", "Beşinci.", 0)];
const L2 = [it("k1", uzun, 9, { kart: 6 }), ...L1.slice(0, 4)];
const SAF = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1", AND = "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36", INS = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 361.0.0.32.82";
async function ac({ ua = AND, w = 412, h = 823, tema = "dark", list = L1, yol = "", ls, ss, once, masa, akis } = {}) {
  const ctx = await br.newContext({ viewport: { width: w, height: h }, isMobile: !masa, hasTouch: !masa, deviceScaleFactor: 2, colorScheme: tema, locale: "tr-TR", serviceWorkers: "block", ...(masa ? {} : { userAgent: ua }) });
  let birak; const kapi = new Promise(r => birak = r), istek = [];
  await ctx.route(/gstatic|googleapis|google|facebook|run\.app|misafirOlay/, r => r.abort());
  await ctx.route(/misafirAkis/, r => { if (r.request().method() === "POST") istek.push(r.request().postData()); return akis === "hata" ? r.abort() : r.fulfill({ contentType: "application/json", headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*" }, body: JSON.stringify({ result: { list } }) }) });
  await ctx.route(/assets\/kulis-db/, r => r.fulfill({ status: 200, contentType: "text/javascript", body: "" }));
  await ctx.route(/assets\/app\./, async r => { await kapi; await r.continue() });
  await ctx.addInitScript(([l, s]) => { for (const k in l || {}) localStorage.setItem(k, l[k]); for (const k in s || {}) sessionStorage.setItem(k, s[k]) }, [ls, ss]);
  if (once) await ctx.addInitScript(once);
  const p = await ctx.newPage(); p.he = []; p.on("pageerror", e => p.he.push(String(e.message).slice(0, 200))); p.istek = istek;
  await p.goto(U + yol, { waitUntil: "commit" }); await p.waitForSelector("#toast", { state: "attached" }); await p.waitForTimeout(500);
  p.kod = async () => { birak(); await p.waitForFunction(() => typeof misafirKayit === "function" && MSF.on && document.querySelector("[data-msf-hero]"), null, { timeout: 20000 }); };
  p.birak = birak; p.kapa = async ad => { kaydet(ad + ": sayfa hatası yok", !p.he.filter(x => !/dynamically imported|Failed to fetch/.test(x)).length, p.he.join(" | ")); await ctx.close() };
  return p;
}
const olc = p => p.evaluate(() => { const q = s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top + scrollY, r.width, r.height].map(Math.round) };
  return { baslik: q(".msf-hero h1"), katil: q(".msf-hero-btn"), uye: q(".msf-uye"), ust: q(".msf-ust"), ilkAd: q("#view article.it .who b"), ilk: q("#view article.it blockquote"), yazi: [...document.querySelectorAll("#view article.it blockquote")].slice(0, 3).map(e => e.textContent), ad: [...document.querySelectorAll("#view article.it .who")].slice(0, 3).map(e => e.querySelector("b").innerText + e.querySelector("small").innerText), hero: document.querySelector(".msf-hero").innerText, arka: document.documentElement.dataset.yb || "", ikinci: q("#view > article.it blockquote,.erken-l > article.it blockquote") } });
const DURUM = [["android", {}], ["açık tema", { tema: "light" }], ["iPhone", { ua: SAF, w: 390, h: 844 }], ["küçük telefon", { w: 360, h: 640 }], ["Instagram içi", { ua: INS, w: 390, h: 760 }], ["reklam r5", { yol: "?k=r5&fbclid=abc" }], ["reklam r9", { yol: "?k=r9" }], ["tablet", { w: 820, h: 1180 }]];
for (const [ad, o] of DURUM) {
  const p = await ac(o); const a = await olc(p).catch(() => null);
  kaydet(ad + ": kod inmeden itiraf ekranda", !!a && !!a.ilk && (await p.evaluate(() => typeof MSF === "undefined")));
  if (ED && process.env.MOTOR !== "webkit") await p.screenshot({ path: `${ED}/erken-${ad}-1.png` }); // Safari motoru yüklemesi süren sayfanın fotoğrafını çekemiyor
  // geçişte "Kulis açılıyor" ya da boş ekran hiç görünmesin
  await p.evaluate(() => { window.BOS = 0; window.NE = []; const f = () => { const l = document.querySelector("#remLoad"); if ((l && getComputedStyle(l).display !== "none") || !document.querySelector(".msf-hero")) BOS++, NE.push((l ? "yükleniyor " : "") + document.querySelector("#view").innerHTML.slice(0, 120)); requestAnimationFrame(f) }; f() });
  await p.kod(); await p.waitForTimeout(600); const b = await olc(p);
  if (ED) await p.screenshot({ path: `${ED}/erken-${ad}-2.png` });
  for (const k of ["baslik", "katil", "uye", "ust", "ilkAd", "ilk", "ikinci"]) kaydet(`${ad}: ${k} yerinden oynamadı`, a && b[k] && a[k] && a[k].every((x, i) => Math.abs(x - b[k][i]) <= 1), JSON.stringify([a && a[k], b[k]]));
  for (const k of ["yazi", "ad", "hero", "arka"]) kaydet(`${ad}: ${k} aynı`, a && JSON.stringify(a[k]) === JSON.stringify(b[k]), JSON.stringify([a && a[k], b[k]]));
  kaydet(ad + ": geçişte boş kare yok", (await p.evaluate(() => BOS)) === 0, await p.evaluate(() => NE.join(" || ")));
  kaydet(ad + ": iz kalmadı", await p.evaluate(() => !document.querySelector(".erken") && !document.documentElement.classList.contains("erken") && !window.KOTU));
  kaydet(ad + ": erken istek sayılmıyor, asıl istek bir kez", p.istek.length === 2 && p.istek[0] === '{"data":{"test":true}}' && /cid/.test(p.istek[1]), JSON.stringify(p.istek));
  await p.kapa(ad);
}
{ const p = await ac({ list: L2 }); kaydet("tarot kartlı itiraf erken ekranda taslak kalıyor", await p.evaluate(() => !!document.querySelector(".erken .feat .ak-bk"))); await p.kod(); await p.kapa("tarot") }
for (const [b, kapi] of [["hero", "kaydol"], ["uye", "giris"]]) { const p = await ac(); await p.click(`[data-erken="${b}"]`); await p.kod(); await p.waitForTimeout(900);
  kaydet(`erken basılan ${b} butonu kapısını açıyor`, await p.evaluate(k => !document.querySelector("#onb").hidden && ob.kapi === k, kapi)); await p.kapa("erken buton " + b) }
{ const p = await ac(); await p.evaluate(() => scrollTo(0, 400)); await p.waitForTimeout(100); const y = await p.evaluate(() => scrollY); await p.kod(); await p.waitForTimeout(600); const y2 = await p.evaluate(() => scrollY); kaydet("okurken sayfa kaymıyor", y > 300 && Math.abs(y2 - y) <= 2, y + " → " + y2); await p.kapa("kaydırma") }
{ const p = await ac({ akis: "hata" }); kaydet("sunucu cevap vermezse karşılama duruyor", await p.evaluate(() => !!document.querySelector(".erken .msf-hero"))); p.birak(); await p.waitForFunction(() => !document.querySelector("#onb").hidden, null, { timeout: 15000 }).then(() => kaydet("sunucu cevap vermezse kayıt ekranı eskisi gibi açılıyor", true)).catch(() => kaydet("sunucu cevap vermezse kayıt ekranı eskisi gibi açılıyor", false)); kaydet("hata sonrası iz kalmadı", await p.evaluate(() => !document.documentElement.classList.contains("erken"))); await p.kapa("hata") }
{ const p = await ac({ ls: { kulis_vitrin: JSON.stringify({ at: Date.now(), list: L1 }) } }); kaydet("ikinci gelişte istek beklemeden çiziliyor", p.istek.length === 0 && await p.evaluate(() => !!document.querySelector(".erken article.it"))); await p.kod(); await p.kapa("ikinci geliş") }
// karışmaması gerekenler
const bos = () => 0, idb = () => { indexedDB.databases = () => Promise.resolve([{ name: "firebaseLocalStorageDb", version: 1 }]) }, cap = () => { window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "android", Plugins: {}, isPluginAvailable: () => false } };
for (const [ad, o, uye] of [["üye (hızlı açılış kaydı)", { ls: { kulis_hizli: "{}" } }, 1], ["üye (yerel oturum)", { ls: { "firebase:authUser:x": "{}" } }, 1], ["üye (cihaz deposu)", { once: idb }, 1], ["bilgisayar", { masa: 1, w: 1280, h: 800 }], ["uygulama", { once: cap, yol: "?src=cap" }], ["bildirim bağlantısı", { yol: "?nf=x" }], ["giriş bağlantısı", { yol: "?oobCode=x&apiKey=y" }], ["anonim soru", { yol: "?soru=biri" }], ["uyum linki", { yol: "?uyum=biri&b=koc" }], ["Google'dan dönüş", { ss: { kulis_gr: String(Date.now()) } }], ["kod bekleyen", { ls: { kulis_kodBekle: "{}" } }]]) {
  const p = await ac(o); const d = await p.evaluate(() => ({ e: !!document.querySelector(".erken"), t: !!document.querySelector(".ak-ilk"), b: [...document.querySelectorAll('link[rel=preconnect]')].map(x => x.href).join(" ") }));
  kaydet(ad + ": eski açılış aynen", !d.e && d.t && !p.istek.length, JSON.stringify([d, p.istek])); if (uye) kaydet(ad + ": sunucu bağlantıları baştan açılıyor", /www\.gstatic/.test(d.b) && /firestore/.test(d.b), d.b);
  p.birak(); await p.waitForTimeout(400); await p.kapa(ad);
}
await br.close();
console.log(`\n${kalan ? "❌" : "✅"} erken misafir: ${gecen} geçti, ${kalan} kaldı`); process.exit(kalan ? 1 : 0);
