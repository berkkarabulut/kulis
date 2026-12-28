// İki panelde İtiraf katları ekranı (28 Aralık 2026): kim yazmış, ne yazmış görünüyor mu, anonimde ad çıkmıyor mu, silinen ve gizli itiraf
// doğru yazıyor mu, ada dokununca üyenin kartı açılıyor mu, üyenin yazısı kod olarak çalışmıyor mu, okunamazsa ekran ne diyor.
// Sahte veriyle çalışır. Elle: HEDEF_URL=http://localhost:8765/ CHROME=/usr/bin/google-chrome node tests/site/itiraf-kat.mjs
import { chromium } from "playwright";
const SITE = process.env.HEDEF_URL || "https://kulistr.com/beta/", kaynak = new URL(SITE).origin, EKRAN = process.env.EKRAN_DIR;
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), sonuc = [], bek = ms => new Promise(r => setTimeout(r, ms));
const kaydet = (ad, ok, not = "") => { sonuc.push(ok); console.log(`${ok ? "✅" : "❌"} ${ad}${ok || !not ? "" : " — " + not}`) };
for (const [w, h, tema, bozuk] of [[390, 844, "dark"], [320, 640, "light"], [820, 1180, "light"], [1280, 800, "dark"], [390, 844, "light", true]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, locale: "tr-TR", timezoneId: "Europe/Istanbul", serviceWorkers: "block", ...(w < 600 ? { isMobile: true, hasTouch: true } : {}) });
  await ctx.route("**/*", r => { const u = r.request().url(); if (/kulis-db/.test(u)) return r.fulfill({ status: 200, contentType: "text/javascript", body: "" }); return u.startsWith(kaynak) || /^(data|blob):/.test(u) ? r.continue() : r.abort() });
  const p = await ctx.newPage(), hata = []; p.on("pageerror", e => { const t = String(e.stack || e); if (!/dynamically imported/.test(t)) hata.push(t.slice(0, 250)) });
  await p.goto(SITE + "?_=" + Date.now(), { waitUntil: "load" }); await p.waitForFunction(() => typeof openAdminRemote === "function" && typeof R !== "undefined");
  await p.evaluate(async ([tema, bozuk]) => {
    document.documentElement.setAttribute("data-theme", tema); const n = Date.now(), bek = ms => new Promise(r => setTimeout(r, ms));
    const US = Array.from({ length: 30 }, (_, i) => ({ id: "u" + i, n: "uye" + i, g: i % 2 ? "Erkek" : "Kadın", s: Object.keys(Z)[i % 12], age: "25-29", c: "#7CC4FF", createdAt: n - (i + 1) * 36e5 * 30, lastSeen: n - i * 6e4 }));
    const T = s => Date.parse(s + ":00+03:00"), o = { n: 500, kadin: 52, ekip: 8, anon: 5, soru: 35, tepki: 4, yorum: .8, sessiz: 11 };
    const V = { toplam: 2182, sonraki: 3000, gunde: 133, katlar: [
      { n: 1, ts: T("2026-11-27T17:04"), sure: 0, o: null, durum: "var", pid: "p1", anon: false, uid: "gitti1", ad: "ilkyazan", tur: "itiraf", q: null, t: "Hoş geldiniz.\nİkinci satır", tepki: 3, yorum: 1 },
      { n: 100, ts: T("2026-12-13T20:51"), sure: 14e8, o, durum: "var", pid: "p2", anon: true, uid: null, ad: null, tur: "itiraf", q: null, t: "<img src=x onerror=window.top.KOTU=1>" + "çokuzunkelime".repeat(30), tepki: 1204, yorum: 2 },
      { n: 500, ts: T("2026-12-23T22:44"), sure: 87e7, o: { ...o, kadin: null }, durum: "silindi" }, { n: 1000, ts: T("2026-12-27T22:25"), sure: 34e7, o, durum: "var", pid: "p4", anon: false, uid: "u7", ad: "uye7", tur: "soru", q: "Bugün seni <b>ne</b> güldürdü?", t: "Kedim masadan düştü.", tepki: 5, yorum: 4, ed: true },
      { n: 2000, ts: n - 5e6, sure: 9e6, o: null, durum: "gizli" }] };
    const d = { tumUyeler: async () => US, uyeSayisi: async () => 30, istatistik: async () => [], adminPrivate: async () => ({ ad: "A", soyad: "B", email: "x@y.z" }), adminItirafKat: async () => { window.IKN = (window.IKN || 0) + 1; await bek(60); if (bozuk) throw new Error("ag"); return V } };
    window.KDB = new Proxy(d, { get: (o, k) => k === "then" ? undefined : k in o ? o[k] : typeof k === "string" ? () => { const s = Promise.resolve([]), f = () => {}; f.then = s.then.bind(s); f.catch = s.catch.bind(s); f.finally = s.finally.bind(s); return f } : undefined, set: (o, k, v) => (o[k] = v, true) });
    R.admin = true; R.uid = "u29"; R.owners = ["u29"]; R.mods = []; R.usersRaw = US; US.forEach(u => putUser(u.id, u)); R.bans = new Set();
    const e = document.querySelector("#onb"); if (e) e.hidden = true; document.querySelectorAll("#ckb,.ply-bant").forEach(x => x.remove());
    try { localStorage.setItem("kulis_yeni_gorunum", "0") } catch (e) {} await openAdminRemote(); await bek(900); ADM.tab = "itirafkat"; openAdminRemote(); await bek(400);
  }, [tema, bozuk]);
  const oku = f => f.evaluate(() => { const l = [...document.querySelectorAll("[data-ik]")]; document.querySelectorAll("[data-ik] details").forEach(d => d.open = true); return { s: l.map(x => +x.dataset.ik), m: Object.fromEntries(l.map(x => [x.dataset.ik, x.innerText.replace(/\s+/g, " ")])), tas: document.documentElement.scrollWidth - innerWidth, dar: l.filter(x => { const r = x.getBoundingClientRect(); return r.right > innerWidth + 1 || x.scrollWidth > x.clientWidth + 1 }).length, img: l.some(x => x.querySelector("img[src='x']")), hep: document.body.innerText } });
  const bak = (ad, r) => { const m = r.m, v = (k, ...a) => a.every(x => (m[k] || "").includes(x));
    kaydet(`${w} ${ad}: beş kat, en yenisi üstte`, r.s.join() === "2000,1000,500,100,1", r.s.join());
    kaydet(`${w} ${ad}: yazan, içerik, soru ve tarih görünüyor`, v(1000, "uye7", "Kedim masadan düştü.", "Bugün seni <b>ne</b> güldürdü?", "Günün sorusuna cevap", "27 Aralık 2026", "22:25", "5 tepki, 4 yorum, sonradan düzenlendi", "%52 kadın, %48 erkek", "4 günde") && v(1, "ilkyazan", "Hoş geldiniz.") && r.hep.includes("Kulis'in kendi duyuruları sayılmaz"), JSON.stringify([m[1000], m[1]]));
    kaydet(`${w} ${ad}: anonimde ad yok, silinen ve gizli itiraf söyleniyor, yeni katın özeti bekliyor`, v(100, "Anonim", "1.204 tepki") && v(500, "sonradan silinmiş") && !v(500, "kadın") && v(2000, "hesabını silmiş", "24 saat dolunca", "3 saatte"), JSON.stringify([m[100], m[500], m[2000]]).slice(0, 700));
    kaydet(`${w} ${ad}: sıradaki kat yazıyor`, /3\.000\. itirafa 818 kaldı\. Son 5 günün hızıyla yaklaşık 7 gün\./.test(r.hep.replace(/\s+/g, " ")));
    kaydet(`${w} ${ad}: taşma yok, bozuk yazı yok`, r.tas <= 0 && !r.dar && !/undefined|NaN|\[object|null/.test(Object.values(m).join()) && !r.img, JSON.stringify([r.tas, r.dar, r.img])) };
  const e = await oku(p); if (EKRAN && !bozuk) await p.screenshot({ path: `${EKRAN}/kat-klasik-${w}.png` });
  if (bozuk) { kaydet("Klasik Panel: okunamazsa söylüyor, üst üste sormuyor", /Katlar okunamadı/.test(e.hep) && await p.evaluate(async () => { for (let i = 0; i < 5; i++) openAdminRemote(); return IKN }) === 1) }
  else { bak("Klasik Panel", e); await p.evaluate(() => document.querySelector("[data-ikuye]").click()); await bek(300);
    const k = await p.evaluate(() => ({ t: ADM.tab, o: ADM.open, n: document.querySelectorAll("#adm .au.op").length })); kaydet(`${w} Klasik Panel: ada dokununca üyenin kartı açılıyor`, k.t === "uye" && k.o === "u7" && k.n === 1, JSON.stringify(k)) }
  await p.evaluate(() => yeniPanelAc("2")); let f; for (let i = 0; i < 60; i++) { f = p.frames().find(x => x !== p.mainFrame() && x.parentFrame() === p.mainFrame()); if (f && await f.evaluate(() => !!document.querySelector("#v2oz b")).catch(() => false)) break; await bek(150) }
  await f.evaluate(() => document.querySelector('[data-v2="itirafkat"]').click()); await bek(500);
  const y = await oku(f); if (EKRAN && !bozuk) await p.screenshot({ path: `${EKRAN}/kat-pano-${w}.png` });
  if (bozuk) kaydet("Pano: okunamazsa söylüyor", /okunamadı/.test(y.hep), y.hep.slice(0, 200));
  else { bak("Pano", y); await f.evaluate(() => document.querySelector('[data-ik="1000"] [data-uye]').click()); await bek(400); kaydet(`${w} Pano: ada dokununca üyenin kartı açılıyor`, await f.evaluate(() => { const o = document.querySelector("#ov"); return !o.hidden && o.innerText.includes("uye7") })) }
  kaydet(`${w}: kod hatası yok, üyenin yazısı çalışmadı`, !hata.length && !(await p.evaluate(() => window.KOTU)), hata.join(" | ")); await ctx.close();
}
await b.close(); const n = sonuc.filter(x => !x).length; console.log(`\n${sonuc.length - n}/${sonuc.length} geçti`); process.exit(n ? 1 : 0);
