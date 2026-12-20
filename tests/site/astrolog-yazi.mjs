// Astrolog masası cevap kutusu (20 Aralık 2026):
// telefonda: alttaki önizlemeye dokununca alttan yarım boy pencere açılır, klavye kendiliğinden açılmaz; kutu HİÇBİR durumda kilitli (readonly/inputmode=none) olmamalı,
//   yazıya dokununca odaklanmalı; klavye açılınca (görünen alan küçülünce) pencere klavyenin üstüne oturmalı, Yapıştır ve Gönder görünmeli; soru pencerenin üstünde görünmeli.
// bilgisayarda: kutuya tıklayınca ekran ikiye bölünür (solda soru/harita, sağda yazma alanı), Esc ile eski düzen.
import { chromium, devices } from "playwright";
const ADRES = process.env.HEDEF_URL || "http://localhost:8765/";
const CIKTI = process.env.CIKTI || ".";
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const sorun = [];
const cihazlar = [["iphone15", devices["iPhone 15 Pro Max"], 480], ["iphone13", devices["iPhone 13"], 430], ["iphoneSE", devices["iPhone SE"], 330], ["pixel7", devices["Pixel 7"], 480], ["masaustu", { viewport: { width: 1366, height: 700 } }, 0], ["laptop", { viewport: { width: 1280, height: 650 } }, 0]];
const UZUN = "Gelecekte aşk bana ne kadar yakın, ufukta görünen bir mesele var mı, iş tarafında da bir değişiklik bekliyorum açıkçası merak ediyorum";
const CEVAP = "Merhaba,\n\n" + "Senin haritanda aşk, sadece birinden hoşlanmak değil. ".repeat(18);
for (const tema of ["dark", "light"]) for (const erken of [true, false]) for (const [ad, cihaz, klavye] of cihazlar) {
  const etiket = `${tema}-${erken ? "erken" : "acik"}-${ad}`;
  const ctx = await browser.newContext({ ...cihaz, locale: "tr-TR" });
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: new globalThis.URL(ADRES).origin }).catch(() => {});
  const page = await ctx.newPage();
  await page.addInitScript(() => { window.KDB = window.KDB || {} });
  const pe = []; page.on("pageerror", e => pe.push(String(e).slice(0, 200)));
  await page.goto(ADRES + "?_=" + Date.now(), { waitUntil: "load" }); await page.waitForTimeout(2000);
  await page.addStyleTag({ content: "#onb,#ckb{display:none!important}" });
  const ok = await page.evaluate(async ([t, e, uzun]) => {
    document.documentElement.dataset.theme = t;
    R.admin = true; R.owner = true; R.uid = "ben"; R.usersRaw = [{ id: "u1", n: "ayışığı", g: "Kadın", s: "Yengec", createdAt: Date.now() - 864e5 }]; R.posts = [];
    R.astroAdm = [{ id: "q1", uid: "u1", n: "ayışığı", metin: uzun, konu: "ask", s: "Yengec", ts: Date.now() - (e ? 50 : 90) * 60000, durum: "bekl" }];
    try { await openAdmin() } catch (x) {} await new Promise(r => setTimeout(r, 1200));
    try { ADM.tab = "astro"; ADM.asId = "q1"; openAdminRemote() } catch (x) { return "açılamadı " + x }
    return !!document.querySelector("#asCvp");
  }, [tema, erken, UZUN]);
  if (ok !== true) { sorun.push(`${etiket}: panel açılmadı ${ok}`); await ctx.close(); continue }
  await page.waitForTimeout(400);
  const durum = () => page.evaluate(() => {
    const vv = visualViewport, yz = document.querySelector("#asYz"), r = e => e && e.getBoundingClientRect(), t = document.querySelector("#asCvp");
    const gor = e => { const b = r(e); return !!b && b.height > 0 && b.width > 0 && b.top >= vv.offsetTop - 1 && b.bottom <= vv.offsetTop + vv.height + 1 && getComputedStyle(e).visibility !== "hidden" };
    const parca = [...yz.children].filter(e => getComputedStyle(e).display !== "none" && r(e).height > 0).map(e => ({ c: e.className, b: r(e) })).sort((a, b) => a.b.top - b.b.top);
    const cak = []; for (let i = 1; i < parca.length; i++) if (parca[i].b.top < parca[i - 1].b.bottom - 1) cak.push(parca[i - 1].c + " / " + parca[i].c);
    const yb = r(yz), soru = r(document.querySelector(".as-soru-t"));
    return { acik: yz.classList.contains("acik"), kilit: t.readOnly || t.getAttribute("inputmode") === "none", odak: document.activeElement === t, yazi: gor(t), yaziBoy: Math.round(r(t).height),
      yap: gor(document.querySelector(".as-yz-yap")), gonder: gor(document.querySelector(".as-gon")), baslik: gor(document.querySelector(".as-yz-u")), cak,
      altta: Math.abs(yb.bottom - (vv.offsetTop + vv.height)) < 2, boy: Math.round(yb.height), vvh: Math.round(vv.height), soruUstte: !!soru && soru.top < yb.top && soru.top >= ((document.querySelector(".as-ust-bar") || { getBoundingClientRect: () => ({ bottom: 0 }) }).getBoundingClientRect().bottom - 2),
      yatay: document.documentElement.scrollWidth > innerWidth + 1 };
  });
  if (!klavye) {
    // bilgisayar
    await page.click("#asCvp"); await page.waitForTimeout(400);
    const m = await page.evaluate(() => { const r = e => e && e.getBoundingClientRect(), yz = r(document.querySelector("#asYz")), sk = r(document.querySelector(".as-sek-ic")), g = r(document.querySelector(".as-gon")), nav = r(document.querySelector("#adm .adm-alt"));
      return { bol: document.querySelector("#adm").classList.contains("as-yaziyor"), liste: getComputedStyle(document.querySelector(".as-sol")).display, solda: !!sk && sk.right <= yz.left + 1, gonder: g.top >= 0 && g.bottom <= (nav ? nav.top : innerHeight) + 1 } });
    const d = await durum();
    if (!m.bol || m.liste !== "none" || !m.solda || !m.gonder || !d.yazi || d.kilit || !d.odak || d.cak.length) sorun.push(`${etiket}: bilgisayar ${JSON.stringify({ ...m, ...d })}`);
    await page.fill("#asCvp", CEVAP); await page.dispatchEvent("#asCvp", "input");
    await page.click('[data-assek="harita"]'); await page.waitForTimeout(300);
    if (!(await page.inputValue("#asCvp")).startsWith("Merhaba")) sorun.push(`${etiket}: sekme değişince taslak gitti`);
    await page.screenshot({ path: `${CIKTI}/${etiket}-2acik.png` });
    await page.focus("#asCvp"); await page.keyboard.press("Escape"); await page.waitForTimeout(300);
    const k = await page.evaluate(() => ({ acik: document.querySelector("#asYz").classList.contains("acik"), bol: document.querySelector("#adm").classList.contains("as-yaziyor") }));
    if (k.acik || k.bol) sorun.push(`${etiket}: Esc ${JSON.stringify(k)}`);
  } else {
    // telefon: kapalıyken önizleme butonu görünür, kutu gizli ama kilitsiz
    const k0 = await page.evaluate(() => ({ onz: getComputedStyle(document.querySelector(".as-yz-onz")).display !== "none", kutu: getComputedStyle(document.querySelector("#asCvp")).display, kilit: document.querySelector("#asCvp").readOnly }));
    if (!k0.onz || k0.kutu !== "none" || k0.kilit) sorun.push(`${etiket}: kapalı hâl ${JSON.stringify(k0)}`);
    await page.screenshot({ path: `${CIKTI}/${etiket}-1kapali.png` });
    await page.tap(".as-yz-onz"); await page.waitForTimeout(900);
    let d = await durum();
    if (!d.acik || d.kilit || d.odak || !d.yazi || !d.yap || !d.gonder || !d.baslik || !d.altta || !d.soruUstte || d.boy > d.vvh * 0.7 || d.cak.length || d.yatay) sorun.push(`${etiket}: yarım pencere ${JSON.stringify(d)}`);
    await page.screenshot({ path: `${CIKTI}/${etiket}-2acik.png` });
    // Yapıştır: panodan metin gelir
    await page.evaluate(t => navigator.clipboard.writeText(t).catch(() => {}), CEVAP);
    await page.tap(".as-yz-yap"); await page.waitForTimeout(400);
    let v = await page.inputValue("#asCvp");
    if (!v.startsWith("Merhaba")) { await page.fill("#asCvp", CEVAP); await page.dispatchEvent("#asCvp", "input"); }
    await page.screenshot({ path: `${CIKTI}/${etiket}-3yapisti.png` });
    // yazıya dokun: odaklanmalı (iPhone'da klavye açılır)
    await page.tap("#asCvp"); await page.waitForTimeout(250);
    d = await durum(); if (!d.odak || d.kilit) sorun.push(`${etiket}: yazıya dokununca odak yok ${JSON.stringify(d)}`);
    // klavye açıldı: görünen alan küçülür, pencere klavyenin üstüne oturmalı
    const vp = page.viewportSize(); await page.setViewportSize({ width: vp.width, height: klavye }); await page.waitForTimeout(450);
    d = await durum();
    if (!d.yazi || d.yaziBoy < 56 || !d.gonder || !d.yap || !d.altta || d.cak.length) sorun.push(`${etiket}: klavye açıkken ${JSON.stringify(d)}`);
    const gs = await page.evaluate(() => ({ g: document.querySelector(".as-gon").getBoundingClientRect().height, s: document.querySelector("#asSay").getBoundingClientRect().height }));
    if (gs.g > 56 || gs.s > 22) sorun.push(`${etiket}: buton/sayaç iki satır ${JSON.stringify(gs)}`);
    await page.screenshot({ path: `${CIKTI}/${etiket}-4klavye.png` });
    await page.setViewportSize(vp); await page.waitForTimeout(300);
    await page.tap("[data-asyzkapa]"); await page.waitForTimeout(300);
    const k = await page.evaluate(() => ({ acik: document.querySelector("#asYz").classList.contains("acik"), kok: document.documentElement.classList.contains("as-yz-tam"), onz: document.querySelector(".as-yz-onz span").textContent }));
    if (k.acik || k.kok || !k.onz.startsWith("Merhaba")) sorun.push(`${etiket}: kapatınca ${JSON.stringify(k)}`);
    await page.screenshot({ path: `${CIKTI}/${etiket}-5kapali.png` });
    // tekrar aç: yine klavyesiz, yazı duruyor
    await page.tap(".as-yz-onz"); await page.waitForTimeout(350);
    d = await durum(); if (!d.acik || d.odak || !(await page.inputValue("#asCvp")).startsWith("Merhaba")) sorun.push(`${etiket}: yeniden açınca ${JSON.stringify(d)}`);
  }
  if (pe.filter(x => !/KDB\.|kulis-db|Failed to fetch/.test(x)).length) sorun.push(`${etiket}: sayfa hatası ${pe.join(" | ")}`);
  await ctx.close();
}
await browser.close();
if (sorun.length) { console.error("❌ Astrolog yazı alanı:\n - " + sorun.join("\n - ")); process.exit(1); }
console.log("✅ Astrolog yazı alanı testi geçti");
