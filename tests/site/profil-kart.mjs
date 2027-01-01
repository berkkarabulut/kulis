// Başkasının profili: ad, sahne, burç/cinsiyet/şehir satırı, niyet, ilgi ve şarkı satırları (1 Ocak 2027). Sunucu gerekmez, sahte KDB akis-sira.mjs'den.
// Kullanım: HEDEF_URL=http://localhost:8765/ node --import ./perde-yok.mjs profil-kart.mjs   (GORUNTU=klasör)
import pw from "playwright";
import fs from "node:fs";
const { chromium, devices } = pw, SITE = process.env.HEDEF_URL || "http://localhost:8765/", kod = fs.readFileSync(new URL("./akis-sira.mjs", import.meta.url), "utf8");
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const bas = kod.indexOf("async function ac("), ac = new Function("browser", "SITE", `${kod.slice(bas, kod.indexOf("\n}\n", bas) + 2)};return ac`)(browser, SITE);
let hata = 0; const say = (ad, ok, not = "") => { if (!ok) hata++; console.log(`${ok ? "✅" : "❌"} ${ad}${ok || not === "" ? "" : " · " + not}`) };
const mob = (w, h) => ({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true });
const dolu = { n: "denizkızı", s: "yay", g: "Kadın", bio: "Gece kuşu", sehir: "Ankara", sahne: 2, niyet: ["muhabbet", "sirdas"], ilgi: ["muzik", "dans", "astroloji", "hayvan", "fotograf"], sarki: "Sezen Aksu - Firuze", alkis: 506, stat: [35, 12, 155], av: "preset:k3" };
const H = { dolu, uzun: { ...dolu, n: "uzunisimliuye12345678", sehir: "Kahramanmaraş", sahne: 6, rol: "__rol", niyet: ["pusula", "kulak"], sarki: "Çok uzun bir şarkı adı ve sanatçısı, altmış harfe kadar gider ya" },
  bos: { n: "sade", s: "koc", g: "Erkek", bio: "", sehir: "", niyet: [], ilgi: [], sarki: "", stat: [1, 0, 0] }, tek: { ...dolu, sehir: "", bio: "", niyet: [], ilgi: ["muzik"], sarki: "" } };
for (const [cad, c, tema] of [["iPhone 13", { ...devices["iPhone 13"], defaultBrowserType: undefined }, "dark"], ["320", mob(320, 568), "light"], ["Pixel 7", devices["Pixel 7"], "light"], ["tablet", mob(820, 1180), "dark"], ["bilgisayar", { viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 }, "dark"]]) {
  const { ctx, p } = await ac({ ...c, colorScheme: tema });
  try {
    for (const [ad, u] of Object.entries(H)) {
      const d = await p.evaluate(async u => { closeSheet(); await uyu(350); state.me.ilgi = ["muzik", "dans"]; if (u.rol) u.rol = SAHNE_ROL[0][0]; Object.keys(PK_CEP).forEach(k => delete PK_CEP[k]);
        putUser("u5", { ...S.uye[5], ...u }); U.u5.ilgi = u.ilgi; U.u5.sarki = u.sarki; U.u5.sahne = u.sahne; U.u5.rol = u.rol; U.u5.niyet = u.niyet; U.u5.alkis = u.alkis; U.u5.katilis = Date.now() - 12.5 * 864e5; showProfile("u5"); await uyu(700);
        const k = document.querySelector("#sheet .kpr"), kr = k.getBoundingClientRect(), t = s => [...k.querySelectorAll(s)].map(x => x.textContent.trim());
        return { cips: t(".cips>span"), snh: t(".snh"), sat: t(".tanit dt"), ortak: t(".tanit .ortak"), bio: t(".bio"), tas: [...k.querySelectorAll(".kpr-ad *,.cips,.cips *,.tanit,.tanit *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > kr.right + 1 || r.left < kr.left - 1) }).length, sh: document.querySelector("#sheet").scrollWidth <= document.querySelector("#sheet").clientWidth } }, { ...u });
      if (process.env.GORUNTU) await p.screenshot({ path: `${process.env.GORUNTU}/kart-${cad.replace(/ /g, "")}-${ad}.png` });
      const ok = ad === "bos" ? d.cips.length === 2 && !d.sat.length && !d.snh.length && !d.bio.length : ad === "tek" ? d.sat.join() === "Sevdikleri" && d.cips.length === 2 && d.ortak.join() === "Müzik"
        : d.cips.length === 3 && d.cips[2] === u.sehir && d.sat.join() === "Niyeti,Sevdikleri,Dinlediği" && d.ortak.length === 2 && d.snh.length === (ad === "uzun" ? 2 : 1);
      say(`[${cad}] ${ad}: bilgiler doğru yerde, taşma yok`, ok && !d.tas && d.sh, JSON.stringify(d));
    }
    await p.evaluate(async u => { closeSheet(); await uyu(350); putUser("u5", u); U.u5.sahne = 2; window.__al = 0; alkisSiralama = () => { __al++ }; showProfile("u5"); await uyu(500) }, { ...dolu });
    await p.click("#pkSahne"); say(`[${cad}] Sahne etiketi hâlâ sıralamayı açıyor`, await p.evaluate(() => __al) === 1);
    say(`[${cad}] Sayfada hata yok`, !p._hata.length, p._hata.join(" | "));
  } catch (e) { say(`[${cad}] test yarıda kaldı`, false, String(e).slice(0, 500)) } finally { await ctx.close() }
}
await browser.close(); console.log(hata ? `❌ ${hata} sorun` : "✅ hepsi temiz"); process.exit(hata ? 1 : 0);
