// Şehir/ülke sayacı kuralı. Kullanım: node tests/sunucu/konum.cjs (emülatör gerekmez)
const { sehirTopla, konumAdi, botMu, yurtdisiKayit } = require("../../functions/konum.js");
let kotu = 0; const k = (ad, a, b) => { const ok = JSON.stringify(a) === JSON.stringify(b); console.log((ok ? "✅ " : "❌ ") + ad + (ok ? "" : ` — ${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`)); if (!ok) kotu++; };
const I = []; I[35] = "İzmir";
k("Türkiye adresi il olur", konumAdi({ country: "TR", region: "35" }, 1, I), "İzmir");
k("Türkiye adresi, saat yabancı: yine il", konumAdi({ country: "TR", region: "35" }, 0, I), "İzmir");
k("Türkiye, il yok", konumAdi({ country: "TR", region: "", city: "" }, 1, I), "Türkiye (il bilinmiyor)");
k("Yabancı adres, yabancı saat: ülke adı", konumAdi({ country: "DE" }, 0, I), "Yurt dışı: Almanya");
k("Yabancı adres, Türkiye saati: yurt dışı değil", konumAdi({ country: "DE" }, 1, I), "VPN ya da yanlış konum");
k("Eski sürüm (saat yok): ülkesiz", konumAdi({ country: "DE" }, undefined, I), "Yurt dışı");
k("Bozuk ülke kodu", konumAdi({ country: "?" }, 0, I), "Yurt dışı");
k("Adres bulunamadı", konumAdi(null, 0, I), "Bilinmiyor");
for (const u of ["Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)", "facebookexternalhit/1.1", "Mozilla/5.0 HeadlessChrome/120", "meta-externalagent/1.1", "curl/8", ""]) k("Bot: " + (u.slice(0, 40) || "boş"), botMu(u), true);
for (const u of ["Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 360.0", "Mozilla/5.0 (Linux; Android 14; SM-A546E; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0 Mobile Safari/537.36 kulis-app", "Mozilla/5.0 (Linux; Android 12; CUBOT P50) AppleWebKit/537.36 Chrome/131 Mobile Safari/537.36", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36 OPR/115"]) k("İnsan: " + u.slice(13, 60), botMu(u), false);
k("Yurt dışı kayıt: Türkiye'ye de uğrayan, VPN'li ve ülkesiz sayılmaz", yurtdisiKayit({ a: new Set(["Yurt dışı: Almanya"]), b: new Set(["Yurt dışı: Almanya", "Ankara"]), c: new Set(["VPN ya da yanlış konum"]), d: new Set(["Yurt dışı"]), e: new Set(["Yurt dışı: Fransa"]) }, ["a", "b", "c", "d"]), { Almanya: 1 });
k("Şehir listesi: tek yer, eski sahte kayıt düşer", sehirTopla({ a: new Set(["Yurt dışı", "Ankara"]), b: new Set(["Yurt dışı"]), c: new Set(["Yurt dışı"]), d: new Set(["Yurt dışı: Almanya", "Yurt dışı"]), e: new Set(["VPN ya da yanlış konum"]), f: new Set(["Yurt dışı: Almanya", "İzmir", "Ankara"]), g: new Set(["Bilinmiyor"]) }, new Set(["a", "c"])), { Ankara: 1, "Yurt dışı": 1, "Yurt dışı: Almanya": 1, "VPN ya da yanlış konum": 1, "İzmir": 1, Bilinmiyor: 1 });
if (kotu) { console.log(kotu + " SORUN"); process.exit(1); } console.log("HEPSİ TEMİZ");
