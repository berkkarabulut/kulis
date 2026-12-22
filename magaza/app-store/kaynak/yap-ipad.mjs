// App Store iPad 13" ekran görselleri (2064x2752), 22 Aralık 2026. Sitenin demo hâlini iPad boyutunda açar, çerçeveye koyar.
// Kullanım: SITE=http://127.0.0.1:8790/ FONT=<@fontsource klasörü> CIK=magaza/app-store node magaza/app-store/kaynak/yap-ipad.mjs
import pw from "playwright"; import fs from "node:fs";
const { chromium } = pw, SITE = process.env.SITE, F = process.env.FONT, CIK = process.env.CIK || "/tmp/as";
const S = [["akis", "Kimseye söyleyemediğini burada söyle", "Takma adınla itiraf et. Kim olduğunu kimse bilmez."],
  ["detay", "İtiraflara yorum yaz, dertleş", "Benzerini yaşayanlar burada."],
  ["sohbet", "Eşleştiğinle sohbet et", "Numara ya da hesap paylaşmadan, uygulamanın içinde."],
  ["kesfet", "Sana uyan biriyle karşılaş", "Kartı kaydır, birbirinizi beğenirseniz sohbet açılsın."]];
const ff = (n, d, w, st) => ["latin-ext", "latin"].map(a => `@font-face{font-family:${n};font-weight:${w};font-style:${st};src:url(data:font/woff2;base64,${fs.readFileSync(`${F}/${d}/files/${d}-${a}-${w}-${st}.woff2`).toString("base64")}) format("woff2");unicode-range:${a === "latin" ? "U+0000-00FF,U+2000-206F,U+20AC,U+2122" : "U+0100-02FF,U+1E00-1EFF"}}`).join("");
const yazi = [[400, "normal"], [600, "normal"], [400, "italic"], [500, "italic"]].map(([w, s]) => ff("Newsreader", "newsreader", w, s)).join("") + [400, 500, 600, 700, 800].map(w => ff("Figtree", "figtree", w, "normal")).join("");
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const c = await b.newContext({ viewport: { width: 1032, height: 1344 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, colorScheme: "dark", locale: "tr-TR", serviceWorkers: "block",
  userAgent: "Mozilla/5.0 (iPad; CPU OS 26_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 KulisIOS/11" });
await c.addInitScript(() => { localStorage.setItem("kulis_remote", "0"); window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "ios", isPluginAvailable: () => false, Plugins: {} } });
const p = await c.newPage(); await p.goto(SITE); await p.waitForTimeout(1500); await p.addStyleTag({ content: yazi + "#ckb,.ds-karsila,.ipb,.gip,.toast{display:none!important}" });
await p.evaluate(() => { state.me = { n: "derinmavi", c: COLORS[1], s: "kova", g: "Erkek", age: "25-34", bio: "Az konuşur, çok dinlerim.", b: { d: 5, m: 2, y: 1996 }, ad: "Demo", soyad: "Üye", email: "d@ornek.com", provider: "email" }; save(); $("#onb").hidden = true; render(); seedDemo(); render() });
// uygulamada satışı olmayan Premium ve "çok yakında" satırları görselde durmasın
const temizle = () => p.evaluate(() => { document.querySelectorAll("#premPill,.prem-pill").forEach(e => e.style.display = "none");
  for (const y of ["görmek için Premium", "bir frekans açılıyor"]) { let e = [...document.querySelectorAll("#view *")].filter(x => x.textContent.includes(y)).pop(); while (e && e.parentElement && e.parentElement.id !== "view" && e.parentElement.offsetHeight < 130) e = e.parentElement; if (e) e.remove() } });
const ekran = {};
for (const [k] of S) {
  await p.evaluate(k => { closeSheet(); if ($("#chat").classList.contains("open")) closeChat(); state.tab = { sohbet: "mesajlar", kesfet: "kesfet" }[k] || "akis"; render(); scrollTo(0, 0); if (k === "sohbet") openChat(0); if (k === "detay") showPost(allPosts()[0].id) }, k);
  await p.waitForTimeout(900); await temizle(); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500); ekran[k] = (await p.screenshot()).toString("base64");
}
const q = await b.newPage({ viewport: { width: 2064, height: 2752 } });
for (const [i, [k, h, s]] of S.entries()) {
  await q.setContent(`<!doctype html><meta charset="utf-8"><style>${yazi}*{margin:0;box-sizing:border-box}body{width:2064px;height:2752px;overflow:hidden;background:#0B1220;font-family:Figtree;position:relative}
  .bg{position:absolute;inset:0;background:radial-gradient(1300px 900px at 80% 4%,rgba(255,138,101,.28),transparent 70%),radial-gradient(1200px 1200px at 0% 100%,rgba(90,60,120,.35),transparent 70%),linear-gradient(180deg,#0E1526,#0B1220 55%,#0A0F1C)}
  .perde{position:absolute;top:0;bottom:0;width:150px;background:repeating-linear-gradient(90deg,#3a0f1c 0 26px,#5a1a2b 26px 44px,#3a0f1c 44px 60px);opacity:.55}.perde.l{left:0;box-shadow:inset -50px 0 70px #0B1220}.perde.r{right:0;box-shadow:inset 50px 0 70px #0B1220}
  .ust{position:absolute;top:120px;left:200px;right:200px;text-align:center}h1{font:italic 500 132px/1.12 Newsreader;letter-spacing:-1px;background:linear-gradient(100deg,#FFF3E6,#FFD7C2 45%,#FF8A65);-webkit-background-clip:text;color:transparent;padding:12px 0}
  p{margin-top:24px;font-size:52px;color:#B9C3D9;font-weight:500}.pad{position:absolute;left:50%;transform:translateX(-50%);top:${h.length > 29 ? 640 : 520}px;width:1620px;border-radius:92px;padding:44px;background:linear-gradient(160deg,#2a3348,#121826);box-shadow:0 60px 140px rgba(0,0,0,.6),0 0 0 3px rgba(255,255,255,.07),0 0 140px rgba(255,138,101,.12)}
  .ekran{border-radius:52px;overflow:hidden;background:#0B1220}.sb{height:48px;display:flex;justify-content:space-between;align-items:center;padding:6px 40px 0;color:#fff;font:600 24px Figtree}.ekran img{display:block;width:100%}</style>
  <div class="bg"></div><div class="perde l"></div><div class="perde r"></div><div class="ust"><h1>${h}</h1><p>${s}</p></div><div class="pad"><div class="ekran"><div class="sb"><span>9:41</span><span>%100</span></div><img src="data:image/png;base64,${ekran[k]}"></div></div>`);
  await q.evaluate(() => document.fonts.ready); await q.waitForTimeout(400); await q.screenshot({ path: `${CIK}/ipad-${i + 1}.png` });
}
await b.close(); console.log("tamam");
