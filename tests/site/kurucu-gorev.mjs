// Kurucu görevleri, üye tarafı (2 Ocak 2027): "Ana ekrana ekle" yerine uygulama indirme, 3 farklı gün itiraf, "Premium başlayınca" metni. Sunucu gerekmez, sahte KDB akis-sira.mjs'den.
// Kullanım: HEDEF_URL=http://localhost:8765/ node --import ./perde-yok.mjs kurucu-gorev.mjs   (GORUNTU=klasör)
import pw from "playwright";
import fs from "node:fs";
const { chromium, devices } = pw, SITE = process.env.HEDEF_URL || "http://localhost:8765/", kod = fs.readFileSync(new URL("./akis-sira.mjs", import.meta.url), "utf8");
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const bas = kod.indexOf("async function ac("), ac = new Function("browser", "SITE", `${kod.slice(bas, kod.indexOf("\n}\n", bas) + 2)};return ac`)(browser, SITE);
let hata = 0; const say = (ad, ok, not = "") => { if (!ok) hata++; console.log(`${ok ? "✅" : "❌"} ${ad}${ok || not === "" ? "" : " · " + not}`) };
const cih = ad => ({ ...devices[ad], defaultBrowserType: undefined }), dar = { ...cih("iPhone 13"), viewport: { width: 320, height: 568 } };
const G = (o = {}, x = {}) => ({ gorevler: { profil: false, anaEkran: false, bildirim: false, itiraf: false, gun: false, paylas: false, ...o }, profilEksik: ["kapak"], gunSay: 4, itirafSeri: 1, itirafGun: 2, tamam: false, ...x });
const HEPSI = G({ profil: true, anaEkran: true, bildirim: true, itiraf: true, gun: true, paylas: true }, { tamam: true });
const ESKI = /ana ekran|üst üste itiraf|uygulamalar(ı mağazalara)? çık/i;
for (const [cad, c, tema, magaza] of [["iPhone 13", cih("iPhone 13"), "dark", "apps.apple.com"], ["iPhone 320", dar, "light", "apps.apple.com"], ["Pixel 7", cih("Pixel 7"), "light", "play.google.com"], ["tablet", { viewport: { width: 820, height: 1180 } }, "dark", ""], ["bilgisayar", { viewport: { width: 1280, height: 900 } }, "dark", ""]]) {
  const { ctx, p } = await ac({ ...c, colorScheme: tema });
  const foto = async ad => process.env.GORUNTU && p.screenshot({ path: `${process.env.GORUNTU}/${cad.replace(/ /g, "")}-${ad}.png` });
  try {
    const kur = g => p.evaluate(async g => { closeSheet(); await uyu(350); window.__G = g; KDB.gorevDurum = async b => { (window.__bil = window.__bil || []).push(b || ""); return JSON.parse(JSON.stringify(__G)) }; R.acilis = true; R.gorev = JSON.parse(JSON.stringify(g)); document.querySelector("#gvToast")?.remove(); showGorevler(); await uyu(500) }, g);
    await kur(G());
    const d = await p.evaluate(() => { const k = document.querySelector("#gvIc"), kr = k.getBoundingClientRect(), l = [...k.querySelectorAll(".gv-g")];
      return { n: l.length, b: l.map(x => x.querySelector(".gv-m b").textContent), t: k.textContent, it: l[3].querySelector("em")?.textContent, btn: l[1].querySelector("button")?.textContent, tas: [...k.querySelectorAll("*")].filter(e => { const r = e.getBoundingClientRect(); return r.width > 1 && (r.right > kr.right + 1 || r.left < kr.left - 1) && !e.closest(".sr-only") }).length } });
    say(`[${cad}] 6 görev, yeni adlarıyla`, d.n === 6 && d.b[1] === "Kulis uygulamasını indir" && d.b[3] === "3 farklı gün itiraf yaz", d.b.join(" | "));
    say(`[${cad}] eski yazılar yok, ödül "Premium başlayınca"`, !ESKI.test(d.t) && /Premium başlayınca 1 ay Premium/.test(d.t), d.t.slice(0, 400));
    say(`[${cad}] itiraf sayacı farklı günü gösteriyor (2/3)`, d.it === "2/3 gün", d.it); say(`[${cad}] taşma yok`, !d.tas, String(d.tas)); await foto("liste");
    say(`[${cad}] buton doğru mağazayı yazıyor`, d.btn === (magaza ? (/apple/.test(magaza) ? "App Store'dan indir" : "Google Play'den indir") : "Uygulamayı indir"), d.btn);
    if (cad !== "Pixel 7") { if (magaza) { let git = ""; await ctx.route(/apps\.apple\.com|play\.google\.com/, r => { git = r.request().url(); return r.fulfill({ status: 204, body: "" }) }); await p.click('[data-gv="anaEkran"]'); await p.waitForTimeout(700); say(`[${cad}] buton mağazaya götürüyor`, git.includes(magaza), git) }
    else { await p.click('[data-gv="anaEkran"]'); await p.waitForTimeout(500); const l = await p.evaluate(() => ({ h: [...document.querySelectorAll("#sheet .uyg-k")].map(a => a.href), t: document.querySelector("#sheet").textContent }));
      say(`[${cad}] iki mağaza birden çıkıyor`, l.h.length === 2 && /play\.google/.test(l.h[0]) && /apps\.apple/.test(l.h[1]) && !ESKI.test(l.t), JSON.stringify(l)); await foto("magaza") } }
    // eski sunucu cevabı (itirafGun yok) da çalışır
    await kur(G({}, { itirafGun: undefined })); say(`[${cad}] eski sunucu cevabında sayaç 1/3`, await p.evaluate(() => document.querySelectorAll("#gvIc .gv-g")[3].querySelector("em").textContent) === "1/3 gün");
    await kur(HEPSI); const h = await p.evaluate(() => document.querySelector("#gvIc").textContent); say(`[${cad}] hepsi bitince ödül metni doğru`, /1 ay Premium hakkını kazandın/.test(h) && !ESKI.test(h), h.slice(0, 250)); await foto("bitti");
    await kur(G()); const k = await p.evaluate(async () => { closeSheet(); await uyu(350); gorevKarsila(); await uyu(400); return document.querySelector("#sheet").textContent }); say(`[${cad}] karşılama penceresi doğru`, /Premium başlayınca 1 ay Premium de senin/.test(k) && !ESKI.test(k), k.slice(0, 300)); await foto("karsilama");
    const s = await p.evaluate(async () => { closeSheet(); await uyu(350); const g = { ...__G, gorevler: { ...__G.gorevler, profil: true } }; __G = g; R.gorev = g; localStorage.removeItem("kulis_gv_serit"); state.tab = "akis"; render(); await uyu(200); const e = document.querySelector("#gvSerit"), r = e && e.getBoundingClientRect(); return e ? { t: e.textContent, sig: r.right <= innerWidth + 1 && e.scrollWidth <= e.clientWidth + 1 } : null });
    say(`[${cad}] akıştaki şerit: uygulamayı indir, İndir`, s && /Kulis uygulamasını indir/.test(s.t) && /İndir/.test(s.t) && !ESKI.test(s.t) && s.sig, JSON.stringify(s)); await foto("serit");
    const u = await p.evaluate(async () => { const o = []; for (const n of [1, 2]) { __G = { ...__G, itirafGun: n }; await KDB.addPost({}); await uyu(3100); o.push(document.querySelector("#gvToast b")?.textContent || "") } return o });
    say(`[${cad}] itiraftan sonraki haber 1/3 ve 2/3`, /1\/3 gün/.test(u[0]) && /2\/3 gün/.test(u[1]), u.join(" | ")); await foto("haber");
    // görevler sona erince: kutu, şerit, pencere kalkar; hediyesi olana "Premium hediyen" kutusu çıkar
    for (const [gun, sure] of [[30, "1 ay"], [0, ""], [37, "1 ay 1 hafta"], [58, "1 ay 4 hafta"], [7, "1 hafta"]]) {
      const z = await p.evaluate(async gun => { document.querySelector("#gvToast")?.remove(); closeSheet(); await uyu(300); KDB.premiumBekleyen = async () => gun; R.gorevKapali = true; R.hediyeTs = 0; R.hediyeGun = 0; localStorage.removeItem("kulis_gv_serit"); state.tab = "akis"; render(); const serit = !!document.querySelector("#gvSerit"); state.tab = "ben"; render(); await uyu(400); scrollTo(0, 0);
        const h = document.querySelector("#pfHd"), kr = document.querySelector(".pf-izgara").getBoundingClientRect(), r = h && h.getBoundingClientRect(); h && h.scrollIntoView({ block: "center" });
        return { serit, gv: !!document.querySelector("#pfGv,#gvKart"), h: h && h.textContent, tas: !!h && (r.right > kr.right + 1 || h.scrollWidth > h.clientWidth + 1) } }, gun);
      if (gun === 30) await foto("hediye-kutu");
      if (gun === 37) await foto("hediye-kutu-37");
      say(`[${cad}] görevler bitince, ${gun} gün hediye: kutu doğru`, !z.serit && !z.gv && !z.tas && (gun ? z.h && z.h.includes(sure) && /Premium hediyen/.test(z.h) : !z.h), JSON.stringify(z));
      if (!gun) { const t = await p.evaluate(async () => { acilisPenceresi(); await uyu(350); const t = document.querySelector("#sheet").textContent; closeSheet(); await uyu(300); return t }); say(`[${cad}] açılış penceresinde görev sözü yok`, !/görev/i.test(t), t.slice(0, 200)); continue }
      await p.click("#pfHd"); await p.waitForTimeout(450); const t = await p.evaluate(() => document.querySelector("#sheet").textContent);
      if (gun === 30) await foto("hediye-pencere");
      say(`[${cad}] ${sure}: hediye penceresi doğru`, t.includes(sure + " Premium Gold hediyen var") && !/mart|yakında|kart bilgi/i.test(t), t.slice(0, 250));
    }
    // en sonda: Play linkine basınca sayfa yarım kalıyor, sonraki dokunuşlar boşa gidiyor
    if (cad === "Pixel 7") { const g = await p.evaluate(async () => { let y = ""; playTiklandi = x => { y = x }; gorevYap("anaEkran"); await uyu(400); return y + " " + playLink("gorev") }); say(`[${cad}] buton Google Play'e götürüyor`, /^gorev intent:.*com\.kulistr\.app/.test(g), g) }
    say(`[${cad}] sayfada hata yok`, !p._hata.length, p._hata.join(" | "));
  } catch (e) { say(`[${cad}] test yarıda kaldı`, false, String(e).slice(0, 500)) } finally { await ctx.close() }
}
{ const { ctx, p } = await ac({ viewport: { width: 1280, height: 900 } }), B = { 7: "1 hafta", 14: "2 hafta", 28: "4 hafta", 30: "1 ay", 37: "1 ay 1 hafta", 51: "1 ay 3 hafta", 60: "2 ay", 61: "2 ay", 67: "2 ay 1 hafta", 68: "2 ay 1 hafta", 91: "3 ay", 365: "12 ay", 372: "12 ay 1 hafta", 10: "10 gün", 40: "40 gün" };
  const d = await p.evaluate(b => Object.keys(b).map(n => [n, hediyeSure(+n)]), B), y = d.filter(([n, v]) => v !== B[n]); say("Süre yazıları: 37 gün 1 ay 1 hafta, 61 gün 2 ay", !y.length, JSON.stringify(y)); await ctx.close() }
await browser.close(); console.log(hata ? `❌ ${hata} sorun` : "✅ hepsi temiz"); process.exit(hata ? 1 : 0);
