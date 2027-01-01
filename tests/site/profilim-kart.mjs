// Profilim: burç/cinsiyet/şehir satırı, sahne, niyet-ilgi-şarkı satırları ve dokununca açılan düzenlemeler (2 Ocak 2027). Sunucu gerekmez, sahte KDB akis-sira.mjs'den.
// Kullanım: HEDEF_URL=http://localhost:8765/ node --import ./perde-yok.mjs profilim-kart.mjs   (GORUNTU=klasör)
import pw from "playwright";
import fs from "node:fs";
const { chromium, devices } = pw, SITE = process.env.HEDEF_URL || "http://localhost:8765/", kod = fs.readFileSync(new URL("./akis-sira.mjs", import.meta.url), "utf8");
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const bas = kod.indexOf("async function ac("), ac = new Function("browser", "SITE", `${kod.slice(bas, kod.indexOf("\n}\n", bas) + 2)};return ac`)(browser, SITE);
let hata = 0; const say = (ad, ok, not = "") => { if (!ok) hata++; console.log(`${ok ? "✅" : "❌"} ${ad}${ok || not === "" ? "" : " · " + not}`) };
const mob = (w, h) => ({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true });
const dolu = { n: "denizkızı", s: "yay", g: "Kadın", bio: "Gece kuşu", photo: "preset:k3", niyet: ["muhabbet", "sirdas"], ilgi: ["muzik", "dans", "astroloji", "hayvan", "fotograf"], sarki: "Sezen Aksu - Firuze", dg: true, _il: { il: "Ankara", gor: true }, _b: 2 };
const H = { dolu, uzun: { ...dolu, n: "uzunisimliuye123", niyet: ["pusula", "kulak"], sarki: "Çok uzun bir şarkı adı ve sanatçısı, altmış harfe kadar gider", _il: { il: "Kahramanmaraş", gor: false }, _b: 6 },
  bos: { ...dolu, n: "sade", bio: "", niyet: [], ilgi: [], sarki: "", dg: false, _il: { il: "", gor: false }, _b: null } };
for (const [cad, c, tema] of [["iPhone 13", { ...devices["iPhone 13"], defaultBrowserType: undefined }, "dark"], ["320", mob(320, 568), "light"], ["Pixel 7", devices["Pixel 7"], "light"], ["tablet", mob(820, 1180), "dark"], ["bilgisayar", { viewport: { width: 1280, height: 900 } }, "dark"], ["genis", { viewport: { width: 1680, height: 950 } }, "light"]]) {
  const { ctx, p } = await ac({ ...c, colorScheme: tema });
  try {
    for (const [ad, u] of Object.entries(H)) {
      const d = await p.evaluate(async u => { const { _il, _b, ...x } = u; closeSheet(); await uyu(300); Object.assign(state.me, x); SHR.uid = R.uid; SHR.v = _il; R.sahne = _b == null ? null : { ...(R.sahne || {}), b: _b, rol: null, kese: null, sayac: {} }; state.tab = "akis"; render(); state.tab = "ben"; render(); scrollTo(0, 0); await uyu(700);
        const k = document.querySelector("#view .pf-icerik"), t = s => [...k.querySelectorAll(s)].map(e => e.textContent.trim()), kr = k.getBoundingClientRect(), g = s => k.querySelector(s).getBoundingClientRect();
        return { et: t(".pf-etiket>*"), snh: t("#pfSahneEt"), ad: t(".pf-tanit .ad"), ic: t(".pf-tanit .ic"), bos: t(".pf-tanit .pf-doldur"), sira: g(".pf-etiket").bottom <= g(".pf-bio").top + 1 && g(".pf-bio").bottom <= g(".pf-tanit").top + 1,
          tas: [...k.querySelectorAll(".pf-ad,.pf-ad *,.pf-etiket,.pf-etiket *,.pf-tanit,.pf-tanit *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > kr.right + 1 || r.left < kr.left - 1) }).length, genis: document.documentElement.scrollWidth <= innerWidth, dok: [...k.querySelectorAll(".pf-tanit button")].every(b => b.getBoundingClientRect().height >= 44) } }, u);
      if (process.env.GORUNTU) await p.screenshot({ path: `${process.env.GORUNTU}/ben-${cad.replace(/ /g, "")}-${ad}.png` });
      const sehir = u._il.il ? u._il.il + (u._il.gor ? "" : " (gizli)") : "Şehrini seç";
      say(`[${cad}] ${ad}: bilgiler doğru yerde, taşma yok`, d.et.length === 3 && d.et[2] === sehir && d.ad.join() === "Niyetin,Sevdiklerin,Dinlediğin" && d.bos.length === (ad === "bos" ? 3 : 0) && d.snh.length === (u._b == null ? 0 : 1) && d.sira && !d.tas && d.genis && d.dok, JSON.stringify(d));
    }
    for (const [ad, s, acilan] of [["Niyetin", "[data-pfniyet]", "#nySec"], ["Sevdiklerin", "#view #ilgiDz", "#ilSec"], ["Dinlediğin", "[data-pfsarki]", "#ilSarki"], ["Şehir", "[data-pfsehir]", "#shIl"]]) {
      await p.click(s); const ok = await p.waitForSelector(acilan, { timeout: 3000 }).then(() => true, () => false); say(`[${cad}] ${ad} dokununca düzenleme açılıyor`, ok); await p.evaluate(async () => { sheetGuard = null; closeSheet(); await uyu(350) });
    }
    await p.evaluate(() => { R.sahne = { b: 2, sayac: {} }; render(); window.__s = 0; sahneDetay = () => { __s++ } }); await p.click("#pfSahneEt"); say(`[${cad}] Sahne etiketi sahne sayfasını açıyor`, await p.evaluate(() => __s) === 1);
    say(`[${cad}] Sayfada hata yok`, !p._hata.length, p._hata.join(" | "));
  } catch (e) { say(`[${cad}] test yarıda kaldı`, false, String(e).slice(0, 500)) } finally { await ctx.close() }
}
await browser.close(); console.log(hata ? `❌ ${hata} sorun` : "✅ hepsi temiz"); process.exit(hata ? 1 : 0);
