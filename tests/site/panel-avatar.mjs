// Panelde üye listesi (28 Aralık 2026): tek harfli kutunun yerinde üyenin avatarı, avatarı yoksa sitedeki baş harf kutusu görünüyor mu.
// Perde arkasındaki gerçek fotoğraf listede İSTENMEMELİ: üyelere "bakılırsa kayda geçer" sözü var, liste açılınca toplu bakış olmasın.
// Sahte veriyle çalışır. Elle: HEDEF_URL=http://localhost:8765/ CHROME=/usr/bin/google-chrome node tests/site/panel-avatar.mjs
import { chromium } from "playwright";
const SITE = process.env.HEDEF_URL || "https://kulistr.com/beta/", kaynak = new URL(SITE).origin, EKRAN = process.env.EKRAN_DIR, ESKI = !!process.env.ESKI;
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), sonuc = [];
const kaydet = (ad, ok, not = "") => { sonuc.push(ok); console.log(`${ok ? "✅" : "❌"} ${ad}${ok || !not ? "" : " — " + not}`) };
for (const [w, h, tema] of [[390, 844, "dark"], [320, 640, "light"], [820, 1180, "light"], [1280, 800, "dark"]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, locale: "tr-TR", timezoneId: "Europe/Istanbul", serviceWorkers: "block", ...(w < 600 ? { isMobile: true, hasTouch: true } : {}) });
  await ctx.route("**/*", r => { const u = r.request().url(); if (/kulis-db/.test(u)) return r.fulfill({ status: 200, contentType: "text/javascript", body: "" }); return u.startsWith(kaynak) || /^(data|blob):/.test(u) ? r.continue() : r.abort() });
  const p = await ctx.newPage(), hata = []; p.on("pageerror", e => { const t = String(e.stack || e); if (!/dynamically imported/.test(t)) hata.push(t.slice(0, 250)) });
  await p.goto(SITE + "?_=" + Date.now(), { waitUntil: "load" }); await p.waitForFunction(() => typeof openAdminRemote === "function" && typeof R !== "undefined");
  await p.evaluate(async tema => {
    document.documentElement.setAttribute("data-theme", tema); const n = Date.now(), bek = ms => new Promise(r => setTimeout(r, ms));
    // 0-3 avatarlı, 4 avatarsız, 5 kaldırılmış simge avatar, 6 kötü görsel, 7 kötü renk ve burç, 8 adsız; kalanı karışık, toplam 500
    const av = ["preset:k7", "preset:e9", "preset:k3", "preset:e1", null, "preset:a3", "x\"onerror=\"window.KOTU=1", null, null];
    const US = Array.from({ length: 500 }, (_, i) => ({ id: "u" + i, n: i === 8 ? undefined : ["gece", "ışık", "yıldız", "deniz"][i % 4] + i, g: i % 2 ? "Erkek" : "Kadın", s: i === 7 ? "yok<b>" : Object.keys(Z)[i % 12], age: "25-29", c: i === 7 ? "red;}</style><b>" : ["#FF8A65", "#7CC4FF", "#2FBF97", "#B39CFF"][i % 4], av: i < 9 ? av[i] : i % 3 ? "preset:" + AVATARS[i % AVATARS.length].id : null, createdAt: n - (i + 1) * 36e5 * 30, lastSeen: n - i * 6e4 }));
    window.FT = []; const d = { tumUyeler: async () => US, uyeSayisi: async () => 500, istatistik: async () => [], adminUyeFoto: async id => { FT.push(id); return {} }, adminMesajSayilari: async () => ({ u0: [3, 2, 1] }) };
    window.KDB = new Proxy(d, { get: (o, k) => k === "then" ? undefined : k in o ? o[k] : typeof k === "string" ? () => { const s = Promise.resolve([]), f = () => {}; f.then = s.then.bind(s); f.catch = s.catch.bind(s); f.finally = s.finally.bind(s); return f } : undefined, set: (o, k, v) => (o[k] = v, true) });
    R.admin = true; R.uid = "u499"; R.owners = ["u499"]; R.mods = []; R.usersRaw = US; US.forEach(u => putUser(u.id, u)); R.bans = new Set();
    const o = document.querySelector("#onb"); if (o) o.hidden = true; document.querySelectorAll("#ckb,.ply-bant").forEach(x => x.remove());
    try { localStorage.setItem("kulis_yeni_gorunum", "0") } catch (e) {} ADM.tab = "uye"; await openAdminRemote(); await bek(900); ADM.tab = "uye"; ADM.f = "hepsi"; openAdminRemote(); await bek(400);
  }, tema);
  // iki panelde de aynı ölçüm: kutunun arka planı, içindeki harf, boyu, yeşil nokta
  const olc = (kok, kutu) => { const s = [...document.querySelectorAll(kok)].slice(0, 9).map(r => { const k = r.querySelector(kutu), c = k && getComputedStyle(k), q = k && k.getBoundingClientRect(); return k ? { id: r.dataset.au || r.dataset.uye, bg: c.backgroundImage.slice(0, 5000), boy: c.backgroundSize, harf: k.textContent.trim(), renk: c.color, w: Math.round(q.width), h: Math.round(q.height), nokta: !!k.querySelector("i") && getComputedStyle(k.querySelector("i")).position === "absolute" } : null });
    return { s, n: document.querySelectorAll(kok).length, tas: document.documentElement.scrollWidth - innerWidth, st: (document.querySelector("#ukStil") || { textContent: "" }).textContent.length, ek: document.querySelectorAll("#ukStil").length } };
  const bak = (ad, r) => {
    const m = Object.fromEntries(r.s.filter(Boolean).map(x => [x.id, x])), t = i => m["u" + i] || {}, gor = x => /^url\("data:image\/svg/.test(x.bg || "");
    kaydet(`${w} ${ad}: avatarı olan dört üyenin dördü de kendi avatarıyla, harf yok`, [0, 1, 2, 3].every(i => gor(t(i)) && !t(i).harf) && new Set([0, 1, 2, 3].map(i => t(i).bg)).size === 4, JSON.stringify(r.s.slice(0, 4).map(x => x && [x.id, x.bg.slice(0, 40), x.harf])));
    kaydet(`${w} ${ad}: avatarı olmayan, eski simgeli, bozuk kayıtlı ve adsız üye baş harf kutusuyla, harf açık renk`, [4, 5, 6, 7, 8].every(i => gor(t(i)) && t(i).harf.length === 1 && t(i).renk === "rgb(255, 253, 246)") && t(8).harf === "?" && t(5).harf === "I", JSON.stringify([4, 5, 6, 7, 8].map(i => [t(i).harf, (t(i).bg || "").slice(0, 30)])));
    kaydet(`${w} ${ad}: kutular kare, nokta yerinde, taşma yok`, r.s.length === 9 && r.s.every(x => x && x.w === x.h && x.w >= 36) && t(0).nokta && r.tas <= 0, JSON.stringify([r.s.map(x => x && [x.w, x.h, x.nokta]), r.tas]));
    kaydet(`${w} ${ad}: çizimler sayfaya bir kez yazılıyor`, r.ek === 1 && r.st < 6e5, r.st + "") };
  const e = await p.evaluate(([f, a, c]) => eval("(" + f + ")")(a, c), [olc.toString(), "#adm .au-row", ".au-av"]);
  if (EKRAN) { await p.evaluate(() => { const l = document.querySelector("#adm .au-list"); if (l) l.scrollIntoView() }); await p.screenshot({ path: `${EKRAN}/klasik-${w}${ESKI ? "-once" : ""}.png` }) }
  if (!ESKI) { bak("Klasik Panel", e); kaydet(`${w} Klasik Panel: 500 üyenin hepsi listede`, e.n === 500, e.n + "");
    const st = e.st; await p.evaluate(() => { for (let i = 0; i < 5; i++) openAdminRemote() }); kaydet(`${w} Klasik Panel: liste tazelenince stil büyümüyor`, st === await p.evaluate(() => document.querySelector("#ukStil").textContent.length)) }
  await p.evaluate(() => yeniPanelAc("2")); let f; for (let i = 0; i < 60; i++) { f = p.frames().find(x => x !== p.mainFrame() && x.parentFrame() === p.mainFrame()); if (f && await f.evaluate(() => !!document.querySelector("#v2oz b")).catch(() => false)) break; await p.waitForTimeout(150) }
  await f.evaluate(() => V2T.git("uyeler")); await p.waitForTimeout(500); await f.evaluate(() => { const s = document.querySelector("#uSira"); s.value = "son"; s.onchange() }); await p.waitForTimeout(200);
  if (EKRAN) await p.screenshot({ path: `${EKRAN}/pano-${w}${ESKI ? "-once" : ""}.png` });
  if (!ESKI) { bak("Pano Üyeler", await f.evaluate(([f, a, c]) => eval("(" + f + ")")(a, c), [olc.toString(), "#uyeL .row.uy", ".uyA"]));
    await f.evaluate(() => V2T.git("sitede")); await p.waitForTimeout(400); const s = await f.evaluate(() => [...document.querySelectorAll("#v2ic .row.uy .uyA")].map(k => getComputedStyle(k).backgroundImage.startsWith("url"))); if (EKRAN) await p.screenshot({ path: `${EKRAN}/sitede-${w}.png` });
    kaydet(`${w} Pano Şu an sitede: kutular aynı görünüyor`, s.length > 0 && s.every(Boolean), JSON.stringify(s));
    kaydet(`${w}: gerçek fotoğraf istenmedi, kötü kayıt kod çalıştırmadı, sayfa hatası yok`, !(await p.evaluate(() => FT.length)) && !(await p.evaluate(() => window.KOTU)) && !hata.length, hata.join(" | ")) }
  await ctx.close() }
await b.close(); console.log(`${sonuc.filter(Boolean).length}/${sonuc.length}`); process.exit(sonuc.every(Boolean) ? 0 : 1);
