// Yorum beğenisi bildirimi zilde (1 Ocak 2027): beğenenin adıyla görünür, sayıya girer, dokununca o itiraf yorumlarıyla açılır.
// Sunucu gerekmez: sahte KDB akis-sira.mjs'deki ac()'tan. Kullanım: HEDEF_URL=http://localhost:8765/ node --import ./perde-yok.mjs yorum-begeni-zil.mjs (GORUNTU=klasör)
import pw from "playwright";
import fs from "node:fs";
const { chromium, devices } = pw, SITE = process.env.HEDEF_URL || "http://localhost:8765/", kod = fs.readFileSync(new URL("./akis-sira.mjs", import.meta.url), "utf8");
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const bas = kod.indexOf("async function ac("), ac = new Function("browser", "SITE", `${kod.slice(bas, kod.indexOf("\n}\n", bas) + 2)};return ac`)(browser, SITE);
let hata = 0; const say = (ad, ok, not = "") => { if (!ok) hata++; console.log(`${ok ? "✅" : "❌"} ${ad}${ok || not === "" ? "" : " · " + not}`) };
for (const [cad, c, tema] of [["iPhone 13", devices["iPhone 13"], "dark"], ["320", { viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true }, "light"], ["bilgisayar", { viewport: { width: 1280, height: 800 } }, "dark"]]) {
  const { ctx, p } = await ac({ ...c, colorScheme: tema }), on = `[${cad}] `, b = t => p.waitForTimeout(t), R = a => process.env.GORUNTU && p.screenshot({ path: `${process.env.GORUNTU}/yb-${cad.replace(/ /g, "")}-${a}.png` });
  try {
    for (const [ad, metin] of [["adlı", "yorumunu beğendi"], ["anonim", "anonim yorumunu beğendi"]]) {
      const h = await p.evaluate(metin => {
        const q = allPosts().find(x => x.u !== "me" && !x.anon && U[x.u]); S.bildirim = []; yay("listenNotifs"); const once = $("#bellPip").hidden ? 0 : +$("#bellPip").textContent;
        S.bildirim = [{ id: "cb_c1_" + q.uid, type: "cmbeg", from: q.u, text: metin, go: { post: q.id }, ts: Date.now(), read: false }]; yay("listenNotifs");
        return { pid: q.id, ad: U[q.u].n, once, sonra: $("#bellPip").hidden ? 0 : +$("#bellPip").textContent, u: state.notifs[0] && state.notifs[0].u } }, metin);
      say(on + ad + ": zil sayısı bir arttı", h.sonra === h.once + 1, JSON.stringify(h));
      await p.evaluate(() => showNotifs()); await b(450); await R(ad);
      const s = await p.evaluate(() => { const e = document.querySelector('[data-nf^="cb_"]'), r = e.getBoundingClientRect(); return { y: e.querySelector(".nf-t").innerText.replace(/\s+/g, " ").trim(), ic: !!e.querySelector(".nf-ic svg"), tas: [...e.querySelectorAll("*")].every(x => x.getBoundingClientRect().right <= r.right + 1) } });
      say(on + ad + ": beğenenin adı, metin ve simge yerinde, taşma yok", s.y.startsWith(`${h.ad} ${metin}`) && s.ic && s.tas, JSON.stringify([h.ad, s]));
      await p.click('[data-nf^="cb_"]'); await b(900); await R(ad + "-itiraf");
      const a = await p.evaluate(() => ({ acik: $("#scrim").classList.contains("open"), id: CM_DUR && CM_DUR.id, yorum: /Yorumlar/.test($("#sheet").innerText) }));
      say(on + ad + ": dokununca o itiraf yorumlarıyla açıldı", a.acik && a.id === h.pid && a.yorum, JSON.stringify([h.pid, a]));
      await p.evaluate(() => closeSheet()); await b(400);
    }
    say(on + "Sayfada hata yok", !p._hata.length, p._hata.join(" | "));
  } catch (e) { say(on + "test yarıda kaldı", false, String(e).slice(0, 500)) } finally { await ctx.close() }
}
await browser.close(); console.log(hata ? `❌ ${hata} sorun` : "✅ hepsi temiz"); process.exit(hata ? 1 : 0);
