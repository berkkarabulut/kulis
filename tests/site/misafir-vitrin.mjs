// Misafir vitrini testi: üye olmayan biri (normal tarayıcı ve Instagram'ın kendi tarayıcısı) siteyi açınca
// karşılama kartı, 5 itiraf ve "Ücretsiz katıl" düğmesi görünüyor mu; düğme e-posta kodu ekranını açıyor mu;
// tepkiye basınca üyelik penceresi açılıyor ve düğmeler çerez bandının altında kalmıyor mu.
// Sitenin derlenmiş kopyasında çalışır. Dışarıya hiçbir istek gitmez: vitrin itirafları sahte, sunucu çağrıları engelli.
// Kullanım (CI): (cd dist && python3 -m http.server 8765 &) ; node tests/site/misafir-vitrin.mjs
import pw from "playwright";
import fs from "node:fs";
const { chromium } = pw;
const SITE = process.env.SITE || "http://localhost:8765/";
const EKRAN = process.env.EKRAN_DIR || "misafir-ekran";
fs.mkdirSync(EKRAN, { recursive: true });
const simdi = Date.now();
const ornek = [
  { id: "t1", anon: false, k: "deneme1", a: { n: "deneme1", s: "balik", g: "Kadın", c: "#FF8A65" }, t: "Test itirafı bir: hayat bir oyun.", ts: simdi - 3600e3, r: { bende: 2, saril: 3, yok: 0 }, cm: 0 },
  { id: "t2", anon: true, t: "Test itirafı iki: kimseye söylemedim.", ts: simdi - 7200e3, r: { bende: 1, saril: 0, yok: 2 }, cm: 1 },
  { id: "t3", anon: false, k: "deneme3", a: { n: "deneme3", s: "oglak", g: "Erkek", c: "#7CC4FF" }, t: "Test itirafı üç.", ts: simdi - 9000e3, r: { bende: 0, saril: 2, yok: 1 }, cm: 0 },
  { id: "t4", anon: true, t: "Test itirafı dört.", ts: simdi - 10000e3, r: { bende: 0, saril: 1, yok: 0 }, cm: 0 },
  { id: "t5", anon: true, t: "Test itirafı beş.", ts: simdi - 11000e3, r: { bende: 1, saril: 1, yok: 0 }, cm: 0 }
];
const CIHAZLAR = [
  { ad: "telefon", opt: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, colorScheme: "dark" } },
  { ad: "instagram", wv: true, opt: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, colorScheme: "dark",
      userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0 Mobile Safari/537.36 Instagram 350.0.0.0 Android" } },
  { ad: "kucuk-acik", opt: { viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true, colorScheme: "light" } },
  { ad: "bilgisayar", opt: { viewport: { width: 1280, height: 800 }, colorScheme: "dark" } }
];
const browser = await chromium.launch();
const sonuc = [];
const kaydet = (ad, ok, not = "") => { sonuc.push({ ad, ok }); console.log(`${ok ? "✅" : "❌"} ${ad}${not ? " — " + not : ""}`); };
for (const c of CIHAZLAR) {
  const ctx = await browser.newContext({ locale: "tr-TR", serviceWorkers: "block", ...c.opt });
  await ctx.route("**/*", r => {
    const u = r.request().url();
    if (u.includes("misafirAkis")) return r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ result: { list: ornek } }) });
    if (u.includes("misafirOlay")) return r.fulfill({ status: 200, body: "{}" });
    return u.startsWith(SITE.replace(/\/$/, "")) ? r.continue() : r.abort();
  });
  const p = await ctx.newPage(); const hata = [];
  p.on("pageerror", e => { const m = String(e); if (!/dynamically imported module|Failed to fetch/i.test(m)) hata.push(m.slice(0, 200)) });
  await p.goto(SITE);
  const k = `[${c.ad}]`;
  const hero = await p.waitForSelector(".msf-hero", { timeout: 15000 }).then(() => true).catch(() => false);
  kaydet(`${k} Karşılama kartı görünüyor`, hero);
  if (!hero) { await p.screenshot({ path: `${EKRAN}/${c.ad}-hata.png` }); await ctx.close(); continue; }
  const d = await p.evaluate(() => {
    const h = document.querySelector(".msf-hero"), r = h.getBoundingClientRect(), b = h.querySelector("[data-msf-hero]").getBoundingClientRect();
    return { itiraf: document.querySelectorAll("#view .it blockquote").length, tasma: document.documentElement.scrollWidth > innerWidth + 1,
      kartTasma: r.right > innerWidth + 1 || r.left < -1, btnYukseklik: Math.round(b.height), btnGorunur: b.top >= 0 && b.bottom <= innerHeight,
      eskiSerit: !!document.querySelector(".msf-tg") };
  });
  kaydet(`${k} 5 itiraf listeleniyor`, d.itiraf === 5, "sayı: " + d.itiraf);
  kaydet(`${k} Yatay taşma yok`, !d.tasma && !d.kartTasma);
  kaydet(`${k} "Ücretsiz katıl" ilk ekranda ve en az 44px`, d.btnGorunur && d.btnYukseklik >= 44, d.btnYukseklik + "px");
  kaydet(`${k} Eski Instagram şeridi yok`, !d.eskiSerit);
  await p.screenshot({ path: `${EKRAN}/${c.ad}.png` });
  // kartın kendisine dokunmak üyelik penceresi açmamalı
  await p.click(".msf-hero h1");
  kaydet(`${k} Karta dokununca pencere açılmıyor`, !(await p.$("#msfDuvar")));
  // tepki → üyelik penceresi, düğmeler çerez bandının altında kalmamalı
  await p.click("#view .it [data-react]");
  const duvar = await p.waitForSelector("#msfDuvar", { timeout: 4000 }).then(() => true).catch(() => false);
  kaydet(`${k} Tepkiye basınca üyelik penceresi açılıyor`, duvar);
  if (duvar) {
    const w = await p.evaluate(() => {
      const ilk = document.querySelector("#msfDuvar [data-msf]"), ck = document.querySelector("#ckb");
      const ust = ilk && document.elementFromPoint(ilk.getBoundingClientRect().x + 10, ilk.getBoundingClientRect().y + 10);
      return { ilk: ilk && ilk.dataset.msf, tiklanir: !!ust && !!ust.closest("#msfDuvar"), cerez: !!ck && getComputedStyle(ck).display !== "none" };
    });
    kaydet(`${k} Penceredeki ilk düğme ${c.wv ? "e-posta" : "Google"}`, w.ilk === (c.wv ? "kayit" : "google"), "ilk: " + w.ilk);
    kaydet(`${k} Pencerenin düğmesi tıklanabilir (çerez bandı üstünde değil)`, w.tiklanir && !w.cerez);
    await p.screenshot({ path: `${EKRAN}/${c.ad}-pencere.png` });
    await p.click("#msfDuvar .msf-x");
  }
  // Ücretsiz katıl → doğrudan e-posta kodu ekranı
  await p.click("[data-msf-hero]");
  const ep = await p.waitForFunction(() => { const o = document.querySelector("#onb"); return o && !o.hidden && /E-posta ile giriş/.test(o.innerText) }, null, { timeout: 5000 }).then(() => true).catch(() => false);
  kaydet(`${k} "Ücretsiz katıl" e-posta kodu ekranını açıyor`, ep);
  await p.screenshot({ path: `${EKRAN}/${c.ad}-katil.png` });
  // kapatınca vitrine dönüyor
  const geri = await p.$("#msfGeri");
  if (geri) { await geri.click(); await p.waitForTimeout(400); }
  kaydet(`${k} Kapatınca vitrine geri dönüyor`, !!geri && !!(await p.$(".msf-hero")));
  kaydet(`${k} Sayfa hatası yok`, !hata.length, hata.join(" | "));
  await ctx.close();
}
await browser.close();
const kotu = sonuc.filter(x => !x.ok);
console.log(`\n${sonuc.length - kotu.length}/${sonuc.length} vitrin kontrolü geçti`);
process.exit(kotu.length ? 1 : 0);
