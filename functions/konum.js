"use strict";
// Şehir/ülke sayacının kuralı (27 Aralık 2026). Test: tests/sunucu/konum.cjs
// IP'den bulunan yer tek başına güvenilmez: VPN açan üye yurt dışı görünür, adres listesi de yanılır.
// Cihazın saati Türkiye'ye ayarlıysa yurt dışı sayılmaz, ayrı satıra yazılır. IP de saat dilimi de saklanmaz.
const YD = "Yurt dışı", VPN = "VPN ya da yanlış konum";
const BOT = /(?<!cu)bot\b|crawl|spider|slurp|facebookexternalhit|meta-external|headless|lighthouse|pagespeed|preview|python|curl|wget|node-fetch|axios|okhttp\/|go-http/i;
const botMu = ua => !ua || BOT.test(String(ua));
let AD = null;
const ulkeAdi = kod => {
  if (!/^[A-Z]{2}$/.test(String(kod || ""))) return "";
  try { AD = AD || new Intl.DisplayNames(["tr"], { type: "region", fallback: "none" }); return AD.of(kod) || kod; } catch (e) { return kod; }
};
// l: IP kaydı {country, region, city} · tr: cihazın saati Türkiye mi (1/0, eski sürümde yok) · iller: plaka sırasıyla il adları
function konumAdi(l, tr, iller) {
  if (!l || !l.country) return "Bilinmiyor";
  if (l.country === "TR") return iller[+l.region] || l.city || "Türkiye (il bilinmiyor)";
  if (tr === 1) return VPN;
  const u = tr === 0 ? ulkeAdi(l.country) : "";
  return u ? `${YD}: ${u}` : YD;
}
// Kayıt olan yabancı cihazlar: seçilen dönemde bir kez bile Türkiye'den girdiyse yurt dışı sayılmaz.
// yerler: {cihaz: Set(yer)} · kayit: kaydı biten cihazlar
function yurtdisiKayit(yerler, kayit) {
  const o = {};
  for (const c of kayit || []) {
    const y = [...(yerler[c] || [])];
    if (!y.length || !y.every(a => a.startsWith(YD + ": "))) continue;
    const u = y[0].slice(YD.length + 2); o[u] = (o[u] || 0) + 1;
  }
  return o;
}
module.exports = { konumAdi, botMu, yurtdisiKayit, YD, VPN };
