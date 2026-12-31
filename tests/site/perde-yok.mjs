// Testlerde yılbaşı perdesi (1-3 Ocak 2027, src/js/i1-yeni-yil.js) ekranı örtmesin: her yeni pencere perdeyi izlemiş sayılır. Siteye konmaz, sadece test koşarken yüklenir:
//   node --import ./perde-yok.mjs TEST.mjs   (beta.yml ve bozmama.yml böyle koşar)
// 1 Ocak 2027'de geri-kaydir ve itiraf-uyari tam gece yarısından sonra kırmızı yandı. Perdenin kendisini deneyen testlere dokunmaz.
import pw from "playwright";
const ad = String(process.argv[1] || "").split("/").pop().replace(/^_/, "");
if (!["yeni-yil.mjs", "dogum-gunu.mjs", "sehir-kart.mjs"].includes(ad)) {
  const izle = () => { try { const k = "kulis_hk_gor", l = JSON.parse(localStorage.getItem(k) || "[]"); if (!l.includes("yy-2027")) localStorage.setItem(k, JSON.stringify([...l, "yy-2027"])); } catch (e) {} };
  for (const t of [pw.chromium, pw.webkit, pw.firefox]) {
    const ac = t.launch.bind(t);
    t.launch = async (...a) => { const b = await ac(...a), yeni = b.newContext.bind(b); b.newContext = async (...x) => { const c = await yeni(...x); await c.addInitScript(izle); return c; }; return b; };
  }
}
