// Boşluksuz, çok uzun kelime hiçbir ekranı yana kaydırmamalı.
// 1 Ocak 2027: akışta boşluksuz yazılmış tek bir itiraf bütün sayfayı sağa genişletti, akış parmakla yana kayıp boş arka plan görünüyordu; Berk videoyla bildirdi.
// Akış, itiraf penceresi ve yorumlar, Günün sorusu, Keşfet, üye profili, Profilim, Mesajlar ve sohbet denenir: sayfa yana kaymamalı, yazı ekrandan çıkmamalı.
// Elle: HEDEF_URL=http://localhost:8765/ CHROME=/usr/bin/google-chrome node --import ./perde-yok.mjs uzun-kelime.mjs
import pw from "playwright";
const SITE = process.env.HEDEF_URL || "http://localhost:8765/", EKRAN = process.env.EKRAN || "", kaynak = new URL(SITE).origin;
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ["--no-sandbox"] });
let top = 0, kotu = 0; const k = (ad, n) => { top++; if (n.length) kotu++; if (n.length || process.env.HEPSI) console.log((n.length ? "❌ " : "✅ ") + ad + (n.length ? " · " + n.slice(0, 4).join("; ") : "")) };
for (const [w, h] of [[320, 568], [390, 844], [430, 932], [820, 1180], [1440, 900]]) {
  const mobil = w < 1200, c = await b.newContext({ viewport: { width: w, height: h }, isMobile: mobil, hasTouch: mobil, locale: "tr-TR", timezoneId: "Europe/Istanbul", serviceWorkers: "block" });
  await c.route("**/*", r => { const u = r.request().url(); return u.startsWith(kaynak) || /^(data|blob):/.test(u) ? r.continue() : r.abort() });
  await c.addInitScript(() => { try { localStorage.setItem("kulis_remote", "0"); localStorage.setItem("kulis_cerez", "0"); localStorage.setItem("arcana_consent", "no"); localStorage.setItem("kulis_ds_karsila", "1") } catch (e) {} });
  const p = await c.newPage(), hata = []; p.on("pageerror", e => hata.push(String(e).slice(0, 200)));
  await p.goto(SITE); await p.waitForFunction(() => typeof seedDemo === "function" && typeof showProfile === "function"); await p.waitForTimeout(800);
  await p.evaluate(() => {
    window.UZ = "QZXW" + "AHSHDJDJDJJDDJFJOZLEDİMHSHSJDHDJLAND".repeat(6);
    state.me = { n: "deneme", c: COLORS[0], s: signOf(5, 12), g: "Kadın", age: "25-29", bio: UZ, b: { d: 12, m: 5, y: 1999 }, ad: "A", soyad: "B", email: "a@ornek.com", provider: "email" };
    document.querySelector("#onb").hidden = true; seedDemo();
    POSTS.forEach(x => { x.t = "ondan beklediğim mesaj gelmedi " + UZ; x.q = "Soru " + UZ; x.cm = [{ u: Object.keys(U).find(u => u !== "me"), t: UZ, ago: "1 sa" }, { u: "me", t: UZ, ago: "1 sa", re: { n: "x" } }] });
    state.myPosts = [{ id: "uz1", u: "me", t: UZ, ago: "1 sa", cat: "", r: {}, cm: [], ts: Date.now() }];
    for (const u in U) if (u !== "me") U[u].bio = UZ;
    state.chats.forEach(x => { x.from = UZ; x.msgs.push({ me: false, t: UZ }, { me: true, t: UZ }) }); state.requests.forEach(x => { x.first = UZ }); render();
    // yana kayıyor mu, uzun yazının parçası ekrandan çıkıyor mu (üç noktayla kesilen ve kendi kutusunda gizlenen hariç)
    window.bak = () => {
      const n = [], E = document.documentElement.clientWidth, s = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth); let gor = 0;
      if (s > E + 1) n.push(`sayfa yana kayıyor ${s}>${E}`); if (innerWidth > screen.width + 1) n.push(`görünüm genişledi ${innerWidth}>${screen.width}`);
      const sh = document.querySelector("#sheet"); if (sh && sh.scrollWidth > sh.clientWidth + 1) n.push(`pencere yana taşıyor ${sh.scrollWidth}>${sh.clientWidth}`);
      const t = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (t.nextNode()) { const d = t.currentNode, e = d.parentElement; if (!d.data.includes("QZXW") || !e || /^(SCRIPT|STYLE|TEXTAREA)$/.test(e.tagName) || !e.getClientRects().length) continue;
        gor++; let g = false, r = document.createRange(); r.selectNodeContents(d); r = r.getBoundingClientRect();
        for (let x = e; x && x !== document.body; x = x.parentElement) if (getComputedStyle(x).textOverflow === "ellipsis" || (x.id !== "sheet" && !x.matches(".it,.cm,.scrim,.view") && /hidden|clip/.test(getComputedStyle(x).overflowX) && x.getBoundingClientRect().right <= E + 1)) { g = true; break }
        const kutu = e.getBoundingClientRect(); if (!g && (r.right > E + 1 || r.right > kutu.right + 2)) n.push(`${e.tagName}.${e.className} taşıyor ${Math.round(r.right)}>${Math.round(Math.min(E, kutu.right))}`) }
      window.GOR = gor; return [...new Set(n)] };
  });
  const dene = async (ad, ac, zorunlu = true) => { await p.evaluate(ac); await p.waitForTimeout(450); const n = await p.evaluate(() => bak()), g = await p.evaluate(() => GOR); if (zorunlu && !g) n.push("uzun yazı ekranda yok, test boşa bakıyor");
    k(`${w}px ${ad}`, n); if (EKRAN) await p.screenshot({ path: `${EKRAN}/${w}-${ad.replace(/[^a-zçğıöşü]/gi, "_")}.png` }) };
  await dene("akış", () => { state.tab = "akis"; render(); scrollTo(0, 500) });
  if (mobil) { await p.evaluate(() => scrollTo(400, 500)); const x = await p.evaluate(() => scrollX); k(`${w}px akış sağa itilemiyor`, x ? ["kaydı: " + x] : []) }
  await dene("itiraf ve yorumlar", () => { document.querySelector("#view [data-open],main [data-open],[data-open]").click() });
  await dene("üye profili", () => { closeSheet(); showProfile(Object.keys(U).find(u => u !== "me" && POSTS.some(x => x.u === u && !x.anon))) });
  await dene("Keşfet", () => { closeSheet(); state.tab = "kesfet"; render(); scrollTo(0, 0) });
  await dene("Profilim", () => { state.tab = "ben"; render() });
  await dene("Mesajlar", () => { state.tab = "mesajlar"; render() });
  await dene("sohbet", () => { openChat(0) });
  k(`${w}px kod hatası yok`, hata); await c.close();
}
await b.close(); console.log(kotu ? `SORUN: ${kotu}/${top}` : `HEPSİ TEMİZ (${top})`); process.exit(kotu ? 1 : 0);
