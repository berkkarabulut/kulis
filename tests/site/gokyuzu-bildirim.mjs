// Gökyüzü sorusu açıldı satırı (31 Aralık 2026): güneş batınca sadece zilde çıkar, telefona gitmez, gece yarısı kalkar.
// Sunucu gerekmez: sahte KDB akis-sira.mjs'deki ac() fonksiyonundan. Kullanım: HEDEF_URL=http://localhost:8765/ node tests/site/gokyuzu-bildirim.mjs   (GORUNTU=klasör)
import pw from "playwright";
import fs from "node:fs";
const { chromium, devices } = pw, SITE = process.env.HEDEF_URL || "http://localhost:8765/", kod = fs.readFileSync(new URL("./akis-sira.mjs", import.meta.url), "utf8");
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const bas = kod.indexOf("async function ac("), ac = new Function("browser", "SITE", `${kod.slice(bas, kod.indexOf("\n}\n", bas) + 2)};return ac`)(browser, SITE);
let hata = 0; const say = (ad, ok, not = "") => { if (!ok) hata++; console.log(`${ok ? "✅" : "❌"} ${ad}${ok || not === "" ? "" : " · " + not}`) };
for (const [cad, c, tema] of [["iPhone 13", devices["iPhone 13"], "dark"], ["320", { viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true }, "light"], ["bilgisayar", { viewport: { width: 1280, height: 800 } }, "light"]]) {
  const { ctx, p } = await ac({ ...c, colorScheme: tema }), on = `[${cad}] `, b = t => p.waitForTimeout(t), R = a => process.env.GORUNTU && p.screenshot({ path: `${process.env.GORUNTU}/gb-${cad.replace(/ /g, "")}-${a}.png` });
  const saat = i => p.evaluate(i => { const o = window.__D || (window.__D = Date), f = o.parse(i) - o.now(); window.Date = class extends o { constructor(...a) { a.length ? super(...a) : super(o.now() + f) } static now() { return o.now() + f } } }, i);
  const D = () => p.evaluate(() => { const l = state.notifs, i = l.findIndex(n => n.id.startsWith("gks-")), s = l[i]; return { n: l.filter(n => n.id.startsWith("gks-")).length, i, t: s && s.text, o: s && s.read, ts: s && s.ts, zil: $("#bellPip").hidden ? 0 : $("#bellPip").textContent, roz: rozetHesap(), top: l.length } });
  try {
    say(on + "Otomatik testlerde kendiliğinden çıkmıyor", await p.evaluate(() => { SHR.uid = R.uid; SHR.v = { il: "Van", gor: false }; gksBak(); return !state.notifs.some(n => n.id.startsWith("gks-")) }));
    await p.evaluate(() => { localStorage.setItem("kulis_gks_test", "1"); localStorage.removeItem("kulis_hk_gor"); window.__ok = []; window.__say = []; S.bildirim = S.bildirim.slice(0, 8).map((n, i) => ({ ...n, read: i > 1 })); yay("listenNotifs"); });
    await saat("2026-12-31T13:50:00Z"); await p.evaluate(() => gksBak()); const a = await D(); say(on + "Güneş batmadan yok (16:50)", a.n === 0, JSON.stringify(a));
    await saat("2026-12-31T13:57:00Z"); await p.evaluate(() => gksBak()); await b(200); const d = await D();
    say(on + "Van'da 16:55'ten sonra zilde çıkıyor", d.n === 1 && !d.o && d.t === "Van'da güneş battı, bu akşamın Gökyüzü sorusu açıldı." && Math.abs(d.ts - Date.parse("2026-12-31T13:55:13Z")) < 6e4, JSON.stringify(d));
    say(on + "Zil sayısı bir arttı, simgedeki sayı artmadı", +d.zil === +a.zil + 1 && d.roz === a.roz, JSON.stringify([a, d]));
    await p.evaluate(() => yay("listenNotifs")); await b(150); say(on + "Yeni bildirim gelince çiftlenmiyor", (await D()).n === 1);
    await p.evaluate(() => { SHR.v = { il: "İzmir", gor: false }; gksBak() }); say(on + "İzmir'dekine daha erken, görünmüyor", (await D()).n === 0); await p.evaluate(() => { SHR.v = { il: "Van", gor: false }; gksBak() });
    // sıra: daha yeni bildirim üstte
    await p.evaluate(() => { S.bildirim.unshift({ id: "yeni1", type: "cm", from: "u3", text: "itirafına yorum yaptı", go: { post: "p000" }, ts: Date.now(), read: false }); S.bildirim.slice(1).forEach((n, i) => n.ts = Date.now() - (i + 1) * 36e5); yay("listenNotifs") }); await b(150); say(on + "Saatine göre sıralanıyor", (await D()).i === 1, JSON.stringify(await D()));
    // pencere
    await p.evaluate(() => { S.cagri.length = 0; showNotifs() }); await b(400); await R("liste");
    const k = await p.evaluate(() => { const e = document.querySelector('[data-nf^="gks-"]'), s = $("#sheet"); return { v: !!e, y: e && e.innerText, g: e && e.querySelector("[data-gor]")?.dataset.gor, tas: s.scrollWidth <= s.clientWidth, hk: localStorage.getItem("kulis_hk_gor") || "" } });
    say(on + "Listede kendi görseliyle duruyor, sığıyor", k.v && k.g === "gokyuzu" && k.tas, JSON.stringify(k)); say(on + "Liste açılınca okundu, öbür cihaza da yazılıyor", /gks-/.test(k.hk) && await p.evaluate(() => olana(() => (S.yazilan || []).some(x => (x.hk || []).some(y => y.startsWith("gks-"))), 6000)), k.hk);
    await p.evaluate(() => yay("listenNotifs")); say(on + "Okunan yeniden okunmamış olmuyor", (await D()).o === true);
    await p.click('[data-nf^="gks-"]'); await p.waitForSelector("#gokUst .gok-soru", { timeout: 9000 }); await b(500); say(on + "Dokununca Gökyüzü sorusuyla açılıyor", await p.evaluate(() => /\?/.test(document.querySelector(".gok-soru b").textContent) && !!$("#gokCevap"))); await R("acildi");
    // Gökyüzü'nü kendi açan da görmüş sayılır
    await p.evaluate(() => { closeSheet(); localStorage.removeItem("kulis_hk_gor"); gksBak() }); const f = await D(); await p.evaluate(() => showGokyuzu()); await b(300); say(on + "Gökyüzü'nü kendi açana okunmuş oluyor", f.o === false && (await D()).o === true, JSON.stringify(f));
    // sunucuya karışmasın
    const m = await p.evaluate(async () => { localStorage.removeItem("kulis_hk_gor"); gksBak(); const id = state.notifs.find(n => gksMi(n.id)).id; const g = []; S.cagri.length = 0; await KDB.markNotifsRead([id]); const y = S.cagri.filter(x => x === "markNotifsRead").length; await KDB.markNotifsRead([id, "n1"]); return { y, z: S.cagri.filter(x => x === "markNotifsRead").length } }); say(on + "Sunucuya okundu isteği bu satır için gitmiyor", m.y === 0 && m.z === 1, JSON.stringify(m));
    await p.evaluate(() => closeSheet()); await saat("2026-12-31T21:01:00Z"); await p.evaluate(() => gksBak()); say(on + "Gece yarısı kalkıyor", (await D()).n === 0); await saat("2027-01-01T14:45:00Z"); await p.evaluate(() => gksBak()); say(on + "Ertesi akşam yenisi okunmamış geliyor", (await D()).o === false && (await D()).n === 1);
    await p.evaluate(() => { SHR.v = { il: "Yurt dışı", gor: false }; gksBak() }); say(on + "Yurt dışındakine Ankara'nın saati", /^Ankara'da/.test((await D()).t || ""), JSON.stringify(await D()));
    const u = await p.evaluate(async () => { SHR.v = null; SHR.is = null; let n = 0; KDB.sehirOku = async () => { n++; throw new Error("yok") }; GKS.bekle = 0; gksBak(); await uyu(100); gksBak(); await uyu(100); return n }); say(on + "Şehir okunamazsa sürekli denemiyor", u === 1, String(u));
    say(on + "Sayfada hata yok", !p._hata.length, p._hata.join(" | "));
  } catch (e) { say(on + "test yarıda kaldı", false, String(e).slice(0, 500)) } finally { await ctx.close() }
}
await browser.close(); console.log(hata ? `❌ ${hata} sorun` : "✅ hepsi temiz"); process.exit(hata ? 1 : 0);
