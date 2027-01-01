// Yorum yanıtları (1 Ocak 2027, site sahibi): yanıt üstündeki yoruma çizgiyle bağlı balon, içinde kime ve neye yanıt olduğu; admin yanıtı altın, üye yanıtı sade.
// Sunucu gerekmez: sahte KDB akis-sira.mjs'deki ac()'tan. Kullanım: HEDEF_URL=http://localhost:8765/ node --import ./perde-yok.mjs yorum-yanit.mjs (GORUNTU=klasör)
import pw from "playwright";
import fs from "node:fs";
const { chromium, devices } = pw, SITE = process.env.HEDEF_URL || "http://localhost:8765/", kod = fs.readFileSync(new URL("./akis-sira.mjs", import.meta.url), "utf8");
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const bas = kod.indexOf("async function ac("), ac = new Function("browser", "SITE", `${kod.slice(bas, kod.indexOf("\n}\n", bas) + 2)};return ac`)(browser, SITE);
let hata = 0; const say = (ad, ok, not = "") => { if (!ok) hata++; console.log(`${ok ? "✅" : "❌"} ${ad}${ok || not === "" ? "" : " · " + JSON.stringify(not)}`) };
for (const [cad, c, tema] of [["iPhone 13", devices["iPhone 13"], "dark"], ["320", { viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true }, "light"], ["iPad", { viewport: { width: 820, height: 1180 }, isMobile: true, hasTouch: true }, "light"], ["bilgisayar", { viewport: { width: 1280, height: 800 } }, "dark"]]) {
  const { ctx, p } = await ac({ ...c, colorScheme: tema }), on = `[${cad}] `;
  try {
    await p.evaluate(async tema => {
      document.documentElement.dataset.theme = tema; const t = Date.now(), M = 6e4, adm = { id: "kulisadmin12345678", n: "Kulis Admini - Ece" }, uz = "kelime ".repeat(40).trim(), y = (id, dk, t_, x) => ({ id, uid: "u3", t: t_, ts: t - dk * M, up: 0, down: 0, ...x }), A = { anon: true, uid: "anon" };
      window.__q = allPosts().find(x => x.u !== "me").id;
      S.yorum = [y("kok1", 90, "ilk yorum", A), y("adm1", 80, "Ekipten cevap " + uz, { ...A, adm, re: { id: "kok1", n: "Anonim" } }), y("uye1", 79, "admine cevap", { uid: "u5", re: { id: "adm1", n: "Kulis Admini" } }),
        y("kok2", 70, "<img src=x onerror=window.__x=1>" + "ç".repeat(200)), ...Array.from({ length: 6 }, (_, i) => y("c" + i, 60 - i, "cevap " + i, { uid: "u" + (i + 4), re: { id: i ? "c" + (i - 1) : "kok2", n: "cok_uzun_takma_ad_20" } })),
        y("yetim", 40, "silinen yoruma cevap", { re: { id: "yokki", n: "eski_uye" } }), y("benim", 30, "benim yorumum", { uid: "u_ben" }), y("bana", 20, "bana cevap", { ...A, re: { id: "benim", n: "ben_test" } }), y("admtek", 10, "duyuru gibi yorum", { ...A, adm }), y("son", 5, "yanıtsız son yorum", {})];
      if (typeof itirafKapisiKapali === "function") window.itirafKapisiKapali = () => false;
      showPost(__q); await new Promise(r => setTimeout(r, 300)); yay("listenComments"); await new Promise(r => setTimeout(r, 500));
      window.bk = id => document.querySelector(`#cmListe .cm[data-cid="${id}"]`); window.al = id => { const e = bk(id), k = e.querySelector(".cm-to"); return { kim: k && k.querySelector("b") && k.querySelector("b").textContent, ne: k && k.querySelector(".yy-m") && k.querySelector(".yy-m").textContent, resmi: !!e.querySelector(".yy-r"), cls: e.className, zemin: getComputedStyle(e).backgroundImage !== "none", x: e.getBoundingClientRect().left, cizgi: getComputedStyle(e, "::before").borderLeftWidth } };
    }, tema);
    const al = id => p.evaluate(id => al(id), id), K = await al("kok1"); let d = await al("adm1");
    say(on + "Admin yanıtı: kime, neye, Resmi yanıt, altın zemin, içeriden", d.kim === "Anonim kişisine yanıt" && d.ne === "ilk yorum" && d.resmi && d.zemin && d.x > K.x + 20 && d.cizgi === "2px", d);
    d = await al("uye1"); say(on + "Üye yanıtı sade, adminin tam adı yazıyor", d.kim === "Kulis Admini - Ece kişisine yanıt" && !d.resmi && !d.zemin && /yy-son/.test(d.cls), d);
    d = await al("c0"); say(on + "Yanıttaki alıntı yazıyı kod olarak çalıştırmıyor", /^<img/.test(d.ne) && !(await p.evaluate(() => window.__x)), d);
    d = await al("yetim"); say(on + "Silinen yoruma yanıt: ad duruyor, alıntı yok", d.kim === "eski_uye kişisine yanıt" && d.ne === null, d);
    d = await al("bana"); say(on + "Bana gelen yanıtta Sana yanıt", d.kim === "Sana yanıt" && d.ne === "benim yorumum", d);
    d = await al("admtek"); say(on + "Yanıt olmayan admin yorumu altın, etiketsiz", d.kim === null && !d.resmi && d.zemin, d);
    d = await al("son"); say(on + "Yanıtsız yorumda çizgi yok", !/yy-/.test(d.cls), d);
    const tas = () => p.evaluate(() => { const l = document.querySelector("#cmListe"), r = l.getBoundingClientRect().right + 1; return [...l.querySelectorAll(".cm:not([hidden]) *")].filter(x => !x.closest(".yy") && x.getBoundingClientRect().right > r).map(x => x.className).concat(l.scrollWidth > l.clientWidth + 1 ? ["kayma"] : []) });
    say(on + "Taşma yok", !(await tas()).length, await tas());
    const say1 = () => p.evaluate(() => ({ son: [...document.querySelectorAll("#cmListe .yy-son")].map(x => x.dataset.cid), daha: document.querySelectorAll("#cmListe .cm-daha").length }));
    const once = await say1(); await p.evaluate(() => document.querySelector("#cmListe .cm-daha").click()); const sonra = await say1();
    say(on + "Kalan cevaplar açılınca çizgi son cevaba iniyor", once.daha === 1 && !once.son.includes("c5") && sonra.daha === 0 && sonra.son.includes("c5") && sonra.son.length === once.son.length, [once, sonra]);
    d = await p.evaluate(async () => { yay("listenComments"); await new Promise(r => setTimeout(r, 300)); cmYenile(__q); return { b: bk("adm1").querySelectorAll(".yy b").length, r: bk("adm1").querySelectorAll(".yy-r").length } }); say(on + "Canlı yenilemede etiket çiftlenmiyor", d.b === 1 && d.r === 1, d);
    d = await p.evaluate(() => { bk("adm1").querySelector("[data-yan]").click(); return document.querySelector("#cmReBox").textContent }); say(on + "Yanıtla çalışıyor", /Kulis Admini/.test(d), d);
    d = await p.evaluate(() => { const b = bk("kok1").querySelector("[data-oy]"), r = b.getBoundingClientRect(); return [r.width, r.height] }); say(on + "Beğeni butonu parmağa uygun", d[0] >= 40 && d[1] >= 36, d);
    if (process.env.GORUNTU) { await p.evaluate(() => bk("kok1").scrollIntoView()); await p.screenshot({ path: `${process.env.GORUNTU}/yy-${cad.replace(/ /g, "")}.png` }) }
    say(on + "Sayfada hata yok", !p._hata.length, p._hata);
  } catch (e) { say(on + "test yarıda kaldı", false, String(e).slice(0, 500)) } finally { await ctx.close() }
}
await browser.close(); console.log(hata ? `❌ ${hata} sorun` : "✅ hepsi temiz"); process.exit(hata ? 1 : 0);
