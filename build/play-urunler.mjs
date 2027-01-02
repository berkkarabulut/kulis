// Premium Silver, Premium Gold ve tek seferlik ürünleri Google Play'de açar (fiyatlar 2 Ocak 2027). Tekrar çalıştırılabilir: var olan ürüne dokunmaz.
// Çalıştırma: gh workflow run teshis.yml --ref DAL -f konu=../play-urunler
// Ön şart: Play Console > Kullanıcılar ve izinler'de github-deploy@kulis-1647d.iam.gserviceaccount.com hesabına mağaza varlığını yönetme izni.
import { GoogleAuth } from "google-auth-library";
const P = "com.kulistr.app", U = "https://androidpublisher.googleapis.com/androidpublisher/v3/applications/" + P;
const EU = "AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE NO CH IS".split(" ");
// [TR ₺, Avrupa €, İngiltere £, Amerika $, diğer $]
const ABO = { kulis_silver_haftalik: ["Premium Silver Haftalık", [49.90, 3.99, 3.49, 3.99, 1.99]], kulis_silver_aylik: ["Premium Silver Aylık", [129.90, 9.99, 8.99, 9.99, 4.99]], kulis_gold_haftalik: ["Premium Gold Haftalık", [59.90, 4.99, 4.49, 4.99, 2.49]], kulis_gold_aylik: ["Premium Gold Aylık", [159.90, 12.99, 10.99, 12.99, 6.49]] };
const FAYDA = { silver: ["Sınırsız mesaj", "Fotoğraf ve ses kaydı", "Uyumlu kişilerin hepsi", "Haftalık ve aylık burç"], gold: ["Silver'daki her şey", "Sesli ve görüntülü arama", "Sınırsız sohbet ve beğeni", "Seni beğenenleri gör"] };
const TEK = { kulis_one_cikar_1: ["1 öne çıkarma", "İtirafın 24 saat akışın en üstünde durur.", [38.90, 2.99, 2.49, 2.99, 1.49]], kulis_one_cikar_3: ["3 öne çıkarma", "Üç itirafını 24'er saat akışın en üstüne taşı.", [79.90, 6.99, 5.99, 6.99, 3.49]], kulis_super_begeni_5: ["5 süper beğeni", "Beğendiğin kişiye özel bildirim gider.", [79.90, 6.99, 5.99, 6.99, 3.49]], kulis_astro_1: ["1 astrolog sorusu", "Kulis Astroloğu'na bir soru sor.", [49.90, 3.99, 3.49, 3.99, 1.99]], kulis_astro_3: ["3 astrolog sorusu", "Kulis Astroloğu'na üç soru sor.", [119.90, 9.99, 8.99, 9.99, 4.99]] };
const tok = (await (await new GoogleAuth({ scopes: ["https://www.googleapis.com/auth/androidpublisher"] }).getClient()).getAccessToken()).token;
let eksik = 0;
async function api(m, y, v, sessiz) { const r = await fetch(U + y, { method: m, headers: { Authorization: "Bearer " + tok, "Content-Type": "application/json" }, body: v ? JSON.stringify(v) : undefined }), j = await r.json().catch(() => ({})); if (!r.ok && !sessiz) { eksik++; console.log("OLMADI", m, y, r.status, JSON.stringify(j.error && j.error.message).slice(0, 500)); } return r.ok ? j : null; }
const para = (v, c) => { const k = Math.round(v * 100); return { currencyCode: c, units: String(Math.floor(k / 100)), nanos: (k % 100) * 1e7 } }, yazi = p => `${p.units || 0}.${String(Math.round((p.nanos || 0) / 1e7)).padStart(2, "0")} ${p.currencyCode}`;
const CEV = {}; async function cevir(v, c) { const k = v + c; return CEV[k] || (CEV[k] = await api("POST", "/pricing:convertRegionPrices", { price: para(v, c) })); }
// Google "diğer ülkeler"i ve avro kullanmayan Avrupa ülkelerini kendi kuruyla, o ülkenin parasına çevirir
async function bolgeler(f) {
  const d = await cevir(f[4], "USD"), a = await cevir(f[1], "EUR"); if (!d || !a) return null; const s = {};
  for (const [u, x] of Object.entries(d.convertedRegionPrices)) s[u] = EU.includes(u) && a.convertedRegionPrices[u] ? a.convertedRegionPrices[u].price : x.price;
  for (const u of EU) if (s[u] && s[u].currencyCode === "EUR") s[u] = para(f[1], "EUR");
  if (s.TR) s.TR = para(f[0], s.TR.currencyCode === "TRY" ? "TRY" : s.TR.currencyCode); if (s.GB) s.GB = para(f[2], "GBP"); if (s.US) s.US = para(f[3], "USD");
  return { s, v: d.regionVersion.version, usd: d.convertedOtherRegionsPrice.usdPrice, eur: d.convertedOtherRegionsPrice.eurPrice };
}
const ozet = b => `TR ${yazi(b.s.TR)}, DE ${yazi(b.s.DE)}, GB ${yazi(b.s.GB)}, US ${yazi(b.s.US)}, diğer ${yazi(b.usd)}, ${Object.keys(b.s).length} ülke`;
if (!(await api("GET", "/subscriptions"))) process.exit(1);
for (const [id, [ad, f]] of Object.entries(ABO)) {
  const [, t, d] = id.split("_"); let s = await api("GET", "/subscriptions/" + id, null, true); console.log(id, s ? "var: " + (s.basePlans || []).map(b => b.basePlanId + " " + b.state) : "yok");
  if (!s) { const b = await bolgeler(f); if (!b) continue; console.log("  ", ozet(b));
    s = await api("POST", `/subscriptions?productId=${id}&regionsVersion.version=${encodeURIComponent(b.v)}`, { packageName: P, productId: id, listings: [{ languageCode: "tr-TR", title: ad, benefits: FAYDA[t], description: t === "gold" ? "Aramalar, sınırsız sohbet, seni beğenenler" : "Sınırsız mesaj, fotoğraf ve ses kaydı" }],
      basePlans: [{ basePlanId: d, autoRenewingBasePlanType: { billingPeriodDuration: d === "aylik" ? "P1M" : "P1W", gracePeriodDuration: d === "aylik" ? "P7D" : "P3D", resubscribeState: "RESUBSCRIBE_STATE_ACTIVE", prorationMode: "SUBSCRIPTION_PRORATION_MODE_CHARGE_ON_NEXT_BILLING_DATE" },
        regionalConfigs: Object.entries(b.s).map(([regionCode, price]) => ({ regionCode, newSubscriberAvailability: true, price })), otherRegionsConfig: { usdPrice: b.usd, eurPrice: b.eur, newSubscriberAvailability: true } }] }); }
  const bp = s && (s.basePlans || []).find(x => x.basePlanId === d); if (bp && bp.state !== "ACTIVE") { const r = await api("POST", `/subscriptions/${id}/basePlans/${d}:activate`, { packageName: P, productId: id, basePlanId: d }); console.log("   etkinleşti:", !!r); }
}
for (const [id, [ad, ac, f]] of Object.entries(TEK)) {
  let p = await api("GET", "/oneTimeProducts/" + id, null, true); console.log(id, p ? "var: " + (p.purchaseOptions || []).map(o => o.purchaseOptionId + " " + o.state) : "yok");
  if (!p) { const b = await bolgeler(f); if (!b) continue; console.log("  ", ozet(b));
    p = await api("PATCH", `/onetimeproducts/${id}?allowMissing=true&updateMask=listings,purchaseOptions&regionsVersion.version=${encodeURIComponent(b.v)}`, { packageName: P, productId: id, listings: [{ languageCode: "tr-TR", title: ad, description: ac }],
      purchaseOptions: [{ purchaseOptionId: "normal", buyOption: { legacyCompatible: true, multiQuantityEnabled: false }, regionalPricingAndAvailabilityConfigs: Object.entries(b.s).map(([regionCode, price]) => ({ regionCode, price, availability: "AVAILABLE" })), newRegionsConfig: { usdPrice: b.usd, eurPrice: b.eur, availability: "AVAILABLE" } }] }); }
  const o = p && (p.purchaseOptions || [])[0]; if (o && o.state !== "ACTIVE") { const r = await api("POST", `/oneTimeProducts/${id}/purchaseOptions:batchUpdateStates`, { requests: [{ activatePurchaseOptionRequest: { packageName: P, productId: id, purchaseOptionId: o.purchaseOptionId } }] }); console.log("   etkinleşti:", !!r); }
}
console.log(eksik ? eksik + " iş olmadı" : "Hepsi tamam"); process.exit(eksik ? 1 : 0);
