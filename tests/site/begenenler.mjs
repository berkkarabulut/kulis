// "Seni beğenenler" ve "Profiline bakanlar" listeleri: itiraf ya da takma ad ne kadar uzun olursa olsun butonlar ekranda ve basılabilir kalmalı.
// 27 Aralık 2026: listede tek bir uzun itiraf olunca bütün satırlar ekrandan geniş oluyordu, "Geç" ve "Geri beğen" sağda kesiliyordu; bir üye bildirdi.
// Pencere yana taşanı sessizce kestiği için (overflow-x: clip) sayfa genişliğine bakan testler bunu görmüyordu; burada her buton tek tek denenir.
// Elle: HEDEF_URL=http://localhost:8765/ CHROME=/usr/bin/google-chrome node tests/site/begenenler.mjs
import pw from "playwright";
const URL = process.env.HEDEF_URL || "https://kulistr.com/beta/", EKRAN = process.env.EKRAN || "", kaynak = new globalThis.URL(URL).origin;
const b = await pw.chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME, args: ["--no-sandbox"] } : {});
let top = 0; const sorun = [], k = (ad, ok, n = "") => { top++; if (!ok) sorun.push(ad); if (!ok || process.env.HEPSI) console.log((ok ? "✅ " : "❌ ") + ad + (!ok && n ? " · " + n : "")) };
const KISA = "Kedimi özledim", ORTA = "Bugün kimseye söylemeden ağladım", UZUN = "Beş yıldır aynı ofiste çalıştığım birine aşığım ve bunu ona hiçbir zaman söyleyemedim, her sabah kahvesini ben yapıyorum ama o başkası yapıyor sanıyor.";
const LISTE = { kisa: [KISA, KISA, KISA], orta: [ORTA, ORTA], uzun: [UZUN, UZUN, UZUN], karisik: [KISA, UZUN, KISA], tek: [UZUN], bosluksuz: ["a".repeat(400), KISA], itirafsiz: [null, null], satirli: ["Birinci satır\nikinci satır çok daha uzun bir cümleyle devam ediyor ve bitmiyor\nüçüncü", KISA] };
for (const [w, h] of [[320, 568], [344, 882], [360, 740], [375, 667], [390, 844], [412, 915], [430, 932], [844, 390], [820, 1180], [1180, 820], [1440, 900]]) for (const tema of [390, 1440].includes(w) ? ["dark", "light"] : ["dark"]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: EKRAN ? 2 : 1, colorScheme: tema, serviceWorkers: "block", hasTouch: w < 1200, isMobile: w < 1200, locale: "tr-TR", timezoneId: "Europe/Istanbul" });
  await c.route("**/*", r => { const u = r.request().url(); return u.startsWith(kaynak) || /^(data|blob):/.test(u) ? r.continue() : r.abort() });
  await c.addInitScript(() => { try { localStorage.setItem("kulis_remote", "0"); localStorage.setItem("kulis_ds_karsila", "1"); localStorage.setItem("arcana_consent", "no"); localStorage.setItem("kulis_cerez", "0") } catch (e) {} });
  const p = await c.newPage(), er = []; p.on("pageerror", e => er.push(String(e).slice(0, 200)));
  await p.goto(URL + "?_=" + Date.now(), { waitUntil: "load" }); await p.waitForFunction(() => typeof showBegenenler === "function" && typeof showZiyaretciler === "function" && typeof seedDemo === "function");
  await p.evaluate(() => {
    const hiz = document.createElement("style"); hiz.textContent = "*,*::before,*::after{animation:none!important;transition:none!important}"; document.head.appendChild(hiz);// pencere açılışını beklemeden ölç
    const x = document.querySelector("#ckNo"); x && x.click(); document.querySelector("#onb").hidden = true;
    state.me = { n: "yagmursesi", c: COLORS[1], s: signOf(5, 12), g: "Kadın", age: "25-34", bio: "", b: { d: 12, m: 5, y: 1998 }, ad: "T", soyad: "K", email: "t@ornek.com", provider: "email" };
    seedDemo(); render(); state.premium = true; window.KISILER = Object.keys(U).filter(u => u !== "me" && U[u].g === "Erkek").concat(Object.keys(U).filter(u => u !== "me" && U[u].g !== "Erkek")); window.ADLAR = Object.fromEntries(KISILER.map(u => [u, U[u].n]));
    window.bekle = ms => new Promise(r => setTimeout(r, ms));
    // satırların hepsi: butonlar listenin içinde mi, ortasına ve iki ucuna basınca kendisi mi çıkıyor, yazı butonun altına giriyor mu
    window.bak = async () => {
      const s = document.querySelector("#sheet"), l = s.querySelector(".bg-liste"); if (!l) return ["liste yok"]; const L = l.getBoundingClientRect(), S = s.getBoundingClientRect(), n = [];
      if (s.scrollWidth > s.clientWidth + 1) n.push(`pencere yana taşıyor ${s.scrollWidth}>${s.clientWidth}`); if (L.right > S.right || L.left < S.left) n.push("liste pencereden geniş");
      for (const [i, li] of [...l.children].entries()) {
        li.scrollIntoView({ block: "center" }); await bekle(5); const bt = [...li.querySelectorAll(".btn")]; if (!bt.length) n.push(`${i}. satırda buton yok`);
        for (const e of bt) {
          const r = e.getBoundingClientRect(); if (r.left < L.left - 1 || r.right > L.right + 1) n.push(`${i}. satır "${e.textContent}" dışarıda ${Math.round(r.left)}-${Math.round(r.right)} / ${Math.round(L.right)}`);
          for (const x of [r.left + 4, r.left + r.width / 2, r.right - 4]) { const m = document.elementFromPoint(x, r.top + r.height / 2); if (!(m && (m === e || e.contains(m)))) { n.push(`${i}. satır "${e.textContent}" basılmıyor`); break } }
          for (const t of li.querySelectorAll(".bg-m b,.bg-m small,.bg-m q")) { const a = document.createRange(); a.selectNodeContents(t); const q = t.getBoundingClientRect(), z = getComputedStyle(t).overflowX === "visible" ? a.getBoundingClientRect() : q; if (z.right > r.left + 1 && z.left < r.right - 1 && z.bottom > r.top + 1 && z.top < r.bottom - 1) n.push(`${i}. satırda yazı "${e.textContent}" ile üst üste`) }
        }
      } return n };
    window.ac = async (t, ad) => { KISILER.forEach(u => { U[u].n = ad || ADLAR[u] }); closeSheet(); await bekle(40); state.myPosts = t.map((y, i) => ({ id: "bg" + i, t: y || "" })); begenenler = () => t.map((y, i) => ({ from: KISILER[i], pid: y ? "bg" + i : null, ts: Date.now() - i * 36e5 })); await showBegenenler(); await bekle(120) };
  });
  const on = `${w}px ${tema === "dark" ? "koyu" : "açık"}: `;
  for (const [ad, t] of Object.entries(LISTE)) {
    const n = await p.evaluate(async t => { await ac(t); return bak() }, t); k(on + "beğenenler, " + ad + " itiraf", !n.length, n.slice(0, 4).join("; "));
    if (EKRAN && ["kisa", "karisik", "uzun"].includes(ad)) await p.screenshot({ path: `${EKRAN}/${w}-${tema}-${ad}.png` });
  }
  for (const ad of ["w".repeat(20), "i".repeat(20), "mavi merdiven altı 12"]) {
    const n = await p.evaluate(async ([t, ad]) => { await ac(t, ad); return bak() }, [[KISA, UZUN], ad]); k(on + "beğenenler, takma ad " + ad.slice(0, 6), !n.length, n.slice(0, 4).join("; "));
    if (EKRAN && ad[0] === "w") await p.screenshot({ path: `${EKRAN}/${w}-${tema}-uzunad.png` });
    const z = await p.evaluate(async ad => { KISILER.forEach(u => { U[u].n = ad }); closeSheet(); await bekle(40); ZIYARET = KISILER.slice(0, 3).map((uid, i) => ({ uid, ts: Date.now() - i * 36e5 })); await showZiyaretciler(); await bekle(120); return bak() }, ad); k(on + "profiline bakanlar, takma ad " + ad.slice(0, 6), !z.length, z.slice(0, 4).join("; "));
  }
  // kalabalık liste, sonra gerçekten bas: "Geç" satırı düşürür, "Geri beğen" eşleştirir
  let r = await p.evaluate(async t => { await ac(t); return bak() }, Array.from({ length: 12 }, (_, i) => i % 3 ? UZUN : KISA).slice(0, 12)); k(on + "12 kişilik liste", !r.length, r.slice(0, 4).join("; "));
  await p.evaluate(async t => { await ac(t) }, [UZUN, UZUN, KISA]); const bas = w < 1200 ? "tap" : "click", s = p.locator("#sheet .bg-s");
  await s.nth(1).locator("[data-bgg]")[bas]({ timeout: 2500 }).catch(() => {}); await p.waitForTimeout(200); k(on + "“Geç”e basınca satır düşüyor", await s.count() === 2, "satır: " + await s.count());
  await s.nth(0).locator("[data-bgy]")[bas]({ timeout: 2500 }).catch(() => {}); await p.waitForTimeout(300); k(on + "“Geri beğen”e basınca eşleşiyor", await p.evaluate(() => sw.matched.has(KISILER[0])));
  k(on + "sayfa hatası yok", !er.length, er.join(" | ")); await c.close();
}
console.log(sorun.length ? `SORUN: ${sorun.length}/${top}` : `HEPSİ TEMİZ (${top})`); await b.close(); process.exit(sorun.length ? 1 : 0);
