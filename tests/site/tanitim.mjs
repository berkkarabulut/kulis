// Instagram penceresi + puanlama testi (23 Aralık 2026). Demo kipi, sunucu gerekmez. 4 ekran boyutu, iki tema.
// Kullanım: (cd dist && python3 -m http.server 8765 &) ; CHROME=/usr/bin/google-chrome node tests/site/tanitim.mjs
import pw from "playwright";
import fs from "node:fs";
const { chromium, devices } = pw;
const SITE = process.env.SITE || "http://localhost:8765/", EKRAN = process.env.EKRAN_DIR || "/tmp/tanitim";
fs.mkdirSync(EKRAN, { recursive: true });
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME, args: ["--no-sandbox"] } : {});
let kotu = 0; const k = (ad, ok, not = "") => { if (!ok) kotu++; console.log(`${ok ? "✅" : "❌"} ${ad}${!ok && not !== "" ? " — " + not : ""}`) };
const C = [["iphone", devices["iPhone 13"], "koyu", "ios"], ["pixel", devices["Pixel 7"], "acik", "android"], ["kucuk320", { viewport: { width: 320, height: 568 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, "koyu", "android"], ["bilgisayar", { viewport: { width: 1280, height: 800 } }, "acik", ""]];
for (const [ad, cihaz, tema, plat] of C) {
  const ctx = await browser.newContext({ ...cihaz, locale: "tr-TR", serviceWorkers: "block" });
  await ctx.route(u => !/localhost|127\.0\.0\.1/.test(u.toString()), r => r.abort());
  await ctx.addInitScript(([t, pl]) => { localStorage.setItem("kulis_remote", "0"); localStorage.setItem("kulis_cerez", "0"); localStorage.setItem("kulis_tema", t);
    window.__rv = 0; if (pl) window.Capacitor = { isNativePlatform: () => true, getPlatform: () => pl, isPluginAvailable: n => n === "InAppReview", Plugins: { InAppReview: { requestReview: async () => { window.__rv++ } }, App: { addListener() { } } } } }, [tema, plat]);
  const p = await ctx.newPage(), hata = [], on = `[${ad}] `;
  p.on("pageerror", e => hata.push(String(e).slice(0, 200)));
  await p.goto(SITE); await p.waitForFunction(() => typeof igPencere === "function" && Object.keys(U).length > 1, null, { timeout: 20000 }); await p.waitForTimeout(800);
  await p.evaluate(() => { document.querySelector("#onb").hidden = true; document.querySelectorAll("#ckb").forEach(x => x.remove()); state.me = state.me || { n: "test_ben", s: "koc", g: "Erkek", c: "#f80" }; render() });
  // karar tablosu
  const s = await p.evaluate(() => { const G = 864e5, n = Date.now(), b = { simdi: n, gun: 1, hak: true, bos: true, sure: 6e4, sohbetBitti: false, puanVar: true, sorun: false, puanSon: 0, puanListe: [], igPop: 0, igTik: 0, igTakip: 0, puanTik: 0, igBld: false, puanBld: false }, t = o => tanitimSec({ ...b, ...o });
    return { gun0: t({ gun: 0 }), bilinmiyor: t({ gun: -1 }), gun1: t({}), gun1erken: t({ sure: 1e4 }), gun1gordu: t({ igPop: 1 }), gun1tik: t({ igTik: 1 }), gun3: t({ gun: 3 }), gun3sohbet: t({ gun: 3, sure: 5e3, sohbetBitti: true }), gun3sorun: t({ gun: 3, sorun: true, igPop: 1 }),
      gun3web: t({ gun: 3, puanVar: false }), gun9: t({ gun: 9, igPop: 1 }), hakYok: t({ gun: 3, hak: false }), mesgul: t({ gun: 3, bos: false }), yeniSordu: t({ gun: 40, igPop: 1, puanSon: n - 59 * G, puanListe: [n - 59 * G] }), ikiAy: t({ gun: 90, igPop: 1, puanSon: n - 61 * G, puanListe: [n - 61 * G] }),
      uc: t({ gun: 300, igPop: 1, puanSon: n - 70 * G, puanListe: [n - 70 * G, n - 140 * G, n - 210 * G] }), eskiYil: t({ gun: 500, igPop: 1, puanSon: n - 70 * G, puanListe: [n - 70 * G, n - 140 * G, n - 400 * G] }),
      gun2: t({ gun: 2 }), notVar: t({ gun: 11, igPop: 1, puanBld: true, puanSon: n - 9 * G, puanListe: [n - 9 * G] }), notVerdi: t({ gun: 11, igPop: 1, puanBld: true, puanTik: 1, puanSon: n - 9 * G, puanListe: [n - 9 * G] }), igVar: t({ gun: 12, igPop: 1, igBld: true, puanSon: n - 9 * G, puanListe: [n - 9 * G] }), igEder: t({ gun: 12, igPop: 1, igBld: true, igTakip: 1, puanSon: n - 9 * G, puanListe: [n - 9 * G] }), igErken: t({ gun: 12, igPop: 1, igBld: true, sure: 1e4, puanSon: n - 9 * G, puanListe: [n - 9 * G] }) } });
  const bek = { gun0: "", bilinmiyor: "", gun1: "ig", gun1erken: "", gun1gordu: "", gun1tik: "", gun3: "puan", gun3sohbet: "puan", gun3sorun: "", gun3web: "ig", gun9: "puan", hakYok: "", mesgul: "", yeniSordu: "", ikiAy: "puan", uc: "", eskiYil: "puan", gun2: "puan", notVar: "puanNot", notVerdi: "", igVar: "igBld", igEder: "", igErken: "" };
  k(on + "Hangi gün hangi pencere: 23 durum", JSON.stringify(s) === JSON.stringify(bek), JSON.stringify(s));
  // Instagram penceresi
  await p.evaluate(() => { localStorage.removeItem("kulis_popup_gun"); bildirimeGit({ id: "n1", type: "ig", text: "x", go: null, read: false }) }); await p.waitForTimeout(900);
  const g = await p.evaluate(() => { const a = document.querySelector("#igGit"), b = document.querySelector("#igSonra"), r = a && a.getBoundingClientRect(), q = b && b.getBoundingClientRect(), sh = document.querySelector("#sheet"); return a && { href: a.href, hedef: a.target, h: r.height, h2: q.height, alt: q.bottom <= innerHeight, ust: r.top >= 0, tasma: sh.scrollWidth <= sh.clientWidth + 1, arada: q.top - r.bottom, hak: popupHakki() } });
  k(on + "Bildirime dokununca Instagram penceresi, adres doğru", !!g && g.href === "https://www.instagram.com/kulistrsohbet/" && g.hedef === "_blank", JSON.stringify(g));
  k(on + "Butonlar ekranda, parmağa yetecek boyda, arası açık, yana taşma yok", !!g && g.h >= 44 && g.h2 >= 40 && g.alt && g.ust && g.tasma && g.arada >= 6, JSON.stringify(g));
  k(on + "Günün pencere hakkı kullanıldı", !!g && g.hak === false);
  await p.screenshot({ path: `${EKRAN}/${ad}-ig.png` });
  await p.click("#igSonra"); await p.waitForTimeout(500);
  k(on + "Sonra deyince kapanıyor, Instagram'a geçti sayılmıyor", await p.evaluate(() => !document.querySelector("#scrim").classList.contains("open") && !localStorage.getItem("kulis_ig_tik")));
  // Reels'li haftalık bildirim: video linki, "Zaten takip ediyorum"
  await p.evaluate(() => { bildirimeGit({ id: "n2", type: "ig", text: "x", go: null, read: false, r: "DhYbsO4ub7D" }) }); await p.waitForTimeout(900);
  const v = await p.evaluate(() => { const b = [...document.querySelectorAll("#sheet .bs-b > *")].map(e => { const r = e.getBoundingClientRect(); return [e.id, Math.round(r.height), r.bottom <= innerHeight + 1 || document.querySelector("#sheet").scrollHeight > document.querySelector("#sheet").clientHeight] }); return { b, href: (document.querySelector("#igVideo") || {}).href, tasma: document.documentElement.scrollWidth <= innerWidth + 1 } });
  k(on + "Haftalık bildirim: takip, video, zaten takip ediyorum, sonra; hepsi basılır boyda", v.b.map(x => x[0]).join() === "igGit,igVideo,igZaten,igSonra" && v.b.every(x => x[1] >= 40 && x[2]) && v.href === "https://www.instagram.com/reel/DhYbsO4ub7D/" && v.tasma, JSON.stringify(v)); await p.screenshot({ path: `${EKRAN}/${ad}-ig-reels.png` });
  await p.evaluate(() => document.querySelector("#igZaten").click()); await p.waitForTimeout(500);
  k(on + "Zaten takip ediyorum: kapanıyor, kaydediliyor, Instagram'a geçti sayılmıyor", await p.evaluate(() => !document.querySelector("#scrim").classList.contains("open") && !!localStorage.getItem("kulis_ig_takip") && !localStorage.getItem("kulis_ig_tik")));
  await p.evaluate(() => { localStorage.removeItem("kulis_ig_takip"); igTiklandi("akis") }); k(on + "Şeritten Reels açmak takip sayılmıyor", await p.evaluate(() => !!localStorage.getItem("kulis_ig_tik") && !localStorage.getItem("kulis_ig_takip"))); await p.evaluate(() => localStorage.removeItem("kulis_ig_tik"));
  // Puanlama notu: Android ve web'de kadına/erkeğe ayrı; iPhone uygulamasında asla açılmaz
  for (const g2 of ["Kadın", "Erkek"]) {
    const q = await p.evaluate(async g2 => { state.me.g = g2; closeSheet(); await new Promise(r => setTimeout(r, 400)); puanPencere(); await new Promise(r => setTimeout(r, 600)); const e = document.querySelector("#sheet .pn-p"), ac = document.querySelector("#scrim").classList.contains("open"); if (!e || !ac) return null; const b = [...e.querySelectorAll(".bs-b > *")].map(x => Math.round(x.getBoundingClientRect().height)); return { t: e.innerText, href: document.querySelector("#pnGit").href, b, tasma: document.documentElement.scrollWidth <= innerWidth + 1 } }, g2);
    if (plat === "ios") k(on + `iPhone uygulamasında kendi puan notumuz açılmıyor (${g2})`, q === null, JSON.stringify(q));
    else { k(on + `Puanlama notu: ${g2}`, !!q && /play\.google\.com.*com\.kulistr\.app/.test(q.href) && q.b.length === 3 && q.b.every(x => x >= 40) && q.tasma && (g2 === "Kadın" ? /çekinen bir kadın/.test(q.t) && /içini döker/.test(q.t) : /dönüşün bizim için çok kıymetli/.test(q.t) && !/kadın/.test(q.t)) && !/5 yıldız|geceleri uğraş/.test(q.t), JSON.stringify(q)); await p.screenshot({ path: `${EKRAN}/${ad}-not-${g2 === "Kadın" ? "k" : "e"}.png` }) }
  }
  if (plat !== "ios") { await p.evaluate(() => document.querySelector("#pnVerdim").click()); await p.waitForTimeout(400); k(on + "Puan verdim: kapanıyor ve kaydediliyor", await p.evaluate(() => !document.querySelector("#scrim").classList.contains("open") && !!localStorage.getItem("kulis_puan_tik"))) }
  await p.evaluate(() => { localStorage.removeItem("kulis_puan_tik"); state.me.g = "Erkek"; closeSheet() }); await p.waitForTimeout(300);
  // Ayarlar
  await p.evaluate(() => showSettings()); await p.waitForTimeout(500);
  const a = await p.evaluate(() => ({ ig: (document.querySelector("#igSatir") || {}).href, pu: (document.querySelector("#puanlaSatir") || {}).href || "", t: (document.querySelector("#puanlaSatir") || {}).innerText || "", n: document.querySelectorAll("#igSatir").length, sira: !document.querySelector("#puanlaSatir") || !!(document.querySelector("#igSatir").compareDocumentPosition(document.querySelector("#puanlaSatir")) & 4) }));
  k(on + "Ayarlar'da Instagram satırı bir tane", /kulistrsohbet/.test(a.ig || "") && a.n === 1 && a.sira, JSON.stringify(a));
  k(on + "Puanlama satırı doğru mağazaya gidiyor", plat === "ios" ? /action=write-review/.test(a.pu) && /App Store/.test(a.t) && !/Google/.test(a.t) : plat === "android" ? /play\.google\.com.*com\.kulistr\.app/.test(a.pu) && /Google Play/.test(a.t) : a.pu === "", JSON.stringify(a));
  await p.evaluate(() => { const e = document.querySelector("#igSatir"); e.scrollIntoView({ block: "center" }) }); await p.waitForTimeout(200); await p.screenshot({ path: `${EKRAN}/${ad}-ayar.png` });
  await p.evaluate(() => closeSheet()); await p.waitForTimeout(300);
  // Profilim
  await p.evaluate(() => { state.tab = "ben"; render() }); await p.waitForTimeout(500);
  const f = await p.evaluate(() => { const e = document.querySelector("#pfIg"); if (!e) return null; e.scrollIntoView({ block: "center" }); const r = e.getBoundingClientRect(); return { n: document.querySelectorAll("#pfIg").length, w: r.right <= innerWidth && r.left >= 0, h: r.height } });
  k(on + "Profilim'de Instagram satırı, taşmıyor", !!f && f.n === 1 && f.w && f.h >= 44, JSON.stringify(f)); await p.screenshot({ path: `${EKRAN}/${ad}-profil.png` });
  const pf = await p.evaluate(() => { const e = document.querySelector("#pfPuan"); if (!e) return null; const r = e.getBoundingClientRect(); return { n: document.querySelectorAll("#pfPuan").length, href: e.href, t: e.innerText, h: r.height, w: r.right <= innerWidth } });
  k(on + "Profilim'de puanla satırı sadece uygulamada, doğru mağaza", plat === "ios" ? !!pf && pf.n === 1 && /apps\.apple\.com.*write-review/.test(pf.href) && /App Store'da/.test(pf.t) && pf.w && pf.h >= 44 : plat === "android" ? !!pf && pf.n === 1 && /play\.google/.test(pf.href) && /Google Play'de/.test(pf.t) && pf.w && pf.h >= 44 : pf === null, JSON.stringify(pf));
  if (plat) { const r = await p.evaluate(async () => { const ok = await puanlaAc("oto"); return { ok, n: window.__rv, l: LS("kulis_puan_liste", []).length, z: puanZamani(Date.now(), LS("kulis_puan_soruldu", 0), LS("kulis_puan_liste", [])) } }); k(on + "Mağaza penceresi çağrılıyor ve 60 gün tekrar sormuyor", r.ok && r.n === 1 && r.l === 1 && r.z === false, JSON.stringify(r)) }
  // zil listesinde iki yeni tür düzgün
  await p.evaluate(() => { state.notifs = [{ id: "a", type: "ig", text: "Kısa filmlerimiz Instagram'da.", go: null, ts: Date.now(), read: false }, { id: "b", type: "puan", text: "Yıldız ver", go: null, ts: Date.now(), read: false }]; showNotifs() }); await p.waitForTimeout(400);
  k(on + "Bildirim listesinde ikisi de görünüyor", await p.evaluate(() => document.querySelectorAll("#sheet .nf .nf-sys").length === 2)); await p.screenshot({ path: `${EKRAN}/${ad}-zil.png` });
  k(on + "Sayfa hatası yok", !hata.length, hata.join(" | ")); await ctx.close();
}
await browser.close(); console.log(kotu ? `\n❌ ${kotu} sorun` : "\n✅ Hepsi geçti"); process.exit(kotu ? 1 : 0);
