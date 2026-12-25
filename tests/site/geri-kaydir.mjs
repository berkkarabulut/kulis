// iPhone uygulamasında sol kenardan sağa çekince geri gitme (h8-geri-kaydir.js, 25 Aralık 2026, Berk istedi).
// Gerçek dokunma olaylarıyla (CDP), iPhone uygulaması taklidiyle: sohbet, bütün pencereler, sekmeler, Eşleş kartı, mesaj cevaplama, vazgeçme.
// Android'de hiç çalışmadığına, Safari'de tarayıcının kendi geri hareketiyle birlikte iki adım geri atmadığına da bakar. Gerçek iPhone tarafı: .github/workflows/ios-geri-test.yml
// Kullanım: (cd dist && python3 -m http.server 8765 &) ; node tests/site/geri-kaydir.mjs
import pw from "playwright";
const { chromium, devices } = pw;
const SITE = process.env.SITE || process.env.HEDEF_URL || "http://localhost:8765/";
const browser = await chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}) });
const sonuc = [];
const kaydet = (ad, ok, not = "") => { sonuc.push({ ad, ok: !!ok }); console.log(`${ok ? "✅" : "❌"} ${ad}${!ok && not !== "" ? " — " + (typeof not === "string" ? not : JSON.stringify(not)) : ""}`); };
const tel = (w, h, ek = {}) => ({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: devices["iPhone 13"].userAgent, ...ek });
const CIHAZLAR = [["iphone", tel(390, 763), "ios"], ["kucuk", tel(320, 548), "ios"], ["buyuk-acik", tel(430, 850, { colorScheme: "light" }), "ios"], ["ipad", tel(820, 1130), "ios"], ["ipad-yan", tel(1180, 770), "ios"], ["android", tel(412, 800, { userAgent: devices["Pixel 5"].userAgent }), "android"], ["safari", tel(390, 664), ""]].filter(c => !process.env.CIHAZ || process.env.CIHAZ.split(",").includes(c[0]));
for (const [cad, cihaz, kabuk] of CIHAZLAR) {
  const ctx = await browser.newContext({ ...cihaz, locale: "tr-TR", serviceWorkers: "block" }), on = `[${cad}] `, W = cihaz.viewport.width, H = cihaz.viewport.height;
  await ctx.route(/gstatic|googleapis|cloudfunctions|google|facebook|run\.app|giphy/, r => r.abort());
  await ctx.route(/assets\/kulis-db|kulis-db\.js/, r => r.fulfill({ status: 200, contentType: "text/javascript", body: "" }));
  await ctx.addInitScript(k => { if (k) window.Capacitor = { isNativePlatform: () => true, getPlatform: () => k, Plugins: {}, isPluginAvailable: () => false };
    try { localStorage.setItem("kulis_cerez", "0"); localStorage.setItem("arcana_consent", "no"); localStorage.setItem("kulis_push_asked", "true"); localStorage.setItem("kulis_ds_karsila", "1") } catch (e) {} }, kabuk);
  const p = await ctx.newPage(); p._hata = []; p.on("pageerror", e => p._hata.push(String(e.stack || e).replace(/\s+/g, " ").slice(0, 300)));
  await p.goto(SITE, { waitUntil: "load" }); await p.waitForFunction(() => typeof fotoOnizle === "function" && typeof REMOTE !== "undefined" && REMOTE); await p.waitForTimeout(600);
  await p.evaluate(() => {
    window.uyu = t => new Promise(r => setTimeout(r, t)); window.olana = async (f, ms = 6000) => { const b = performance.now(); while (performance.now() - b < ms) { if (f()) return true; await uyu(20) } return false };
    const Y = window.Y = { giden: [], yukleme: 1500, cb: null, hata: 0 };
    const bos = () => { const s = Promise.resolve(null), f = () => {}; f.then = s.then.bind(s); f.catch = s.catch.bind(s); f.finally = s.finally.bind(s); return f };
    const g = { uid: "u_ben", yeniMesajId: () => "k" + Math.random().toString(36).slice(2), upload: async (d, b, ext) => { await uyu(Y.yukleme); if (Y.hata) { Y.hata--; throw new Error("ağ") } Y.son = { kb: Math.round(b.size / 1024), w: b._w, h: b._h, tip: b.type, blob: b }; return `https://firebasestorage.googleapis.com/v0/b/x/o/m%2Fu%2F${Date.now()}_${b._w || 0}x${b._h || 0}.${ext}?alt=media` },
      sendMedia: async (cid, m, cikar, kid) => { await uyu(60); Y.giden.push({ ...m, kid }); cikar && cikar(); Y.liste.push({ id: kid || "s" + Y.giden.length, uid: "u_ben", ...m, t: m.t || "", ts: Date.now() }); Y.cb([...Y.liste], { hepsi: true, n: 50 }) },
      sendMsg: async (cid, t, re, gif) => { await uyu(60); Y.giden.push({ t, g: gif }); Y.liste.push({ id: "t" + Y.giden.length, uid: "u_ben", t, g: gif, ts: Date.now() }); Y.cb([...Y.liste], { hepsi: true, n: 50 }) },
      gifAra: async q => { await uyu(120); return Array.from({ length: 24 }, (_, i) => ({ id: "gifKimlik" + (q ? "q" : "a") + i, w: 200, h: 120 + i % 5 * 20 })) }, listenMsgs: (cid, cb) => { Y.cb = cb; Y.liste = Array.from({ length: 40 }, (_, i) => ({ id: "m" + i, uid: i % 2 ? "u_o" : "u_ben", t: "eski mesaj " + i, ts: Date.now() - (60 - i) * 6e4 })); setTimeout(() => cb([...Y.liste], { hepsi: true, n: 50 }), 10) }, stopMsgs() {}, mesajYukleniyor: () => false };
    window.KDB = new Proxy(g, { get: (o, k) => k in o ? o[k] : typeof k === "string" && k !== "then" ? bos : undefined, set: (o, k, v) => (o[k] = v, true) });
    const ob = document.querySelector("#onb"); if (ob) ob.hidden = true; document.querySelectorAll("#ckb,.ply-bant").forEach(x => x.remove());
    state.me = { n: "ben", s: "koc", g: "Erkek", c: "#ff8800", b: { d: 1, m: 1, y: 1990 }, age: "25-34", bio: "" }; state.premium = true; R.uid = "u_ben"; R.acilis = R.acilis || true;
    U.u_o = { n: "karsi", s: "akrep", c: "#7CC4FF", g: "Kadın", age: "25-29", bio: "", stat: [0, 0, 0], since: "" };
    state.chats = [{ id: "c1", u: "u_o", status: "open", msgs: [], lastAt: Date.now(), srvN: 40 }]; openChat(0);
    // donma ölçer: kare araları
    window.kareBas = () => { const K = window.K = { l: [], c: 1 }; let s = performance.now(); const f = () => { const n = performance.now(); K.l.push(n - s); s = n; if (K.c) requestAnimationFrame(f) }; requestAnimationFrame(f) };
    window.kareBit = () => { K.c = 0; return Math.round(Math.max(...K.l.slice(1), 0)) };
  });
  await p.waitForTimeout(600); const cdp = await ctx.newCDPSession(p);
  await p.evaluate(() => {
    window.sohbette = () => openIdx === 0 && document.querySelector("#chat").classList.contains("open");
    window.sheetAcik = () => document.querySelector("#scrim").classList.contains("open");
    window.temizle = async () => { try { closeSheet() } catch (e) {} document.querySelectorAll(".cf-scrim,#mdOn,#tekV,#hkV,#hkO").forEach(x => x.remove()); if (openIdx !== 0) openChat(0); await uyu(500) };
    const m = [...Y.liste.slice(0, 40), { id: "foto1", uid: "u_o", kind: "img", src: "icons/icon-192.png", t: "", ts: Date.now() - 5e3 }, { id: "tek1", uid: "u_o", kind: "img", tek: true, src: "icons/icon-192.png", t: "", ts: Date.now() - 4e3 }, { id: "yeni1", uid: "u_ben", t: "az önce yazdım", ts: Date.now() - 3e3 }]; KDB.listenMsgs = (cid, cb) => { Y.cb = cb; Y.liste = [...m]; setTimeout(() => cb([...m], { hepsi: true, n: 50 }), 10) }; Y.liste = m; Y.cb([...m], { hepsi: true, n: 50 });
  });
  await p.waitForTimeout(500);
  const gonder = (type, l) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: l.map(([x, y]) => ({ x, y })) });
  // (x0,y0)'dan dx,dy kadar çek. sonra: parmak kalkmadan önce yapılacak iş. geri: bitirmeden bu x'e dön
  async function cek(x0, y0, dx, dy = 0, { adim = 12, ara = 14, birak = true, bekle = 0, geri = null, iptal = false } = {}) {
    await gonder("touchStart", [[x0, y0]]);
    for (let i = 1; i <= adim; i++) { await gonder("touchMove", [[x0 + dx * i / adim, y0 + dy * i / adim]]); await p.waitForTimeout(ara) }
    if (geri !== null) for (let i = 1; i <= 8; i++) { await gonder("touchMove", [[x0 + dx + (geri - x0 - dx) * i / 8, y0 + dy]]); await p.waitForTimeout(ara) }
    if (bekle) await p.waitForTimeout(bekle);
    if (birak) await gonder(iptal ? "touchCancel" : "touchEnd", []);
  }
  const d = () => p.evaluate(() => ({ sohbet: sohbette(), pencere: sheetAcik(), sekme: state.tab, kay: document.querySelector("#chat").style.translate, ok: (document.querySelector("#gkOk") || { style: {} }).style.opacity || "", cek: document.documentElement.classList.contains("gk-cek"), cevap: !!document.querySelector("#cvBar") }));
  const bek = ms => p.waitForTimeout(ms), adim = async (ad, fn) => { try { await fn() } catch (e) { kaydet(on + ad + ": yarıda kesildi", false, String(e.message || e).replace(/\s+/g, " ").slice(0, 300)) } };
  let r; const Y = Math.round(H * .5);
  if (cad === "android") {
    await p.evaluate(() => temizle()); await cek(6, Y, W * .7, 0, { birak: false }); r = await d();
    kaydet(on + "Telefonun kendi geri hareketi olan yerde bizimki çalışmıyor", r.sohbet && !r.kay && !r.ok && !r.cek, r); await ctx.close(); continue;
  }
  await adim("sohbet", async () => {
    await p.evaluate(() => temizle()); await cek(6, Y, W * .5, 0, { birak: false }); r = await d();
    kaydet(on + "Sohbet parmağın altında kayıyor", r.kay.startsWith(Math.round(W * .5) + "px") || Math.abs(parseFloat(r.kay) - W * .5) < 2, r);
    r = await p.evaluate(() => { const g = s => { const e = document.querySelector(s); return !!e && getComputedStyle(e).visibility === "visible" }; return g(".shell") && g(".nav") }); kaydet(on + "Altta sayfa ve menü görünüyor", r);
    if (process.env.EKRAN_DIR) await p.screenshot({ path: `${process.env.EKRAN_DIR}/${cad}-sohbet.png` });
    await gonder("touchEnd", []); await bek(450); r = await d(); kaydet(on + "Yarıya kadar çekip bırakınca sohbet kapanıyor, iz kalmıyor", !r.sohbet && !r.kay && !r.cek, r);
    await p.evaluate(() => temizle()); r = await d(); kaydet(on + "Yeniden açınca sohbet yerli yerinde", r.sohbet && !r.kay, r);
    await cek(6, Y, W * .22, 0, { bekle: 160 }); await bek(450); r = await d(); kaydet(on + "Az çekip bırakınca sohbet açık kalıyor", r.sohbet && !r.kay && !r.cek, r);
    await cek(6, Y, 80, 0, { adim: 4, ara: 2 }); await bek(450); r = await d(); kaydet(on + "Kısa ama hızlı çekince kapanıyor", !r.sohbet, r);
    await p.evaluate(() => temizle()); await cek(6, Y, W * .6, 0, { geri: 20 }); await bek(450); r = await d(); kaydet(on + "Çekip geri itince vazgeçiyor", r.sohbet && !r.kay, r);
    await cek(6, Y, W * .6, 0, { iptal: true }); await bek(450); r = await d(); kaydet(on + "Telefon hareketi keserse (arama, bildirim) sohbet açık kalıyor", r.sohbet && !r.kay && !r.cek, r);
    await cek(6, Y, W * .5, 0, { birak: false }); await gonder("touchStart", [[6 + W * .5, Y], [W * .8, Y + 60]]); await gonder("touchEnd", []); await bek(450); r = await d(); kaydet(on + "İkinci parmak değerse vazgeçiyor", r.sohbet && !r.kay, r);
    await cek(6, H * .35, 20, H * .3); await bek(300); r = await d(); kaydet(on + "Kenardan dikey kaydırma geri sayılmıyor", r.sohbet && !r.kay, r);
    r = await p.evaluate(() => { const m = document.querySelector("#msgs"); m.scrollTop = 300; return m.scrollTop }); await bek(150); await cek(6, H * .35, 4, H * .25); await bek(400); r = [r, await p.evaluate(() => document.querySelector("#msgs").scrollTop)]; const kenarda = await p.evaluate(y => !!document.elementFromPoint(6, y).closest("#msgs"), Math.round(H * .35)); /* geniş ekranda sohbet ortada durur */ kaydet(on + "Kenardan dikey çekince mesajlar kayıyor", !kenarda || Math.abs(r[0] - r[1]) > 40, r);
  });
  await adim("mesaj", async () => {
    const yer = () => p.evaluate(() => { const m = document.querySelector("#msgs"); m.scrollTop = m.scrollHeight; const e = [...m.querySelectorAll(".m[data-mid]:not(.me)")].filter(x => /eski/.test(x.textContent)).pop(); e.scrollIntoView({ block: "center" }); const k = e.getBoundingClientRect(); return { x: k.left, w: k.width, y: k.top + k.height / 2 } });
    await p.evaluate(() => temizle()); let y = await yer(); await bek(200); const ic = Math.max(y.x + 30, 44); await cek(ic, y.y, 100); await bek(400); r = await d();
    kaydet(on + "Mesajı içeriden sağa çekince cevaplama aynen çalışıyor", r.sohbet && r.cevap, { ...r, y });
    await p.evaluate(() => temizle()); await p.evaluate(() => { const x = document.querySelector("#cvX"); x && x.click() }); y = await yer(); await bek(200); await cek(28, y.y, W * .5); await bek(450); r = await d();
    kaydet(on + "Mesajın üstünden ama kenardan çekince geri gidiyor, cevap açılmıyor", !r.sohbet && !r.cevap, r);
    await p.evaluate(() => temizle()); y = await yer(); await bek(200); await gonder("touchStart", [[28, y.y]]); await bek(120); for (const x of [40, 60, 80]) { await gonder("touchMove", [[x, y.y]]); await bek(20) } await bek(700); r = await d(); await gonder("touchEnd", []); await bek(400);
    kaydet(on + "Çekerken uzun basma menüsü açılmıyor", !r.pencere, r);
    await p.evaluate(() => temizle()); await p.evaluate(() => { const t = document.querySelector("#mIn"); t.focus(); t.value = "yarım kalan yazı"; t.dispatchEvent(new Event("input", { bubbles: true })) }); await cek(6, Y, W * .5); await bek(450); r = await d(); await p.evaluate(() => temizle()); const t = await p.evaluate(() => document.querySelector("#mIn").value);
    kaydet(on + "Yazarken çekince kapanıyor, yazdığın taslakta duruyor", !r.sohbet && t === "yarım kalan yazı", { r, t }); await p.evaluate(() => { const t = document.querySelector("#mIn"); t.value = ""; t.dispatchEvent(new Event("input", { bubbles: true })) });
  });
  const PENCERE = [
    ["Büyütülmüş fotoğraf", () => zoomImg("icons/icon-192.png"), () => !!document.querySelector(".cf-scrim")],
    ["Fotoğraf önizlemesi", async () => { const c = document.createElement("canvas"); c.width = c.height = 60; const b = await new Promise(r => c.toBlob(r)); fotoOnizle(state.chats[0], new File([b], "a.png", { type: "image/png" })) }, () => !!document.querySelector("#mdOn")],
    ["Tek görünümlük fotoğraf", () => { const c = state.chats[0]; tekGoster(c, { id: "tekx", src: "icons/icon-192.png" }) }, () => !!document.querySelector("#tekV")],
    ["Şikâyet penceresi", () => document.querySelector("#cRep").click(), () => sheetAcik()],
    ["GIF penceresi", () => document.querySelector("#gifB").click(), () => sheetAcik()],
    ["Oyun menüsü", () => document.querySelector("#oyB").click(), () => sheetAcik()],
    ["Mesaj menüsü", () => mesajMenu(document.querySelector('#msgs .m[data-mid="yeni1"]')), () => sheetAcik()],
    ["Sohbette arama", () => document.querySelector("#cAra").click(), () => !!document.querySelector("#araBar")],
    ["Mesaj seçme", () => { mesajMenu(document.querySelector('#msgs .m[data-mid="yeni1"]')); document.querySelector("#mmSec").click() }, () => !!document.querySelector("#secBar")],
    ["Mesaj düzenleme", () => { mesajMenu(document.querySelector('#msgs .m[data-mid="yeni1"]')); document.querySelector("#mmDz").click() }, () => !!document.querySelector("#dzBar")],
    ["Cevaplama", () => { mesajMenu(document.querySelector('#msgs .m[data-mid="m38"]')); document.querySelector("#mmCv").click() }, () => !!document.querySelector("#cvBar")],
    ["Premium penceresi", () => premiumGate("Deneme", "yazı"), () => !!document.querySelector(".cf-scrim")]];
  for (const [ad, ac, acikMi] of PENCERE) await adim(ad, async () => {
    await p.evaluate(() => temizle()); await p.evaluate(ac); await bek(600); const a = await p.evaluate(acikMi); await cek(5, Y, 130); await bek(500); const s = await p.evaluate(acikMi); r = await d();
    kaydet(on + `${ad}: çekince sadece o kapanıyor, sohbet açık kalıyor`, a && !s && r.sohbet && !r.kay && (r.ok === "" || r.ok === "0"), { a, s, ...r });
  });
  await adim("arama", async () => { await p.evaluate(() => temizle()); await p.evaluate(() => { if (!document.querySelector("#callscr")) document.body.insertAdjacentHTML("beforeend", '<div id="callscr" class="callscr"></div>'); document.querySelector("#callscr").classList.add("open") }); await cek(5, Y, W * .6); await bek(400); r = await d(); const a = await p.evaluate(() => { const c = document.querySelector("#callscr"), o = c.classList.contains("open"); c.classList.remove("open"); return o }); kaydet(on + "Aramadayken çekince hiçbir şey olmuyor", a && r.sohbet && !r.kay && !r.ok, r) });
  if (!kabuk) await adim("safari", async () => {
    const say = async (ad, fn, sohbetKalsin) => { await p.evaluate(async () => { state.tab = "akis"; render(); state.tab = "ben"; render(); state.tab = "mesajlar"; render(); await temizle(); await uyu(900) }); await fn(); await bek(900); r = await d(); kaydet(on + ad, r.sohbet === !!sohbetKalsin && r.sekme === "mesajlar" && !r.kay && !r.cek, r) };
    await say("Bizimki geri götürdükten hemen sonra tarayıcınınki de gelirse tek adım geri", async () => { await cek(6, Y, W * .5); await bek(330); await p.evaluate(() => history.back()) });
    await say("Tarayıcınınki parmak kalkmadan geri götürürse bizimki karışmıyor", async () => { await cek(6, Y, W * .5, 0, { birak: false }); await p.evaluate(() => history.back()); await bek(120); await gonder("touchEnd", []) });
    await say("Tarayıcınınki tam kapanırken gelirse tek adım geri", async () => { await cek(6, Y, W * .5); await p.evaluate(() => history.back()) });
    await say("Tarayıcı dokunmayı kesip kendi geri götürürse tek adım geri", async () => { await cek(6, Y, W * .5, 0, { iptal: true }); await p.evaluate(() => history.back()) });
    await say("Çekince geri gittikten sonra geri tuşu yine çalışıyor", async () => { await cek(6, Y, W * .5); await bek(1200); await p.evaluate(() => { openChat(0) }); await bek(300); await p.evaluate(() => history.back()) });
  });
  await adim("sekmeler", async () => {
    await p.evaluate(async () => { closeSheet(); if (openIdx >= 0) closeChat(); state.tab = "akis"; render(); await uyu(100); state.tab = "mesajlar"; render(); await uyu(100); state.tab = "ben"; render(); await uyu(1500); closeSheet(); await uyu(300) });/* "Uygulamaya hoş geldin" penceresi sohbetten çıkınca açılıyor */
    if (process.env.EKRAN_DIR) { await cek(5, Y, 90, 0, { birak: false }); await p.screenshot({ path: `${process.env.EKRAN_DIR}/${cad}-sekme.png` }); await gonder("touchCancel", []); await bek(300) }
    await cek(5, Y, 40, 0, { bekle: 160 }); await bek(350); const a = (await d()).sekme; await cek(5, Y, 130); await bek(350); const b = (await d()).sekme; await cek(5, Y, 130); await bek(350); const c = (await d()).sekme; await cek(5, Y, 130); await bek(350); r = await d();
    kaydet(on + "Sekmeler sırayla geri: Profil → Mesajlar → Akış, Akış'ta duruyor", a === "ben" && b === "mesajlar" && c === "akis" && r.sekme === "akis" && r.ok === "", { a, b, c, r });
    await p.evaluate(async () => { state.tab = "mesajlar"; render(); await uyu(100); openChat(0); await uyu(400) }); await cek(5, Y, W * .5); await bek(450); r = await d(); kaydet(on + "Sohbetten çıkınca Mesajlar'a dönüyor", !r.sohbet && r.sekme === "mesajlar", r);
  });
  await adim("yasal", async () => { await p.evaluate(() => { state.tab = "akis"; render(); return showLegal() }); await p.waitForFunction(() => document.querySelector("#legal.open")); await bek(300); await cek(5, Y, W * .5, 0, { birak: false }); const k = await p.evaluate(() => document.querySelector("#legal").style.translate); await gonder("touchEnd", []); await bek(450); r = await p.evaluate(() => ({ a: !!document.querySelector("#legal.open"), t: document.querySelector("#legal").style.translate })); kaydet(on + "Kullanım koşulları kayarak kapanıyor", parseFloat(k) > 50 && !r.a && !r.t, { k, r }) });
  await adim("esles", async () => {
    r = await p.evaluate(async () => { state.tab = "akis"; render(); sw.mode = "esles"; state.tab = "kesfet"; render(); await uyu(300); view.insertAdjacentHTML("beforeend", '<div id="dnmK" style="position:fixed;left:14px;right:14px;top:200px;height:200px;z-index:9;background:#234;touch-action:pan-y"></div>'); window.DK = { al: 0 }; const e = document.querySelector("#dnmK"); window.sw0 = sw.busy; sw.busy = false; const f0 = fling; fling = (el, c, l) => { DK.al++ }; dragCard(e, { id: "x" }); DK.geri = () => { fling = f0; e.remove() }; return state.tab });
    await cek(60, 300, 160); await bek(200); const a = await p.evaluate(() => [DK.al, state.tab]); await cek(18, 300, 160); await bek(400); const b = await p.evaluate(() => { const x = [DK.al, state.tab]; DK.geri(); return x });
    kaydet(on + "Eşleş kartı içeriden çekilince beğeni, kenardan çekilince geri", a[0] === 1 && a[1] === "kesfet" && b[0] === 1 && b[1] === "akis", { a, b });
  });
  await adim("yatay", async () => {
    await p.evaluate(async () => { state.tab = "ben"; render(); await uyu(200); document.body.insertAdjacentHTML("beforeend", '<div id="dnmY" style="position:fixed;left:0;right:0;top:220px;height:120px;z-index:9;overflow-x:auto;background:#345"><div style="width:3000px;height:100px"></div></div>'); document.querySelector("#dnmY").scrollLeft = 600 });
    await cek(120, 280, 120); await bek(500); const a = await p.evaluate(() => [document.querySelector("#dnmY").scrollLeft, state.tab]); await cek(8, 280, 130); await bek(400); const b = await p.evaluate(() => { const x = state.tab; document.querySelector("#dnmY").remove(); return x });
    kaydet(on + "Yatay liste içeriden çekilince kayıyor, kenardan çekilince geri", a[0] < 560 && a[1] === "ben" && b !== "ben", { a, b });
  });
  await adim("zorunlu", async () => { await p.evaluate(() => { state.tab = "ben"; render(); const e = document.createElement("div"); e.className = "cf-scrim"; e.id = "dnmZ"; e.innerHTML = "<b>zorunlu</b>"; document.body.append(e) }); await cek(5, Y, 150); await bek(300); r = await p.evaluate(() => { const e = document.querySelector("#dnmZ"), v = !!e; e && e.remove(); return [v, state.tab] }); kaydet(on + "Kapatılamayan pencere (sözleşme, cinsiyet) çekince kapanmıyor", r[0] && r[1] === "ben", r);
    await p.evaluate(() => { const o = document.querySelector("#onb"); o.hidden = false; const g = document.querySelector("#msfGeri"); if (g) g.remove() }); await cek(5, Y, 150); await bek(300); r = await p.evaluate(() => { const o = document.querySelector("#onb"), v = !o.hidden; o.hidden = true; return [v, state.tab] }); kaydet(on + "Zorunlu kayıt ekranında çekince arkada sekme değişmiyor", r[0] && r[1] === "ben", r) });
  await adim("rastgele", async () => {
    let kotu = []; for (let i = 0; i < 25; i++) { await p.evaluate(async i => { if (i % 3 === 0 && openIdx !== 0) openChat(0); if (i % 5 === 0) openSheet("<h2>Deneme</h2><p>yazı</p>"); if (i % 4 === 1) { state.tab = ["akis", "mesajlar", "ben", "kesfet"][i % 4]; render() } await uyu(60) }, i); const q = Math.random(); await cek(q < .7 ? 4 + Math.random() * 26 : 60 + Math.random() * 100, 120 + Math.random() * (H - 300), (Math.random() * .9 - .1) * W * .8, (Math.random() - .5) * 160, { adim: 3 + Math.floor(Math.random() * 8), ara: Math.random() * 16, iptal: Math.random() < .15 }); await bek(q < .5 ? 60 : 320) }
    await bek(500); r = await d(); kaydet(on + "25 rastgele çekişten sonra ekranda iz kalmıyor", !r.kay && !r.cek && (r.ok === "" || r.ok === "0"), r) });
  kaydet(on + "Sayfa hatası yok", !p._hata.length, p._hata.slice(0, 3).join(" | ")); await ctx.close();
}
await browser.close(); const k = sonuc.filter(x => !x.ok); console.log(`SONUC ${sonuc.length - k.length}/${sonuc.length} geçti` + (k.length ? " KALAN: " + k.map(x => x.ad).join("; ") : "")); process.exit(k.length ? 1 : 0);
