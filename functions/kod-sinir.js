// Giriş kodu maillerinin site geneli sınırı (29 Aralık 2026).
// Eskiden üye olan da olmayan da aynı sayaçtaydı: biri uydurma adreslerle sayacı doldurunca kimse mail koduyla giremiyordu.
// Artık iki ayrı havuz var. Uydurma adresler sadece "yeni" havuzunu doldurur, üyelerin girişi açık kalır.
// Günlük mail hakkında da üyelere pay ayrılır (posta.js kotaKur: "uye" ve "yeni" havuzları).
const havuz = uyeMi => uyeMi ? { sayac: "tumU", saat: 120, kota: "uye" } : { sayac: "tum", saat: 100, kota: "yeni" };

// Sınır sayacında kullanılacak adres. IPv4 olduğu gibi; IPv6'da ilk 4 bölüm (/64: tek ev ya da tek hat).
function ipGrup(ip) {
  ip = String(ip || "").trim().toLowerCase().split("%")[0];
  if (!ip.includes(":")) return ip;
  const v4 = ip.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (v4) return v4[1];
  const [bas, son] = ip.split("::"), b = bas ? bas.split(":") : [];
  if (son !== undefined) { const s = son ? son.split(":") : []; while (b.length + s.length < 8) b.push("0"); b.push(...s); }
  return b.slice(0, 4).map(x => x.replace(/^0+(?=.)/, "")).join(":") + "::/64";
}
module.exports = { havuz, ipGrup };
