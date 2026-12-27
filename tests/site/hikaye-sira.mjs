// Hikâye sırası (27 Aralık 2026): Astrolog her zaman en başta, ekibin attığı "Kulis" hikâyesi varken de. Her çember kendi hikâyesini açar.
// HEDEF_URL=http://localhost:8765/ node hikaye-sira.mjs
import pw from "playwright";
const SITE = process.env.HEDEF_URL || "http://localhost:8765/", CHROME = process.env.CHROME, OUT = process.env.EKRAN_DIR || "/tmp/ekran";
const b = await pw.chromium.launch({ ...(CHROME ? { executablePath: CHROME } : {}), args: ["--no-sandbox"] });
const EKRAN_AL = !!process.env.EKRAN_AL; let kotu = 0; const kaydet = (ad, ok, ek) => { if (!ok) kotu++; console.log((ok ? "✅ " : "❌ ") + ad + (ok || ek === undefined ? "" : " → " + JSON.stringify(ek))) };
const adlar = p => p.evaluate(() => [...document.querySelectorAll("#hkSira .hk-c b")].map(x => x.textContent));
for (const [ad, w, h, mobil] of [["telefon", 390, 844, true], ["dar telefon", 320, 568, true], ["tablet", 820, 1180, true], ["bilgisayar", 1280, 800, false]]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: mobil, hasTouch: mobil, locale: "tr-TR", serviceWorkers: "block" });
  await c.addInitScript(() => { try { localStorage.setItem("kulis_remote", "0"); localStorage.setItem("kulis_cerez", "0") } catch (e) {} });
  const p = await c.newPage(), hata = []; p.on("pageerror", e => hata.push(String(e)));
  await p.goto(SITE); await p.waitForTimeout(1500);
  await p.evaluate(() => { state.me = { n: "deneme", c: COLORS[0], s: signOf(5, 12), g: "Kadın", age: "25-29", bio: "", b: { d: 12, m: 5, y: 1999 }, ad: "A", soyad: "B", email: "a@ornek.com", provider: "email" }; save(); document.querySelector("#onb").hidden = true; seedDemo(); state.tab = "akis"; render() });
  await p.waitForTimeout(700);
  let l = await adlar(p); kaydet(ad + ": Astrolog en başta", l[0] === "Astrolog" && l.length > 3, l);
  kaydet(ad + ": Astrolog bir tane", l.filter(x => x === "Astrolog").length === 1, l);
  kaydet(ad + ": ilk çember ekranda", await p.evaluate(() => { const r = document.querySelector(".as-hk").getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && document.querySelector("#hkSira").scrollLeft === 0 }));
  await p.screenshot({ path: `${OUT}/hikaye-${w}.png` });
  await p.evaluate(() => { HK_LISTE = [{ id: "t1", tur: "foto", url: "icons/icon-192.png", ts: Date.now(), bitis: Date.now() + 6e5 }]; hkSiraEkle() });
  // kalıcı videolar: sıra, dosyalar gerçekten var ve oynuyor (27 Aralık 2026 seti)
  kaydet(ad + ": kalıcı videoların sırası", l.join() === "Astrolog,İlk itiraf,Eşleşme,Perde,Oyunlar,Bildirim", l);
  l = await adlar(p); kaydet(ad + ": ekip hikâyesi varken de Astrolog başta, Kulis ikinci", l[0] === "Astrolog" && l[1] === "Kulis", l);
  for (let i = 1; i < l.length; i++) {
    await p.evaluate(i => document.querySelectorAll("#hkSira .hk-c")[i].click(), i); await p.waitForTimeout(150);
    const acilan = await p.evaluate(() => (document.querySelector("#hkAd") || {}).textContent); kaydet(`${ad}: "${l[i]}" kendi hikâyesini açıyor`, acilan === l[i], acilan);
    if (i > 1) { const sonuc = await p.waitForFunction(() => { const v = document.querySelector("#hkMed video"); return v && v.readyState >= 1 && v.duration > 10 && v.videoWidth === 1080 }, null, { timeout: 8000 }).then(() => true, () => false); kaydet(`${ad}: "${l[i]}" videosu yükleniyor`, sonuc);
      if (EKRAN_AL) { await p.evaluate(() => { const v = document.querySelector("#hkMed video"); v.currentTime = 1.2 }); await p.waitForTimeout(500); await p.screenshot({ path: `${OUT}/hikaye-${w}-${i}.png` }) } }
    await p.evaluate(() => hkKapat()); await p.waitForTimeout(100);
  }
  await p.evaluate(() => document.querySelector(".as-hk").click()); await p.waitForTimeout(900);
  kaydet(ad + ": Astrolog'a dokununca soru ekranı açılıyor", await p.evaluate(() => !document.querySelector("#hkV") && /Astrolo/i.test((document.querySelector(".sheet.open,#sheet") || document.body).innerText) && !!document.querySelector(".scrim.open")));
  await p.screenshot({ path: `${OUT}/hikaye-astrolog-${w}.png` });
  kaydet(ad + ": kod hatası yok", !hata.length, hata); await c.close();
}
await b.close(); console.log(kotu ? `❌ ${kotu} sorun` : "✅ Hepsi temiz"); process.exit(kotu ? 1 : 0);
