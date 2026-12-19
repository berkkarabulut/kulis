// Astrolog masası: cevap kutusuna dokununca telefonda tam ekran, bilgisayarda ortada pencere açılmalı. Telefonda cevap kutusu açılınca tam ekran yazma alanı, klavye açıkken (görünen alan küçülünce) yazı ve Gönder görünür kalmalı (20 Aralık 2026)
import { chromium, devices } from "playwright";
const URL = process.env.HEDEF_URL || "http://localhost:8765/";
const CIKTI = process.env.CIKTI || ".";
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const sorun = [];
const cihazlar = [["iphone15", devices["iPhone 15"], 470], ["iphoneSE", devices["iPhone SE"], 330], ["pixel7", devices["Pixel 7"], 480], ["masaustu", { viewport: { width: 1366, height: 820 } }, 0]];
const ekle = async page => { await page.addInitScript(() => { window.KDB = window.KDB || {} }); };
for (const tema of ["dark", "light"]) for (const erkenMi of [true, false]) for (const [ad, cihaz, klavyeli] of cihazlar) {
  const ctx = await browser.newContext({ ...cihaz, locale: "tr-TR" });
  const page = await ctx.newPage(); await ekle(page);
  const pe = []; page.on("pageerror", e => pe.push(String(e).slice(0, 200)));
  await page.goto(URL + "?_=" + Date.now(), { waitUntil: "load" }); await page.waitForTimeout(2000);
  await page.addStyleTag({ content: "#onb,#ckb{display:none!important}" });
  const ok = await page.evaluate(async ([t, erken]) => {
    document.documentElement.dataset.theme = t;
    R.admin = true; R.owner = true; R.uid = "ben"; R.usersRaw = [{ id: "u1", n: "gkyzmavii", g: "Kadın", s: "Yengec", createdAt: Date.now() - 864e5 }]; R.posts = [];
    const uzun = "Gelecekte aşk bana ne kadar yakın yakın zamanda ufukta görünen bir mesele var mı, iş tarafında da bir değişiklik bekliyorum açıkçası merak ediyorum";
    R.astroAdm = [{ id: "q1", uid: "u1", n: "gkyzmavii", metin: uzun, konu: "ask", s: "Yengec", ts: Date.now() - (erken ? 50 : 90) * 60000, durum: "bekl" }];
    localStorage.setItem("kulis_as_tsk_q1", "Merhaba gkyzmavii,\n\n" + "Senin haritanda aşk, sadece birinden hoşlanmak değil. ".repeat(14));
    try { await openAdmin() } catch (e) {}
    await new Promise(r => setTimeout(r, 1200));
    try { ADM.tab = "astro"; ADM.asId = "q1"; openAdminRemote() } catch (e) { return "acilamadi " + e }
    return !!document.querySelector("#asCvp");
  }, [tema, erkenMi]);
  if (ok !== true) { sorun.push(`${ad}: panel açılmadı ${ok}`); await ctx.close(); continue }
  await page.waitForTimeout(500);
  const etiket = `${tema}-${erkenMi ? "erken" : "acik"}-${ad}`;
  await page.screenshot({ path: `${CIKTI}/${etiket}-1kapali.png` });
  const ro = await page.evaluate(() => document.querySelector("#asCvp").readOnly);
  if (!ro) sorun.push(`${etiket}: kapalıyken kutu yazılabilir (iPhone'da olduğu yerde açılır)`);
  await page.click("#asCvp"); await page.waitForTimeout(400);
  const ac0 = await page.evaluate(() => ({ ro: document.querySelector("#asCvp").readOnly, odak: document.activeElement === document.querySelector("#asCvp") }));
  if (ac0.ro || !ac0.odak) sorun.push(`${etiket}: dokununca yazmaya hazır değil ${JSON.stringify(ac0)}`);
  const kontrol = async ad2 => page.evaluate(() => {
    const vv = visualViewport, yz = document.querySelector("#asYz"), r = e => e && e.getBoundingClientRect();
    const t = document.querySelector("#asCvp"), g = document.querySelector(".as-gon"), u = document.querySelector(".as-yz-u"), so = document.querySelector(".as-yz-soru");
    const ic = e => { const b = r(e); return b && b.height > 0 && b.top >= vv.offsetTop - 1 && b.bottom <= vv.offsetTop + vv.height + 1 };
    // üst üste binme: sıradaki görünen parçalar çakışmasın
    const parca = [...yz.children].filter(e => getComputedStyle(e).display !== "none" && r(e).height > 0).map(e => ({ c: e.className, b: r(e) })).sort((a, b) => a.b.top - b.b.top);
    let cak = []; for (let i = 1; i < parca.length; i++) if (parca[i].b.top < parca[i - 1].b.bottom - 1) cak.push(parca[i - 1].c + " / " + parca[i].c);
    return { tam: yz.classList.contains("tam"), yazi: ic(t), yaziBoy: Math.round(r(t).height), gonder: ic(g), baslik: ic(u), soru: so && getComputedStyle(so).display !== "none" ? ic(so) : null, cak, odak: document.activeElement === t,
      yatay: document.documentElement.scrollWidth > innerWidth + 1 };
  });
  let d = await kontrol();
  const masa = !klavyeli;
  if (masa) {
    const olc = () => page.evaluate(() => { const r = e => e && e.getBoundingClientRect(), yz = r(document.querySelector("#asYz")), sk = r(document.querySelector(".as-sek-ic")), g = r(document.querySelector(".as-gon")), nav = r(document.querySelector("#adm .adm-alt"));
      return { bolunmus: document.querySelector("#adm").classList.contains("as-yaziyor"), liste: getComputedStyle(document.querySelector(".as-sol") || document.body).display, solda: sk && sk.right <= yz.left + 1, gonder: g.bottom <= (nav ? nav.top : innerHeight) + 1 && g.top >= 0, ekran: yz.bottom <= innerHeight };
    });
    let m = await olc();
    if (!m.bolunmus || m.liste !== "none" || !m.solda || !m.gonder || !m.ekran || !d.yazi || d.cak.length) sorun.push(`${etiket}: bilgisayarda bölünmüş ekran ${JSON.stringify({ ...m, ...d })}`);
    await page.screenshot({ path: `${CIKTI}/${etiket}-2acik.png` });
    // yazarken Harita sekmesine geç: yazma alanı açık kalmalı, taslak durmalı
    await page.fill("#asCvp", "Merhaba, harita sekmesine bakarken yazıyorum"); await page.dispatchEvent("#asCvp", "input");
    await page.click('[data-assek="harita"]'); await page.waitForTimeout(400);
    m = await olc(); const v = await page.inputValue("#asCvp");
    if (!m.bolunmus || !m.gonder || !v.includes("harita sekmesine")) sorun.push(`${etiket}: Harita'ya geçince ${JSON.stringify({ ...m, v })}`);
    await page.screenshot({ path: `${CIKTI}/${etiket}-3harita.png` });
    await page.click('[data-assek="soru"]'); await page.waitForTimeout(300);
    await page.focus("#asCvp"); await page.keyboard.press("Escape"); await page.waitForTimeout(300);
    const k = await page.evaluate(() => ({ acik: document.querySelector("#asYz").classList.contains("acik"), bol: document.querySelector("#adm").classList.contains("as-yaziyor"), liste: getComputedStyle(document.querySelector(".as-sol")).display }));
    if (k.acik || k.bol || k.liste === "none") sorun.push(`${etiket}: Esc ile kapanınca ${JSON.stringify(k)}`);
    await page.screenshot({ path: `${CIKTI}/${etiket}-4kucuk.png` });
  }
  else {
    if (!d.tam || !d.yazi || !d.gonder || !d.baslik || d.soru === false) sorun.push(`${etiket}: açılınca ${JSON.stringify(d)}`);
    if (d.cak.length) sorun.push(`${etiket}: üst üste binme ${d.cak.join(", ")}`);
    if (d.yatay) sorun.push(`${etiket}: yatay taşma`);
    await page.screenshot({ path: `${CIKTI}/${etiket}-2acik.png` });
    // klavye açıldı: görünen alan küçülür
    const vp = page.viewportSize(); await page.setViewportSize({ width: vp.width, height: klavyeli }); await page.waitForTimeout(400);
    d = await kontrol();
    if (!d.tam || !d.yazi || !d.gonder || !d.baslik || d.yaziBoy < 60) sorun.push(`${etiket}: klavye açıkken ${JSON.stringify(d)}`);
    if (d.cak.length) sorun.push(`${etiket}: klavyeyle üst üste binme ${d.cak.join(", ")}`);
    await page.screenshot({ path: `${CIKTI}/${etiket}-3klavye.png` });
    // yazınca taslak ve sayaç çalışsın
    await page.fill("#asCvp", "Merhaba gkyzmavii,\n\n" + "Senin haritanda aşk, sadece birinden hoşlanmak değil. ".repeat(18)); await page.dispatchEvent("#asCvp", "input");
    await page.screenshot({ path: `${CIKTI}/${etiket}-3bdolu.png` });
    const gs = await page.evaluate(() => { const g = document.querySelector(".as-gon"), s = document.querySelector("#asSay"); return { g: g.getBoundingClientRect().height, s: s.getBoundingClientRect().height, dis: g.disabled } });
    const yp = await page.evaluate(() => { const a = document.querySelector(".as-yz-yap").getBoundingClientRect(), t = document.querySelector("#asCvp").getBoundingClientRect(); return !(a.bottom <= t.top || a.top >= t.bottom) });
    if (yp) sorun.push(`${etiket}: Yapıştır yazının üstüne biniyor`);
    if (gs.g > 56 || gs.s > 22) sorun.push(`${etiket}: buton/sayaç iki satıra kaydı ${JSON.stringify(gs)}`); const say = await page.textContent("#asSay"); if (!/\d+ \/ 3000/.test(say)) sorun.push(`${etiket}: sayaç ${say}`);
    // klavye kapandı, sonra × ile küçült
    await page.setViewportSize(vp); await page.waitForTimeout(300);
    await page.click("[data-asyzkapa]"); await page.waitForTimeout(300);
    const k = await page.evaluate(() => ({ tam: document.querySelector("#asYz").classList.contains("tam"), kok: document.documentElement.classList.contains("as-yz-tam"), acik: document.querySelector("#asYz").classList.contains("acik") }));
    if (!(await page.evaluate(() => !!document.querySelector(".as-yz-k .as-yz-yap")))) sorun.push(`${etiket}: küçülünce Yapıştır yerine dönmedi`);
    if (k.tam || k.kok || k.acik) sorun.push(`${etiket}: küçültünce ${JSON.stringify(k)}`);
    await page.screenshot({ path: `${CIKTI}/${etiket}-4kucuk.png` });
  }
  if (pe.filter(x => !/KDB\.|kulis-db|Failed to fetch/.test(x)).length) sorun.push(`${etiket}: sayfa hatası ${pe.join(" | ")}`);
  await ctx.close();
}
await browser.close();
if (sorun.length) { console.error("❌ Astrolog yazı alanı:\n - " + sorun.join("\n - ")); process.exit(1); }
console.log("✅ Astrolog yazı alanı testi geçti");
