// Panelde üye arama kutusu (Berk, 28 Aralık 2026): çarpı tek dokunuşta siler, telefonda ve tablette her harfte ekran sekmez.
// Sekmenin sebebi: her harfte kutu silinip yeniden çiziliyor (klavye kapanıp açılıyor), liste kısalınca da sayfa yukarı kayıyordu.
// İki panel, sahte veri. Elle: HEDEF_URL=http://localhost:8765/ CHROME=/usr/bin/google-chrome node tests/site/panel-ara.mjs
import { chromium } from "playwright";
const SITE = process.env.HEDEF_URL || "https://kulistr.com/beta/", kaynak = new URL(SITE).origin, EKRAN = process.env.EKRAN_DIR;
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}); let kalan = 0;
const k = (ad, ok, not = "") => { console.log(`${ok ? "✅" : "❌"} ${ad}${ok ? "" : " — " + JSON.stringify(not)}`); if (!ok) kalan++ };
// kutunun yeri, odağı ve aynı kutu olup olmadığı
const izle = s => { const q = document.querySelector(s); window.KUTU = q; window.BLUR = 0; q.addEventListener("blur", () => BLUR++); return Math.round(q.getBoundingClientRect().top) };
const bak = ([s, x, l]) => { const q = document.querySelector(s), c = document.querySelector(x), r = c && c.getBoundingClientRect(), i = q.getBoundingClientRect(); return { v: q.value, y: Math.round(i.top), ayni: q === window.KUTU, odak: document.activeElement === q, blur: BLUR, im: q.selectionStart, n: document.querySelectorAll(l).length, x: !!c && c.offsetWidth > 0, xBoy: c ? Math.min(r.width, r.height) : 0, xIc: !!c && r.right <= i.right + 1 && r.left > i.left + i.width / 2 } };
for (const [w, h, tema] of [[390, 844, "dark"], [320, 640, "light"], [820, 1180, "dark"], [1180, 820, "light"], [1280, 800, "dark"]]) {
  const dok = w !== 1280, ctx = await b.newContext({ viewport: { width: w, height: h }, locale: "tr-TR", timezoneId: "Europe/Istanbul", serviceWorkers: "block", ...(dok ? { isMobile: true, hasTouch: true } : {}) });
  await ctx.route("**/*", r => { const u = r.request().url(); if (/kulis-db/.test(u)) return r.fulfill({ status: 200, contentType: "text/javascript", body: "" }); return u.startsWith(kaynak) || /^(data|blob):/.test(u) ? r.continue() : r.abort() });
  const p = await ctx.newPage(), hata = []; p.on("pageerror", e => { const t = String(e.stack || e); if (!/dynamically imported/.test(t)) hata.push(t.slice(0, 250)) });
  await p.goto(SITE + "?_=" + Date.now(), { waitUntil: "load" }); await p.waitForFunction(() => typeof openAdminRemote === "function" && typeof R !== "undefined");
  await p.evaluate(async tema => {
    document.documentElement.setAttribute("data-theme", tema); const n = Date.now(), bek = ms => new Promise(r => setTimeout(r, ms));
    const US = Array.from({ length: 200 }, (_, i) => ({ id: "u" + i, n: i === 7 ? "baykuş" : i === 9 ? "bayram" : "uye" + i, g: i % 2 ? "Kadın" : "Erkek", s: Object.keys(Z)[i % 12], age: "25-29", c: "#7CC4FF", createdAt: n - (i + 1) * 36e5, lastSeen: n - i * 6e5 }));
    window.KDB = new Proxy({ tumUyeler: async () => US, uyeSayisi: async () => 200, istatistik: async () => [], adminMesajSayilari: async () => ({}), adminPrivate: async () => ({}), adminBildirimDurum: async () => ({}), adminUyeFotolar: async () => ({}) }, { get: (o, a) => a === "then" ? undefined : a in o ? o[a] : typeof a === "string" ? () => { const s = Promise.resolve([]), f = () => {}; f.then = s.then.bind(s); f.catch = s.catch.bind(s); f.finally = s.finally.bind(s); return f } : undefined, set: (o, a, v) => (o[a] = v, true) });
    R.admin = true; R.uid = "u0"; R.owners = ["u0"]; R.mods = []; R.usersRaw = US; US.forEach(u => putUser(u.id, u)); R.bans = new Set(); R.reports = [];
    const o = document.querySelector("#onb"); if (o) o.hidden = true; document.querySelectorAll("#ckb,.ply-bant").forEach(x => x.remove());
    try { localStorage.setItem("kulis_yeni_gorunum", "0") } catch (e) {} ADM.tab = "uye"; await openAdminRemote(); await bek(900); ADM.tab = "uye"; ADM.f = "hepsi"; openAdminRemote(); await bek(400);
  }, tema);
  const dene = async (ad, f, S, X, L, kaydir) => {
    const E = `${w} ${ad}`, s = [S, X, L]; let r;
    await f.evaluate(kaydir); await p.waitForTimeout(150); await f.focus(S); await p.waitForTimeout(150); const y0 = await f.evaluate(izle, S), dur = [];
    r = await f.evaluate(bak, s); k(`${E}: kutu boşken çarpı yok`, !r.x, r);
    for (const c of "bayk") { await p.keyboard.type(c); await p.waitForTimeout(60); dur.push(await f.evaluate(bak, s)) }
    r = dur[3]; k(`${E}: yazarken kutu aynı kalıyor, odak gitmiyor`, dur.every(x => x.ayni && x.odak && !x.blur), dur);
    k(`${E}: yazarken ekran yerinden oynamıyor`, dur.every(x => x.y === y0), [y0, dur.map(x => x.y)]);
    k(`${E}: arama doğru süzüyor`, dur[2].n === 2 && r.n === 1 && r.v === "bayk", dur.map(x => x.n));
    k(`${E}: çarpı kutunun içinde sağda, parmağa yeter boyda`, r.x && r.xIc && r.xBoy >= 44, r);
    await p.keyboard.press("ArrowLeft"); await p.keyboard.type("z"); await p.waitForTimeout(60); r = await f.evaluate(bak, s); k(`${E}: ortadan yazınca imleç yerinde`, r.v === "bayzk" && r.im === 4 && r.n === 0 && r.y === y0, r); await p.keyboard.press("Backspace");
    if (ad === "Klasik") { r = await p.evaluate(() => { openAdminRemote(); openAdminRemote(); return true }); r = await f.evaluate(bak, s); k(`${E}: arkadan veri gelip ekran tazelenince de klavye kapanmıyor`, r.ayni && r.odak && !r.blur && r.y === y0 && r.n === 1, r);
      r = await p.evaluate(() => [".ym-uara", ".au-chips", ".au-list", ".ym-uye4", ".adm-alt", ".adm-top"].map(x => document.querySelectorAll("#adm " + x).length)); k(`${E}: hiçbir parça çiftlenmiyor, eksilmiyor`, r.every(x => x === 1), r) }
    if (EKRAN) await p.screenshot({ path: `${EKRAN}/${ad}-${w}.png` });
    const cr = f.locator(X); await (dok ? cr.tap() : cr.click()); await p.waitForTimeout(120); r = await f.evaluate(bak, s);
    k(`${E}: çarpı tek dokunuşta hepsini siliyor, liste geri geliyor`, r.v === "" && r.n >= 60 && !r.x, r); k(`${E}: silince klavye açık kalıyor, ekran oynamıyor`, r.ayni && r.odak && !r.blur && r.y === y0, [y0, r]);
    await p.keyboard.type("bayk"); await p.waitForTimeout(60); r = await f.evaluate(bak, s); k(`${E}: sildikten sonra yeniden aranıyor`, r.n === 1 && r.x, r);
    if (ad === "Klasik") { await f.locator(L).first().click(); await p.waitForTimeout(200); r = await p.evaluate(() => ({ ac: !!document.querySelector("#adm .au.op .au-det"), q: document.querySelector("#auQ").value })); k(`${E}: bulunan üye açılıyor, arama duruyor`, r.ac && r.q === "bayk", r); await p.evaluate(() => { ADM.f = "kadin"; ADM.open = null; openAdminRemote() });
      await p.locator('#adm [data-auf="hepsi"]').click(); r = await p.evaluate(() => { const s = document.querySelector("#auSrt"); s.value = "itiraf"; s.onchange(); return [ADM.f, ADM.sira, document.querySelectorAll("#adm .au-row").length] }); k(`${E}: süzgeç ve sıralama çalışıyor`, r[0] === "hepsi" && r[1] === "itiraf" && r[2] === 1, r) }
    k(`${E}: yana taşma yok, sayfa hatası yok`, await f.evaluate(() => document.documentElement.scrollWidth <= innerWidth) && !hata.length, hata) };
  await dene("Klasik", p.mainFrame(), "#auQ", "#auQx", "#adm .au-row", () => { const a = document.querySelector("#adm"); a.scrollTop += document.querySelector("#auQ").getBoundingClientRect().top - 90 });
  await p.evaluate(() => yeniPanelAc("2")); let f; for (let i = 0; i < 60; i++) { f = p.frames().find(x => x !== p.mainFrame() && x.parentFrame() === p.mainFrame()); if (f && await f.evaluate(() => !!document.querySelector("#v2oz b")).catch(() => false)) break; await p.waitForTimeout(150) }
  await f.evaluate(() => V2T.git("uyeler")); await p.waitForTimeout(500);
  await dene("Pano", f, "#uAra", "#uAraX", "#uyeL .row.uy", () => scrollTo(0, scrollY + document.querySelector("#uAra").getBoundingClientRect().top - 90));
  await ctx.close();
}
await b.close(); console.log(kalan ? `${kalan} sorun` : "hepsi temiz"); process.exit(kalan ? 1 : 0);
