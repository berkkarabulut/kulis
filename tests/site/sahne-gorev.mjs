// Kulis Sahne Görevleri, üye tarafı (2 Ocak 2027): kutu, şerit, liste, sayaçlar, bitince, sınır dolunca, hediyelide hiç çıkmaması. Sunucu gerekmez, sahte KDB akis-sira.mjs'den.
// Kullanım: HEDEF_URL=http://localhost:8765/ node --import ./perde-yok.mjs sahne-gorev.mjs   (GORUNTU=klasör)
import pw from "playwright";
import fs from "node:fs";
const { chromium, devices } = pw, SITE = process.env.HEDEF_URL || "http://localhost:8765/", kod = fs.readFileSync(new URL("./akis-sira.mjs", import.meta.url), "utf8");
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const bas = kod.indexOf("async function ac("), ac = new Function("browser", "SITE", `${kod.slice(bas, kod.indexOf("\n}\n", bas) + 2)};return ac`)(browser, SITE);
let hata = 0; const say = (ad, ok, not = "") => { if (!ok) hata++; console.log(`${ok ? "✅" : "❌"} ${ad}${ok || not === "" ? "" : " · " + not}`) };
const cih = ad => ({ ...devices[ad], defaultBrowserType: undefined });
const G = (o = {}, x = {}) => ({ gorevler: { profil: false, itiraf: false, tepki: false, yorum: false, soru: false, hikaye: false, takip: false, ...o }, sayi: { itiraf: 2, tepki: 3, yorum: 0, soru: 1, takip: 2 }, eksik: ["avatar", "sehir"], son: Date.now() + 6.5 * 864e5, tur: 1, bitti: false, hafta: 0, dolu: false, ekip: false, ...x });
const HEP = { profil: true, itiraf: true, tepki: true, yorum: true, soru: true, hikaye: true, takip: true };
for (const [cad, c, tema] of [["iPhone 13", cih("iPhone 13"), "dark"], ["320", { ...cih("iPhone 13"), viewport: { width: 320, height: 568 } }, "light"], ["Pixel 7", cih("Pixel 7"), "light"], ["tablet", { viewport: { width: 820, height: 1180 } }, "dark"], ["bilgisayar", { viewport: { width: 1280, height: 900 } }, "dark"]]) {
  const { ctx, p } = await ac({ ...c, colorScheme: tema }), foto = async ad => process.env.GORUNTU && p.screenshot({ path: `${process.env.GORUNTU}/${cad.replace(/ /g, "")}-${ad}.png` });
  try {
    const kur = (g, tab = "ben") => p.evaluate(async ([g, tab]) => { closeSheet(); await uyu(300); document.querySelector("#gvToast")?.remove(); window.__G = g; KDB.sahneGorev = async () => JSON.parse(JSON.stringify(__G)); KDB.premiumBekleyen = async () => 0; R.acilis = true; R.gorevKapali = true; R.sg = null; sgSon = 0; localStorage.removeItem("kulis_sg_serit"); state.tab = tab; render(); await sgGetir(true); await uyu(300) }, [g, tab]);
    const tasma = s => p.evaluate(s => { const k = document.querySelector(s); if (!k) return -1; const kr = k.getBoundingClientRect(); return [...k.querySelectorAll("*")].filter(e => { const r = e.getBoundingClientRect(); return r.width > 1 && (r.right > kr.right + 1 || r.left < kr.left - 1) && !e.closest(".sr-only") }).length }, s);
    await kur(G()); const kutu = await p.evaluate(() => { const k = document.querySelector("#pfSg"); k && k.scrollIntoView({ block: "center" }); return [k && k.textContent, document.querySelectorAll("#pfGv,#gvKart,#gvSerit").length, k ? k.scrollWidth - k.clientWidth : 9] });
    say(`[${cad}] Profilim'de kutu var, eski görev yok`, /Kulis Sahne Görevleri/.test(kutu[0]) && /0\/7/.test(kutu[0]) && /7 gün kaldı/.test(kutu[0]) && !kutu[1] && kutu[2] <= 1, JSON.stringify(kutu)); await foto("kutu");
    await p.click("#pfSg"); await p.waitForSelector("#sgIc .gv-g"); await p.waitForTimeout(450);
    const l = await p.evaluate(() => { const k = document.querySelector("#sgIc"); return { n: k.querySelectorAll(".gv-g").length, e: [...k.querySelectorAll("em")].map(x => x.textContent), b: k.querySelectorAll("[data-sg]").length, t: k.textContent } });
    say(`[${cad}] 7 görev, sayaçlar ve eksikler doğru`, l.n === 7 && l.b === 7 && l.e.join("|") === "Eksik: kendi avatarın, şehir|2/5 gün|3/5 gün|0/5 gün|1/3 gün|2/3 kişi", l.e.join("|"));
    say(`[${cad}] metinde tarih sözü ve yasaklı laf yok, taşma yok`, !/mart|yakında|kart bilgi|düğme|yazaca/i.test(l.t) && /1 hafta Premium Gold/.test(l.t) && !(await tasma("#sgIc")), l.t.slice(0, 200)); await foto("liste");
    for (const [k, test] of [["profil", () => !!document.querySelector("#nkIn")], ["itiraf", () => !!document.querySelector("#sheet textarea")], ["tepki", () => state.tab === "akis"], ["yorum", () => state.tab === "akis"], ["soru", () => state.tab === "akis"], ["takip", () => state.tab === "akis"]]) {
      await p.evaluate(async k => { sheetGuard = null; closeSheet(); await uyu(300); state.tab = "ben"; render(); showSahneGorev(); await uyu(400); document.querySelector(`[data-sg="${k}"]`).click(); await uyu(700) }, k); say(`[${cad}] ${k} butonu doğru yere götürüyor`, await p.evaluate(test)); }
    say(`[${cad}] hikâye butonu hikâye ekranını açıyor`, await p.evaluate(async () => { sheetGuard = null; closeSheet(); await uyu(300); let y = 0; const e = krAvatar; krAvatar = f => { y++ }; sgYap("hikaye"); krAvatar = e; return y }) === 1);
    // şerit
    await p.evaluate(() => { sheetGuard = null; closeSheet() }); await kur(G({ profil: true }), "akis"); const s = await p.evaluate(() => { const e = document.querySelector("#sgSerit"); return e && [e.textContent, e.scrollWidth - e.clientWidth, document.querySelectorAll("#sgSerit").length] });
    say(`[${cad}] akış şeridi sıradaki görevi gösteriyor`, s && /5 ayrı gün itiraf yaz \(2\/5\)/.test(s[0]) && s[1] <= 1 && s[2] === 1, JSON.stringify(s)); await foto("serit");
    say(`[${cad}] çarpı şeridi bugünlük kaldırıyor`, await p.evaluate(async () => { document.querySelector("#sgsX").click(); render(); await uyu(100); return !document.querySelector("#sgSerit") }));
    // ilerleme haberi
    const h = await p.evaluate(async () => { const o = []; __G = { ...__G, sayi: { ...__G.sayi, tepki: 4 } }; await sgGetir(true); await uyu(200); o.push(document.querySelector("#gvToast")?.textContent || ""); __G = { ...__G, gorevler: { ...__G.gorevler, tepki: true } }; await sgGetir(true); await uyu(200); o.push(document.querySelector("#gvToast")?.textContent || ""); return o });
    say(`[${cad}] ilerleyince haber veriyor`, /tepki bırak: 4\/5/.test(h[0]) && /Görev tamam: 5 ayrı gün tepki bırak/.test(h[1]), h.join(" || ")); await foto("haber");
    const b = await p.evaluate(async H => { __G = { ...__G, gorevler: H, bitti: true, hafta: 1, eksik: [] }; await sgGetir(true); await uyu(200); const t = document.querySelector("#gvToast").textContent; document.querySelector("#gvtB").click(); await uyu(500); return [t, document.querySelector("#sgIc").textContent, document.querySelectorAll("#sgSerit").length] }, HEP);
    say(`[${cad}] bitince kazandın yazıyor, yeni tarih var`, /1 hafta Premium Gold kazandın/.test(b[0]) && /Yeni görevlerin .* günü başlıyor/.test(b[1]) && !b[2], b.join(" || ").slice(0, 400)); await foto("bitti");
    for (const [ad, g, r] of [["sınır dolunca", G({}, { dolu: true, hafta: 4 }), /en fazla 4 hafta/i], ["yönetici", G({}, { ekip: true }), /Yönetici olduğun için/], ["son gün", G({}, { son: Date.now() + 36e5 }), /Son gün/]]) { await kur(g); const t = await p.evaluate(async () => { showSahneGorev(); await uyu(450); return document.querySelector("#sgIc").textContent }); say(`[${cad}] ${ad}: metin doğru`, r.test(t), t.slice(0, 200)) }
    await p.evaluate(async () => { closeSheet(); await uyu(300) }); await kur({ yok: true }); const y = await p.evaluate(async () => { const a = document.querySelectorAll("#pfSg").length; state.tab = "akis"; render(); await uyu(150); return a + document.querySelectorAll("#sgSerit").length }); say(`[${cad}] görmemesi gereken üyede iz yok`, y === 0, String(y));
    const n = await p.evaluate(async g => { __G = g; await sgGetir(true); bildirimeGit({ id: "x", type: "sahne", read: true, go: {} }); await uyu(500); return !!document.querySelector("#sgIc .gv-g") }, G()); say(`[${cad}] duyuru bildirimi görevleri açıyor`, n);
    say(`[${cad}] sayfada hata yok`, !p._hata.length, p._hata.join(" | "));
  } catch (e) { say(`[${cad}] test yarıda kaldı`, false, String(e).slice(0, 500)) } finally { await ctx.close() }
}
await browser.close(); console.log(hata ? `❌ ${hata} sorun` : "✅ hepsi temiz"); process.exit(hata ? 1 : 0);
