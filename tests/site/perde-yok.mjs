// Testlerde yılbaşı perdesi (1-3 Ocak 2027, src/js/i1-yeni-yil.js) ve doğum günü ekranı (src/js/i2-dogum-gunu.js) sayfayı örtmesin: her yeni pencere ikisini de izlemiş sayılır.
// 20 kadar testteki sahte üye 1 Ocak doğumlu; o gün doğum günü ekranı hepsinde açılıyordu. Siteye konmaz, sadece test koşarken yüklenir:
//   node --import ./perde-yok.mjs TEST.mjs   (beta.yml ve bozmama.yml böyle koşar)
// 1 Ocak 2027'de geri-kaydir ve itiraf-uyari tam gece yarısından sonra kırmızı yandı. Perdenin kendisini deneyen ve saatini kendi kuran testlere dokunmaz.
import pw from "playwright";
const ad = String(process.argv[1] || "").split("/").pop().replace(/^_/, "");
if (!["yeni-yil.mjs", "dogum-gunu.mjs", "sehir-kart.mjs", "kadin-koltuk.mjs"].includes(ad)) {
  // kayıt baştan yazılmaz, sadece okunurken eklenir: telefonda iz olsaydı "ilk açılış" sayan yerler (uyg-sayac) yanılırdı
  const izle = () => { try { const g = Storage.prototype.getItem, y = new Date().getFullYear(), ek = ["yy-2027", "dg-" + y, "dg-" + (y + 1)]; Storage.prototype.getItem = function (k) { const v = g.call(this, k); if (k !== "kulis_hk_gor") return v; try { return JSON.stringify([...new Set([...JSON.parse(v || "[]"), ...ek])]); } catch (e) { return v; } }; } catch (e) {} };
  for (const t of [pw.chromium, pw.webkit, pw.firefox]) {
    const ac = t.launch.bind(t);
    t.launch = async (...a) => { const b = await ac(...a), yeni = b.newContext.bind(b); b.newContext = async (...x) => { const c = await yeni(...x); await c.addInitScript(izle); return c; }; return b; };
  }
}
