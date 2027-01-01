// Boşluksuz upuzun yazı ekranı yana kaydırmasın (1 Ocak 2027): bir üye araya boşluk koymadan uzun bir satır yazdı, kartı deldi ve bütün akış sağa sola oynadı.
// Akış, itiraf penceresi, yorum, soru satırı, Eşleş, Profilim, üye profili, bildirimler, sohbet listesi, mesaj balonu.
// Sunucu gerekmez: sahte KDB akis-sira.mjs'deki ac() fonksiyonundan. Kullanım: HEDEF_URL=http://localhost:8765/ node --import ./perde-yok.mjs uzun-kelime.mjs   (GORUNTU=klasör)
import pw from "playwright";
import fs from "node:fs";
const { chromium, devices } = pw, SITE = process.env.HEDEF_URL || "http://localhost:8765/", kod = fs.readFileSync(new URL("./akis-sira.mjs", import.meta.url), "utf8");
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const bas = kod.indexOf("async function ac("), ac = new Function("browser", "SITE", `${kod.slice(bas, kod.indexOf("\n}\n", bas) + 2)};return ac`)(browser, SITE);
let hata = 0; const say = (ad, ok, not = "") => { if (!ok) hata++; console.log(`${ok ? "✅" : "❌"} ${ad}${ok || not === "" ? "" : " · " + not}`) };
const UZUN = "QWRTYPSDFGHJKLZXCVBNM".repeat(7);
for (const [cad, c] of [["iPhone 13", devices["iPhone 13"]], ["360", { viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true }], ["Pixel 7", devices["Pixel 7"]], ["tablet", { viewport: { width: 820, height: 1180 }, isMobile: true, hasTouch: true }], ["bilgisayar", { viewport: { width: 1280, height: 800 } }]]) {
  const { ctx, p } = await ac(c), b = t => p.waitForTimeout(t);
  // kok içindeki uzun yazı var mı, kutusunun (kartın) ve ekranın dışına çıkıyor mu, sayfa ya da pencere yana kayıyor mu
  const bak = async (ad, kok, kutu) => {
    const r = await p.evaluate(([kok, kutu]) => {
      const K = [...document.querySelectorAll(kok)], l = [];
      for (const k of K) { const w = document.createTreeWalker(k, NodeFilter.SHOW_TEXT); let n; while (n = w.nextNode()) if (n.data.includes("QWRTYPSDFG")) { const s = document.createRange(); s.selectNodeContents(n); const e = n.parentElement, d = e.closest(kutu) || e, R = s.getBoundingClientRect(), D = d.getBoundingClientRect(); if (!R.width) continue; const kes = getComputedStyle(e).textOverflow === "ellipsis"; l.push({ sag: Math.round(R.right), kart: Math.round(D.right), kes }) } }
      const s = document.querySelector("#sheet"), g = s && s.classList.contains("open");
      return { say: l.length, tasan: l.filter(x => !x.kes && x.sag > x.kart + 1), sayfa: document.documentElement.scrollWidth - document.documentElement.clientWidth, pencere: g ? s.scrollWidth - s.clientWidth : 0 };
    }, [kok, kutu]);
    say(`[${cad}] ${ad}`, r.say > 0 && !r.tasan.length && r.sayfa <= 0 && r.pencere <= 1, JSON.stringify(r).slice(0, 300));
    if (process.env.GORUNTU) await p.screenshot({ path: `${process.env.GORUNTU}/uk-${cad.replace(/ /g, "")}-${ad.replace(/[^a-zA-ZçğıöşüÇĞİÖŞÜ]/g, "")}.png` });
  };
  try {
    await p.evaluate(W => {
      const t = Date.now(), r = { bende: 0, saril: 0, yok: 0 };
      S.itiraf.unshift({ id: "k1", uid: "u3", t: "ondan beklediğim mesaj gelmedi\n" + W, cat: "kimse", r, cm: 2, ts: t, a: null }, { id: "k2", uid: "u5", t: "kısa " + W, q: "Soru " + W, cat: "soru", r, cm: 0, ts: t - 1e3, a: null }, { id: "k3", uid: "u_ben", t: W, cat: "kimse", r, cm: 0, ts: t - 2e3, a: null });
      S.yorum.unshift({ id: "yk", uid: "u7", t: W, ts: t, up: 0, down: 0 }); S.bildirim.unshift({ id: "nk", type: "cm", from: "u7", text: "yorum yaptı: " + W, go: { post: "k3" }, ts: t, read: false }); S.sohbet[0].last = W; S.sohbet[0].lastAt = t; S.uye[3].bio = W; state.me.bio = W;
      state.tab = "akis"; state.sort = "yeni"; state.cat = "hepsi"; for (const k of ["listenUsers", "listenPosts", "listenNotifs", "listenChats"]) yay(k); render(); scrollTo(0, 0);
    }, UZUN); await b(900);
    await p.evaluate(() => document.querySelector('#view [data-open="k1"]').closest("article").scrollIntoView({ block: "center" })); await b(300);
    await bak("Akış", "#view", "article.it");
    await p.evaluate(() => document.querySelector('#view blockquote[data-open="k1"]').click()); await b(900); await p.evaluate(() => { yay("listenComments"); document.querySelector("#sheet .cm")?.scrollIntoView({ block: "end" }) }); await b(500);
    say(`[${cad}] yorum da ekranda`, await p.evaluate(() => [...document.querySelectorAll("#sheet .cm p")].some(x => x.textContent.includes("QWRTYPSDFG"))));
    await bak("İtiraf penceresi ve yorum", "#sheet", ".cm,article.it"); await p.evaluate(() => closeSheet()); await b(500);
    await p.evaluate(() => { state.tab = "mesajlar"; render(); scrollTo(0, 0) }); await b(600); await bak("Sohbet listesi", "#view", ".row");
    await p.evaluate(W => { const d = document.createElement("div"); d.id = "ukm"; d.style.cssText = "display:flex;flex-direction:column"; d.innerHTML = `<div class="m in">${W}</div><div class="m me">${W}</div>`; $("#view").prepend(d) }, UZUN); await bak("Mesaj balonu", "#ukm", ".m");
    await p.evaluate(() => { state.tab = "ben"; render(); scrollTo(0, 0) }); await b(700); await p.evaluate(() => document.querySelector('#view [data-open="k3"]')?.scrollIntoView({ block: "center" })); await bak("Profilim", "#view", ".pf-it,.pf-l,article");
    await p.evaluate(() => { const e = document.createElement("button"); e.dataset.prof = "u3"; $("#view").append(e); e.click() }); await b(1100); await bak("Üye profili", "#sheet", ".kart,#sheet"); await p.evaluate(() => closeSheet()); await b(500);
    await p.evaluate(() => $("#topBell").click()); await b(900); await bak("Bildirimler", "#sheet", "#sheet"); await p.evaluate(() => closeSheet()); await b(400);
    await p.evaluate(() => { state.tab = "kesfet"; sw.mode = "eslesme"; sw.front = null; render() }); await b(600);
    await p.evaluate(W => { const d = $("#swTop"); if (d) d.outerHTML = swCard({ id: "k1", u: "u3", cat: "kimse", t: "kısa " + W }) }, UZUN); await b(200); await bak("Eşleş", "#swTop", "#swTop");
    say(`[${cad}] Sayfada hata yok`, !p._hata.length, p._hata.join(" | "));
  } catch (e) { say(`[${cad}] test yarıda kaldı`, false, String(e).slice(0, 400)) } finally { await ctx.close() }
}
await browser.close(); console.log(hata ? `❌ ${hata} sorun` : "✅ hepsi temiz"); process.exit(hata ? 1 : 0);
