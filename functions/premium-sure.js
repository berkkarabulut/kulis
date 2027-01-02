"use strict";
// Satın alma ile hediye/davet/görev günleri birbirini silmesin (2 Ocak 2027).
// users/{uid}/private/premium: until = Premium'un toplam bitişi, paketUntil = mağazadan alınan paketin bitişi.
// Hediye günleri paketin arkasına eklenir: until - paketUntil = duran hediye. Paket bitince hediye kaldığı yerden işler.
// Test: tests/sunucu/premium-sure.cjs
const magaza = p => /^kulis_/.test(String((p && p.productId) || ""));
// Satın almadan bağımsız, daha kullanılmamış süre (ms)
function kalanHediye(p, simdi) {
  if (!p || p.active !== true || !(p.until > simdi)) return 0;
  if (p.paketUntil > 0) return Math.max(0, p.until - Math.max(simdi, p.paketUntil));
  return magaza(p) ? 0 : p.until - simdi;
}
// Mağazanın cevabına göre yeni premium kaydı. s: { active, until, productId, tier, state, jeton }. null: kayda dokunma.
function magazadanSonra(p, s, simdi) {
  const hediye = kalanHediye(p, simdi);
  if (s.active) return { active: true, until: s.until + hediye, paketUntil: s.until, productId: s.productId, tier: s.tier, state: s.state, jeton: s.jeton };
  // biten eski bir satın alma, o sırada süren başka bir satın almayı kapatmaz
  if (p && p.active === true && p.paketUntil > simdi && p.jeton && p.jeton !== s.jeton) return null;
  if (hediye > 0) return { active: true, until: simdi + hediye, paketUntil: 0, productId: "hediye", tier: "tam", state: "HEDIYE", jeton: s.jeton };
  return { active: false, until: s.until, paketUntil: s.until, productId: s.productId, tier: s.tier, state: s.state, jeton: s.jeton };
}
module.exports = { kalanHediye, magazadanSonra };
