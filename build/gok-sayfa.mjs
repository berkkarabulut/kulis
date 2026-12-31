// "Doğduğun gecenin göğü" paylaşma sayfasının çizim kodunu siteden üretir: functions/gok-gorsel-kod.js
// src/js/gec/gok.js'te SAYFA işaretli bir yer, gok-veri.js ya da logo değişince çalıştır: node build/gok-sayfa.mjs. tests/site/gokyuzu-sahne.mjs eskiyeni yakalar.
import fs from "node:fs";
const rd = f => fs.readFileSync(new URL("../" + f, import.meta.url), "utf8");
export function uret() {
  const g = rd("src/js/gec/gok.js"), v = rd("src/js/gec/gok-veri.js"), h = rd("src/js/08-hikayede-paylas.js");
  const par = [...g.matchAll(/\/\*SAYFA\*\/([\s\S]*?)\/\*SAYFA-SON\*\//g)].map(m => m[1].trim());
  const veri = ["GOK_YILDIZ", "GOK_TAKIM"].map(a => v.match(new RegExp(`const ${a}="[^"]*";`))[0]);
  const rr = h.match(/function rr\([\s\S]*?\n/)[0].trim(), logo = h.match(/function drawLogo\([\s\S]*?\n\}/)[0];
  if (par.length !== 6) throw new Error("SAYFA işareti sayısı 6 olmalı: " + par.length);
  const kod = [...veri, rr, logo, ...par].join("\n");
  return `// ELLE DEĞİŞTİRME: node build/gok-sayfa.mjs üretir (src/js/gec/gok.js, gok-veri.js, 08-hikayede-paylas.js).\nmodule.exports = ${JSON.stringify(kod)};\n`;
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop())) { fs.writeFileSync(new URL("../functions/gok-gorsel-kod.js", import.meta.url), uret()); console.log("functions/gok-gorsel-kod.js yazıldı") }
