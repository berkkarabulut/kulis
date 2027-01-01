// Zildeki avatar duyurusu (1 Ocak 2027): herkese aynı metin, sadece zilde, 7 gün; dokununca Profili düzenle avatar bölümünde açılır.
// Sunucu gerekmez: sahte KDB akis-sira.mjs'deki ac()'tan. Kullanım: HEDEF_URL=http://localhost:8765/ node --import ./perde-yok.mjs avatar-bildirim.mjs (GORUNTU=klasör)
import pw from "playwright";
import fs from "node:fs";
const { chromium, devices } = pw, SITE = process.env.HEDEF_URL || "http://localhost:8765/", kod = fs.readFileSync(new URL("./akis-sira.mjs", import.meta.url), "utf8");
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const bas = kod.indexOf("async function ac("), ac = new Function("browser", "SITE", `${kod.slice(bas, kod.indexOf("\n}\n", bas) + 2)};return ac`)(browser, SITE);
let hata = 0; const say = (ad, ok, not = "") => { if (!ok) hata++; console.log(`${ok ? "✅" : "❌"} ${ad}${ok || not === "" ? "" : " · " + not}`) };
const METIN = "Avatarını artık sen yapıyorsun! 🎨 Avatarları baştan aşağı geliştirdik. Eline kahve al, zafer işareti yap, istersen kafana taç tak. Perde kapalıyken herkes seni bununla görüyor, bizce çok önemli! ^^ Profilim > Düzenle > Kendin yap";
for (const [cad, c, tema, g] of [["iPhone 13", devices["iPhone 13"], "dark", "Kadın"], ["320", { viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true }, "light", "Erkek"], ["bilgisayar", { viewport: { width: 1280, height: 800 } }, "light", "Kadın"]]) {
  const { ctx, p } = await ac({ ...c, colorScheme: tema }), on = `[${cad}] `, b = t => p.waitForTimeout(t), R = a => process.env.GORUNTU && p.screenshot({ path: `${process.env.GORUNTU}/ab-${cad.replace(/ /g, "")}-${a}.png` });
  const saat = i => p.evaluate(i => { const o = window.__D || (window.__D = Date), f = o.parse(i) - o.now(); window.Date = class extends o { constructor(...a) { a.length ? super(...a) : super(o.now() + f) } static now() { return o.now() + f } } }, i);
  const D = () => p.evaluate(() => { const l = state.notifs.filter(n => avbMi(n.id)); return { n: l.length, t: l[0] && l[0].text, o: l[0] && l[0].read, zil: $("#bellPip").hidden ? 0 : +$("#bellPip").textContent, roz: rozetHesap() } });
  try {
    await p.evaluate(g => { state.me.g = g }, g);
    say(on + "Otomatik testlerde kendiliğinden çıkmıyor", await p.evaluate(() => { avbBak(); return !state.notifs.some(n => avbMi(n.id)) }));
    await saat("2027-01-01T17:45:00Z"); await p.evaluate(() => { localStorage.setItem("kulis_avb_test", "1"); localStorage.removeItem("kulis_hk_gor"); S.bildirim = S.bildirim.slice(0, 8).map((n, i) => ({ ...n, read: i > 1 })); yay("listenNotifs") }); await b(150);
    const a = await D(); say(on + "Saatinden önce yok", a.n === 0, JSON.stringify(a));
    await saat("2027-01-01T18:30:00Z"); await p.evaluate(() => avbBak()); await b(200); const d = await D();
    say(on + `${g}: metin herkese aynı, kelimesi kelimesine`, d.n === 1 && !d.o && d.t === METIN, JSON.stringify(d));
    say(on + "Zil sayısı bir arttı, simgedeki sayı artmadı", d.zil === a.zil + 1 && d.roz === a.roz, JSON.stringify([a, d]));
    await p.evaluate(() => { yay("listenNotifs"); yay("listenNotifs") }); await b(150); say(on + "Yeni bildirim gelince çiftlenmiyor", (await D()).n === 1);
    // gökyüzü satırıyla birlikte: ikisi de bir kez, biri öbürünü silmiyor
    const ik = await p.evaluate(() => { localStorage.setItem("kulis_gks_test", "1"); SHR.uid = R.uid; SHR.v = { il: "Ankara", gor: false }; gksBak(); avbBak(); yay("listenNotifs"); return state.notifs.filter(n => /^(gks|avb)-/.test(n.id)).map(n => n.type).sort().join() }); say(on + "Gökyüzü satırıyla yan yana duruyor", ik === "avatar,gokyuzu", ik);
    await p.evaluate(() => showNotifs()); await b(450); await p.evaluate(() => document.querySelector(".nf-avb").scrollIntoView({ block: "center" })); await b(150); await R("liste");
    const k = await p.evaluate(async () => { const e = document.querySelector('[data-nf="avb-1"]'), s = $("#sheet"), i = [...e.querySelectorAll("img")]; await Promise.all(i.map(x => x.decode())); const r = e.getBoundingClientRect(); return { y: e.innerText.replace(/\s+/g, " "), img: i.length === 2 && i.every(x => x.naturalWidth > 0), tas: s.scrollWidth <= s.clientWidth && [...e.querySelectorAll("*")].every(x => x.getBoundingClientRect().right <= r.right + 1), b: getComputedStyle(e.querySelector("b")).fontWeight } });
    say(on + "Listede kalın başlık, iki avatar, metnin tamamı; taşma yok", k.y.startsWith(METIN) && k.img && k.tas && +k.b >= 600, JSON.stringify(k));
    say(on + "Liste açılınca okundu, yeniden okunmamış olmuyor", await p.evaluate(() => { yay("listenNotifs"); return /avb-1/.test(localStorage.getItem("kulis_hk_gor") || "") }) && (await D()).o === true);
    await p.evaluate(() => showNotifs()); await b(300); await p.click('[data-nf="avb-1"]'); await p.waitForSelector("#scrim.open #avYapAc", { timeout: 6000 }); await b(900); await R("duzenle");
    const z = await p.evaluate(() => { const r = document.querySelector("#avYapAc").getBoundingClientRect(); return { ust: r.top, alt: r.bottom, h: innerHeight } }); say(on + "Dokununca Profili düzenle açılıyor, Kendin yap ekranda", z.ust >= 0 && z.alt <= z.h, JSON.stringify(z));
    await p.click("#avYapAc"); await p.waitForSelector("#avYap .ay-buyuk svg", { timeout: 6000 }); say(on + "Kendin yap açılıyor", true); await p.evaluate(() => { document.querySelector("#avYap").remove(); closeSheet() });
    const m = await p.evaluate(async () => { S.cagri.length = 0; await KDB.markNotifsRead(["avb-1"]); const y = S.cagri.filter(x => x === "markNotifsRead").length; await KDB.markNotifsRead(["avb-1", "n1"]); return { y, z: S.cagri.filter(x => x === "markNotifsRead").length } }); say(on + "Sunucuya okundu isteği bu satır için gitmiyor", m.y === 0 && m.z === 1, JSON.stringify(m));
    await saat("2027-01-08T18:00:00Z"); await p.evaluate(() => avbBak()); say(on + "7 gün sonra kalkıyor", (await D()).n === 0);
    say(on + "Sayfada hata yok", !p._hata.length, p._hata.join(" | "));
  } catch (e) { say(on + "test yarıda kaldı", false, String(e).slice(0, 500)) } finally { await ctx.close() }
}
await browser.close(); console.log(hata ? `❌ ${hata} sorun` : "✅ hepsi temiz"); process.exit(hata ? 1 : 0);
