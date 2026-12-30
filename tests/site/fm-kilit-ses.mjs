// Kulis FM telefon kilitlenince de çalsın (30 Aralık 2026). iPhone "ambient" oturumdaki sesi ekran kilitlenince keser, "playback" olanı çalmaya devam eder.
// Mesaj sesi, sesli mesaj, mikrofon ve arama oturumu "ambient"a çeviriyordu; radyo çalarken artık "playback" kalır. Burada navigator.audioSession sahtedir,
// gerçek iPhone denemesi: tests/ios/ses.swift testRadyo.
// Elle: HEDEF_URL=http://localhost:8765/ CHROME=/usr/bin/google-chrome node tests/site/fm-kilit-ses.mjs
import { chromium } from "playwright";
const SITE = process.env.HEDEF_URL || "https://kulistr.com/beta/", kaynak = new URL(SITE).origin, sonuc = [];
const b = await chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ["--autoplay-policy=no-user-gesture-required"] });
const k = (ad, ok, not = "") => { sonuc.push(!!ok); console.log(`${ok ? "✅" : "❌"} ${ad}${ok ? "" : " — " + JSON.stringify(not)}`); };
const uyku = n => new Promise(r => setTimeout(r, n));
const wav = (() => { const n = 8000 * 120, v = Buffer.alloc(44 + n * 2); v.write("RIFF", 0); v.writeUInt32LE(36 + n * 2, 4); v.write("WAVEfmt ", 8); v.writeUInt32LE(16, 16); v.writeUInt16LE(1, 20); v.writeUInt16LE(1, 22); v.writeUInt32LE(8000, 24); v.writeUInt32LE(16000, 28); v.writeUInt16LE(2, 32); v.writeUInt16LE(16, 34); v.write("data", 36); v.writeUInt32LE(n * 2, 40); return v })();
for (const [ad, vp] of [["iphone", { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1" }], ["bilgisayar", { viewport: { width: 1366, height: 800 } }]]) {
  const ctx = await b.newContext({ ...vp, locale: "tr-TR", serviceWorkers: "block" });
  await ctx.route("**/*", r => { const u = r.request().url(); if (/kulis-db/.test(u)) return r.fulfill({ status: 200, contentType: "text/javascript", body: "" }); if (/radyo\.kulistr\.online\/kulis/.test(u)) return r.fulfill({ status: 200, contentType: "audio/wav", body: wav }); return u.startsWith(kaynak) || /^(data|blob):/.test(u) ? r.continue() : r.abort(); });
  if (ad === "iphone") await ctx.addInitScript(() => { let t = "auto"; Object.defineProperty(navigator, "audioSession", { configurable: true, value: { get type() { return t }, set type(x) { t = x } } }) });
  const p = await ctx.newPage(), hata = []; p.on("pageerror", e => { const t = String(e.stack || e); if (!/dynamically imported/.test(t)) hata.push(t.slice(0, 250)); });
  await p.goto(SITE + "?_=" + Date.now(), { waitUntil: "load" }); await p.waitForFunction(() => typeof fmCal === "function" && typeof kytBasla === "function");
  const tip = () => p.evaluate(() => navigator.audioSession ? navigator.audioSession.type : "yok"), ist = x => ad === "iphone" ? x : "yok";
  const denk = async (yazi, x) => { const t = await tip(); k(`${ad}: ${yazi}`, t === ist(x), t) };
  const caliyor = () => p.waitForFunction(() => FM.caliyor, null, { timeout: 10000 }).then(() => true, () => false);
  await p.evaluate(() => { R.fm = "kendi"; sesCtx() }); await denk("radyo yokken mesaj sesi sessiz anahtarına uyar", "ambient");
  await p.evaluate(() => fmCal()); k(`${ad}: radyo çalıyor`, await caliyor()); await denk("radyo çalarken kilitte susmayan oturum", "playback");
  await p.evaluate(() => { SES_CTX = null; sesCtx() }); await denk("çalarken ekrana dokununca (mesaj sesi hazırlanınca) bozulmuyor", "playback");
  await p.evaluate(() => sesOturumuArama(true)); await denk("aramada mikrofon oturumu", "auto");
  await p.evaluate(() => sesOturumuArama(false)); await denk("arama bitince radyo hâlâ çalıyorsa geri dönüyor", "playback");
  await p.evaluate(() => sesKapat()); await denk("sesli mesaj kapanınca bozulmuyor", "playback");
  await p.evaluate(() => fmDurdur()); await denk("Durdur'dan sonra eski hâli", "ambient");
  await p.evaluate(() => { SES.a = null; fmCal() }); await caliyor(); await p.evaluate(() => sesHazirla()); await denk("radyo çalarken sesli mesaj açılınca", "playback"); k(`${ad}: sesli mesajda radyo susuyor`, await p.evaluate(() => !FM.caliyor && SES.fm === 1));
  await p.evaluate(() => sesKapat()); k(`${ad}: sesli mesaj bitince radyo geri geliyor`, await caliyor()); await denk("geri gelen radyo", "playback");
  await p.evaluate(() => { window.IZ = []; Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: async () => { IZ.push(navigator.audioSession ? navigator.audioSession.type : "yok"); throw new DOMException("x", "NotAllowedError") } } }); const c = { u: Object.keys(U)[0], id: "s1", status: "open", msgs: [] }; return kytBasla(c, true) });
  k(`${ad}: radyo çalarken ses kaydı: mikrofon doğru oturumda isteniyor`, await p.evaluate(x => IZ.length > 0 && IZ.every(t => t === x), ist("auto")), await p.evaluate(() => IZ));
  await p.evaluate(() => { if (!FM.caliyor && !FM.yukleniyor) fmCal() }); await caliyor(); await p.evaluate(() => FM.ses.pause()); await uyku(300); await denk("telefon radyoyu duraklatınca eski hâli", "ambient");
  k(`${ad}: sayfa hatası yok`, !hata.length, hata); await ctx.close();
}
// Android uygulaması: radyonun durumu telefona doğru söyleniyor mu (KulisEkran sahte). Eski sürümde köprü yok, hiçbir şey bozulmamalı.
for (const yeni of [true, false]) {
  const ad = yeni ? "android" : "eski android", ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: "tr-TR", serviceWorkers: "block" });
  await ctx.route("**/*", r => { const u = r.request().url(); if (/kulis-db/.test(u)) return r.fulfill({ status: 200, contentType: "text/javascript", body: "" }); if (/radyo\.kulistr\.online\/kulis/.test(u)) return r.fulfill({ status: 200, contentType: "audio/wav", body: wav }); return u.startsWith(kaynak) || /^(data|blob):/.test(u) ? r.continue() : r.abort(); });
  await ctx.addInitScript(y => { window.AN = []; window.KulisEkran = { arama: () => 1, koru: () => {} }; if (y) window.KulisEkran.radyo = (d, t) => AN.push([d, t]) }, yeni);
  const p = await ctx.newPage(), hata = []; p.on("pageerror", e => { const t = String(e.stack || e); if (!/dynamically imported/.test(t)) hata.push(t.slice(0, 250)); });
  await p.goto(SITE + "?_=" + Date.now(), { waitUntil: "load" }); await p.waitForFunction(() => typeof fmCal === "function" && typeof kulisRadyoKomut === "function");
  const an = () => p.evaluate(() => AN.map(x => x[0]).join()), sifir = () => p.evaluate(() => { AN.length = 0 }), cal = () => p.waitForFunction(() => FM.caliyor, null, { timeout: 10000 }).then(() => true, () => false);
  const ist = async (yazi, x) => { await uyku(300); const v = await an(); k(`${ad}: ${yazi}`, v === (yeni ? x : ""), v); await sifir() };
  await ist("sayfa açılınca eskiden kalan bildirim kaldırılıyor", "0");
  await p.evaluate(() => { R.fm = "kendi"; fmCal() }); k(`${ad}: çalıyor`, await cal()); k(`${ad}: bildirim yazısı dolu`, !yeni || await p.evaluate(() => AN[0][1].length > 3)); await ist("Oynat'ta bir kez 'çalıyor'", "2");
  await p.evaluate(() => kulisRadyoKomut("dur")); k(`${ad}: kilit ekranından durdurunca susuyor`, await p.evaluate(() => !FM.caliyor && !FM.ses.getAttribute("src"))); await ist("kilit ekranında 'duraklatıldı' kalıyor", "1");
  await p.evaluate(() => kulisRadyoKomut("cal")); k(`${ad}: kilit ekranından yeniden çalıyor`, await cal()); await ist("yeniden 'çalıyor'", "2");
  await p.evaluate(() => FM.ses.pause()); await ist("telefon araya girince 'duraklatıldı'", "1"); await p.evaluate(() => FM.ses.play()); await cal(); await ist("kendiliğinden sürünce 'çalıyor'", "2");
  await p.evaluate(() => fmDurdur()); await ist("Durdur'da bildirim kalkıyor", "0");
  await p.evaluate(() => fmCal()); await cal(); await sifir(); await p.evaluate(() => fmAyarGeldi("")); await ist("yönetici yayını kapatınca bildirim kalkıyor", "0");
  k(`${ad}: sayfa hatası yok`, !hata.length, hata); await ctx.close();
}
await b.close(); const kotu = sonuc.filter(x => !x).length; console.log(kotu ? `${kotu} sorun` : `Hepsi temiz (${sonuc.length})`); process.exit(kotu ? 1 : 0);
