// İtiraf paylaşım görseli: her herkese açık itiraf sayfası için 1200x630 kart (itiraf/<slug>/kart.jpg).
// WhatsApp, Instagram, X gibi yerlerde link paylaşılınca önizlemede itirafın kendisi Kulis tasarımıyla görünür.
// Görselde SADECE itiraf metni ve Kulis markası var: takma ad, burç, tepki sayısı yok (sayılar değişince görsel de değişmesin, depo şişmesin).
// Kullanım: node build/itiraf-kart.mjs <liste.json> <çıktı kökü>   (liste: [{ s: "slug", t: "metin" }])
// Yazı tipleri: @fontsource/newsreader ve @fontsource/figtree (npm) dosyadan gömülür; internet gerekmez.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);

const fontYolu = (paket, dosya) => path.join(path.dirname(require.resolve(`${paket}/package.json`)), "files", dosya);
const gom = (aile, paket, dosyalar, stil, kalinlik) => dosyalar.map(([d, aralik]) =>
  `@font-face{font-family:"${aile}";font-style:${stil};font-weight:${kalinlik};src:url(data:font/woff2;base64,${fs.readFileSync(fontYolu(paket, d)).toString("base64")}) format("woff2");unicode-range:${aralik}}`).join("");
const LATIN = "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD";
const LATIN_EXT = "U+0100-02AF,U+0304,U+0308,U+0329,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF";
const FONT = gom("Newsreader", "@fontsource/newsreader", [["newsreader-latin-ext-500-italic.woff2", LATIN_EXT], ["newsreader-latin-500-italic.woff2", LATIN]], "italic", 500)
  + gom("Figtree", "@fontsource/figtree", [["figtree-latin-ext-600-normal.woff2", LATIN_EXT], ["figtree-latin-600-normal.woff2", LATIN]], "normal", 600);

const LOGO = fs.readFileSync(new URL("../icons/logo.svg", import.meta.url), "utf8").replace(/<rect width="512" height="512" fill="#0B1220"\/><rect width="512" height="512" fill="url\(#g_3\)"\/>/, "");
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const kisalt = t => { t = String(t).replace(/\s+/g, " ").trim(); return t.length <= 210 ? t : t.slice(0, 204).replace(/\s\S*$/, "").replace(/[\s.,;:!?…-]+$/, "") + "…"; };

export function kartHTML(metin) {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${FONT}
*{margin:0;box-sizing:border-box}
html,body{width:1200px;height:630px;overflow:hidden;background:#0B1220}
.s{position:relative;width:1200px;height:630px;overflow:hidden;
  background:radial-gradient(120% 90% at 50% -10%,#1d2540 0%,#0B1220 55%),#0B1220}
/* sahne ışığı: yukarıdan inen yumuşak koni ve yerdeki ışık halkası */
.isik{position:absolute;left:50%;top:-40px;width:900px;height:760px;transform:translateX(-50%);
  background:conic-gradient(from 180deg at 50% 0%,transparent 160deg,rgba(255,236,214,.10) 172deg,rgba(255,236,214,.16) 180deg,rgba(255,236,214,.10) 188deg,transparent 200deg);
  filter:blur(6px)}
.zemin{position:absolute;left:50%;bottom:-120px;width:820px;height:260px;transform:translateX(-50%);border-radius:50%;
  background:radial-gradient(closest-side,rgba(255,138,101,.20),rgba(255,138,101,.05) 60%,transparent)}
/* kadife perdeler */
.perde{position:absolute;top:0;bottom:0;width:150px;
  background:repeating-linear-gradient(90deg,#3a0b18 0,#6a1a2e 14px,#8a2440 22px,#5a1426 32px,#2c0812 44px);
  box-shadow:inset 0 0 60px rgba(0,0,0,.55)}
.perde.sol{left:0;border-bottom-right-radius:100% 22%;clip-path:polygon(0 0,100% 0,100% 18%,62% 58%,44% 100%,0 100%)}
.perde.sag{right:0;border-bottom-left-radius:100% 22%;clip-path:polygon(0 0,100% 0,100% 100%,56% 100%,38% 58%,0 18%)}
.pelmeni{position:absolute;left:0;right:0;top:0;height:46px;
  background:repeating-radial-gradient(circle at 40px -18px,#7a1f38 0 44px,#4a0f1f 45px 48px,transparent 49px) 0 0/80px 70px,linear-gradient(#5a1426,#3a0b18);
  -webkit-mask:radial-gradient(42px 22px at 40px 24px,#000 98%,transparent) 0 0/80px 46px repeat-x,linear-gradient(#000,#000) 0 0/100% 24px no-repeat;
  box-shadow:0 6px 18px rgba(0,0,0,.4)}
.ic{position:absolute;left:190px;right:190px;top:78px;bottom:118px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.etk{font:600 18px/1 Figtree,sans-serif;letter-spacing:.28em;color:#FF8A65;margin-bottom:22px}
.metin{font-family:Newsreader,Georgia,serif;font-style:italic;font-weight:500;color:#EEF3FF;line-height:1.28;font-size:54px;
  text-wrap:balance;text-shadow:0 2px 24px rgba(0,0,0,.45)}
.metin .t{color:#FF8A65}
.alt{position:absolute;left:190px;right:190px;bottom:44px;display:flex;align-items:center;justify-content:space-between}
.marka{display:flex;align-items:center;gap:12px}
.marka svg{width:48px;height:48px;border-radius:12px;background:#0B1220;box-shadow:0 0 0 1px rgba(238,243,255,.12)}
.marka b{font:italic 500 38px/1 Newsreader,Georgia,serif;color:#EEF3FF}
.marka b i{font-style:normal;color:#FF8A65}
.hap{display:flex;align-items:center;gap:10px;padding:11px 20px;border-radius:999px;background:rgba(238,243,255,.08);
  box-shadow:inset 0 0 0 1px rgba(238,243,255,.14);font:600 21px/1 Figtree,sans-serif;color:#EEF3FF}
.hap::before{content:"";width:10px;height:10px;border-radius:50%;background:#FF8A65}
</style></head><body><div class="s">
<div class="isik"></div><div class="zemin"></div>
<div class="perde sol"></div><div class="perde sag"></div><div class="pelmeni"></div>
<div class="ic"><div class="etk">İTİRAF</div><p class="metin" id="m"><span class="t">“</span>${esc(kisalt(metin))}<span class="t">”</span></p></div>
<div class="alt"><div class="marka">${LOGO}<b>Kulis<i>.</i></b></div><div class="hap">kulistr.com</div></div>
</div><script>
// metin kutuya sığana kadar küçült (en az 30px)
window.sigdir=()=>{const m=document.getElementById("m"),k=m.parentNode;let f=54;m.style.fontSize=f+"px";
while(f>30&&m.offsetHeight>k.clientHeight-46){f-=2;m.style.fontSize=f+"px"}};sigdir();
</script></body></html>`;
}

export async function kartlariUret(liste, kok) {
  const { chromium } = await import("playwright");
  const tarayici = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const sayfa = await tarayici.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  let n = 0;
  for (const p of liste) {
    await sayfa.setContent(kartHTML(p.t), { waitUntil: "load" });
    await sayfa.evaluate(async () => { await document.fonts.ready; window.sigdir(); });
    const yol = path.join(kok, p.s, "kart.jpg");
    fs.mkdirSync(path.dirname(yol), { recursive: true });
    fs.writeFileSync(yol, await sayfa.screenshot({ type: "jpeg", quality: 82 }));
    n++;
  }
  await tarayici.close();
  return n;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [, , listeYolu, kok] = process.argv;
  const n = await kartlariUret(JSON.parse(fs.readFileSync(listeYolu, "utf8")), kok || "itiraf");
  console.log(`Kart üretildi: ${n}`);
}
