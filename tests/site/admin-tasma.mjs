// Yönetici paneli taşma testi (22 Aralık 2026). 21 Aralık'ta "Yeni görünüm" butonu Kapat'ı (çarpı) telefonda ekranın dışına itmişti.
// Panelin bütün sekmeleri 9 ekran boyutunda gezilir: yana kayma yok, üst satır ekranın içinde, butonlara dokunulabiliyor, çarpı kapatıyor.
// Sahte veriyle çalışır: sunucu bağlantısı (kulis-db) hiç yüklenmez, canlı veriye dokunmaz. Elle: HEDEF_URL=http://localhost:8765/ node admin-tasma.mjs
import { chromium } from "playwright";
const ADRES = process.env.HEDEF_URL || "https://kulistr.com/beta/";
const EKRANLAR = [[320, 640], [360, 740], [375, 812], [393, 852], [430, 932], [481, 900], [600, 900], [768, 1024], [1280, 800]];
const EN_AZ_EKRAN = 20; // panel hiç gezilemezse test boşuna geçmesin
const kaynak = new URL(ADRES).origin;
const browser = await chromium.launch();
const sorun = [];
for (const [w, h] of EKRANLAR) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: w < 700, hasTouch: w < 700, locale: "tr-TR", serviceWorkers: "block" });
  await ctx.route("**/*", r => { const u = r.request().url();
    if (/kulis-db/.test(u)) return r.abort();
    return u.startsWith(kaynak) || /^(data|blob):/.test(u) || /\/\/fonts\.(googleapis|gstatic)\.com\//.test(u) ? r.continue() : r.abort() });
  const p = await ctx.newPage(), hata = [];
  p.on("pageerror", e => { const t = String(e); if (!/dynamically imported module/.test(t)) hata.push(t.slice(0, 200)) });
  try {
    await p.goto(ADRES + "?_=" + Date.now(), { waitUntil: "load" });
    await p.waitForFunction(() => typeof openAdminRemote === "function" && typeof R !== "undefined", null, { timeout: 15000 });
    const r = await p.evaluate(async () => {
      const bekle = ms => new Promise(c => setTimeout(c, ms));
      window.KDB = new Proxy({}, { get: (t, k) => k === "then" ? undefined : k === "uyeSayisi" ? () => Promise.resolve(210) : () => Promise.resolve([]) });
      const n = Date.now(); R.admin = true;
      R.usersRaw = Array.from({ length: 12 }, (_, i) => ({ id: "t" + i, n: i ? "uye" + i : "cokuzuntakmaadlikisi", g: i % 2 ? "Erkek" : "Kadın", s: "koc", createdAt: n - i * 36e5, lastSeen: n - i * 1e5 }));
      R.usersRaw.forEach(u => putUser(u.id, u));
      await openAdminRemote(); for (let i = 0; i < 40 && !document.querySelector("#adm.open"); i++) await bekle(150); await bekle(400);
      const olc = () => {
        const el = document.querySelector("#adm"), ic = el.querySelector(".adm-in"), ust = el.querySelector(".adm-top"), s = [];
        // scrollWidth: overflow-x gizli olsa da taşan içeriği ölçer
        const t = Math.max(el.scrollWidth - el.clientWidth, ic.scrollWidth - ic.clientWidth); if (t > 1) s.push(`${t}px yana taşıyor`);
        for (const id of ["admX", "admYenile", "admSistem", "admYeniBtn"]) { const b = document.getElementById(id); if (!b) { s.push(id + " yok"); continue }
          const k = b.getBoundingClientRect(); if (k.left < 0 || k.right > innerWidth) s.push(id + " ekranın dışında");
          else if (!b.contains(document.elementFromPoint(k.left + k.width / 2, k.top + k.height / 2))) s.push(id + " dokunulamıyor") }
        const kutu = [...ust.querySelectorAll("h2,button")].map(x => [x.id || "başlık", x.getBoundingClientRect()]);
        kutu.forEach(([a, x], i) => kutu.slice(i + 1).forEach(([b, y]) => { if (Math.min(x.right, y.right) - Math.max(x.left, y.left) > 1 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 1) s.push(`${a} ile ${b} üst üste`) }));
        const d = document.querySelector("#admSistem"), g = d && d.querySelector("svg"); if (g) { const a = d.getBoundingClientRect(), b = g.getBoundingClientRect(); if (Math.abs(a.left + a.width / 2 - b.left - b.width / 2) > 2) s.push("sistem ikonu kutusunda kaymış") }
        return s };
      const cikti = {}; cikti["ilk açılış"] = olc();
      const sekmeler = async g => { const say = document.querySelectorAll("#adm .adm-tabs button").length;
        if (!say) { cikti[g] = olc(); return }
        for (let i = 0; i < say; i++) { const b = document.querySelectorAll("#adm .adm-tabs button")[i]; if (!b) continue; const ad = g + " > " + b.textContent.trim(); b.click(); await bekle(120); cikti[ad] = olc() } };
      for (const g of [...document.querySelectorAll("#adm [data-admg]")].map(x => x.dataset.admg)) { document.querySelector(`#adm [data-admg="${g}"]`).click(); await bekle(150); await sekmeler(g) }
      document.querySelector("#admSistem").click(); await bekle(150); await sekmeler("sistem");
      // "Detay Görünümlü Pano" butonu doğrudan panoyu açar (27 Aralık 2026, V1 kalktı); açılsın, taşmasın, geri Klasik Panel'e dönülsün
      { const fs = [], yb = document.querySelector("#admYeniBtn"); if (!/Detay Görünümlü Pano/.test(yb.textContent)) fs.push("butonun adı yanlış: " + yb.textContent);
        yb.click(); await bekle(1400); const f = document.querySelector("#admYeni"), fd = f && f.contentDocument;
        if (!fd || !fd.body || !fd.body.innerText.trim()) fs.push("açılmadı"); else { if (fd.documentElement.scrollWidth - innerWidth > 1) fs.push(`${fd.documentElement.scrollWidth - innerWidth}px yana taşıyor`); if (!/Detay Görünümlü Pano/.test(fd.body.innerText)) fs.push("panonun adı yazmıyor");
          const g = fd.querySelector("[data-gor]"), r = g.getBoundingClientRect(); if (r.right > innerWidth || r.height < 43.5 || g.scrollWidth > g.clientWidth + 1) fs.push("Klasik Panel butonu sığmıyor"); g.click(); await bekle(400); if (document.querySelector("#admYeni") || !/Klasik Panel/.test(document.querySelector("#adm.open .adm-top").innerText)) fs.push("Klasik Panel'e dönmüyor") }
        cikti["Pano"] = fs }
      try { localStorage.removeItem("kulis_yeni_gorunum") } catch (e) {}
      const x = document.querySelector("#admX"); x.scrollIntoView({ block: "center" }); x.click(); await bekle(400);
      cikti["çarpı"] = document.querySelector("#adm.open") ? ["paneli kapatmıyor"] : [];
      return cikti });
    const kotu = Object.entries(r).filter(([, s]) => s.length).map(([a, s]) => `${a}: ${s.join(", ")}`);
    if (Object.keys(r).length < EN_AZ_EKRAN) kotu.push(`sadece ${Object.keys(r).length} ekran gezilebildi`);
    hata.forEach(x => kotu.push("sayfa hatası: " + x));
    console.log(`${kotu.length ? "❌" : "✅"} Yönetici paneli ${w}×${h}: ${Object.keys(r).length} ekran`); kotu.slice(0, 8).forEach(k => console.log("   - " + k));
    if (kotu.length) sorun.push(w);
  } catch (e) { console.log(`❌ Yönetici paneli ${w}×${h}: ${String(e).slice(0, 300)}`); sorun.push(w) }
  await ctx.close();
}
await browser.close();
if (sorun.length) { console.error("❌ YÖNETİCİ PANELİ TAŞMA TESTİ BAŞARISIZ: " + sorun.join(", ") + " px"); process.exit(1) }
console.log("✅ Yönetici paneli taşma testi geçti");
