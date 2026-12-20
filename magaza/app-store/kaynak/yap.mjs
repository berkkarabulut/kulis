import { chromium } from "playwright";
const S = [
  ["01-akis", "Kimseye söyleyemediğini burada söyle", "Takma adınla itiraf et. Kim olduğunu kimse bilmez."],
  ["02-itiraf-detay", "İtiraflara yorum yaz, dertleş", "Benzerini yaşayanlar burada."],
  ["15-tepki-alinti", "Eşleştiğinle sohbet et", "Numara ya da hesap paylaşmadan, uygulamanın içinde."],
  ["05-sohbet", "Sohbete bir oyunla başla", "Ne yazacağını bilemediğinde XOX, Bu mu şu mu ve dahası."],
  ["13-seri", "Günlük seriyi bozma", "Her gün bir itiraf ya da mesaj, seri büyüsün."],
  ["20-soru-sayfasi", "Anonim soru al", "Linkini paylaş, kimin sorduğu hiç görünmez."],
];
const ff = (n, f, w, st) => `@font-face{font-family:${n};src:url(${f}) format("woff2");font-weight:${w};font-style:${st}}`;
const css = [ff("N","newsreader-latin-500-italic.woff2",500,"italic"),ff("N","newsreader-latin-ext-500-italic.woff2",500,"italic"),
  ff("F","figtree-latin-500-normal.woff2",500,"normal"),ff("F","figtree-latin-ext-500-normal.woff2",500,"normal"),
  ff("F","figtree-latin-700-normal.woff2",700,"normal"),ff("F","figtree-latin-ext-700-normal.woff2",700,"normal")].join("");
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const p = await b.newPage({ viewport: { width: 1320, height: 2868 } });
for (const [i, [f, h, s]] of S.entries()) {
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>${css}
  *{margin:0;box-sizing:border-box}
  body{width:1320px;height:2868px;overflow:hidden;background:#0B1220;font-family:F;position:relative}
  .bg{position:absolute;inset:0;background:radial-gradient(900px 700px at 80% 6%,rgba(255,138,101,.28),transparent 70%),radial-gradient(800px 900px at 0% 100%,rgba(90,60,120,.35),transparent 70%),linear-gradient(180deg,#0E1526,#0B1220 55%,#0A0F1C)}
  .perde{position:absolute;top:0;bottom:0;width:120px;background:repeating-linear-gradient(90deg,#3a0f1c 0 26px,#5a1a2b 26px 44px,#3a0f1c 44px 60px);opacity:.55;filter:blur(1px)}
  .perde.l{left:0;box-shadow:inset -40px 0 60px #0B1220}.perde.r{right:0;box-shadow:inset 40px 0 60px #0B1220}
  .ust{position:absolute;top:126px;left:150px;right:150px;text-align:center}
  h1{font-family:N;font-style:italic;font-weight:500;font-size:112px;line-height:1.1;letter-spacing:-1px;padding-top:24px;
     background:linear-gradient(100deg,#FFF3E6 0%,#FFD7C2 45%,#FF8A65 100%);-webkit-background-clip:text;color:transparent;padding-bottom:6px}
  p{margin-top:34px;font-size:46px;line-height:1.3;color:#B9C3D9;font-weight:500}
  .tel{position:absolute;left:50%;transform:translateX(-50%);top:${h.length>26?760:700}px;width:1000px;border-radius:118px;padding:26px;
       background:linear-gradient(160deg,#2a3348,#121826);box-shadow:0 60px 140px rgba(0,0,0,.6),0 0 0 3px rgba(255,255,255,.07),0 0 120px rgba(255,138,101,.12)}
  .ekran{border-radius:94px;overflow:hidden;background:#0B1220}.tel img{display:block;width:100%}
  .sb{height:130px;display:flex;align-items:center;justify-content:space-between;padding:22px 84px 0 104px;color:#fff;font:700 44px F}
  .sag{display:flex;align-items:flex-end;gap:6px}.cubuk{display:block;width:9px;background:#fff;border-radius:3px}
  .cubuk:nth-child(1){height:14px}.cubuk:nth-child(2){height:20px}.cubuk:nth-child(3){height:26px}.cubuk:nth-child(4){height:32px}
  .pil{display:block;width:62px;height:30px;border:3px solid rgba(255,255,255,.55);border-radius:9px;margin-left:16px;position:relative}
  .pil:after{content:"";position:absolute;inset:3px;width:70%;background:#fff;border-radius:4px}
  .ada{position:absolute;top:58px;left:50%;transform:translateX(-50%);width:250px;height:72px;border-radius:40px;background:#05070c}
  </style></head><body><div class="bg"></div><div class="perde l"></div><div class="perde r"></div>
  <div class="ust"><h1>${h}</h1><p>${s}</p></div>
  <div class="tel"><div class="ekran"><div class="sb"><span>9:41</span><span class="sag"><i class="cubuk"></i><i class="cubuk"></i><i class="cubuk"></i><i class="cubuk"></i><b class="pil"></b></span></div><img src="${f}.png"></div><div class="ada"></div></div></body></html>`;
  const fs = await import("fs"); fs.writeFileSync(`/tmp/as/s${i}.html`, html);
  await p.goto(`file:///tmp/as/s${i}.html`); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  await p.screenshot({ path: `/tmp/as/appstore-${i + 1}.png` });
}
await b.close(); console.log("tamam");
