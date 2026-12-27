// Meta Pikseli izne bağlı mı (27 Aralık 2026). Yerel derleme kulistr.com adıyla açılır, Meta'ya ve Google'a giden istekler tutulup sayılır.
// Kullanım: HEDEF_URL=http://localhost:8765/ CHROME=/usr/bin/google-chrome node piksel-izin.mjs
import { chromium } from "playwright";
const Y = process.env.HEDEF_URL || "http://localhost:8765/", S = "https://kulistr.com/", RESIM = process.env.RESIM;
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
let kotu = 0; const ok = (ad, v, ek) => { if (!v) kotu++; console.log(`${v ? "✅" : "❌"} ${ad}${v || ek === undefined ? "" : " — " + JSON.stringify(ek)}`); };
async function ac({ ls = {}, cerez = [], w = 390, h = 844, once = "", yol = "" } = {}) {
  const c = await b.newContext({ viewport: { width: w, height: h }, serviceWorkers: "block", locale: "tr-TR" }), say = { fb: 0, ga: 0 };
  await c.route("**/*", async r => {
    const u = r.request().url();
    if (/facebook\.(net|com)/.test(u)) { say.fb++; return r.fulfill({ status: 200, contentType: "text/javascript", body: "window.__fb=1" }); }
    if (/googletagmanager|google-analytics/.test(u)) { say.ga++; return r.fulfill({ status: 200, contentType: "text/javascript", body: "" }); }
    if (!u.startsWith(S)) return r.abort();
    try { const y = await fetch(Y + u.slice(S.length)); return r.fulfill({ status: y.status, contentType: y.headers.get("content-type") || "text/plain", body: Buffer.from(await y.arrayBuffer()) }); } catch (e) { return r.abort(); }
  });
  if (cerez.length) await c.addCookies(cerez.map(name => ({ name, value: "fb.1.1.1", domain: ".kulistr.com", path: "/" })));
  await c.addInitScript(([l, o]) => { if (sessionStorage.getItem("_k")) return; sessionStorage.setItem("_k", "1"); for (const k in l) localStorage.setItem(k, l[k]); if (o) (0, eval)(o); }, [ls, once]);
  const p = await c.newPage(), hata = []; p.on("pageerror", e => { if (!/dynamically imported|firebase|gstatic/i.test(e.message)) hata.push(e.message); });
  await p.goto(S + yol); await p.waitForTimeout(2500);
  return { c, p, say, hata, kb: () => p.locator("#ckb").count(), izin: () => p.evaluate(() => [localStorage.getItem("arcana_consent"), localStorage.getItem("kulis_izin_px")]), fbq: () => p.evaluate(() => !!window.fbq),
    ck: async () => (await c.cookies()).map(x => x.name).filter(x => /^_fb/.test(x)) };
}
// pencere giriş kapısının altında gizlenebilir: ayar bağlantısıyla (zorla) açıp gerçek tıklamayla dene
const goster = x => x.p.evaluate(() => { document.querySelector("#onb").hidden = true; document.documentElement.classList.remove("onb-acik"); document.querySelectorAll("#msfDuvar").forEach(e => e.remove()); showConsent(true); });
{ const x = await ac({ cerez: ["_fbp"] }); await x.p.waitForTimeout(4000);
  ok("yeni ziyaretçi: izin vermeden Meta'ya da Google'a da istek yok", !x.say.fb && !x.say.ga && !(await x.fbq()), x.say); ok("eski _fbp çerezi siliniyor", !(await x.ck()).length, await x.ck()); ok("pencere çıkıyor", await x.kb() === 1);
  ok("iki seçenek de baştan kapalı", await x.p.evaluate(() => !document.querySelector("#ckGa").checked && !document.querySelector("#ckPx").checked));
  await goster(x); await x.p.click("#ckNo"); await x.p.waitForTimeout(4000);
  ok("Şimdilik hayır: ikisi de no, istek yok", (await x.izin()).join() === "no,no" && !x.say.fb && !x.say.ga, [await x.izin(), x.say]);
  await x.p.evaluate(() => { track("kod_istendi"); track("kayit") }); await x.p.waitForTimeout(500); ok("hayır diyende giriş ve kayıt olayı gitmiyor, hata yok", !x.say.fb && !x.hata.length, x.hata);
  await x.p.reload(); await x.p.waitForTimeout(5500); ok("yenileyince tekrar sormuyor, yüklenmiyor", !(await x.kb()) && !x.say.fb); await x.c.close(); }
{ const x = await ac(); await goster(x); ok("buton yazısı", (await x.p.textContent("#ckYes")) === "Hepsini kabul et"); await x.p.click("#ckYes"); await x.p.waitForTimeout(5500);
  ok("Hepsini kabul et: ikisi de yükleniyor", (await x.izin()).join() === "yes,yes" && x.say.fb > 0 && x.say.ga > 0, [await x.izin(), x.say]);
  ok("PageView kuyrukta", await x.p.evaluate(() => fbq.queue.some(q => q[1] === "PageView"))); await x.p.evaluate(() => { track("kod_istendi"); track("kayit") });
  ok("izin verende Lead ve kayıt olayı gidiyor", await x.p.evaluate(() => fbq.queue.some(q => q[1] === "Lead") && fbq.queue.some(q => q[1] === "CompleteRegistration")));
  await x.c.addCookies([{ name: "_fbp", value: "1", domain: ".kulistr.com", path: "/" }]); await goster(x); ok("ayardan açınca seçili geliyor", await x.p.isChecked("#ckGa") && await x.p.isChecked("#ckPx"));
  await x.p.uncheck("#ckPx"); await x.p.click("#ckYes"); await x.p.waitForTimeout(3000); const n = x.say.fb; await x.p.waitForTimeout(5000);
  ok("reklam iznini geri alınca duruyor, çerezi siliniyor, istatistik kalıyor", (await x.izin()).join() === "yes,no" && !(await x.fbq()) && !(await x.ck()).length && x.say.fb === n, [await x.izin(), await x.ck()]); await x.c.close(); }
{ const x = await ac(); await goster(x); await x.p.check("#ckPx"); ok("tek seçimde yazı Seçtiğimi kaydet", (await x.p.textContent("#ckYes")) === "Seçtiğimi kaydet"); await x.p.click("#ckYes"); await x.p.waitForTimeout(5000); ok("sadece reklam seçilince sadece o yükleniyor", (await x.izin()).join() === "no,yes" && x.say.fb > 0 && !x.say.ga, x.say); await x.c.close(); }
{ const x = await ac({ ls: { arcana_consent: "yes" } }); await x.p.waitForTimeout(3500); ok("eskiden kabul eden: reklam ayrıca soruluyor, sorulana kadar yüklenmiyor", await x.kb() === 1 && !x.say.fb && await x.p.isChecked("#ckGa") && !(await x.p.isChecked("#ckPx"))); await x.c.close(); }
{ const x = await ac({ ls: { arcana_consent: "no" } }); await x.p.waitForTimeout(3500); ok("eskiden hayır diyen: tekrar sorulmuyor, piksel yok", !(await x.kb()) && !x.say.fb); await x.c.close(); }
for (const [w, h] of [[320, 568], [360, 740], [390, 844], [820, 1180], [1280, 800]]) for (const tema of ["acik", "koyu"]) {
  const x = await ac({ w, h, ls: { kulis_tema: tema } }); await goster(x); await x.p.waitForTimeout(500);
  const o = await x.p.evaluate(() => { const r = document.querySelector("#ckb").getBoundingClientRect(), b = [...document.querySelectorAll("#ckb .btn")].map(e => e.getBoundingClientRect()); return { ic: r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth, esit: Math.abs(b[0].width - b[1].width) < 2 && b[0].height === b[1].height, iki: b.some(r => r.height > 44), tas: [...document.querySelectorAll("#ckb .btn")].some(e => e.scrollWidth > e.clientWidth) }; });
  ok(`${w} ${tema}: pencere ekranda, butonlar eşit`, o.ic && o.esit && !o.tas, o); if (RESIM) await x.p.screenshot({ path: `${RESIM}/ck-${w}-${tema}.png` }); ok(`${w} ${tema}: hata yok`, !x.hata.length, x.hata); await x.c.close(); }
await b.close(); console.log(kotu ? `${kotu} sorun` : "hepsi geçti"); process.exit(kotu ? 1 : 0);
