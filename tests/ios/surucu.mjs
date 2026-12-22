// iPhone uygulaması testi (22 Aralık 2026): yayındaki uygulamanın simülatör derlemesi açılır, ama siteyi buradaki sunucudan yükler.
// Sayfaya adım adım komut verilir (kaydır, sohbet aç, tema değiştir), her adımda telefonun ekranı fotoğraflanır.
// Neden: "saatin arkasından sayfa görünüyor" hatası sadece uygulamada çıkıyordu; tarayıcı testlerinde çentik yok, görünmüyordu.
// Kullanım (macOS): UDID=... EKRAN=/tmp/ios DIST=dist node tests/ios/surucu.mjs
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { execSync, execFileSync } from "node:child_process";
const { UDID, EKRAN = "/tmp/ios", DIST = "dist", AD = "tel" } = process.env; fs.mkdirSync(EKRAN, { recursive: true });
const TIP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".json": "application/json", ".webmanifest": "application/manifest+json", ".woff2": "font/woff2" };
let sira = null, bitti = null, no = 0, canli = 0;
const AJAN = `<script>(()=>{let son=0;const f=async()=>{try{const r=await(await fetch("/__adim?son="+son)).json();if(r.no&&r.no!==son){son=r.no;let c;try{c=await(new Function("return (async()=>{"+r.kod+"})()"))()}catch(e){c={hata:String(e&&e.stack||e).slice(0,400)}}await fetch("/__bitti",{method:"POST",body:JSON.stringify({no:son,c:c===undefined?null:c})})}}catch(e){}setTimeout(f,150)};f()})()</script>`;
http.createServer((q, s) => { const u = new URL(q.url, "http://x");
  if (u.pathname === "/__adim") { canli = Date.now(); s.setHeader("content-type", "application/json"); return s.end(JSON.stringify(sira || {})) }
  if (u.pathname === "/__bitti") { let g = ""; q.on("data", d => g += d); q.on("end", () => { s.end("ok"); const d = JSON.parse(g); if (bitti && d.no === no) bitti(d.c) }); return }
  if (/kulis-db/.test(u.pathname)) { s.setHeader("content-type", "text/javascript"); return s.end("") }
  let y = path.join(DIST, u.pathname === "/" ? "index.html" : u.pathname); if (!fs.existsSync(y) || !path.resolve(y).startsWith(path.resolve(DIST))) y = path.join("beta", u.pathname); if (!fs.existsSync(y) || fs.statSync(y).isDirectory()) { s.statusCode = 404; return s.end() }
  s.setHeader("content-type", TIP[path.extname(y)] || "application/octet-stream"); s.setHeader("cache-control", "no-store");
  if (y.endsWith("index.html")) return s.end(fs.readFileSync(y, "utf8").replace("</head>", AJAN + "</head>")); s.end(fs.readFileSync(y)) }).listen(8765);
const uyku = n => new Promise(r => setTimeout(r, n));
const adim = (kod, ms = 25000) => new Promise((r, x) => { no++; const t = setTimeout(() => x(new Error("adım cevap vermedi: " + kod.slice(0, 80))), ms); bitti = c => { clearTimeout(t); bitti = null; r(c) }; sira = { no, kod } });
const foto = ad => { const y = `${EKRAN}/${AD}-${ad}.png`; execFileSync("xcrun", ["simctl", "io", UDID, "screenshot", y], { stdio: "ignore" }); return y };
const sonuc = [], kaydet = (ad, ok, not = "") => { sonuc.push(ok); console.log(`${ok ? "✅" : "❌"} [${AD}] ${ad}${ok || !not ? "" : " — " + String(not).slice(0, 400)}`) };
// saat şeridi: iki ekran görüntüsünde en üstteki (saatin ve pilin altındaki) alan aynı mı. Sayfa oradan görünüyorsa kaydırınca değişir.
const seritFark = (a, b, y0, y1) => +execFileSync("python3", ["tests/ios/serit.py", a, b, String(y0), String(y1)]).toString();
execSync(`xcrun simctl launch ${UDID} com.kulistr.app`); for (let i = 0; i < 120 && !canli; i++) await uyku(500); if (!canli) { foto("ACILMADI"); console.log("❌ uygulama sayfayı yüklemedi"); process.exit(1) }
await uyku(2500);
const MOCK = fs.readFileSync("tests/ios/sahte.js", "utf8");
const olc = await adim(MOCK + `;return {cap:typeof IS_CAP!=="undefined"&&IS_CAP,sinif:document.documentElement.className,ih:innerHeight,ek:screen.height,iw:innerWidth,dpr:devicePixelRatio,env:getComputedStyle(document.documentElement).getPropertyValue("--x")}`);
console.log("cihaz:", JSON.stringify(olc)); const dpr = olc.dpr || 3; const UST = Math.max(0, Math.round((olc.ek - olc.ih) * .62)); // üst boşluk yaklaşık
const KAPAT = process.env.ESKI ? `document.head.insertAdjacentHTML("beforeend","<style>html::before,html::after{display:none!important}</style>");` : "";
for (const tema of ["dark", "light"]) {
  try { execSync(`xcrun simctl ui ${UDID} appearance ${tema}`) } catch (e) {}
  await uyku(700); await adim(KAPAT + `try{closeChat()}catch(e){} localStorage.setItem("kulis_tema","sistem"); document.documentElement.toggleAttribute("data-theme",false); if("${tema}"==="light")document.documentElement.setAttribute("data-theme","light"); state.tab="akis";render();scrollTo(0,0);await uyu(900)`);
  const a0 = foto(`${tema}-akis-0`); const l = [];
  for (const y of [37, 260, 700]) { await adim(`scrollTo(0,${y});await uyu(500)`); l.push(foto(`${tema}-akis-${y}`)) }
  const f = l.slice(1).map(x => seritFark(l[0], x, 0, UST - 4)); kaydet(`${tema}: kaydırınca saatin arkasından sayfa görünmüyor`, f.every(x => x < 1), "değişen: %" + f.join(", %"));
  for (const t of ["kesfet", "mesajlar", "ben"]) { await adim(`state.tab="${t}";render();scrollTo(0,0);await uyu(500)`); const p = foto(`${tema}-${t}-0`); await adim(`scrollTo(0,180);await uyu(400)`); const r = foto(`${tema}-${t}-180`); const d = seritFark(p, r, 0, UST - 4); kaydet(`${tema}: ${t} ekranında da`, d < 1, "%" + d) }
  await adim(`state.tab="akis";render();scrollTo(0,420);await uyu(300);openChat(0);await uyu(900)`); const s = foto(`${tema}-sohbet`); const ds = seritFark(l[0], s, 0, UST - 4); kaydet(`${tema}: sohbet açıkken arkadaki akış görünmüyor`, ds < 1, "%" + ds);
  await adim(`closeChat();await uyu(500);showReport("p:p1");await uyu(700)`); foto(`${tema}-pencere`); await adim(`closeSheet();await uyu(400)`);
}
console.log(`${sonuc.filter(Boolean).length}/${sonuc.length} kontrol geçti`); process.exit(process.env.ESKI ? 0 : sonuc.every(Boolean) ? 0 : 1);
