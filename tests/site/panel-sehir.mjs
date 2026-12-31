// Klasik Panel: şehre dokununca o şehri seçen üyeler açılır, üyeye dokununca kartı (Berk, 31 Aralık 2026). Öteki panel: panel-v2.mjs.
// Sahte veri. Elle: HEDEF_URL=http://localhost:8765/ CHROME=/usr/bin/google-chrome node tests/site/panel-sehir.mjs
import { chromium } from "playwright";
const SITE = process.env.HEDEF_URL || "https://kulistr.com/beta/", kaynak = new URL(SITE).origin, EKRAN = process.env.EKRAN_DIR;
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}); let kalan = 0;
const k = (ad, ok, not = "") => { console.log(`${ok ? "✅" : "❌"} ${ad}${ok ? "" : " — " + JSON.stringify(not)}`); if (!ok) kalan++ };
for (const [w, h, tema] of [[390, 844, "dark"], [320, 640, "light"], [820, 1180, "dark"], [1180, 820, "light"], [1280, 800, "dark"]]) {
  const dok = w !== 1280, ctx = await b.newContext({ viewport: { width: w, height: h }, locale: "tr-TR", timezoneId: "Europe/Istanbul", serviceWorkers: "block", ...(dok ? { isMobile: true, hasTouch: true } : {}) });
  await ctx.route("**/*", r => { const u = r.request().url(); if (/kulis-db/.test(u)) return r.fulfill({ status: 200, contentType: "text/javascript", body: "" }); return u.startsWith(kaynak) || /^(data|blob):/.test(u) ? r.continue() : r.abort() });
  const p = await ctx.newPage(), hata = []; p.on("pageerror", e => { const t = String(e.stack || e); if (!/dynamically imported/.test(t)) hata.push(t.slice(0, 250)) });
  await p.goto(SITE + "?_=" + Date.now(), { waitUntil: "load" }); await p.waitForFunction(() => typeof openAdminRemote === "function" && typeof R !== "undefined");
  await p.evaluate(async tema => {
    document.documentElement.setAttribute("data-theme", tema); const n = Date.now(), bek = ms => new Promise(r => setTimeout(r, ms));
    const US = Array.from({ length: 200 }, (_, i) => ({ id: "u" + i, n: i === 7 ? "baykuş" : i === 9 ? "bayram" : "uye" + i, g: i % 2 ? "Kadın" : "Erkek", s: Object.keys(Z)[i % 12], age: "25-29", c: "#7CC4FF", createdAt: n - (i + 1) * 36e5, lastSeen: n - i * 6e5 }));
    window.KDB = new Proxy({ sehirListe: async () => ({ toplam: 74, gor: 1, l: [["İstanbul", 70], ["Afyonkarahisar", 3], ["Yurt dışı", 1]], kim: { "İstanbul": US.slice(20, 90).map(u => [u.id, false]), "Afyonkarahisar": [["u7", true], ["u9", false], ["yokuye", false]], "Yurt dışı": [["u11", false]] } }), tumUyeler: async () => US, uyeSayisi: async () => 200, istatistik: async () => [], adminMesajSayilari: async () => ({}), adminPrivate: async () => ({}), adminBildirimDurum: async () => ({}), adminUyeFotolar: async () => ({}) }, { get: (o, a) => a === "then" ? undefined : a in o ? o[a] : typeof a === "string" ? () => { const s = Promise.resolve([]), f = () => {}; f.then = s.then.bind(s); f.catch = s.catch.bind(s); f.finally = s.finally.bind(s); return f } : undefined, set: (o, a, v) => (o[a] = v, true) });
    R.admin = true; R.uid = "u0"; R.owners = ["u0"]; R.mods = []; R.usersRaw = US; US.forEach(u => putUser(u.id, u)); R.bans = new Set(); R.reports = [];
    const o = document.querySelector("#onb"); if (o) o.hidden = true; document.querySelectorAll("#ckb,.ply-bant").forEach(x => x.remove());
    try { localStorage.setItem("kulis_yeni_gorunum", "0") } catch (e) {} ADM.tab = "uye"; await openAdminRemote(); await bek(900); ADM.tab = "rk_reklam"; openAdminRemote(); await bek(900);
  }, tema);
  const bas = s => p.evaluate(s => document.querySelector(`#adm [data-ush="${s}"]`).click(), s), oku = () => p.evaluate(() => { const l = document.querySelector("#adm .ush-l"), e = document.querySelector("#adm"); return { n: document.querySelectorAll("#adm .ush-l").length, u: l ? [...l.querySelectorAll("[data-ikuye]")].map(x => x.dataset.ikuye) : [], t: l ? l.innerText : "", d: !!document.querySelector("#adm [data-ushn]"), tas: [...document.querySelectorAll("#adm [data-ush],#adm .ush-l *")].filter(x => { const r = x.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < 0) }).length, boy: [...document.querySelectorAll("#adm [data-ush],#adm .ush-l .ym-sat")].every(x => x.getBoundingClientRect().height >= 40), y: Math.round(e.scrollTop) } });
  try {
    await p.waitForSelector("#adm [data-ush]", { state: "attached", timeout: 15000 }); let r = await oku(); k(`${w}: şehirler listede, kapalı geliyor`, r.n === 0 && await p.locator("#adm [data-ush]").count() === 3 && !r.tas && r.boy, r);
    await p.evaluate(() => document.querySelector('#adm [data-ush="Afyonkarahisar"]').scrollIntoView({ block: "center" })); const y0 = (await oku()).y; await bas("Afyonkarahisar"); await p.waitForTimeout(250); r = await oku();
    k(`${w}: dokununca o şehrin üyeleri açılıyor`, r.n === 1 && r.u.join() === "u7,u9" && /baykuş/.test(r.t) && /Profilinde gözüküyor/.test(r.t) && /Üyelere gizli/.test(r.t) && /1 üye listede yok/.test(r.t) && !r.tas && r.boy, r); k(`${w}: ekran yerinden oynamıyor`, Math.abs(r.y - y0) < 3, [y0, r.y]);
    if (EKRAN) await p.screenshot({ path: `${EKRAN}/klasik-sehir-${w}.png` });
    await bas("İstanbul"); await p.waitForTimeout(200); r = await oku(); k(`${w}: başka şehre geçince öncekiler kapanıyor, 60 üye geliyor`, r.n === 1 && r.u.length === 60 && r.d, [r.n, r.u.length]);
    await p.evaluate(() => document.querySelector("#adm [data-ushn]").click()); await p.waitForTimeout(200); r = await oku(); k(`${w}: Daha fazla göster kalanları açıyor`, r.u.length === 70 && !r.d, r.u.length);
    await bas("İstanbul"); await p.waitForTimeout(200); r = await oku(); k(`${w}: ikinci dokunuş kapatıyor`, r.n === 0, r.n);
    await bas("Afyonkarahisar"); await p.waitForTimeout(200); await p.evaluate(() => document.querySelector('#adm [data-ikuye="u7"]').click()); await p.waitForTimeout(500); const a = await p.evaluate(() => ({ t: ADM.tab, ac: !!document.querySelector("#adm .au.op .au-det"), y: (document.querySelector("#adm .au.op") || {}).innerText || "" })); k(`${w}: üyeye dokununca kartı açılıyor`, a.t === "uye" && a.ac && /baykuş/.test(a.y), a);
    k(`${w}: kod hatası yok`, !hata.length, hata);
  } catch (e) { k(`${w}: test yarıda kaldı`, false, String(e).slice(0, 300)) }
  await ctx.close();
}
await b.close(); console.log(kalan ? `❌ ${kalan} sorun` : "✅ hepsi temiz"); process.exit(kalan ? 1 : 0);
