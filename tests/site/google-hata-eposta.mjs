// Kullanım: derlenmiş site 127.0.0.1:8765 adresinde açıkken  node google-hata-eposta.mjs
// Uygulamada Google girişi patlayınca e-posta kod ekranına geçiyor mu? (yerel derleme üzerinde)
import { chromium } from "playwright";
const durumlar = [
  { ad: "uygulama + No credentials", cap: true, kod: "auth/internal-error", mesaj: "No credentials available", bekle: "eposta" },
  { ad: "uygulama + 10 DEVELOPER_ERROR", cap: true, kod: undefined, mesaj: "10: ", bekle: "eposta" },
  { ad: "uygulama + kapandı (sessiz hata da böyle gelir)", cap: true, kod: "auth/popup-closed-by-user", mesaj: "iptal", bekle: "eposta2" },
  { ad: "iPhone uygulaması 1.2 ve öncesi (Google parçası yok)", cap: true, ios: true, kod: "kulis/ios-google-yok", mesaj: "yok", bekle: "eposta3" },
  { ad: "web + iptal", cap: false, kod: "auth/popup-closed-by-user", mesaj: "iptal", bekle: "sessiz" },
  { ad: "uygulama + izin ekranında vazgeçti", cap: true, kod: "auth/user-cancelled", mesaj: "iptal", bekle: "eposta2" },
  { ad: "uygulama + internet yok", cap: true, kod: "auth/network-request-failed", mesaj: "net", bekle: "toast" },
  { ad: "web tarayıcı + hata", cap: false, kod: "auth/internal-error", mesaj: "x", bekle: "toast" },
];
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
let hata = 0;
for (const d of durumlar) {
  for (const vp of [{ width: 360, height: 640 }, { width: 412, height: 915 }]) {
    const ctx = await b.newContext({ viewport: vp, isMobile: true, hasTouch: true, userAgent: "Mozilla/5.0 (Linux; Android 10; GM 9 Go) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36" });
    const p = await ctx.newPage();
    // dışarı çıkan istekleri kes (Firebase vs.), sadece yerel derleme
    await p.route(u => !/127\.0\.0\.1/.test(u.toString()), r => r.abort());
    if (d.cap) await p.addInitScript(ios => { window.Capacitor = { isNativePlatform: () => true, getPlatform: () => ios ? "ios" : "android", Plugins: { FirebaseAuthentication: {} } }; }, !!d.ios);
    await p.goto("http://127.0.0.1:8765/" + (d.cap ? "?src=cap" : ""), { waitUntil: "domcontentloaded" });
    await p.waitForTimeout(2500);
    const r = await p.evaluate(async (d) => {
      const t = []; const o = new MutationObserver(() => document.querySelectorAll(".toast,#toast,[class*=toast]").forEach(x => { const s = (x.textContent || "").trim(); if (s && !t.includes(s)) t.push(s) })); o.observe(document.body, { subtree: true, childList: true, characterData: true });
      window.KDB = window.KDB || {}; window.KDB.google = () => Promise.reject(Object.assign(new Error(d.mesaj), d.kod ? { code: d.kod } : {}));
      if (typeof startOnb === "function") startOnb();
      const onb = document.querySelector("#onb"); if (onb) onb.hidden = false;
      if (typeof ob !== "undefined") { ob.provider = null; ob.step = 0; drawOnb(); }
      const g = document.querySelector('#onb [data-prov="google"]'); if (!g) return { yok: "google butonu yok", cap: typeof IS_CAP !== "undefined" && IS_CAP };
      g.click(); await new Promise(r => setTimeout(r, 800));
      const onbT = document.querySelector("#onb").innerText;
      return { cap: IS_CAP, prov: ob.provider, eposta: /E-posta adresin/.test(onbT), kutu: !!document.querySelector("#kim"), toast: t };
    }, d);
    let ok;
    if (r.yok) ok = false;
    else if (d.bekle === "eposta") ok = r.prov === "eposta" && r.eposta && r.kutu && r.toast.some(s => /E-postanı yaz/.test(s));
    else if (d.bekle === "eposta2") ok = r.prov === "eposta" && r.eposta && r.kutu && r.toast.some(s => /olmadıysa e-postanı yaz/.test(s));
    else if (d.bekle === "eposta3") ok = r.prov === "eposta" && r.eposta && r.kutu && r.toast.some(s => /Gmail adresini yaz/.test(s));
    else if (d.bekle === "sessiz") ok = r.prov !== "eposta" && !r.toast.some(s => /Google/.test(s));
    else ok = r.prov !== "eposta" && r.toast.some(s => /Google ile giriş olmadı/.test(s));
    if (!ok) hata++;
    console.log(ok ? "✅" : "❌", d.ad, vp.width + "px", JSON.stringify(r));
    if (d.bekle === "eposta" && vp.width === 360) await p.screenshot({ path: `/tmp/ekran-${d.ad.replace(/\W+/g, "_")}.png` });
    await ctx.close();
  }
}
await b.close();
console.log(hata ? `❌ ${hata} hata` : "✅ hepsi geçti");
process.exit(hata ? 1 : 0);
