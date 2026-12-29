// Ekip ve yetkiler ekranı (Berk, 29 Aralık 2026): yönetici eklemek ve çıkarmak sadece site sahibinde. Sahte veri, sunucu yok.
// Elle: HEDEF_URL=http://localhost:8765/ CHROME=/usr/bin/google-chrome node tests/site/yetki-ekran.mjs
import { chromium } from "playwright";
const SITE = process.env.HEDEF_URL || "https://kulistr.com/beta/", kaynak = new URL(SITE).origin, EKRAN = process.env.EKRAN_DIR;
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}); let kalan = 0;
const k = (ad, ok, not = "") => { console.log(`${ok ? "✅" : "❌"} ${ad}${ok ? "" : " — " + JSON.stringify(not)}`); if (!ok) kalan++ };
for (const [w, h] of [[320, 640], [390, 844], [1280, 800]]) for (const kim of ["sahip", "yonetici"]) {
  const E = `${w} ${kim}`, ctx = await b.newContext({ viewport: { width: w, height: h }, locale: "tr-TR", serviceWorkers: "block" });
  await ctx.route("**/*", r => { const u = r.request().url(); if (/kulis-db/.test(u)) return r.fulfill({ status: 200, contentType: "text/javascript", body: "" }); return u.startsWith(kaynak) || /^(data|blob):/.test(u) ? r.continue() : r.abort() });
  const p = await ctx.newPage(), hata = []; p.on("pageerror", e => { const t = String(e.stack || e); if (!/dynamically imported/.test(t)) hata.push(t.slice(0, 250)) });
  await p.goto(SITE + "?_=" + Date.now(), { waitUntil: "load" }); await p.waitForFunction(() => typeof openAdminRemote === "function" && typeof R !== "undefined");
  await p.evaluate(async kim => {
    const n = Date.now(), bek = ms => new Promise(r => setTimeout(r, ms)), US = ["patron", "yon1", "yon2", "mod1", "uye1"].map((x, i) => ({ id: "u" + i, n: x, g: "Kadın", s: Object.keys(Z)[i], age: "25-29", c: "#7CC4FF", createdAt: n - 1e8, lastSeen: n }));
    window.YAZ = [];
    window.KDB = new Proxy({ tumUyeler: async () => US, uyeSayisi: async () => 5, istatistik: async () => [], adminMesajSayilari: async () => ({}), adminPrivate: async () => ({}), adminBildirimDurum: async () => ({}), adminUyeFotolar: async () => ({}),
      setMods: async l => { YAZ.push(["y", [...l]]) }, setModerators: async l => { YAZ.push(["m", [...l]]) } }, { get: (o, a) => a in o ? o[a] : a === "then" ? undefined : async () => ({}) });
    R.admin = true; R.uid = kim === "sahip" ? "u0" : "u1"; R.owners = ["u0"]; R.owner = kim === "sahip"; R.mods = ["u1", "u2"]; R.moderators = ["u3"]; R.usersRaw = US; US.forEach(u => putUser(u.id, u)); R.bans = new Set(); R.reports = [];
    const o = document.querySelector("#onb"); if (o) o.hidden = true; document.querySelectorAll("#ckb,.ply-bant").forEach(x => x.remove());
    try { localStorage.setItem("kulis_yeni_gorunum", "0") } catch (e) {} ADM.tab = "mod"; await openAdminRemote(); await bek(900); ADM.tab = "mod"; openAdminRemote(); await bek(300);
  }, kim);
  await p.addStyleTag({ content: "#ckb,.ply-bant{display:none!important}" }); // çerez kutusu geç çıkıp butonun üstüne geliyor, bu testin konusu değil
  const S = kim === "sahip", r = await p.evaluate(() => ({ yon: [...document.querySelectorAll('#adm [data-yetkix^="y:"]')].map(x => x.dataset.yetkix), mod: document.querySelectorAll('#adm [data-yetkix^="m:"]').length, ekle: !!document.querySelector("#yonAdd"), modEkle: !!document.querySelector("#modAdd"), yazi: document.querySelector("#adm").innerText, tasma: document.documentElement.scrollWidth - innerWidth }));
  k(`${E}: yönetici çıkarma butonu ${S ? "var" : "yok"}`, S ? r.yon.length === 2 : r.yon.length === 0, r.yon); k(`${E}: yönetici yap butonu ${S ? "var" : "yok"}`, r.ekle === S);
  k(`${E}: moderatör ekleme ve çıkarma var`, r.modEkle && r.mod === 1, r.mod); k(`${E}: iki liste de görünüyor`, /yon2/.test(r.yazi) && /mod1/.test(r.yazi)); k(`${E}: sağa taşma yok`, r.tasma <= 0, r.tasma);
  if (EKRAN) await p.screenshot({ path: `${EKRAN}/yetki-${w}-${kim}.png` });
  const yap = async (ad, sec) => { await p.evaluate(() => { YAZ.length = 0 }); await p.fill("#modN", ad); await p.click(sec); await p.waitForTimeout(150); return p.evaluate(() => ({ y: YAZ, t: document.querySelector("#toast").textContent })) };
  let x = await yap("uye1", "#modAdd"); k(`${E}: moderatör yapınca sadece moderatör listesi yazılır`, JSON.stringify(x.y) === '[["m",["u3","u4"]]]' && /artık moderatör/.test(x.t), x);
  x = await yap("yon2", "#modAdd"); k(`${E}: yöneticiyi moderatöre indirmek ${S ? "olur" : "engellenir"}`, S ? JSON.stringify(x.y) === '[["y",["u1"]],["m",["u3","u2"]]]' : !x.y.length && /sadece site sahibi/.test(x.t), x);
  if (S) { x = await yap("mod1", "#yonAdd"); k(`${E}: yönetici yapınca iki liste de doğru`, JSON.stringify(x.y) === '[["y",["u1","u2","u3"]],["m",[]]]', x);
    await p.evaluate(() => { YAZ.length = 0 }); await p.click('[data-yetkix="y:u2"]'); await p.waitForTimeout(150); x = await p.evaluate(() => YAZ); k(`${E}: yönetici çıkarılır`, JSON.stringify(x) === '[["y",["u1"]]]', x); }
  k(`${E}: sayfada hata yok`, !hata.length, hata); await ctx.close();
}
await b.close(); console.log(kalan ? `${kalan} SORUN` : "HEPSİ TEMİZ"); process.exit(kalan ? 1 : 0);
