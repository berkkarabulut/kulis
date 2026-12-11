// Kullanım: node build/og-ana.mjs  (gerekenler: @fontsource/newsreader, @fontsource/figtree, puppeteer-core; CHROME=chrome yolu)
// Kulis ana link önizleme görseli (og.jpg, 1200x630). Tema: kulis/sahne, aralanmış perde, perdenin arkasından sızan itiraflar.
// WhatsApp küçük önizlemede ortadan kare kırpar: logo + "Kulis." ortadaki 630x630 alanda kalır.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import puppeteer from "puppeteer-core";
const require = createRequire(import.meta.url);
const fy = (p, d) => path.join(path.dirname(require.resolve(`${p}/package.json`)), "files", d);
const LATIN = "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD";
const LATIN_EXT = "U+0100-02AF,U+0304,U+0308,U+0329,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF";
const ff = (aile, p, ad, stil, w) => [["latin-ext", LATIN_EXT], ["latin", LATIN]].map(([k, r]) =>
  `@font-face{font-family:"${aile}";font-style:${stil};font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(fy(p, `${ad}-${k}-${w}-${stil}.woff2`)).toString("base64")}) format("woff2");unicode-range:${r}}`).join("");
const FONT = ff("Newsreader", "@fontsource/newsreader", "newsreader", "italic", 500) + ff("Newsreader", "@fontsource/newsreader", "newsreader", "italic", 400)
  + ["500", "600", "700"].map(w => ff("Figtree", "@fontsource/figtree", "figtree", "normal", w)).join("");
const LOGO = fs.readFileSync(new URL("../icons/logo.svg", import.meta.url), "utf8");

// perde kıvrımları: koyu-açık-koyu şeritler
const kadife = "repeating-linear-gradient(90deg,#24060f 0,#4d1022 10px,#7d1f3a 20px,#9a2b49 25px,#6a1830 34px,#3a0a18 44px,#24060f 52px)";

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${FONT}
*{margin:0;box-sizing:border-box}
html,body{width:1200px;height:630px;overflow:hidden;background:#0B1220}
.s{position:relative;width:1200px;height:630px;overflow:hidden;background:radial-gradient(90% 80% at 50% 8%,#1a2238 0%,#0B1220 62%)}
.yildiz{position:absolute;border-radius:50%;background:#cfe0ff}
.isik{position:absolute;left:50%;top:-30px;width:1000px;height:720px;transform:translateX(-50%);
  background:conic-gradient(from 180deg at 50% 0%,transparent 158deg,rgba(255,232,206,.07) 168deg,rgba(255,232,206,.13) 180deg,rgba(255,232,206,.07) 192deg,transparent 202deg);filter:blur(8px)}
.lamba{position:absolute;left:50%;top:44px;width:150px;height:30px;transform:translateX(-50%);border-radius:50%;background:radial-gradient(closest-side,rgba(255,236,214,.55),transparent);filter:blur(4px)}
.zemin{position:absolute;left:50%;bottom:-150px;width:900px;height:300px;transform:translateX(-50%);border-radius:50%;
  background:radial-gradient(closest-side,rgba(255,138,101,.26),rgba(255,138,101,.07) 62%,transparent)}
.sahne{position:absolute;left:0;right:0;bottom:0;height:62px;background:linear-gradient(#1a1220,#0d0a14);border-top:2px solid rgba(255,138,101,.25)}
.sahne:before{content:"";position:absolute;left:0;right:0;top:0;height:1px;background:linear-gradient(90deg,transparent,rgba(255,200,170,.6),transparent)}
.perde{position:absolute;top:0;bottom:62px;width:250px;background:${kadife};filter:drop-shadow(0 0 30px rgba(0,0,0,.7))}
.perde:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.45),transparent 40%,transparent 70%,rgba(0,0,0,.35)),linear-gradient(transparent 60%,rgba(0,0,0,.35))}
.perde.sol{left:0;clip-path:polygon(0 0,100% 0,96% 22%,80% 48%,60% 72%,52% 100%,0 100%)}
.perde.sag{right:0;clip-path:polygon(0 0,100% 0,100% 100%,48% 100%,40% 72%,20% 48%,4% 22%)}
.kordon{position:absolute;width:26px;height:16px;border-radius:8px;background:linear-gradient(#ffc27a,#c27a2c);box-shadow:0 2px 6px rgba(0,0,0,.5)}
.saçak{position:absolute;left:0;right:0;top:0;height:58px;z-index:3;
  background:radial-gradient(60px 34px at 50% 0,#8a2742 0 60%,#5c1328 62% 78%,transparent 80%) 0 0/120px 58px repeat-x,linear-gradient(#3a0a18,#5c1328) 0 0/100% 22px no-repeat;
  filter:drop-shadow(0 6px 10px rgba(0,0,0,.55))}
.saçak:after{content:"";position:absolute;left:0;right:0;top:20px;height:3px;background:linear-gradient(90deg,#c27a2c,#ffd08a,#c27a2c);opacity:.7}

/* perdenin arkasından sızan itiraflar */
.fis{position:absolute;z-index:2;max-width:250px;padding:13px 16px 12px;border-radius:18px;background:rgba(22,30,52,.92);border:1px solid rgba(160,190,255,.16);
  box-shadow:0 14px 34px rgba(0,0,0,.5);font-family:Newsreader,serif;font-style:italic;font-weight:400;font-size:21px;line-height:1.25;color:#dfe7fb}
.fis small{display:block;font:600 12.5px/1 Figtree,sans-serif;letter-spacing:.08em;color:#8fa3c9;margin-bottom:7px;font-style:normal}
.fis small b{color:#FF8A65;font-weight:700}
.f1{left:118px;top:150px;transform:rotate(-4deg)}
.f2{right:112px;top:118px;transform:rotate(3.5deg)}
.f3{left:150px;top:372px;transform:rotate(2.5deg);max-width:215px}
.f4{right:136px;top:350px;transform:rotate(-3deg);max-width:225px}

.orta{position:absolute;left:300px;right:300px;top:84px;bottom:62px;display:flex;flex-direction:column;align-items:center;text-align:center;z-index:4}
.logo{width:86px;height:86px;border-radius:22px;overflow:hidden;box-shadow:0 0 0 1px rgba(255,255,255,.08),0 10px 30px rgba(0,0,0,.5),0 0 60px rgba(255,138,101,.18)}
.logo svg{width:100%;height:100%;display:block}
.ad{margin-top:4px;font-family:Newsreader,serif;font-style:italic;font-weight:500;font-size:132px;line-height:1.02;color:#F4F7FF;letter-spacing:-.01em;text-shadow:0 4px 40px rgba(255,220,190,.18)}
.ad i{color:#FF8A65;font-style:normal}
.slogan{margin-top:2px;font-family:Newsreader,serif;font-style:italic;font-weight:400;font-size:33px;color:#9cc4ff}
.bil{margin-top:24px;display:flex;align-items:center;gap:12px;padding:11px 14px 11px 12px;border-radius:18px;background:rgba(14,20,36,.88);
  border:1px solid rgba(255,138,101,.35);box-shadow:0 0 0 6px rgba(255,138,101,.06),0 16px 40px rgba(0,0,0,.55);text-align:left}
.bil .ay{width:38px;height:38px;border-radius:11px;background:linear-gradient(135deg,#FF8A65,#E25C8F);display:grid;place-items:center;font-size:20px}
.bil b{display:block;font:700 15px/1.1 Figtree,sans-serif;color:#F4F7FF}
.bil span{display:block;margin-top:3px;font:500 14px/1.2 Figtree,sans-serif;color:#aab6d3}
.bil .btn{margin-left:8px;padding:8px 13px;border-radius:12px;background:#FF8A65;color:#1b0f0c;font:700 14px/1 Figtree,sans-serif}
.alt{position:absolute;left:0;right:0;bottom:0;height:62px;z-index:4;display:flex;align-items:center;justify-content:center;gap:16px;
  font:600 19px/1 Figtree,sans-serif;color:#cdd7ee;letter-spacing:.02em}
.alt .n{width:7px;height:7px;border-radius:50%;background:#FF8A65;box-shadow:0 0 10px #FF8A65}
.alt em{font-style:normal;color:#FF8A65}
</style></head><body><div class="s">
${Array.from({ length: 34 }, (_, i) => { const x = (i * 337 + 91) % 1200, y = (i * 211 + 37) % 460, r = (i % 3) + 1; return `<i class="yildiz" style="left:${x}px;top:${y}px;width:${r}px;height:${r}px;opacity:${0.15 + (i % 5) * 0.08}"></i>`; }).join("")}
<div class="isik"></div><div class="lamba"></div><div class="zemin"></div>
<div class="fis f1"><small><b>gecekuşu</b> · 01:47</small>“Üç yıldır aynı otobüsteyiz. Hâlâ bir selam veremedim.”</div>
<div class="fis f2"><small><b>mavisessiz</b> · 02:14</small>“Herkese iyiyim diyorum. Aslında biriyle sadece konuşmak istiyorum.”</div>
<div class="fis f3"><small><b>sahilbankı</b> · 23:58</small>“O bankı ben de biliyorum.”</div>
<div class="fis f4"><small><b>anonim</b> · 03:02</small>“Bunu kimseye söylemedim…”</div>
<div class="perde sol"></div><div class="perde sag"></div>
<div class="kordon" style="left:150px;top:300px;transform:rotate(-30deg)"></div>
<div class="kordon" style="right:150px;top:300px;transform:rotate(30deg)"></div>
<div class="saçak"></div>
<div class="sahne"></div>
<div class="orta">
  <div class="logo">${LOGO}</div>
  <div class="ad">Kulis<i>.</i></div>
  <div class="slogan">Herkesin bir kulisi var.</div>
  <div class="bil"><div class="ay">🌙</div><div><b>Yeni eşleşme</b><span>“Perdeyi açalım mı?”</span></div><div class="btn">Aç</div></div>
</div>
<div class="alt">Takma adla itiraf et <i class="n"></i> eşleş <i class="n"></i> sohbet et <i class="n"></i> <em>kulistr.com</em></div>
</div></body></html>`;
const b = await puppeteer.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const p = await b.newPage();
await p.setViewport({ width: 1200, height: 630 });
await p.setContent(html, { waitUntil: "load" });
await p.evaluate(() => document.fonts.ready);
await p.screenshot({ path: new URL("../og.jpg", import.meta.url).pathname, type: "jpeg", quality: 86 });
await b.close();
