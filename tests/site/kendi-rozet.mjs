// Mavi rozet (doğrulanmış profil) üyenin KENDİ ekranında da görünüyor mu (26 Aralık 2026: başkaları görüyordu, sahibi göremiyordu).
// Kullanım: HEDEF_URL=http://localhost:8765/ CHROME=/usr/bin/google-chrome node kendi-rozet.mjs
import pw from "playwright";
const URL = process.env.HEDEF_URL || "https://kulistr.com/beta/", EKRAN = process.env.EKRAN || "";
const b = await pw.chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME, args: ["--no-sandbox"] } : {});
let hata = 0; const de = (ad, ok, n = "") => { console.log((ok ? "✅ " : "❌ ") + ad + (n && !ok ? " · " + n : "")); if (!ok) hata++; };
const yerel = r => r.request().url().startsWith("data:") || new globalThis.URL(r.request().url()).origin === new globalThis.URL(URL).origin ? r.continue() : r.abort();
for (const [w, h, tema] of [[320, 640, "dark"], [393, 852, "light"], [393, 852, "dark"], [820, 1180, "dark"], [1180, 820, "dark"], [1440, 900, "light"]]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, colorScheme: tema, serviceWorkers: "block", hasTouch: w < 1200, isMobile: w < 1200 }); await c.route("**/*", yerel);
  await c.addInitScript(() => { try { localStorage.setItem("kulis_remote", "0"); localStorage.setItem("kulis_popup_gun", new Date().getFullYear() + "-" + (new Date().getMonth() + 1) + "-" + new Date().getDate()) } catch (e) {} });
  const p = await c.newPage(), er = []; p.on("pageerror", e => er.push(String(e))); await p.goto(URL); await p.waitForTimeout(1200);
  for (const [ad, dg] of [["öyleolsaymış", true], ["wwwwwwwwwwwwwwwwwwww", true], ["öyleolsaymış", false]]) {
    const on = `${w}px ${tema} ${ad.slice(0, 5)} ${dg ? "rozetli" : "rozetsiz"}: `;
    const r = await p.evaluate(async ([ad, dg]) => {
      const pub = { n: ad, c: COLORS[1], s: "oglak" in Z ? "oglak" : Object.keys(Z)[9], g: "Erkek", age: "25-34", bio: "Başkan.", av: "preset:e1", dg };
      state.me = meFrom(pub, { ad: "T", soyad: "K", email: "t@o.com", b: { d: 5, m: 1, y: 1995 }, provider: "email" });
      $("#onb").hidden = true; save(); state.tab = "ben"; render(); await new Promise(y => setTimeout(y, 500));
      const h2 = document.querySelector("#view .pf-ad h2"), t = h2 && h2.querySelector(".dg"), k = t && t.getBoundingClientRect(), v = document.querySelector("#view .pro-wrap").getBoundingClientRect();
      return { me: state.me.dg, var: !!t, ic: !k || (k.right <= v.right + 1 && k.left >= v.left && k.width >= 14 && Math.abs(k.width - k.height) < 1), yat: document.documentElement.scrollWidth - innerWidth, who: /class="dg"/.test(who("me", "şimdi")),
        pc: document.documentElement.classList.contains("pc") ? !!document.querySelector("#pcBen .dg") : null }
    }, [ad, dg]);
    de(on + "Profilim'de rozet " + (dg ? "var" : "yok"), r.var === dg && r.me === dg, JSON.stringify(r));
    de(on + "kendi itirafında ve yorumunda " + (dg ? "var" : "yok"), r.who === dg, JSON.stringify(r));
    de(on + "taşma yok", r.ic && r.yat <= 0, JSON.stringify(r));
    if (r.pc !== null) de(on + "PC sağ karttaki ad", r.pc === dg, JSON.stringify(r));
    if (EKRAN) await p.screenshot({ path: `${EKRAN}/${w}-${tema}-${ad.slice(0, 3)}-${dg ? 1 : 0}.png` });
  }
  if (w === 393 && tema === "dark") {
    // rozet sonradan verildi: açık ekranda canlı listeyle, bir sonraki açılışta sunucu kaydıyla gelir; geri alınınca gider
    const r = await p.evaluate(async () => {
      const u = { id: "ben1", n: "öyleolsaymış", c: COLORS[1], s: state.me.s, g: "Erkek", age: "25-34", bio: "Başkan.", av: "preset:e1" }, s = {}; R.uid = "ben1"; state.tab = "ben"; render();
      const im = () => { const m = state.me; R.syncedMe = JSON.stringify({ n: m.n, c: m.c, bio: m.bio, photo: m.photo, banner: m.banner, g: m.g }) }, var_ = () => !!document.querySelector("#view .pf-ad .dg");
      im(); profilSenkron([{ ...u, dg: true }]); s.geldi = var_(); im(); profilSenkron([{ ...u, dg: false }]); s.gitti = !var_();
      const eski = window.KDB; window.KDB = { ...(eski || {}), uid: "ben1", getProfile: async () => ({ ...u, dg: true }), getPrivate: async () => ({}) };
      hizliYaz({ ...u, dg: true }, {}); s.saklandi = (hizliOku("ben1") || { pub: {} }).pub.dg === true; hizliSil(); hizliYaz(u, {});
      s.once = !var_(); await hizliDogrula({ uid: "ben1" }); s.acilis = var_(); window.KDB = eski; return s });
    for (const [k, ad] of [["geldi", "Rozet verilince açık ekrana geliyor"], ["gitti", "Rozet alınınca gidiyor"], ["saklandi", "Cihazdaki kopyada duruyor"], ["once", "Eski kopyada rozet yok"], ["acilis", "Eski kopyayla açan üyeye rozet geliyor"]]) de(ad, r[k], JSON.stringify(r));
  }
  de(`${w}px ${tema}: sayfa hatası yok`, !er.length, er.join(" | ")); await c.close();
}
await b.close(); console.log(hata ? `${hata} sorun` : "Temiz, hepsi geçti"); process.exit(hata ? 1 : 0);
