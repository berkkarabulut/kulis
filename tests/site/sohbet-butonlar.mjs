// Sohbet ekranındaki bütün butonlar, telefonun geri tuşu, Esc ve aramalar (22 Aralık 2026, "sohbet ekranını baştan aşağı denedin mi").
// Her pencere tek tek açılır: geri tuşu ve Esc sadece en üsttekini kapatmalı, sohbet açık kalmalı, siteden çıkmamalı. Ses kaydı penceresi kapanınca mikrofon kapanmalı.
// Aramada karşı taraf aynı sayfadaki ikinci bağlantıdır (gerçek WebRTC, sahte kamera/mikrofon). Kullanım: (cd dist && python3 -m http.server 8765 &) ; node tests/site/sohbet-butonlar.mjs
import pw from "playwright";
const { chromium, devices } = pw;
const SITE = process.env.SITE || "http://localhost:8765/";
const browser = await chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"] });
const sonuc = [];
const kaydet = (ad, ok, not = "") => { sonuc.push({ ad, ok }); console.log(`${ok ? "✅" : "❌"} ${ad}${not !== "" ? " — " + not : ""}`); };
const CIHAZLAR = [["iphone", devices["iPhone 13"]], ["dar360", { viewport: { width: 360, height: 640 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }], ["bilgisayar", { viewport: { width: 1280, height: 800 } }]].filter(c => !process.env.CIHAZ || process.env.CIHAZ.split(",").includes(c[0]));
const GIF = Buffer.from("47494638396101000100800000ff8a65ffffff21f90401000001002c00000000010001000002024401003b", "hex");
for (const [cad, cihaz] of CIHAZLAR) {
  const ctx = await browser.newContext({ ...cihaz, locale: "tr-TR", serviceWorkers: "block", permissions: ["microphone", "camera"] }), on = `[${cad}] `;
  await ctx.route(/gstatic|googleapis|cloudfunctions|google|facebook|run\.app/, r => r.abort());
  await ctx.route(/giphy\.com/, r => r.fulfill({ status: 200, contentType: "image/gif", body: GIF }));
  await ctx.route(/assets\/kulis-db|kulis-db\.js/, r => r.fulfill({ status: 200, contentType: "text/javascript", body: "" }));
  await ctx.addInitScript(() => { try { localStorage.setItem("kulis_cerez", "0"); localStorage.setItem("arcana_consent", "no"); localStorage.setItem("kulis_push_asked", "true"); localStorage.setItem("kulis_ds_karsila", "1") } catch (e) {} });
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
  await p.waitForTimeout(600); const cdp = await ctx.newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 }); let r;
  const adim = async (ad, fn) => { try { await fn() } catch (e) { kaydet(on + ad + ": yarıda kesildi", false, String(e.message || e).replace(/\s+/g, " ").slice(0, 300)) } };
  await p.evaluate(() => {
    window.sohbette = () => openIdx === 0 && document.querySelector("#chat").classList.contains("open");
    window.sheetAcik = () => document.querySelector("#scrim").classList.contains("open");
    window.temizle = async () => { try { closeSheet() } catch (e) {} document.querySelectorAll(".cf-scrim,#mdOn,#tekV,#hkV,#hkO").forEach(x => x.remove()); if (openIdx !== 0) openChat(0); await uyu(500) };
    const m = [...Y.liste.slice(0, 40), { id: "foto1", uid: "u_o", kind: "img", src: "icons/icon-192.png", t: "", ts: Date.now() - 5e3 }, { id: "tek1", uid: "u_o", kind: "img", tek: true, src: "icons/icon-192.png", t: "", ts: Date.now() - 4e3 }, { id: "yeni1", uid: "u_ben", t: "az önce yazdım", ts: Date.now() - 3e3 }]; KDB.listenMsgs = (cid, cb) => { Y.cb = cb; Y.liste = [...m]; setTimeout(() => cb([...m], { hepsi: true, n: 50 }), 10) }; Y.liste = m; Y.cb([...m], { hepsi: true, n: 50 });
  });
  await p.waitForTimeout(500);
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
  for (const [ad, ac, acikMi] of PENCERE) for (const [yol, bas] of [["geri tuşu", () => p.evaluate(() => history.back())], ["Esc", () => p.keyboard.press("Escape")]]) await adim(`${ad}, ${yol}`, async () => {
    await p.evaluate(() => temizle()); await p.evaluate(ac); await p.evaluate(() => document.body.click()); await p.waitForTimeout(600); const a = await p.evaluate(acikMi); await bas(); await p.waitForTimeout(450); const url = p.url(), s = await p.evaluate(acikMi).catch(() => "sayfa gitti"), k = await p.evaluate(() => sohbette()).catch(() => false);
    kaydet(on + `${ad}: ${yol} sadece onu kapatıyor, sohbet açık kalıyor`, a && s === false && k, a && s === false && k ? "" : JSON.stringify({ acildi: a, halaAcik: s, sohbet: k, url: url.slice(-30) }));
  });
  // yazarken simgeler gizlenir (telefonda yer açılsın diye), yazı kutusu boşalınca geri gelmeli
  await adim("simgeler", async () => {
    const say = () => p.evaluate(() => ['#chatIn [data-media="photo"]', '#chatIn [data-media="voice"]', "#oyB", "#gifB"].filter(s => { const e = document.querySelector(s); return e && e.getBoundingClientRect().width > 0 }).length), yaz = async m => { await p.evaluate(() => document.querySelector("#mIn").focus()); await p.keyboard.type(m) };
    const dar = await p.evaluate(() => innerWidth <= 600), r = {}; await p.evaluate(() => temizle()); r.acilis = await say(); await yaz("merhaba"); r.yazarken = await say(); await p.evaluate(() => document.querySelector("#mGo").click()); await p.waitForTimeout(150); r.gonder = await say(); await p.waitForTimeout(900); r.sonra = await say();
    await yaz("ikinci"); await p.keyboard.press("Enter"); await p.waitForTimeout(500); r.enter = await say(); await yaz("ab"); await p.keyboard.press("Backspace"); await p.keyboard.press("Backspace"); r.silince = await say();
    await p.evaluate(() => { Y.liste.push({ id: "cv" + Date.now(), uid: "u_o", t: "cevap", ts: Date.now() }); Y.cb([...Y.liste], { hepsi: true, n: 50 }) }); await p.waitForTimeout(300); r.cevap = await say();
    await yaz("yarım"); await p.evaluate(async () => { closeChat(); await uyu(200); openChat(0); await uyu(500) }); r.taslak = await p.evaluate(() => document.querySelector("#mIn").value); r.taslakSay = await say(); await p.evaluate(() => { const t = document.querySelector("#mIn"); t.value = ""; t.dispatchEvent(new Event("input", { bubbles: true })) }); r.bos = await say();
    await p.evaluate(async () => { await temizle(); mesajMenu(document.querySelector('#msgs .m[data-mid="yeni1"]')); document.querySelector("#mmDz").click(); await uyu(200) }); r.duzenle = await say(); await p.evaluate(() => duzenleBitir()); r.duzenleBitti = await say();
    const gizli = dar ? 0 : 4, ok = r.acilis === 4 && r.yazarken === gizli && r.gonder === 4 && r.sonra === 4 && r.enter === 4 && r.silince === 4 && r.cevap === 4 && r.taslakSay === (r.taslak ? gizli : 4) && r.bos === 4 && r.duzenle === gizli && r.duzenleBitti === 4;
    kaydet(on + "Kamera, ses, oyun ve GIF simgeleri mesaj gidince geri geliyor", ok, JSON.stringify(r)); });
  await adim("pencere yokken", async () => { await p.evaluate(() => temizle()); await p.evaluate(() => history.back()); await p.waitForTimeout(400); const a = await p.evaluate(() => openIdx < 0); await p.evaluate(() => openChat(0)); await p.waitForTimeout(400); await p.keyboard.press("Escape"); await p.waitForTimeout(300); const b = await p.evaluate(() => openIdx < 0); kaydet(on + "Pencere yokken geri tuşu ve Esc sohbeti kapatıyor", a && b, JSON.stringify({ a, b })) });
  // akışta açılan pencereler: geri tuşu siteden çıkarmamalı
  for (const [ad, ac, sec] of [["Çıkış sorusu", () => confirmLogout(), ".cf-scrim"], ["Eşleşme ekranı", () => showMatch({ u: "u_o", t: "itiraf" }), ".match-scrim"], ["Hikâye", () => { window.hkGruplar = hkGruplar = () => [{ uid: "u_o", l: [{ id: "h1", uid: "u_o", src: "icons/icon-192.png", tur: "foto", ts: Date.now() }], h: [{ id: "h1", uid: "u_o", src: "icons/icon-192.png", ts: Date.now() }] }]; try { hkAc(0, 0) } catch (e) { if (!document.querySelector("#hkV")) throw e } }, "#hkV"]]) await adim(`Akışta ${ad}`, async () => {
    await p.evaluate(async () => { try { closeSheet() } catch (e) {} if (openIdx >= 0) closeChat(); state.tab = "akis"; render(); await uyu(300) }); await p.evaluate(ac).catch(() => {}); await p.evaluate(() => document.body.click()); await p.waitForTimeout(650); const a = await p.evaluate(s => !!document.querySelector(s), sec); await p.evaluate(() => history.back()); await p.waitForTimeout(500); const y = p.url().startsWith("http"), k = y && await p.evaluate(s => !document.querySelector(s), sec);
    kaydet(on + `Akışta ${ad}: geri tuşu onu kapatıyor, siteden çıkmıyor`, a && y && k, a && y && k ? "" : JSON.stringify({ acildi: a, sitede: y, kapandi: k })); if (!y) { await p.goForward(); await p.waitForTimeout(1500) } });
  await adim("ses kaydı", async () => {
    const mik = () => p.evaluate(() => window._akis.map(s => s.getTracks().map(t => t.readyState)).flat().join());
    await p.evaluate(async () => { await temizle(); if (!window._akis) { window._akis = []; const g = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices); navigator.mediaDevices.getUserMedia = async x => { const s = await g(x); _akis.push(s); return s } } });
    for (const [yol, bas] of [["geri tuşu", () => p.evaluate(() => history.back())], ["sohbetin geri butonu", () => p.evaluate(() => document.querySelector("#cBack").click())], ["başka sohbete geçince", () => p.evaluate(() => { const c = state.chats[0]; state.chats.push({ ...c, id: "c_baska", msgs: [] }); openChat(state.chats.length - 1) })]]) {
      await p.evaluate(async () => { await temizle(); _akis.length = 0; recordVoiceRemote(state.chats[0]); await olana(() => KYT && !KYT.aciliyor) }); await p.waitForTimeout(1600); const once = await mik(); await bas(); await p.waitForTimeout(700); const s = await mik();
      const o = await p.evaluate(async () => { state.chats = state.chats.filter(c => c.id !== "c_baska"); openChat(0); await uyu(400); const e = document.querySelector("#kyt"), r = e && e.dataset.mod; const x = document.querySelector(".kyt-sil"); if (x) x.click(); return { r, sohbet: sohbette() } }); kaydet(on + `Ses kaydederken ${yol}: mikrofon kapanıyor, kayıt kaybolmadan bekliyor`, once === "live" && s === "ended" && o.sohbet && o.r === "durdu", JSON.stringify({ once, s, ...o })) }
    const r = await p.evaluate(async () => { await temizle(); recordVoiceRemote(state.chats[0]); await olana(() => KYT && !KYT.aciliyor); await uyu(2600); document.querySelector(".kyt-dd").click(); await olana(() => document.querySelector(".kyt-oy")); document.querySelector(".kyt-oy").click(); const k = KYT_T[kytAnahtar(state.chats[0])]; await olana(() => k.onA && !k.onA.paused); const a = k.onA, c = !!a && !a.paused; document.querySelector(".kyt-sil").click(); await uyu(300); return { caldi: c, sustu: !!a && a.paused, gitti: !document.querySelector("#kyt") } });
    kaydet(on + "Kayıt dinlenirken silince ses susuyor", r.caldi && r.sustu && r.gitti, JSON.stringify(r));
  });
  await adim("perde", async () => {
    const r = await p.evaluate(async () => { const o = {}, G = []; ["perdeIste", "perdeKabul", "perdeKapat"].forEach(k => KDB[k] = async u => { G.push(k) }); R.realPaths = null; KDB.getReal = async () => ({ av: "r/u_ben/a.jpg", banner: null }); await temizle(); const ps0 = perdeState; let d = "yok"; perdeState = () => d; const ciz = async x => { d = x; drawChat(); await uyu(120) };
      await ciz("yok"); document.querySelector("#pdB").click(); await uyu(150); o.iste = G.pop(); await ciz("bende"); document.querySelector("#pdB").click(); await uyu(350); o.bekliyor = sheetAcik() && !!document.querySelector("#pdC"); document.querySelector("#pdC").click(); await uyu(300); o.gericek = G.pop(); o.k1 = !sheetAcik();
      await ciz("onda"); o.istek = !!document.querySelector("#prOk"); document.querySelector("#prNo").click(); await uyu(100); o.red = G.pop(); document.querySelector("#prOk").click(); await uyu(100); o.kabul = G.pop(); await ciz("acik"); document.querySelector("#pdB").click(); await uyu(350); document.querySelector("#pdN").click(); await uyu(200); o.vazgec = !sheetAcik() && !G.length; document.querySelector("#pdB").click(); await uyu(300); document.querySelector("#pdX").click(); await uyu(200); o.kapat = G.pop(); perdeState = ps0; drawChat(); return o });
    kaydet(on + "Perde: istek, geri çekme, reddetme, kabul, vazgeçme, kapatma", r.iste === "perdeIste" && r.bekliyor && r.gericek === "perdeKapat" && r.k1 && r.istek && r.red === "perdeKapat" && r.kabul === "perdeKabul" && r.vazgec && r.kapat === "perdeKapat", JSON.stringify(r));
  });
  // 26 Aralık 2026: gerçek fotoğrafı olmayan perde açamaz, isteyemez ve kabul edemez; pencereden fotoğraf ekleyince açılır
  await adim("fotoğrafsız perde", async () => {
    await p.evaluate(async () => { await temizle(); const G = window.PG = []; ["perdeIste", "perdeKabul", "perdeKapat"].forEach(k => KDB[k] = async u => { G.push(k) }); window.PFOTO = null; R.realPaths = null; state.me.real = null; KDB.getReal = async () => PFOTO;
      KDB.uploadReal = async () => "r/u_ben/yeni.jpg"; KDB.saveReal = async (av, banner) => { PFOTO = { av, banner } }; window._ps = perdeState; window._pd = "yok"; perdeState = () => _pd; drawChat(); await uyu(120) });
    const pencere = () => p.evaluate(() => sheetAcik() && !!document.querySelector("#pfEkle")), kapandi = () => p.evaluate(() => !sheetAcik());
    await p.evaluate(() => document.querySelector("#pdB").click()); await p.waitForTimeout(400); const iste = await pencere() && await p.evaluate(() => PG.length) === 0;
    if (process.env.FOTO) await p.screenshot({ path: `${process.env.FOTO}/perde-foto-${cad}.png` });
    const tas = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    await p.evaluate(() => document.querySelector("#pfSonra").click()); await p.waitForTimeout(300); const sonra = await kapandi();
    await p.evaluate(async () => { PFOTO = { av: null, banner: "r/u_ben/k.jpg" }; R.realPaths = null; document.querySelector("#pdB").click(); await uyu(350) }); const kapak = await pencere() && await p.evaluate(() => PG.length) === 0;
    await p.evaluate(async () => { closeSheet(); await uyu(250); _pd = "onda"; drawChat(); await uyu(120); document.querySelector("#prOk").click(); await uyu(350) }); const kabul = await pencere() && await p.evaluate(() => PG.length === 0 && !document.querySelector("#prOk").disabled);
    await p.evaluate(async () => { closeSheet(); await uyu(250); _pd = "bende"; drawChat(); await uyu(120); document.querySelector("#pdB").click(); await uyu(350) }); const bekleyen = await pencere() && await p.evaluate(() => !!document.querySelector("#pdC"));
    if (process.env.FOTO) await p.screenshot({ path: `${process.env.FOTO}/perde-foto-bekleyen-${cad}.png` });
    // fotoğrafım başka cihazdan kaldırılmış: ekran var sanıyor, sunucu reddediyor
    await p.evaluate(async () => { closeSheet(); await uyu(250); _pd = "yok"; drawChat(); await uyu(120); PFOTO = null; R.realPaths = { av: "r/u_ben/eski.jpg" }; const e0 = KDB.perdeIste; KDB.perdeIste = async () => { throw Object.assign(new Error("x"), { code: "permission-denied" }) }; document.querySelector("#pdB").click(); await uyu(400); KDB.perdeIste = e0 }); const eski = await pencere();
    kaydet(on + "Fotoğrafsız perde: istek de kabul de gitmiyor, fotoğraf ekleme penceresi çıkıyor", iste && sonra && kapak && kabul && bekleyen && eski && tas <= 0, JSON.stringify({ iste, sonra, kapak, kabul, bekleyen, eski, tas }));
    // pencereden fotoğraf ekle, sonra aynı butonla istek gitsin
    await p.evaluate(() => document.querySelector("#pfEkle").click()); await p.waitForTimeout(400);
    const [sec] = await Promise.all([p.waitForEvent("filechooser", { timeout: 5000 }), p.evaluate(() => { const g = document.querySelector("#kmGalSec"); g ? g.click() : photoInput.click() })]);
    const png = Buffer.from(await p.evaluate(() => { const c = document.createElement("canvas"); c.width = c.height = 400; const x = c.getContext("2d"); x.fillStyle = "#c60"; x.fillRect(0, 0, 400, 400); return c.toDataURL("image/png").split(",")[1] }), "base64");
    await sec.setFiles({ name: "ben.png", mimeType: "image/png", buffer: png }); await p.waitForSelector("#crY"); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector("#crY").click()); await p.waitForTimeout(700);
    const r = await p.evaluate(async () => { const o = { foto: PFOTO && PFOTO.av, sohbet: sohbette(), yazi: (document.querySelector("#toast") || {}).textContent || "" }; document.querySelector("#pdB").click(); document.querySelector("#pdB").click(); await uyu(250); o.G = [...PG]; o.pencere = sheetAcik(); perdeState = _ps; drawChat(); return o });
    kaydet(on + "Pencereden fotoğraf eklenince sohbette kalınıyor, istek bir kez gidiyor", r.foto === "r/u_ben/yeni.jpg" && r.sohbet && !r.pencere && JSON.stringify(r.G) === '["perdeIste"]', JSON.stringify(r));
  });
  await adim("arama", async () => {
    await p.evaluate(() => {
      const A = window.A = { d: [], mesaj: [], cb: null }; KDB.getSettings = async () => ({}); KDB.getTurn = async () => null;
      const karsi = async (teklif, benTaraf) => { const pc = A.pc = new RTCPeerConnection(); A.s = await navigator.mediaDevices.getUserMedia({ audio: true, video: A.video }); A.s.getTracks().forEach(t => pc.addTrack(t, A.s)); pc.ontrack = () => A.duydu = (A.duydu || 0) + 1; return pc };
      KDB.callStart = async (u, t, off) => { A.off = off; A.tip = t; return "ar1" }; KDB.callUpdate = async (id, x) => { A.d.push(x.status); if (x.status === "accept") await A.pc.setRemoteDescription(x.answer) }; KDB.listenCall = (id, cb) => { A.cb = cb }; KDB.stopCall = () => { A.cb = null };
      KDB.addCand = (id, s, c) => { const f = () => A.pc && A.pc.remoteDescription ? A.pc.addIceCandidate(c).catch(() => {}) : setTimeout(f, 60); f() }; KDB.listenCand = (id, s, cb) => { (A.aday || []).forEach(cb); A.adayCb = cb }; const sm = KDB.sendMsg; KDB.sendMsg = async (c, t, ...z) => { A.mesaj.push(t); return sm(c, t, ...z) };
      const adayBagla = pc => { A.aday = []; pc.onicecandidate = e => { if (!e.candidate) return; const j = e.candidate.toJSON(); A.aday.push(j); A.adayCb && A.adayCb(j) } };
      A.kabul = async () => { const pc = await karsi(); adayBagla(pc); await pc.setRemoteDescription(A.off); const an = await pc.createAnswer(); await pc.setLocalDescription(an); A.cb({ status: "accept", answer: { type: an.type, sdp: an.sdp } }) };
      A.ara = async v => { A.video = v; const pc = await karsi(); adayBagla(pc); const of = await pc.createOffer(); await pc.setLocalDescription(of); showIncoming({ id: "gel1", from: "u_o", type: v ? "video" : "voice", offer: { type: of.type, sdp: of.sdp }, ts: Date.now() }) };
      A.bit = () => { try { A.pc && A.pc.close(); A.s && A.s.getTracks().forEach(t => t.stop()) } catch (e) {} A.pc = null; A.d = []; A.mesaj = []; A.duydu = 0; A.adayCb = null };
      window.arEk = () => { const e = document.querySelector("#callscr"); return !!(e && e.classList.contains("open")) };
    });
    for (const v of [false, true]) {
      const ad = v ? "Görüntülü" : "Sesli", r = await p.evaluate(async v => { const o = {}; await temizle(); A.bit(); A.video = v; _akis.length = 0; document.querySelector(`#chatIn [data-media="${v ? "video" : "call"}"]`).click(); o.ekran = await olana(arEk); await olana(() => A.off && CALL.id === "ar1"); o.yazi = document.querySelector("#callscr .st").textContent; await A.kabul(); o.baglandi = await olana(() => CALL.phase === "live", 9000); await uyu(1300); o.sure = document.querySelector("#callscr .st").textContent; o.karsiDuyuyor = A.duydu;
        const ses = document.querySelector("#cRemote,#cRemoteA"); o.sesGeliyor = !!ses && !ses.paused && !!ses.srcObject; const L = CALL.local; document.querySelector("#cMute").click(); o.sessiz = !L.getAudioTracks()[0].enabled && document.querySelector("#cMute").getAttribute("aria-pressed") === "true"; document.querySelector("#cMute").click(); o.sesGeri = L.getAudioTracks()[0].enabled;
        if (v) { document.querySelector("#cCam").click(); o.kamKapali = !L.getVideoTracks()[0].enabled; document.querySelector("#cCam").click(); const e = L.getVideoTracks()[0]; document.querySelector("#cFlip").click(); o.cevir = await olana(() => CALL.local.getVideoTracks()[0] && CALL.local.getVideoTracks()[0] !== e, 4000) }
        history.back(); await uyu(400); o.geriKapatmiyor = arEk() && CALL.phase === "live"; return o }, v);
      await p.keyboard.press("Escape"); await p.waitForTimeout(250); r.escKapatmiyor = await p.evaluate(() => arEk() && sohbette());
      Object.assign(r, await p.evaluate(async () => { document.querySelector("#cEnd").click(); await uyu(400); return { kapandi: !arEk(), haber: A.d.includes("end"), kayit: A.mesaj[0] || "", kapandiMi: _akis.filter(s => s !== A.s).every(s => s.getTracks().every(t => t.readyState === "ended")) } }));
      const ok = r.ekran && r.baglandi && /^0:0[1-9]/.test(r.sure) && r.sesGeliyor && r.karsiDuyuyor >= (v ? 2 : 1) && r.sessiz && r.sesGeri && (!v || (r.kamKapali && r.cevir)) && r.geriKapatmiyor && r.escKapatmiyor && r.kapandi && r.haber && r.kayit.includes(ad + " arama") && r.kapandiMi;
      kaydet(on + `${ad} arama: bağlanıyor, butonlar çalışıyor, bitince ${v ? "kamera ve " : ""}mikrofon kapanıyor`, ok, ok ? "" : JSON.stringify(r));
      const g = await p.evaluate(async v => { const o = {}; await temizle(); A.bit(); await A.ara(v); o.geldi = await olana(() => document.querySelector("#cAcc")); document.querySelector("#cAcc").click(); o.baglandi = await olana(() => CALL.phase === "live", 9000); await uyu(300); A.cb && A.cb({ status: "end" }); await uyu(300); o.karsiKapatti = !arEk(); A.bit(); await A.ara(v); await olana(() => document.querySelector("#cDec")); document.querySelector("#cDec").click(); await uyu(300); o.red = A.d.includes("decline") && !arEk() && !CALL.id; return o }, v);
      kaydet(on + `Gelen ${ad.toLowerCase()} arama: cevaplama, karşı tarafın kapatması, reddetme`, g.geldi && g.baglandi && g.karsiKapatti && g.red, JSON.stringify(g));
    }
    const d = await p.evaluate(async () => { const o = {}; for (const [k, ad] of [["decline", "red"], ["bagsiz", "iptal"]]) { await temizle(); A.bit(); A.off = null; A.video = false; document.querySelector('#chatIn [data-media="call"]').click(); await olana(() => A.off && A.cb); if (k === "decline") A.cb({ status: "decline" }); else document.querySelector("#cEnd").click(); await uyu(400); o[ad] = !arEk() && !CALL.id && !CALL.busy } KDB.getSettings = async () => ({ callVoice: false }); document.querySelector('#chatIn [data-media="call"]').click(); await uyu(300); o.kapali = !arEk() && !CALL.busy && /kapatmış/.test(document.querySelector("#toast,.toast").textContent); KDB.getSettings = async () => ({});
      // başka pencere açıkken gelen arama en üstte görünmeli
      const ust = async () => { A.bit(); await A.ara(false); await olana(() => document.querySelector("#cAcc")); await uyu(350); const b = document.querySelector("#cAcc").getBoundingClientRect(), e = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2), r = !!(e && e.closest("#cAcc")); document.querySelector("#cDec").click(); await uyu(200); return r };
      zoomImg("icons/icon-192.png"); o.fotoUstunde = await ust(); await temizle(); let e = document.querySelector("#oyEkran"); if (!e) { e = document.createElement("div"); e.id = "oyEkran"; e.className = "oy-ekran"; document.body.appendChild(e) } e.classList.add("acik"); o.oyunUstunde = await ust(); e.classList.remove("acik"); try { hkAc(0, 0) } catch (x) {} o.hikayeUstunde = !!document.querySelector("#hkV") && await ust(); hkKapat(true); document.querySelector("#gifB").click(); await uyu(300); o.pencereUstunde = await ust(); await temizle(); return o });
    kaydet(on + "Aramada reddedilme, vazgeçme, kapalı arama ayarı", d.red && d.iptal && d.kapali, JSON.stringify(d)); kaydet(on + "Fotoğraf, oyun, hikâye ya da pencere açıkken gelen arama en üstte", d.fotoUstunde && d.oyunUstunde && d.hikayeUstunde && d.pencereUstunde, JSON.stringify(d));
  });
  await adim("arama izni", async () => { const r = await p.evaluate(async () => { await temizle(); A.bit(); await A.ara(false); await olana(() => document.querySelector("#cAcc")); const g = navigator.mediaDevices.getUserMedia; navigator.mediaDevices.getUserMedia = async () => { throw new DOMException("Permission dismissed", "NotAllowedError") }; document.querySelector("#cAcc").click(); await olana(() => document.querySelector("#mhTekrar")); await uyu(400); const t = document.querySelector("#mhTekrar"), b = t.getBoundingClientRect(), e = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); const o = { ustte: e === t }; navigator.mediaDevices.getUserMedia = g; t.click(); o.baglandi = await olana(() => CALL.phase === "live", 9000); hangUp(); await uyu(200); return o }); kaydet(on + "Gelen aramada izin sorusu kapanırsa uyarı üstte, 'Tekrar dene' aramaya bağlıyor", r.ustte && r.baglandi, JSON.stringify(r)) });
  await adim("profil", async () => { const r = await p.evaluate(async () => { await temizle(); document.querySelector("#chatIn .who-ch").click(); await uyu(700); return { a: sheetAcik(), t: document.querySelector("#sheet").textContent.includes("karsi") } }); kaydet(on + "Üstteki isme basınca profil açılıyor", r.a && r.t, JSON.stringify(r)) });
  const hata = p._hata.filter(x => !/ResizeObserver/.test(x)); kaydet(on + "Sayfada hata yok", !hata.length, hata.slice(0, 3).join(" | ")); await ctx.close();
}
await browser.close(); const g = sonuc.filter(x => x.ok).length; console.log(`\n${g}/${sonuc.length} kontrol geçti`); process.exit(g === sonuc.length ? 0 : 1);
