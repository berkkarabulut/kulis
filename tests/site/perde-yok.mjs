// Testlerde yılbaşı perdesi (1-3 Ocak 2027, src/js/i1-yeni-yil.js) ve doğum günü ekranı (src/js/i2-dogum-gunu.js) sayfayı örtmesin: her yeni pencere ikisini de izlemiş sayılır.
// 20 kadar testteki sahte üye 1 Ocak doğumlu; o gün doğum günü ekranı hepsinde açılıyordu. Siteye konmaz, sadece test koşarken yüklenir:
//   node --import ./perde-yok.mjs TEST.mjs   (beta.yml ve bozmama.yml böyle koşar)
// 1 Ocak 2027'de geri-kaydir ve itiraf-uyari tam gece yarısından sonra kırmızı yandı. Perdenin kendisini deneyen testlere dokunmaz.
import pw from "playwright";
const ad = String(process.argv[1] || "").split("/").pop().replace(/^_/, "");
if (!["yeni-yil.mjs", "dogum-gunu.mjs", "sehir-kart.mjs"].includes(ad)) {
  const izle = () => { try { const k = "kulis_hk_gor", l = JSON.parse(localStorage.getItem(k) || "[]"), y = new Date().getFullYear(), e = ["yy-2027", "dg-" + y, "dg-" + (y + 1)].filter(x => !l.includes(x)); if (e.length) localStorage.setItem(k, JSON.stringify([...l, ...e])); } catch (e) {} };
  for (const t of [pw.chromium, pw.webkit, pw.firefox]) {
    const ac = t.launch.bind(t);
    t.launch = async (...a) => { const b = await ac(...a), yeni = b.newContext.bind(b); b.newContext = async (...x) => { const c = await yeni(...x); await c.addInitScript(izle); return c; }; return b; };
  }
}
