// Yasal metinlerin tek kaynağı: build/yasal-metinler.json
// Çalıştır: node build/yasal.mjs
// Üretir: kök ve beta/ altındaki kosullar.html, gizlilik.html, kurallar.html ile src/js/gec/yasal.js içindeki LEGAL verisi.
// Metni değiştirince "surum"u DEĞİŞTİRME (28 Aralık 2026, Berk): değişiklikler birikir, "surum" sadece pazar günü yükselir, üye haftada en fazla bir kez onaylar.
// "surum" yükselince uygulama güncel sürüm için yeniden onay ister. Ara değişiklikte belgenin kendi "guncelleme"sini yaz, eski metni yasal-eski/ altına koy.
import { readFileSync, writeFileSync } from "node:fs";

const L = JSON.parse(readFileSync("build/yasal-metinler.json", "utf8"));
const MAIL = "info@kulistr.com";
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");
const NAV = [["kosullar.html", "Kullanım Koşulları"], ["gizlilik.html", "KVKK ve gizlilik"], ["kurallar.html", "Topluluk Kuralları"], ["acik-riza.html", "Açık rıza"], ["cerez-politikasi.html", "Çerezler"], ["kvkk-basvuru.html", "KVKK başvurusu"]];
// Bölüm ayrıca {once, liste: [...], sonra} olabilir; once ve sonra tek metin ya da metin dizisi. Belgenin kendi "guncelleme"si varsa sayfada o yazar.
// Metin içinde [yazı](dosya.html) bağlantı olur. Bölüm düz metin ya da {once, tablo: [başlıklar, ...satırlar], sonra} olabilir.
const met = s => esc(s).replace(/\[([^\]]+)\]\(([a-z0-9\-/]+\.html)\)/g, (m, a, f) => `<a href="/${f}">${a}</a>`);
const tablo = r => `<table><thead><tr>${r[0].map(h => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${r.slice(1).map(x => `<tr>${x.map((c, i) => `<td data-b="${esc(r[0][i])}">${met(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
const par = t => [].concat(t || []).map(x => `<p>${met(x)}</p>`).join("");
const govde = t => typeof t === "string" ? par(t) : `${par(t.once)}${t.tablo ? tablo(t.tablo) : ""}${t.liste ? `<ul>${t.liste.map(x => `<li>${met(x)}</li>`).join("")}</ul>` : ""}${par(t.sonra)}`;

for (const d of L.docs) {
  const nav = NAV.map(([f, t]) => `<a href="${f}"${f === d.file ? ' aria-current="page"' : ""}>${t}</a>`).join("");
  const html = `<!DOCTYPE html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(d.title)} | Kulis</title><meta name="description" content="Kulis: İtiraf &amp; Sohbet ${esc(d.title)}">
<link rel="icon" type="image/png" href="icons/favicon-32.png"><meta name="theme-color" content="#0B1220">
<style>
body{margin:0;background:#0B1220;color:#EEF3FF;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;line-height:1.6}
main{max-width:680px;margin:0 auto;padding:28px 22px 70px}
.logo{font-family:Georgia,serif;font-style:italic;font-size:30px;text-decoration:none;color:#F4ECE4}.logo b{color:#FF8A65;font-style:normal}
nav{display:flex;flex-wrap:wrap;gap:8px;margin:18px 0 26px}nav a{padding:6px 14px;border-radius:99px;border:1px solid rgba(238,243,255,.14);color:rgba(238,243,255,.7);text-decoration:none;font-size:14px}
nav a[aria-current]{background:#EEF3FF;color:#0B1220}
h1{font-family:Georgia,serif;font-weight:400;font-size:34px;line-height:1.15;margin:0}
.meta{color:rgba(238,243,255,.55);font-size:14px;margin:6px 0 10px}
h2{font-size:17px;margin:26px 0 6px}p{color:rgba(238,243,255,.86);margin:0}p+p{margin-top:10px}ul{margin:8px 0 10px;padding-left:20px;color:rgba(238,243,255,.86)}li{margin:5px 0}a{color:#7CC4FF}
.ozet{background:rgba(238,243,255,.06);border:1px solid rgba(238,243,255,.1);border-radius:16px;padding:4px 16px 14px;margin-top:16px}.ozet h2{margin-top:12px}
table{width:100%;border-collapse:collapse;margin:12px 0;font-size:14.5px;line-height:1.45}th,td{text-align:left;vertical-align:top;padding:9px 10px 9px 0;border-bottom:1px solid rgba(238,243,255,.14);overflow-wrap:anywhere}th{color:rgba(238,243,255,.6);font-size:13px}td{color:rgba(238,243,255,.86)}td:first-child{font-weight:600;color:#EEF3FF}
@media(max-width:560px){thead{display:none}table,tbody,tr,td{display:block}tr{padding:10px 0;border-bottom:1px solid rgba(238,243,255,.14)}td{border:0;padding:2px 0}td:not(:first-child)::before{content:attr(data-b) ": ";color:rgba(238,243,255,.55)}}
</style></head><body><main>
<a class="logo" href="./">Kulis<b>.</b></a>
<nav>${nav}</nav>
<h1>${esc(d.title)}</h1><p class="meta">Son güncelleme: ${esc(d.guncelleme || L.guncelleme)} <span style="white-space:nowrap">· Sürüm ${esc(L.surum)}</span></p>
${d.sections.map(([h, t]) => h === "Kısaca" ? `<div class="ozet"><h2>${esc(h)}</h2>${govde(t)}</div>` : `<h2>${esc(h)}</h2>${govde(t)}`).join("\n")}
<h2>İletişim</h2><p>${esc(L.sorumlu)}<br><a href="mailto:${MAIL}">${MAIL}</a></p>
</main></body></html>
`;
  writeFileSync(d.file, html);
  writeFileSync(`beta/${d.file}`, html);
}

// Uygulama içi metinler
const p = "src/js/gec/yasal.js", s = readFileSync(p, "utf8");
const i = s.indexOf("const LEGAL="), j = s.indexOf("\n", i);
if (i < 0 || j < 0) throw new Error("LEGAL satırı bulunamadı");
const veri = { surum: L.surum, guncelleme: L.guncelleme, sorumlu: L.sorumlu, docs: L.docs };
writeFileSync(p, s.slice(0, i) + "const LEGAL=" + JSON.stringify(veri) + ";" + s.slice(j));
const q = "src/js/16-yasal-metinler.js", t = readFileSync(q, "utf8");
if (!/const YASAL_SURUM="[^"]*";/.test(t)) throw new Error("YASAL_SURUM bulunamadı");
writeFileSync(q, t.replace(/const YASAL_SURUM="[^"]*";/, `const YASAL_SURUM="${L.surum}";`));
console.log(`Yasal metinler üretildi: sürüm ${L.surum}`);
