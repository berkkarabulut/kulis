// İki panelde Paylaşım takvimi (1 Ocak 2027): gün seçince o günün Reels, hikâye ve postları ayrı ayrı geliyor mu, dokununca açılıp izleniyor mu,
// boş saat, dosyası olmayan paylaşım, açılmayan video, okunamayan liste ne diyor, geri tuşu sadece pencereyi mi kapatıyor.
// Sahte veriyle çalışır. Elle: HEDEF_URL=http://localhost:8765/ CHROME=/usr/bin/google-chrome node --import ./perde-yok.mjs paylasim.mjs
// GERCEK=klasör verilirse pazarlama/takvim.json'u o klasördeki gerçek dosyalarla açar (ekran görüntüsü için).
import { chromium } from "playwright";
import { readFileSync, existsSync } from "node:fs";
const SITE = process.env.HEDEF_URL || "https://kulistr.com/beta/", kaynak = new URL(SITE).origin, EKRAN = process.env.EKRAN_DIR, GERCEK = process.env.GERCEK;
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), sonuc = [], bek = ms => new Promise(r => setTimeout(r, ms));
const kaydet = (ad, ok, not = "") => { sonuc.push(ok); console.log(`${ok ? "✅" : "❌"} ${ad}${ok || !not ? "" : " — " + not}`) };
const DP = "https://firebasestorage.googleapis.com/v0/b/x/o/", U = f => DP + encodeURIComponent("paylasim/" + f) + "?alt=media&token=t";
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
const SAAT = Date.parse("2027-01-01T14:40:00+03:00"), kotu = "<img src=x onerror=window.top.KOTU=1>";
const SAHTE = { guncel: "2027-01-01", l: [
  ...Array.from({ length: 12 }, (_, i) => ({ g: `2026-12-${15 + i}`, s: "12:30", t: "reels", b: "Eski " + i, d: [U("v.mp4")], k: U("k.webp"), ig: "DhgCy3FEXyo" })),
  { g: "2026-12-31", s: "12:30", t: "reels", b: "Sadece Instagram", ig: "DhIYZdFRpTu", k: U("k.webp") }, { g: "2026-12-31", s: "16:17", t: "hikaye", b: "Dosyasız hikâye", n: "Sadece Instagram'a konmuştu." },
  { g: "2027-01-01", s: "20:30", t: "reels", b: "Kemal", y: "Çok uzun yazı. ".repeat(60), d: [U("v.mp4")], k: U("k.webp") }, { g: "2027-01-01", s: "12:30", t: "reels", b: "Adı Merve " + kotu, y: "Yazı " + kotu, d: [U("v.mp4")], k: U("k.webp") },
  ...["10:00", "15:00", "18:00", "22:30"].map((s, i) => ({ g: "2027-01-01", s, t: "hikaye", b: "Hikâye " + (i + 1), d: [U("h.webp")], k: U("k.webp") })),
  { g: "2027-01-01", s: "19:30", t: "post", b: "Dün gece ne oldu?", y: "Post yazısı", d: [1, 2, 3, 4, 5, 6, 7].map(i => U(`p${i}.webp`)), k: U("k.webp") },
  { g: "2027-01-05", s: "20:30", t: "reels", b: "Yeni video yapılacak", bos: 1 }, { g: "2027-01-05", s: "12:30", t: "reels", b: "Bozuk video", d: [U("yok.mp4")], k: "https://kotu.example/a.png" }] };
let VERI = SAHTE; if (GERCEK) { const t = JSON.parse(readFileSync(new URL("../../pazarlama/takvim.json", import.meta.url))); VERI = { guncel: t.guncel, l: t.l.map(x => ({ ...x, ...(x.d ? { d: x.d.map(U) } : {}), ...(x.k ? { k: U(x.k) } : {}) })) } }
for (const [w, h, tema, hal] of [[390, 844, "dark"], [320, 640, "light"], [820, 1180, "light"], [1280, 800, "dark"], [390, 844, "light", "bozuk"], [390, 844, "dark", "bos"]]) {
  if (GERCEK && hal) continue;
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, locale: "tr-TR", timezoneId: "Europe/Istanbul", serviceWorkers: "block", ...(w < 600 ? { isMobile: true, hasTouch: true } : {}) });
  await ctx.addInitScript(t => { const f = t - Date.now(), D = Date; window.Date = class extends D { constructor(...a) { a.length ? super(...a) : super(D.now() + f) } static now() { return D.now() + f } } }, SAAT);
  const disari = [];
  await ctx.route("**/*", r => { const u = r.request().url(); if (/kulis-db/.test(u)) return r.fulfill({ status: 200, contentType: "text/javascript", body: "" });
    if (u.startsWith(DP)) { const f = decodeURIComponent(u.slice(DP.length).split("?")[0]).slice(9), y = GERCEK && `${GERCEK}/${f}`; if (y && existsSync(y)) return r.fulfill({ path: y, contentType: f.endsWith("mp4") ? "video/mp4" : "image/webp" });
      return f === "yok.mp4" ? r.fulfill({ status: 404, body: "" }) : f.endsWith("mp4") ? r.fulfill({ status: 200, contentType: "video/mp4", body: "" }) : r.fulfill({ status: 200, contentType: "image/png", body: PNG }) }
    if (/kotu\.example/.test(u)) disari.push(u); return u.startsWith(kaynak) || /^(data|blob):/.test(u) ? r.continue() : r.abort() });
  const p = await ctx.newPage(), hata = []; p.on("pageerror", e => { const t = String(e.stack || e); if (!/dynamically imported/.test(t)) hata.push(t.slice(0, 250)) });
  await p.goto(SITE + "?_=" + Date.now(), { waitUntil: "load" }); await p.waitForFunction(() => typeof openAdminRemote === "function" && typeof R !== "undefined");
  await p.evaluate(async ([tema, hal, V]) => {
    document.documentElement.setAttribute("data-theme", tema); const n = Date.now(), bek = ms => new Promise(r => setTimeout(r, ms));
    const US = Array.from({ length: 30 }, (_, i) => ({ id: "u" + i, n: "uye" + i, g: i % 2 ? "Erkek" : "Kadın", s: Object.keys(Z)[i % 12], age: "25-29", c: "#7CC4FF", createdAt: n - (i + 1) * 36e5 * 30, lastSeen: n - i * 6e4 }));
    const d = { tumUyeler: async () => US, uyeSayisi: async () => 30, istatistik: async () => [], adminPrivate: async () => ({}), adminPaylasim: async () => { window.PTN = (window.PTN || 0) + 1; await bek(60); if (hal === "bozuk") throw new Error("ag"); return hal === "bos" ? { guncel: null, l: [] } : V } };
    window.KDB = new Proxy(d, { get: (o, k) => k === "then" ? undefined : k in o ? o[k] : typeof k === "string" ? () => { const s = Promise.resolve([]), f = () => {}; f.then = s.then.bind(s); f.catch = s.catch.bind(s); f.finally = s.finally.bind(s); return f } : undefined, set: (o, k, v) => (o[k] = v, true) });
    R.admin = true; R.uid = "u29"; R.owners = ["u29"]; R.mods = []; R.usersRaw = US; US.forEach(u => putUser(u.id, u)); R.bans = new Set();
    const e = document.querySelector("#onb"); if (e) e.hidden = true; document.querySelectorAll("#ckb,.ply-bant").forEach(x => x.remove());
    try { localStorage.setItem("kulis_yeni_gorunum", "0") } catch (e) {} await openAdminRemote(); await bek(900); ADM.tab = "paylasim"; openAdminRemote(); await bek(500);
  }, [tema, hal, VERI]);
  const oku = f => f.evaluate(() => { const q = document.querySelector(".pt"); if (!q) return { hep: document.body.innerText }; const s = q.querySelector(".pt-s"), a = q.querySelector("[aria-pressed=true]"), ra = a && a.getBoundingClientRect();
    return { hep: q.innerText.replace(/\s+/g, " "), bas: q.querySelector(".pt-b") && q.querySelector(".pt-b").textContent, t: Object.fromEntries([...q.querySelectorAll("[data-ptt]")].map(x => [x.dataset.ptt, [...x.querySelectorAll(".pt-k")].map(y => y.innerText.replace(/\s+/g, " "))])), gun: s ? s.children.length : 0, gor: ra ? ra.left >= 0 && ra.right <= innerWidth : null,
      tas: document.documentElement.scrollWidth - innerWidth, dar: [...q.querySelectorAll("[data-ptt] *,.pt-b,.pt-o,.pt-n")].filter(x => { const r = x.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1) }).map(x => x.tagName + '.' + x.className + ' ' + Math.round(x.getBoundingClientRect().left) + '-' + Math.round(x.getBoundingClientRect().right) + '/' + innerWidth).slice(0, 6), hiza: [...q.querySelectorAll('.pt-l')].every(l => { const a = [...l.querySelectorAll('.pt-r')].map(x => x.getBoundingClientRect()); return a.every(x => a.filter(y => Math.abs(y.top - x.top) < 40).every(y => Math.abs(y.top - x.top) < 1)) }), kucuk: [...q.querySelectorAll(".pt-g,.pt-k")].filter(x => x.getBoundingClientRect().height < 44).length, img: !!q.querySelector("img[src='x'],img[src*='kotu.example']") } });
  const gun = (f, g) => f.evaluate(g => { const x = [...document.querySelectorAll(".pt-g")].find(y => (y.dataset.ptg || y.dataset.v2f.slice(3)) === g); x.click() }, g).then(() => bek(250));
  const ac = (f, ad) => f.evaluate(ad => [...document.querySelectorAll(".pt-k")].find(x => x.innerText.includes(ad)).click(), ad).then(() => bek(350));
  const pen = () => p.evaluate(() => { const v = document.querySelector("#ptV"); if (!v) return null; const r = v.getBoundingClientRect(), m = v.querySelector(".pt-m").getBoundingClientRect(), e = document.elementFromPoint(innerWidth / 2, m.top + 20); return { t: v.innerText.replace(/\s+/g, " "), vid: !!v.querySelector("video"), src: (v.querySelector("video") || {}).src || "", n: v.querySelectorAll(".pt-sl img").length, sy: (v.querySelector(".pt-sy") || {}).textContent, tam: r.width === innerWidth && r.height === innerHeight, ust: !!(e && e.closest("#ptV")), orta: m.height, sigar: m.bottom <= innerHeight + 1, tas: v.scrollWidth - v.clientWidth, alt: v.querySelector("footer") ? v.querySelector("footer").getBoundingClientRect().bottom <= innerHeight + 1 : true, a: (v.querySelector("a") || {}).href || "" } });
  const kapat = () => p.evaluate(() => document.querySelector("#ptV [data-ympv]").click()).then(() => bek(100));
  const pano = async () => { await p.evaluate(() => yeniPanelAc("2")); let f; for (let i = 0; i < 60; i++) { f = p.frames().find(x => x !== p.mainFrame() && x.parentFrame() === p.mainFrame()); if (f && await f.evaluate(() => !!document.querySelector("#v2oz b")).catch(() => false)) break; await bek(150) } await f.evaluate(() => document.querySelector('[data-v2="paylasim"]').click()); await bek(500); return f };
  if (GERCEK) { for (const [ad, al] of [["klasik", async () => p], ["pano", pano]]) { const f = await al(); await bek(700); await p.screenshot({ path: `${EKRAN}/pt-${ad}-${w}.png` }); await ac(f, "Kemal"); await bek(900); await p.screenshot({ path: `${EKRAN}/pt-${ad}-${w}-video.png` }); console.log(ad, w, await p.evaluate(() => { const v = document.querySelector("#ptV video"); return [v.readyState, v.videoWidth, v.error && v.error.message].join() })); await kapat(); await ac(f, "Dün gece"); await bek(500); await p.screenshot({ path: `${EKRAN}/pt-${ad}-${w}-post.png` }); await kapat() } console.log(hata.join()); await ctx.close(); continue }
  for (const [ad, al] of [["Klasik Panel", async () => p], ["Pano", pano]]) {
    const f = await al(), B = `${w} ${ad}`; let r = await oku(f);
    if (hal === "bozuk") { kaydet(`${B}: okunamazsa söylüyor`, /okunamadı/.test(r.hep), r.hep.slice(0, 200)); if (ad !== "Pano") kaydet(`${B}: üst üste sormuyor`, await p.evaluate(() => { for (let i = 0; i < 5; i++) openAdminRemote(); return PTN }) === 1); continue }
    if (hal === "bos") { kaydet(`${B}: liste boşsa söylüyor`, /henüz paylaşım yok/.test(r.hep), r.hep.slice(0, 200)); continue }
    kaydet(`${B}: bugünle açılıyor, üç tür ayrı ve saat sırasında`, /^1 Ocak/.test(r.bas) && r.t.reels.length === 2 && r.t.reels[0].includes("Adı Merve") && r.t.reels[1].includes("Kemal") && r.t.hikaye.length === 4 && r.t.post.length === 1 && /7 görsel/.test(r.t.post[0]) && r.gun === 15, JSON.stringify(r));
    kaydet(`${B}: çıkan ve çıkmayan ayrılıyor, sıradaki yazıyor`, !/daha çıkmadı/.test(r.t.reels[0]) && /20:30, daha çıkmadı/.test(r.t.reels[1]) && /7 paylaşım var\. Sıradaki, saat 15:00: Hikâye 2/.test(r.hep), r.hep.slice(0, 300));
    kaydet(`${B}: seçili gün görünüyor, taşma yok, yazı kod olarak çalışmıyor`, r.gor && r.tas <= 0 && !r.dar.length && r.hiza && !r.kucuk && !r.img && !/undefined|NaN|\[object|null/.test(r.hep), JSON.stringify([r.gor, r.tas, r.dar, r.hiza, r.kucuk, r.img]));
    if (EKRAN) await p.screenshot({ path: `${EKRAN}/test-${ad.replace(" ", "")}-${w}.png` });
    await f.evaluate(() => { const v = HTMLMediaElement.prototype; v.play = () => Promise.resolve() }); await p.evaluate(() => { window.VH = 0 });
    await ac(f, "Kemal"); let v = await p.evaluate(() => 1) && await pen();
    kaydet(`${B}: Reels penceresi tam ekran, en üstte, yazı ekrana sığıyor`, v && v.tam && v.ust && v.tas <= 0 && v.alt && v.sigar && v.orta > 200 && /Kemal/.test(v.t), JSON.stringify(v)); await kapat();
    await ac(f, "Dün gece"); v = await pen(); await p.evaluate(() => document.querySelector(".pt-ok.sag").click()); await bek(700); const v2 = await pen();
    kaydet(`${B}: postta 7 görsel kayıyor, sayı ilerliyor`, v.n === 7 && v.sy === "1 / 7" && v2.sy === "2 / 7" && /Post yazısı/.test(v.t), JSON.stringify([v, v2 && v2.sy]));
    const acikti = await p.evaluate(() => { ustKapat("geri"); return !document.querySelector("#ptV") && !!(document.querySelector("#admYeni") || document.querySelector("#adm.open")) }); kaydet(`${B}: geri tuşu sadece pencereyi kapatıyor, panel açık kalıyor`, acikti);
    await ac(f, "Hikâye 3"); v = await pen(); kaydet(`${B}: hikâyede tek görsel, ok yok`, v.n === 1 && !v.sy, JSON.stringify(v)); await kapat();
    await gun(f, "2026-12-31"); r = await oku(f); await ac(f, "Sadece Instagram"); v = await pen(); kaydet(`${B}: dosyası olmayan Reels Instagram'a gönderiyor`, !v.vid && v.a === "https://www.instagram.com/reel/DhIYZdFRpTu/" && r.t.post.length === 0 && /Post yok/.test(r.hep), JSON.stringify([v, r.hep.slice(0, 200)])); await kapat();
    await ac(f, "Dosyasız"); v = await pen(); kaydet(`${B}: görseli olmayan hikâye bunu söylüyor`, /görseli panelde yok/.test(v.t) && /Sadece Instagram'a/.test(v.t), v.t); await kapat();
    await gun(f, "2027-01-05"); r = await oku(f); kaydet(`${B}: boş saat belli, sayıya girmiyor`, /Bu saat boş/.test(r.hep) && /1 paylaşım var/.test(r.hep) && !/Yeni video yapılacak 20:30, daha/.test(r.hep) && !r.img, r.hep.slice(0, 300));
    await ac(f, "Yeni video"); kaydet(`${B}: boş saate dokununca pencere açılmıyor`, !(await pen())); await ac(f, "Bozuk video"); await bek(400); v = await pen(); kaydet(`${B}: açılmayan video boş ekran bırakmıyor`, /Video açılamadı/.test(v.t), v.t); await kapat();
    await gun(f, "2026-12-16"); r = await oku(f); kaydet(`${B}: eski güne dönülüyor, şerit o günü gösteriyor`, /^16 Aralık/.test(r.bas) && r.gor && /sadece Reels'ler kayıtlı/.test(r.hep), JSON.stringify([r.bas, r.gor]));
  }
  kaydet(`${w}${hal ? " " + hal : ""}: kod hatası yok, yabancı adres açılmadı`, !hata.length && !disari.length && !(await p.evaluate(() => window.KOTU)), hata.join(" | ") + disari); await ctx.close();
}
await b.close(); const n = sonuc.filter(x => !x).length; console.log(`\n${sonuc.length - n}/${sonuc.length} geçti`); process.exit(n ? 1 : 0);
