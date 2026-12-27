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
// Şehir listesi: her cihaz dönemde TEK yere yazılır. Türkiye'den bir kez bile girdiyse kendi ili; yoksa ülke; yoksa VPN satırı.
// Ülkesi yazılmamış eski "Yurt dışı" kaydı (27 Aralık 2026'dan önce testler ve botlar da yazılıyordu) sadece cihaz
// sayfayı açmaktan öte bir şey yaptıysa sayılır (hareketli). Kayıtlar silinmez, sadece sayılmaz.
function sehirTopla(yerler, hareketli) {
  const o = {};
  for (const [c, s] of Object.entries(yerler)) {
    const y = [...s], ad = y.find(a => a !== YD && a !== VPN && a !== "Bilinmiyor" && !a.startsWith(YD + ": "))
      || y.find(a => a.startsWith(YD + ": ")) || y.find(a => a === VPN) || (y.includes(YD) ? (hareketli.has(c) ? YD : "") : y[0]);
    if (ad) o[ad] = (o[ad] || 0) + 1;
  }
  return o;
}
const SADECE_ACTI = new Set(["sehir", "misafir", "duvar"]); // bunlar tek başına insan olduğunu göstermez
module.exports = { sehirTopla, SADECE_ACTI, konumAdi, botMu, yurtdisiKayit, YD, VPN };
