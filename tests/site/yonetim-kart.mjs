// Sitede gezerken yönetim kartı (22 Aralık 2026): yönetici Akış'ta birinin profilinden üyelik bilgisini görüp banlayabilmeli,
// banladıktan sonra kaldığı yerde kalmalı. Üye butonu hiç görmemeli, moderatör e-postayı görmemeli. Sahte veriyle çalışır.
// Kullanım: HEDEF_URL=http://127.0.0.1:8765/ node tests/site/yonetim-kart.mjs
import { chromium } from "playwright";
const U = process.env.HEDEF_URL || "http://127.0.0.1:8765/", kok = new URL(U).origin, EKRAN = process.env.EKRAN_DIR;
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}); let g = 0, k = 0;
const kaydet = (ad, ok, not = "") => { ok ? g++ : k++; console.log(`${ok ? "✅" : "❌"} ${ad}${ok || !not ? "" : " — " + not}`) };
for (const [cad, vp, tema] of [["telefon", { viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, "dark"], ["bilgisayar", { viewport: { width: 1280, height: 800 } }, "light"]]) {
  const ctx = await b.newContext({ ...vp, colorScheme: tema, locale: "tr-TR", timezoneId: "Europe/Istanbul", serviceWorkers: "block" });
  await ctx.route("**/*", r => { const u = r.request().url(); if (/kulis-db/.test(u)) return r.fulfill({ status: 200, contentType: "text/javascript", body: "" }); return u.startsWith(kok) || /^(data|blob):/.test(u) ? r.continue() : r.abort() });
  const p = await ctx.newPage(), he = []; p.on("pageerror", e => { const t = String(e.stack || e); if (!/dynamically imported/.test(t)) he.push(t.slice(0, 260)) });
  await p.goto(U, { waitUntil: "load" }); await p.waitForFunction(() => typeof openAdmin === "function" && typeof showProfile === "function" && typeof R !== "undefined");
  await p.evaluate(() => { const n = Date.now(), L = window.L = [];
    const d = { owners: ["u1"], uid: "u1", adminPrivate: async () => ({ ad: "Ayşe", soyad: "Yılmaz", email: "ayse@ornek.com", provider: "google" }), adminBildirimDurum: async () => ({ u7: { acik: false, cihaz: [], giris: [["ios_uyg", n], ["ios_sosyal", n - 9e7]] } }), ban: async (...a) => { L.push(["ban", ...a]) }, unban: async (...a) => { L.push(["unban", ...a]) } };
    window.KDB = new Proxy(d, { get: (o, k) => k === "then" ? undefined : k in o ? o[k] : typeof k === "string" ? () => { const s = Promise.resolve([]), f = () => {}; f.then = s.then.bind(s); f.catch = s.catch.bind(s); f.finally = s.finally.bind(s); return f } : undefined });
    R.uid = "u1"; R.owners = ["u1"]; R.mods = ["u9"]; R.usersRaw = [7, 8, 9].map(i => ({ id: "u" + i, n: "uye" + i, g: "Kadın", s: "koc", age: "25-29", c: "#7CC4FF", createdAt: n - 5 * 864e5, lastSeen: n - 3 * 36e5 })); R.usersRaw.forEach(u => putUser(u.id, u)); R.bans = new Set(); R.banList = []; R.reports = [{ id: "r1", target: "u7", by: "u8", status: "bekliyor", ts: n }];
    state.me = { n: "ben", s: "koc", g: "Erkek", c: "#ff8800", b: { d: 1, m: 1, y: 1990 }, age: "25-29", bio: "" }; const o = document.querySelector("#onb"); o.hidden = true; document.querySelectorAll("#ckb,.ply-bant").forEach(x => x.remove()) });
  const m = (f, a) => p.evaluate(f, a), bek = t => p.waitForTimeout(t), on = `[${cad}] `, kart = () => m(() => (document.querySelector("#yonKart") || {}).innerText || "");
  await m(() => { R.admin = false; R.isMod = false; showProfile("u7") }); await bek(500); kaydet(on + "Sıradan üye yönetim butonunu görmüyor", await m(() => !!document.querySelector("#sheet .kpr") && !document.querySelector("#ykAc")));
  await m(() => { R.admin = false; R.isMod = true; showProfile("u7") }); await bek(400); await p.click("#ykAc"); await bek(1500); let t = await kart();
  kaydet(on + "Moderatör kartı açıyor ama ad soyad, e-posta ve cihazı görmüyor", /Üye olduğu tarih/.test(t) && !/E-posta|Ad soyad|Nereden/.test(t), t.replace(/\n/g, " "));
  await m(() => { R.isMod = false; R.admin = true; showProfile("u7") }); await bek(400); await p.click("#ykAc"); await bek(900); t = await kart();
  kaydet(on + "Yönetici üyelik tarihini, son girişi, cihazı, adını ve şikâyeti görüyor", /2026/.test(t) && /iPhone uygulaması · iPhone, Instagram/.test(t) && /Ayşe Yılmaz/.test(t) && /ayse@ornek\.com/.test(t) && /1 \(1 bekliyor\)/.test(t), t.replace(/\n/g, " "));
  kaydet(on + "Kart ekrana sığıyor, yana taşma yok", await m(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll("#sheet .yk>div,#sheet .yk-is .btn")].every(e => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth })));
  if (EKRAN) await p.screenshot({ path: `${EKRAN}/yonetim-kart-${cad}.png` });
  await p.click('[data-yk="ban"]'); await bek(300); const us = await m(() => { const e = document.querySelector(".ym-ort [data-bsure]"), r = e.getBoundingClientRect(), x = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return x === e || e.contains(x) }); kaydet(on + "Ban penceresi kartın üstünde açılıyor", us);
  await p.click(".ym-ort [data-bsure]"); await p.fill("#ymBanT", "Birden fazla kişiye hakaret etti"); await p.click(".ym-ort [data-ympok]"); await bek(500); t = await kart();
  kaydet(on + "Ban sunucuya gidiyor, kart 'Banlı' diyor, panel açılmıyor", await m(() => L.some(x => x[0] === "ban" && x[1] === "u7") && !document.querySelector("#adm.open") && !document.querySelector("#admYeni") && !!document.querySelector('[data-yk="unban"]')) && /Banlı/.test(t), t.replace(/\n/g, " "));
  await p.click('[data-yk="unban"]'); await bek(250); await p.click(".ym-ort [data-ympok]"); await bek(400); kaydet(on + "Ban karttan kaldırılabiliyor", await m(() => L.some(x => x[0] === "unban") && !!document.querySelector('[data-yk="ban"]')));
  await p.click('[data-yk="profil"]'); await bek(400); kaydet(on + "Profile dönülüyor", await m(() => !!document.querySelector("#sheet .kpr")));
  await m(() => showProfile("u9")); await bek(300); await p.click("#ykAc"); await bek(500); kaydet(on + "Ekip üyesinde ban kapalı", await m(() => !document.querySelector('[data-yk="ban"]') && /Ekip banlanamaz/.test(document.querySelector(".yk-is").innerText)));
  for (const [ad, yeni] of [["yeni", "1"], ["eski", "0"]]) { await m(y => { localStorage.setItem("kulis_yeni_gorunum", y); showProfile("u7") }, yeni); await bek(300); await p.click("#ykAc"); await bek(500); await p.click('[data-yk="panel"]'); await bek(1500);
    kaydet(on + `"Panelde aç" üyeyi ${ad} panelde açıyor`, await m(y => { const a = document.querySelector("#adm.open"); return !!a && !!a.querySelector(".au.op") && /uye7/.test(a.innerText) && (y === "1") === !!document.querySelector("#admYeni") }, yeni), await m(() => (document.querySelector("#adm") || {}).innerText?.slice(0, 200)));
    await m(() => { const f = document.querySelector("#admYeni"); if (f) ypGeriTusu(); closeAdmin(); if (document.querySelector("#admYeni")) document.querySelector("#admYeni").remove(); document.body.classList.remove("yp-acik"); document.body.style.overflow = "" }); await bek(300) }
  kaydet(on + "Sayfada hata yok", !he.length, he.slice(0, 2).join(" | ")); await ctx.close();
}
await b.close(); console.log(`${g}/${g + k} kontrol geçti`); process.exit(k ? 1 : 0);
