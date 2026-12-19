// SSS cevap ekranı testi (20 Aralık 2026): cevap ayrı ekranda açılmalı, sohbete düşmemeli
import { chromium, devices } from "playwright";
const URL = process.env.HEDEF_URL || "http://localhost:8765/";
const CIKTI = process.env.CIKTI || ".";
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const sorun = [];
const cihazlar = [["telefon", devices["Pixel 7"]], ["kucuk", { ...devices["iPhone SE"] }], ["masaustu", { viewport: { width: 1366, height: 820 } }]];
for (const tema of ["dark", "light"]) for (const [ad, cihaz] of cihazlar) {
  const ctx = await browser.newContext({ ...cihaz, locale: "tr-TR", colorScheme: tema });
  const page = await ctx.newPage(); const pe = [];
  page.on("pageerror", e => pe.push(String(e).slice(0, 200)));
  // eski sürümden kalma SSS'li sohbet geçmişi: açılışta temizlenmeli, gerçek sohbet kalmalı
  if (process.env.SAHTE_KDB) await page.addInitScript(() => { window.KDB = window.KDB || {} });
  await page.addInitScript(() => { try { sessionStorage.setItem("kulis_ds_gecmis", JSON.stringify([
    { k: "u", t: "Perdeyi aç ne işe yarıyor?" }, { k: "a", t: "eski", tur: "hazir", id: "perde", yerel: true },
    { k: "u", t: "gerçek soru" }, { k: "a", t: "gerçek cevap", tur: "ai" }])) } catch (e) {} });
  await page.goto(URL + "?_=" + Date.now(), { waitUntil: "load" }); await page.waitForTimeout(2500);
  // giriş karşılaması yerelde (Firebase'siz) kapanmaz, testte gizle
  await page.addStyleTag({ content: "#onb,#ckb{display:none!important}" });
  await page.evaluate(t => { document.documentElement.dataset.theme = t; dsAc("ana") }, tema); await page.waitForTimeout(700);
  const g0 = await page.evaluate(() => DS.gecmis.map(m => m.t));
  if (g0.includes("eski") || !g0.includes("gerçek cevap")) sorun.push(`${tema}/${ad}: eski SSS temizliği yanlış ${JSON.stringify(g0)}`);
  await page.click("#dsSSS .ds-sss >> nth=0"); await page.waitForTimeout(500);
  let d = await page.evaluate(() => ({ e: DS.ekran, n: DS.gecmis.length, b: (document.querySelector(".ds-mk-baslik") || {}).textContent,
    sohbet: !!document.querySelector("#dsSor"), tasma: document.querySelector("#sheet").scrollWidth > document.querySelector("#sheet").clientWidth + 1,
    sekme: (document.querySelector(".ds-sek.on") || {}).dataset?.dsek }));
  if (d.e !== "makale" || !d.b || d.sohbet) sorun.push(`${tema}/${ad}: cevap ekranı açılmadı ${JSON.stringify(d)}`);
  if (d.n !== 2) sorun.push(`${tema}/${ad}: sohbete yazıldı (${d.n})`);
  if (d.tasma) sorun.push(`${tema}/${ad}: yatay taşma`);
  if (d.sekme !== "ana") sorun.push(`${tema}/${ad}: sekme ${d.sekme}`);
  await page.screenshot({ path: `${CIKTI}/${tema}-${ad}-cevap.png` });
  // diğer sorular -> başka cevap, geri -> ana sayfa
  await page.click(".ds-mk-diger .ds-sss >> nth=0"); await page.waitForTimeout(300);
  const b2 = await page.textContent(".ds-mk-baslik"); if (b2 === d.b) sorun.push(`${tema}/${ad}: diğer soru açılmadı`);
  await page.click("#dsMakaleGeri"); await page.waitForTimeout(300);
  if (await page.evaluate(() => DS.ekran) !== "ana") sorun.push(`${tema}/${ad}: geri ana sayfaya dönmedi`);
  // yardım sekmesi + arama -> cevap -> geri: arama korunmalı
  await page.click('.ds-sek[data-dsek="yardim"]'); await page.fill("#dsAra", "takma"); await page.waitForTimeout(200);
  await page.click("#dsSSS .ds-sss >> nth=0"); await page.waitForTimeout(300);
  if ((await page.evaluate(() => (document.querySelector(".ds-sek.on") || {}).dataset?.dsek)) !== "yardim") sorun.push(`${tema}/${ad}: yardım sekmesi işaretli değil`);
  await page.click("#dsMakaleGeri"); await page.waitForTimeout(300);
  const ar = await page.evaluate(() => ({ e: DS.ekran, v: document.querySelector("#dsAra")?.value }));
  if (ar.e !== "yardim" || ar.v !== "takma") sorun.push(`${tema}/${ad}: aramaya dönmedi ${JSON.stringify(ar)}`);
  // sohbet ekranındaki hızlı soru çipleri de cevap ekranı açmalı, geri sohbete dönmeli
  await page.evaluate(() => { DS.gecmis = []; DS.ekran = "sohbet"; dsCiz() }); await page.waitForTimeout(200);
  const cip = await page.$(".ds-hizli [data-dsss]");
  if (cip) { await cip.click(); await page.waitForTimeout(300);
    const c = await page.evaluate(() => ({ e: DS.ekran, n: DS.gecmis.length }));
    if (c.e !== "makale" || c.n) sorun.push(`${tema}/${ad}: sohbet çipi ${JSON.stringify(c)}`);
    await page.click("#dsMakaleGeri"); await page.waitForTimeout(200);
    if (await page.evaluate(() => DS.ekran) !== "sohbet") sorun.push(`${tema}/${ad}: çipten geri sohbete dönmedi`);
  } else sorun.push(`${tema}/${ad}: sohbet çipi yok`);
  // kapatıp açınca sohbet geçmişinde SSS yok
  await page.evaluate(() => { dsKapat() }); await page.waitForTimeout(400);
  await page.evaluate(() => dsAc("ana")); await page.waitForTimeout(600);
  const dd = await page.evaluate(() => ({ e: DS.ekran, n: document.querySelectorAll("#dsSSS .ds-sss").length, ic: !!document.querySelector("#dsIc") }));
  if (dd.n < 2) { sorun.push(`${tema}/${ad}: yeniden açınca liste yok ${JSON.stringify(dd)}`); await ctx.close(); continue }
  await page.click("#dsSSS .ds-sss >> nth=1"); await page.waitForTimeout(300);
  await page.screenshot({ path: `${CIKTI}/${tema}-${ad}-cevap2.png` });
  if (process.env.SAHTE_KDB) pe.splice(0, pe.length, ...pe.filter(x => !/KDB\.|kulis-db|Failed to fetch/.test(x)));
  if (pe.length) sorun.push(`${tema}/${ad}: sayfa hatası ${pe.join(" | ")}`);
  await ctx.close();
}
await browser.close();
if (sorun.length) { console.error("❌ SSS ekranı:\n - " + sorun.join("\n - ")); process.exit(1); }
console.log("✅ SSS ekranı testi geçti (2 tema × 3 ekran)");
