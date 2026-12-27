// bilgi/ klasörü: "ne nasıl çalışıyor" notları. Bağımlılık yok, bir saniye sürer.
//   node build/bilgi.mjs            harita, sunucu işleri ve panel ekranlarını koddan yeniden yazar, eskiyen notları söyler
//   node build/bilgi.mjs --kontrol  hiçbir şey yazmaz, eskiyen not varsa 1 ile çıkar
// Elle yazılan notlarda satır sonundaki "<!-- kod: dosya | metin -->" o bilginin kodda dayandığı yerdir. Metin dosyada artık yoksa not eskimiştir.
import { readFileSync as oku, writeFileSync as yaz, readdirSync as ls, existsSync, rmSync } from "node:fs";
const kok = new URL("../", import.meta.url), y = p => new URL(p, kok), al = p => oku(y(p), "utf8"), KONTROL = process.argv.includes("--kontrol");
const kisa = (t, n) => { t = t.replace(/\bBerk\b(?!em)/g, "site sahibi").replace(/[=*]{2,}/g, " ").replace(/\s+/g, " ").trim(); return t.length > n ? t.slice(0, n - 1).replace(/\s\S*$/, "") + "…" : t };
const aciklama = s => { s = s.replace(/^\uFEFF?\s*/, ""); const m = /^\/\*([\s\S]*?)\*\//.exec(s); if (m && m[1].replace(/[=\s]/g, "").length > 25) return m[1];
  if (m) s = s.slice(m[0].length).trimStart(); const l = []; for (const x of s.split("\n")) { if (/^\s*\/\//.test(x)) l.push(x.replace(/^\s*\/\/\s?/, "")); else break } return (m ? m[1] + " " : "") + l.join(" ") };
const cikti = (f, t) => { if (!KONTROL) yaz(y("bilgi/" + f), t) }, UST = "<!-- Bu dosya koddan üretilir (node build/bilgi.mjs), elle değiştirme. -->\n\n";
// 1) dosya haritası
const bolum = (ad, k, uz) => `## ${ad}\n\n` + ls(y(k)).filter(f => uz.test(f)).sort().map(f => `- \`${k}/${f}\` ${kisa(aciklama(al(k + "/" + f)), 170)}`).join("\n") + "\n\n";
cikti("harita.md", UST + "# Hangi iş hangi dosyada\n\nBütününü okuma, kelimeyle ara: `grep -i \"perde\" bilgi/harita.md`. Dosyayı bulunca önce başındaki açıklamayı oku: `head -c 2500 DOSYA`.\n\n"
  + bolum("Site", "src/js", /\.js$/) + bolum("Yönetim paneli ve yasal metin (sonradan yüklenir)", "src/js/gec", /\.js$/) + bolum("Görünüm", "src/css", /\.css$/) + bolum("Sunucu", "functions", /\.js$/)
  + bolum("Site testleri", "tests/site", /\.mjs$/) + bolum("Sunucu testleri", "tests/sunucu", /\.cjs$/) + bolum("Sunucuyu sadece okuyan teşhisler", "build/teshis", /\.mjs$/));
// 2) sunucu işleri
const saat = c => { let m; if ((m = /^every (\d+) minutes$/.exec(c))) return m[1] === "60" ? "saatte bir" : m[1] + " dakikada bir"; m = /^(\d+) (\d+) (\S+) (\S+) (\S+)$/.exec(c); if (!m) return c;
  const s = m[2].padStart(2, "0") + ":" + m[1].padStart(2, "0"), G = ["pazar", "pazartesi", "salı", "çarşamba", "perşembe", "cuma", "cumartesi"]; return (m[5] !== "*" ? m[5].split(",").map(x => G[+x] || x).join(", ") : m[3] !== "*" ? `sadece ${m[3]}.${m[4]} tarihinde` : "her gün") + " " + s };
const TUR = [[/^onSchedule/, "s"], [/^onCall/, "Sitenin çağırdığı"], [/^onDocument/, "Veritabanında bir şey değişince kendiliğinden çalışan"], [/^onRequest/, "Dışarıdan açılan adresler"]], is = { s: [] };
for (const f of ls(y("functions")).filter(f => /\.js$/.test(f))) { const L = al("functions/" + f).split("\n"); L.forEach((l, i) => { const m = /^\s*(?:exports|ex)\.(\w+)\s*=\s*(\w+)\s*\(/.exec(l); if (!m) return;
  const n = []; for (let j = i - 1; j >= 0 && /^\s*(\/\/|\*|\/\*)/.test(L[j]); j--) n.unshift(L[j].replace(/^\s*[/*]+\s?/, "")); const t = TUR.find(([r]) => r.test(m[2])); if (!t) return;
  const z = t[1] === "s" ? /schedule:\s*"([^"]+)"/.exec(L.slice(i, i + 4).join(" ")) : null, a = kisa(n.join(" ").replace(/-{3,}/g, " "), t[1] === "s" ? 420 : 200);
  (is[t[1]] ||= []).push(`- **${m[1]}**${z ? " · " + saat(z[1]) : ""} (\`${f}:${i + 1}\`)${a ? " " + a : ""}`) }) }
const { s: zamanli, ...diger } = is; cikti("sunucu-isleri.md", UST + "# Sunucudaki işler\n\nSaatler Türkiye saatidir.\n\n## Saatli çalışanlar\n\n" + zamanli.join("\n") + "\n\n" + Object.entries(diger).map(([k, v]) => `## ${k}\n\n${v.join("\n")}\n`).join("\n"));
// 3) panel ekranları (V2'nin kendi başlık ve açıklamaları)
const v2 = al("src/js/gec/yonetim-v2.html"), ek = [...v2.matchAll(/^\s*(\w+):\['((?:[^'\\]|\\.)*)','<[^\n]*?>','((?:[^'\\]|\\.)*)'/gm)].map(m => `- **${m[2]}** (\`${m[1]}\`) ${m[3].replace(/\\'/g, "'")}`);
cikti("panel-ekranlari.md", UST + "# Yönetim panelindeki ekranlar (V2)\n\n" + ek.join("\n") + "\n");
// 4) eskiyen notlar
const eski = []; let say = 0; for (const f of ls(y("bilgi")).filter(f => /\.md$/.test(f) && f !== "ESKIYEN.md")) al("bilgi/" + f).split("\n").forEach((l, i) => { for (const m of l.matchAll(/<!-- kod: (\S+) \| (.+?) -->/g)) { say++; let v = ""; try { v = al(m[1]) } catch (e) {} if (!v.includes(m[2])) eski.push(`- \`bilgi/${f}:${i + 1}\` ${kisa(l.replace(/<!--.*?-->/g, ""), 140)} (kodda artık yok: \`${m[1]}\` içinde \`${m[2]}\`)`) } });
if (!KONTROL) { if (eski.length) yaz(y("bilgi/ESKIYEN.md"), "# Eskiyen notlar\n\nBunların dayandığı kod değişmiş. Koddan doğrula, notu ve işaretini düzelt.\n\n" + eski.join("\n") + "\n"); else if (existsSync(y("bilgi/ESKIYEN.md"))) rmSync(y("bilgi/ESKIYEN.md")) }
console.log(eski.length ? `${eski.length} not eskimiş:\n${eski.join("\n")}` : `Notlar güncel (${say} dayanak, ${zamanli.length} saatli iş, ${ek.length} panel ekranı).`); process.exit(KONTROL && eski.length ? 1 : 0);
