// Tepki verenler (src/js/j4-tepki-veren.js): karttaki satır, liste, takip, anonim itiraf, bir kerelik haber. Sunucu gerekmez: sahte KDB akis-sira.mjs'deki ac()'tan. Sunucusu: tests/sunucu/tepki-veren.cjs
// Kullanım: HEDEF_URL=http://localhost:8765/ node --import ./perde-yok.mjs tepki-veren.mjs (GORUNTU=klasör)
import pw from "playwright"; import fs from "node:fs";
const { chromium, webkit, devices } = pw, SITE = process.env.HEDEF_URL || "http://localhost:8765/", kod = fs.readFileSync(new URL("./akis-sira.mjs", import.meta.url), "utf8"), WK = process.env.MOTOR === "webkit";
const browser = await (WK ? webkit : chromium).launch(process.env.CHROME && !WK ? { executablePath: process.env.CHROME } : {});
const bas = kod.indexOf("async function ac("), ac = new Function("browser", "SITE", `${kod.slice(bas, kod.indexOf("\n}\n", bas) + 2)};return ac`)(browser, SITE);
let hata = 0; const say = (ad, ok, not = "") => { if (!ok) hata++; console.log(`${ok ? "✅" : "❌"} ${ad}${ok || not === "" ? "" : " · " + (typeof not === "string" ? not : JSON.stringify(not)).slice(0, 500)}`) };
const tel = (w, h) => ({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true });
const CIHAZ = WK ? [["iPhone", devices["iPhone 13"], "dark"]] : [["telefon", tel(390, 844), "dark"], ["açık", tel(390, 844), "light"], ["320", tel(320, 568), "dark"], ["yatay", tel(844, 390), "dark"], ["iPad", tel(820, 1180), "light"], ["bilgisayar", { viewport: { width: 1280, height: 800 } }, "dark"]];
for (const [cad, c, tema] of CIHAZ) {
  const { ctx, p } = await ac({ ...c, colorScheme: tema }), on = `[${cad}] `, b = t => p.waitForTimeout(t), R = a => process.env.GORUNTU && p.screenshot({ path: `${process.env.GORUNTU}/tv-${cad}-${a}.png` }), W = (f, a) => p.waitForFunction(f, a, { timeout: 9000 });
  const satir = id => p.evaluate(id => { const e = document.querySelector(`#view [data-tv="${id}"]`); return e ? e.querySelector(".tv-y").textContent.trim() : null }, id);
  p.setDefaultTimeout(9000);
  try {
    const tas0 = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    say(on + "Sunucu alanı yokken kartta satır yok", await p.evaluate(() => !document.querySelector(".tv")));
    await p.evaluate(() => {
      localStorage.setItem("kulis_tepki_haber", "1"); const I = id => S.itiraf.find(x => x.id === id), x = (...l) => l.map(([u, k]) => ({ u, k }));
      S.uye.find(u => u.id === "u2").n = "uzunuzunuzunisimli20"; S.uye.find(u => u.id === "u4").n = "digeruzunisimli12345"; S.uye.push({ id: "gec1", n: "sonradangelen", c: "#7CC4FF", s: "koc", g: "Kadın" });
      const r = (b, d = 0, s = 0) => ({ begen: b, bende: d, saril: s, yok: 0 });
      Object.assign(I("p000"), { r: r(3, 2, 1), tv: x(["u5", "bende"], ["u7", "begen"], ["u9", "saril"], ["u11", "bende"], ["u13", "begen"], ["u15", "begen"]) });
      Object.assign(I("p001"), { r: r(1), tv: x(["u5", "begen"]) }); Object.assign(I("p002"), { r: r(1, 1), tv: x(["u5", "begen"], ["u7", "bende"]) });
      Object.assign(I("p003"), { r: r(900, 400), tv: x(["u2", "begen"], ["u4", "bende"], ["u7", "begen"]) }); Object.assign(I("p004"), { r: r(1), tv: x(["gec1", "begen"]) }); Object.assign(I("p005"), { r: r(1), tv: x(["silinmis", "begen"]) });
      Object.assign(I("p006"), { r: r(2), tv: x(["u21", "begen"], ["u5", "begen"]) }); Object.assign(I("p007"), { r: r(0), tv: [] }); Object.assign(I("p008"), { r: r(1), anon: true, uid: "anon", a: { g: "Kadın" }, tv: x(["u5", "begen"]) });
      R.askida = new Set(["u21"]); S.tk = ["u9"]; S.tvn = 0;
      S.liste = { p000: [["u5", "bende"], ["u7", "begen"], ["u9", "saril"], ["u11", "bende"], ["u13", "begen"], ["u15", "begen"]], p008: [["u5", "begen"]], p003: Array.from({ length: 130 }, (_, i) => ["u" + i, ["begen", "bende", "saril", "guldum", "sevindim", "yok"][i % 6]]) };
      KDB.tepkiVerenler = async id => { S.tvn++; await uyu(60); if (S.tvHata) { S.tvHata = 0; throw new Error("x") } return S.liste[id] || [] };
      KDB.kareIs = async (is, d = {}) => { if (is === "akis") return { tk: [...S.tk], l: [] }; if (is === "takip") { await uyu(40); if (S.tkHata) { S.tkHata = 0; throw Object.assign(new Error("yok"), { code: "functions/not-found" }) } S.tk = S.tk.filter(x => x !== d.k); if (d.acik) S.tk.push(d.k) } return { ok: 1 } };
      state.sort = "yeni"; yay("listenPosts"); render() });
    await p.evaluate(() => krYukle(true)); await W(() => KR.acik && document.querySelector('[data-tv="p000"]')); await b(700);
    // --- satır ---
    say(on + "İki ad ve kalan kişi", await satir("p000") === "uye5, uye7 ve 4 kişi daha", await satir("p000"));
    say(on + "Tek kişi", await satir("p001") === "uye5 tepki verdi", await satir("p001")); say(on + "İki kişi", await satir("p002") === "uye5 ve uye7 tepki verdi", await satir("p002"));
    say(on + "Binlik sayı ve uzun ad", /ve 1,3B kişi daha$/.test(await satir("p003")), await satir("p003"));
    say(on + "Adı sonradan gelen üye", await satir("p004") === "sonradangelen tepki verdi", await satir("p004")); say(on + "Silinmiş üye satırı kapatıyor", await satir("p005") === null, await satir("p005"));
    say(on + "Askıdaki üyenin adı yok", await satir("p006") === "uye5 ve 1 kişi daha", await satir("p006")); say(on + "Tepki yoksa satır yok", await satir("p007") === null); say(on + "Anonim itirafta satır var", await satir("p008") === "uye5 tepki verdi", await satir("p008"));
    const o = await p.evaluate(() => { const k = document.querySelector('[data-tv="p003"]'), r = k.getBoundingClientRect(), a = k.closest("article").getBoundingClientRect(), s = k.querySelector(".tv-k").getBoundingClientRect(); return { h: r.height, ic: r.left >= a.left - 1 && r.right <= a.right + 1 && s.right <= r.right, t: document.documentElement.scrollWidth - innerWidth } });
    say(on + "Satır karta sığıyor, kişi sayısı kesilmiyor, basılacak boyda, sayfa taşmıyor", o.h >= 44 && o.ic && o.t <= tas0, { ...o, tas0 });
    await p.evaluate(() => { const e = document.querySelector('[data-tv="p000"]'); e.closest("article").scrollIntoView({ block: "center" }) }); await b(250); await R("akis");
    // --- benim tepkim ---
    await p.evaluate(() => document.querySelector('#view [data-react="p001:bende"]').click()); await b(500); say(on + "Basınca satırda Sen", await satir("p001") === "Sen ve uye5 tepki verdiniz", await satir("p001"));
    await p.evaluate(() => document.querySelector('#view [data-react="p001:bende"]').click()); await b(500); say(on + "Geri alınca çıkıyor", await satir("p001") === "uye5 tepki verdi", await satir("p001"));
    // --- liste ---
    const L = () => p.evaluate(() => ({ ad: [...document.querySelectorAll("#sheet .tv-m b")].map(x => x.textContent), ne: [...document.querySelectorAll("#sheet .tv-m small")].map(x => x.textContent), s: [...document.querySelectorAll("#sheet .tv-s button")].map(x => x.textContent.trim()), tk: [...document.querySelectorAll("#sheet .tv-t")].map(x => x.textContent) }));
    await p.evaluate(() => document.querySelector('[data-tv="p000"]').click()); await W(() => document.querySelectorAll("#sheet .tv-i").length === 6); await b(450); await R("liste"); let l = await L();
    say(on + "Listede 6 kişi, takip ettiğim en üstte", l.ad[0] === "uye9" && l.ad[1] === "uye5" && l.tk[0] === "Takiptesin" && l.tk[1] === "Takip et", l); say(on + "Türler ve sayılar", l.s.join("|") === "Hepsi 6|3|2|1", l.s);
    const t = await p.evaluate(() => { const s = document.querySelector("#sheet").getBoundingClientRect(); return [...document.querySelectorAll("#sheet .tv-l button")].filter(x => { const r = x.getBoundingClientRect(); return r.height < 44 || r.left < s.left || r.right > s.right + .5 }).map(x => x.className + x.textContent) }); say(on + "Listedeki butonlar ekranda ve basılacak boyda", !t.length, t);
    await p.evaluate(() => document.querySelector('#sheet [data-tvs="bende"]').click()); l = await L(); say(on + "Ben de'ye basınca sadece onlar", l.ad.join() === "uye5,uye11" && l.ne.every(x => x === "Ben de dedi"), l); await p.evaluate(() => document.querySelector('#sheet [data-tvs="hep"]').click());
    await p.evaluate(() => document.querySelector('#sheet [data-tvt="u5"]').click()); await b(250); l = await L(); say(on + "Takip edince yazı değişiyor, sıra oynamıyor", l.tk[1] === "Takiptesin" && l.ad[1] === "uye5" && await p.evaluate(() => S.tk.includes("u5")), l);
    await p.evaluate(() => { S.tkHata = 1; document.querySelector('#sheet [data-tvt="u7"]').click() }); await b(350); l = await L(); say(on + "Sunucu reddederse Takip et'e dönüyor", l.tk[l.ad.indexOf("uye7")] === "Takip et", l);
    await p.evaluate(() => document.querySelector('#sheet [data-tvp="u7"]').click()); await W(() => document.querySelector("#sheet .kpr")); say(on + "Kişiye basınca profili", /uye7/.test(await p.textContent("#sheet"))); await p.evaluate(() => closeSheet()); await b(350);
    // --- kalabalık liste ---
    await p.evaluate(() => document.querySelector('[data-tv="p003"]').click()); await W(() => document.querySelectorAll("#sheet .tv-i").length >= 129); l = await L(); say(on + "130 kişilik liste (askıdaki düşüyor), 6 tür sığıyor", l.ad.length === 129 && l.s.length === 7 && await p.evaluate(() => { const s = document.querySelector("#sheet"); return s.scrollWidth <= s.clientWidth + 1 }), [l.ad.length, l.s]); await b(300); await R("kalabalik"); await p.evaluate(() => closeSheet()); await b(350);
    // --- hata ---
    await p.evaluate(() => { S.tvHata = 1; document.querySelector('[data-tv="p000"]').click() }); await W(() => document.querySelector("#tvYine")); await p.evaluate(() => document.querySelector("#tvYine").click()); await W(() => document.querySelectorAll("#sheet .tv-i").length === 6); say(on + "Açılmazsa yeniden denenebiliyor", true); await p.evaluate(() => closeSheet()); await b(350);
    // --- anonim ---
    await p.evaluate(() => document.querySelector('[data-tv="p008"]').click()); await W(() => document.querySelectorAll("#sheet .tv-i").length === 1); await b(300); await R("anonim"); say(on + "Anonim itirafta not var, tek türde ayırma yok", /Yazanın kim olduğu/.test(await p.textContent("#sheet .tv-n")) && !(await p.$("#sheet .tv-s"))); await p.evaluate(() => closeSheet()); await b(350);
    // --- itiraf penceresinden ---
    await p.evaluate(() => showPost("p000")); await W(() => document.querySelector("#sheet #cmIn") && document.querySelector("#sheet .tv")); await p.evaluate(() => { const e = document.querySelector("#sheet #cmIn"); e.value = "yarım kalan yorum"; e.dispatchEvent(new Event("input", { bubbles: true })); document.querySelector("#sheet .tv").click() });
    await W(() => document.querySelectorAll("#sheet .tv-i").length === 6); await p.evaluate(() => tryCloseSheet()); await W(() => document.querySelector("#sheet #cmIn")); say(on + "Kapatınca itirafa dönüyor, yarım yorum duruyor", await p.inputValue("#sheet #cmIn") === "yarım kalan yorum", await p.inputValue("#sheet #cmIn"));
    await p.evaluate(() => document.querySelector('#sheet [data-react="p000:begen"]').click()); await b(600); say(on + "İtiraf penceresinde basınca da Sen", /^Sen, uye5/.test(await p.evaluate(() => document.querySelector("#sheet .tv-y").textContent.trim())), await p.evaluate(() => document.querySelector("#sheet .tv-y").textContent)); await p.evaluate(() => document.querySelector('#sheet [data-react="p000:begen"]').click()); await b(600);
    await p.evaluate(() => tryCloseSheet()); await b(400); say(on + "İtiraf penceresi de kapanıyor", await p.evaluate(() => !document.querySelector("#scrim").classList.contains("open"))); await p.evaluate(() => { S.itiraf.find(x => x.id === "p000").tv.unshift({ u: "u17", k: "begen" }); S.itiraf.find(x => x.id === "p000").r.begen++; yay("listenPosts") }); await b(900); say(on + "Yeni tepki akışta kendiliğinden görünüyor", await satir("p000") === "uye17, uye5 ve 5 kişi daha", await satir("p000"));
    // --- haber ---
    say(on + "Haberi gören bir daha görmüyor", await p.evaluate(() => { scrollTo(0, 0); tvHaberBak(); return !document.querySelector(".tv-h") }));
    await p.evaluate(() => { localStorage.removeItem("kulis_tepki_haber"); document.querySelectorAll(".ipb,.gip,.ynk,.cf-scrim").forEach(x => x.remove()); document.querySelector("#view .tv").scrollIntoView({ block: "center" }) }); await b(300); await p.evaluate(() => { showPost("p002"); tvHaberBak() }); await b(300); say(on + "Başka pencere açıkken haber çıkmıyor", await p.evaluate(() => !document.querySelector(".tv-h"))); await p.evaluate(() => closeSheet()); await b(500);
    const ort = await p.evaluate(() => { const o = ipbOrtuk(); tvHaberBak(); return o }); await b(450); await R("haber"); say(on + "Görmeyene bir kez çıkıyor, eskiler de yazıyor", await p.evaluate(() => /Daha önce verdiğin tepkiler/.test((document.querySelector(".tv-h") || {}).textContent || "") && localStorage.getItem("kulis_tepki_haber") === "1"), { ort });
    await p.evaluate(() => { const e = document.querySelector("#tvTamam"); if (e) e.click() }); await b(300); say(on + "Tamam kapatıyor", await p.evaluate(() => !document.querySelector("#scrim").classList.contains("open")));
    // --- misafir görmez ---
    say(on + "Sayfada hata yok", !p._hata.length, p._hata);
  } catch (e) { await R("hata"); say(on + "Yarıda kaldı", false, String(e.message).slice(0, 300) + " " + p._hata.join()) }
  await ctx.close();
}
await browser.close(); console.log(hata ? `SORUN: ${hata}` : "HEPSİ TEMİZ"); process.exit(hata ? 1 : 0);
