// Aramadayken gelen arama, iki üye (28 Aralık 2026): meşgul, aynı anda birbirini arama, hat kopunca yeniden arama; normal, red, cevapsız, kapatma.
// Üç ayrı tarayıcı sekmesi (ayrı üyeler) gerçek site koduyla konuşur; aralarındaki "calls" kaydını bu dosya tutar ve firestore.rules'taki sınırları uygular.
// ESKI=1: B üyesi canlıdaki eski kodla açılır (ESKI_SITE adresi). Kullanım: (cd dist && python3 -m http.server 8765 &) ; node tests/site/arama-iki.mjs
import pw from "playwright";
const SITE = process.env.SITE || "http://localhost:8765/";
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required", "--disable-features=WebRtcHideLocalIpsWithMdns"] });
const sonuc = [], kaydet = (ad, ok, not = "") => { sonuc.push(ok); console.log(`${ok ? "✅" : "❌"} ${ad}${ok ? "" : " — " + not}`); };
const uyu = t => new Promise(r => setTimeout(r, t));
let C = new Map(), no = 0, idSira = null; const P = {}, dinle = [], hatalar = [];
const yolla = async () => { for (const d of dinle) { if (d.kapali) continue; const v = d.oku(), s = JSON.stringify(v); if (s === d.son) continue; d.son = s; P[d.u].evaluate(([k, v]) => window._D[k] && window._D[k](v), [d.k, v]).catch(() => {}); } };
const api = {
  async basla(u, to, type, offer) { await uyu(120); const id = (idSira ? idSira(u) : "x") + "0000000000" + (++no); C.set(id, { id, from: u, to, type, status: "ring", offer, ts: Date.now(), fc: [], tc: [] }); yolla(); return id },
  async guncelle(u, id, x) { await uyu(60); const c = C.get(id); if (!c || ![c.from, c.to].includes(u)) throw Error("izin");
    if (x.answer && u !== c.to) throw Error("izin"); if (["accept", "decline"].includes(x.status) && u !== c.to && x.status !== c.status) throw Error("izin"); if (x.status === "miss" && u !== c.from) throw Error("izin"); if (!["ring", "accept", "decline", "end", "miss"].includes(x.status)) throw Error("izin"); Object.assign(c, x); (c.gecmis = c.gecmis || []).push(x.status); yolla() },
  async oku(u, id) { const c = C.get(id); return c ? { ...c, fc: 0, tc: 0 } : null },
  async aday(u, id, s, a) { C.get(id)[s].push(a); yolla() },
  async dinle(u, k, tur, id, s) { dinle.filter(d => d.u === u && d.k.split("#")[0] === k.split("#")[0]).forEach(d => d.kapali = 1); dinle.push({ u, k, oku: () => tur === "gelen" ? [...C.values()].filter(c => c.to === u && c.status === "ring").map(c => ({ ...c, fc: 0, tc: 0 })) : tur === "arama" ? { ...C.get(id), fc: 0, tc: 0 } : C.get(id)[s] }); yolla() },
  async birak(u, k) { dinle.filter(d => d.u === u && d.k.split("#")[0] === k).forEach(d => d.kapali = 1) },
  async not(u, x) { hatalar.push([u, x]) }
};
async function ac(u, site) {
  const ctx = await b.newContext({ ...pw.devices["Pixel 5"], locale: "tr-TR", serviceWorkers: "block", permissions: ["microphone", "camera"] });
  await ctx.route(/gstatic|googleapis|cloudfunctions|google|facebook|run\.app|giphy/, r => r.abort()); await ctx.route(/assets\/kulis-db|kulis-db\.js/, r => r.fulfill({ status: 200, contentType: "text/javascript", body: "" }));
  await ctx.addInitScript(() => { try { localStorage.setItem("kulis_cerez", "0"); localStorage.setItem("arcana_consent", "no"); localStorage.setItem("kulis_push_asked", "true"); localStorage.setItem("kulis_ds_karsila", "1") } catch (e) {}
    const c0 = AudioNode.prototype.connect, L = []; AudioNode.prototype.connect = function (d, ...x) { if (d === this.context.destination && !(this instanceof AnalyserNode)) { const n = this.context.createAnalyser(); n.fftSize = 2048; L.push(n); c0.call(this, n); c0.call(n, d); return d } return c0.call(this, d, ...x) };
    window._zil = async ms => { let m = 0; const f = new Float32Array(2048), t = performance.now(); while (performance.now() - t < ms) { await new Promise(r => setTimeout(r, 40)); for (const n of L.slice(-8)) { if (n.context.state !== "running") continue; /* kapanan motor son sesi ölçümde dondurur, duyulmaz */ n.getFloatTimeDomainData(f); for (const x of f) m = Math.max(m, Math.abs(x)) } } return m } });
  const p = P[u] = await ctx.newPage(); p._h = []; p.on("pageerror", e => p._h.push(String(e.message).slice(0, 200)));
  await p.exposeFunction("_api", (f, ...a) => api[f](u, ...a)); await p.goto(site, { waitUntil: "load" }); await p.waitForFunction(() => typeof showIncoming === "function" && typeof REMOTE !== "undefined" && REMOTE); await p.waitForTimeout(400); await p.mouse.click(3, 3);
  await p.evaluate(u => {
    window._D = {}; let n = 0; const dn = (ad, cb, ...a) => { const k = ad + "#" + (++n); _D[k] = cb; _api("dinle", k, ...a) };
    const bos = () => { const s = Promise.resolve(null), f = () => {}; f.then = s.then.bind(s); f.catch = s.catch.bind(s); f.finally = s.finally.bind(s); return f };
    window.M = []; const g = { uid: u, getSettings: async () => ({}), getTurn: async () => null, callStart: (to, t, o) => _api("basla", to, t, o), callUpdate: (id, x) => _api("guncelle", id, x), getCall: id => _api("oku", id), addCand: (id, s, c) => _api("aday", id, s, c),
      listenCall: (id, cb) => dn("call", cb, "arama", id), listenCand: (id, s, cb) => { let i = 0; dn("cand", l => { for (; i < l.length; i++) cb(l[i]) }, "aday", id, s) }, stopCall() { _api("birak", "call"); _api("birak", "cand") }, listenIncoming: cb => dn("inc", cb, "gelen"), sendMsg: async (c, t) => { M.push(t) }, notify: async (to, t, x) => { M.push("bildirim:" + to + ":" + x) } };
    window.KDB = new Proxy(g, { get: (o, k) => k in o ? o[k] : typeof k === "string" && k !== "then" ? bos : undefined, set: (o, k, v) => (o[k] = v, true) });
    const re = window.reportError; reportError = (m, w) => { _api("not", m) }; document.querySelector("#onb").hidden = true; document.querySelectorAll("#ckb,.ply-bant").forEach(x => x.remove());
    state.me = { n: u, s: "koc", g: "Erkek", c: "#ff8800", b: { d: 1, m: 1, y: 1990 }, age: "25-34", bio: "" }; state.premium = true; R.uid = u; state.chats = []; for (const o of ["ua", "ub", "uc"]) if (o !== u) { U[o] = { n: o, s: "koc", g: "Kadın", c: "#8855ff", age: "25-34" }; state.chats.push({ id: "c_" + o, u: o, status: "open", msgs: [] }) }
    window.ara = (o, v) => { startCallRemote(v ? "video" : "call", state.chats.find(c => c.u === o)) };
    window.dur = () => ({ id: CALL.id, f: CALL.phase || "", p: CALL.peer, t: CALL.type, y: (document.querySelector("#callscr .st") || {}).textContent || "", ac: !!document.querySelector("#callscr.open"), mik: CALL.local ? CALL.local.getTracks().filter(t => t.readyState === "live").map(t => t.kind).sort().join() : "" });
    typeof gelenAramalar === "function" ? KDB.listenIncoming(gelenAramalar) : KDB.listenIncoming(l => { const d = l.sort((a, b) => b.ts - a.ts)[0]; if (d) showIncoming(d) });
  }, u); return p;
}
const dur = u => P[u].evaluate(() => dur()), olana = async (f, ms = 12000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await f()) return true; await uyu(80) } return false };
const faz = (u, f) => olana(async () => (await dur(u)).f === f), ara = (u, o, v) => P[u].evaluate(([o, v]) => ara(o, v), [o, v]), bas = (u, s) => P[u].evaluate(s => document.querySelector(s).click(), s);
const temiz = async () => { for (const u in P) await P[u].evaluate(() => { hangUp(); if (window.AR_BAKILDI) AR_BAKILDI.clear(); M.length = 0 }); await uyu(400); C.clear(); hatalar.length = 0; idSira = null };
const bagla = async (x, y, v) => { await ara(x, y, v); const a = await faz(y, "incoming"); await bas(y, "#cAcc"); return a && await faz(x, "live") && await faz(y, "live") };
const YZ = JSON.stringify;
for (const u of ["ua", "ub", "uc"]) await ac(u, process.env.ESKI && u === "ub" ? process.env.ESKI_SITE : SITE);
if (process.env.ESKI) { // B eski sürüm
  for (const v of [0, 1]) { const t = v ? "Görüntülü" : "Sesli";
    await temiz(); let ok = await bagla("ua", "uc", v); await ara("ub", "ua", v); const hizli = await olana(async () => !(await dur("ub")).ac && [...C.values()].some(c => c.from === "ub"), 4000), a = await dur("ua"); kaydet(`${t}, arayan eski sürüm: meşgulü arayınca hemen kapanıyor, süren arama sürüyor`, ok && hizli && a.f === "live" && a.p === "uc", YZ({ ok, hizli, a }));
    for (const sec of ["ua", "ub"]) { await temiz(); idSira = u => u === sec ? "a" : "z"; await Promise.all([ara("ua", "ub", v), ara("ub", "ua", v)]); ok = await olana(async () => (await dur("ua")).f === "live" && (await dur("ub")).f === "live", 13000); kaydet(`${t}, aynı anda arama, biri eski sürüm (${sec === "ua" ? "yeninin" : "eskinin"} araması seçilince)`, ok, YZ([await dur("ua"), await dur("ub")])); } }
} else for (const v of [0, 1]) {
  const t = v ? "Görüntülü" : "Sesli";
  await temiz(); let ok = await bagla("ua", "ub", v); await uyu(1100); await bas("ub", "#cEnd"); let k = await olana(async () => !(await dur("ua")).ac && !(await dur("ub")).ac); let m = await P.ua.evaluate(() => M.join()); kaydet(`${t}: normal arama bağlanıyor, karşı taraf kapatınca iki tarafta kapanıyor, sohbete süre yazılıyor`, ok && k && /arama, 0:0/.test(m), YZ({ ok, k, m }));
  await temiz(); await ara("ua", "ub", v); await faz("ub", "incoming"); const zil = await Promise.all(["ua", "ub"].map(u => P[u].evaluate(() => _zil(3500)))); await bas("ub", "#cDec"); await olana(async () => !(await dur("ua")).ac); await uyu(500); const sus = await Promise.all(["ua", "ub"].map(u => P[u].evaluate(() => _zil(3600)))); kaydet(`${t}: arayanda ve arananda zil çalıyor, reddedince susuyor`, zil.every(x => x > .05) && sus.every(x => x < .01), YZ({ zil, sus }));
  await temiz(); await ara("ua", "ub", v); ok = await faz("ub", "incoming"); await bas("ub", "#cDec"); k = await olana(async () => !(await dur("ua")).ac); m = await P.ua.evaluate(() => document.querySelector("#toast,.toast").textContent); kaydet(`${t}: reddetme`, ok && k && /cevap veremiyor/.test(m), YZ({ ok, k, m }));
  await temiz(); await ara("ua", "ub", v); ok = await faz("ub", "incoming"); await bas("ua", "#cEnd"); k = await olana(async () => !(await dur("ub")).ac); kaydet(`${t}: arayan vazgeçince karşıda da kapanıyor`, ok && k, YZ({ ok, k }));
  await temiz(); await ara("ua", "ub", v); ok = await faz("ub", "incoming"); k = await olana(async () => !(await dur("ua")).ac && !(await dur("ub")).ac, 46000); m = await P.ua.evaluate(() => M.join("|")); kaydet(`${t}: cevapsız, 40 saniyede kapanıyor, bildirim bir kez`, ok && k && (m.match(/bildirim:ub/g) || []).length === 1 && /Cevapsız/.test(m), YZ({ ok, k, m }));
  // 1-2: meşgul
  await temiz(); ok = await bagla("ua", "ub", v); const id0 = (await dur("ua")).id, t0 = Date.now(); await ara("uc", "ua", v); k = await olana(async () => /Şu an başka bir aramada/.test((await dur("uc")).y), 4000); const sn = Date.now() - t0; let a = await dur("ua"), bb = await dur("ub"); const c1 = [...C.values()].find(c => c.from === "uc"); m = await P.uc.evaluate(() => M.join());
  await uyu(4500); const c = await dur("uc"); kaydet(`${t}: meşgul birini arayan ${(sn / 1000).toFixed(1)} sn'de "Şu an başka bir aramada" görüyor, süren arama bozulmuyor, bir ret gidiyor, hataya yazılmıyor`, ok && k && a.f === "live" && bb.f === "live" && a.id === id0 && c1.answer.mesgul === true && c1.gecmis.filter(x => x === "decline").length === 1 && !c.ac && !c.mik && !m && !hatalar.length, YZ({ ok, k, a, bb, c, c1: c1 && c1.gecmis, m, hatalar }));
  await temiz(); await ara("ua", "ub", v); ok = await faz("ub", "incoming"); await ara("uc", "ua", v); k = await olana(async () => /başka bir aramada/.test((await dur("uc")).y), 4000); await bas("ub", "#cAcc"); const l = await faz("ua", "live") && await faz("ub", "live"); kaydet(`${t}: birini ararken gelen başka arama meşgul alıyor, benim aramam bağlanıyor`, ok && k && l && !hatalar.length, YZ({ ok, k, l, hatalar }));
  // 3: aynı anda
  for (const sec of ["ua", "ub"]) for (const gec of [0, 90, 350]) { await temiz(); idSira = u => u === sec ? "a" : "z"; const x = ara("ua", "ub", v); await uyu(gec); await Promise.all([x, ara("ub", "ua", v)]);
    ok = await olana(async () => { const [a, b] = [await dur("ua"), await dur("ub")]; return a.f === "live" && b.f === "live" }); await uyu(2500); const [a, b2] = [await dur("ua"), await dur("ub")]; kaydet(`${t}: aynı anda birbirini arama (${sec}, ${gec} ms arayla) kendiliğinden bağlanıyor, aynı arama, düşmüyor`, ok && a.f === "live" && b2.f === "live" && a.id === b2.id && !hatalar.length && a.mik === (v ? "audio,video" : "audio") && b2.mik === a.mik, YZ({ a, b2, h: [...C.values()].map(c => [c.id, c.gecmis]), hatalar })); if (gec === 0 && sec === "ua") { await bas("ua", "#cEnd"); k = await olana(async () => !(await dur("ub")).ac); await uyu(500); kaydet(`${t}: çakışmadan sonra kapatınca iki tarafta temiz kapanıyor`, k && !(await dur("ua")).ac && !(await dur("ua")).mik && !(await dur("ub")).mik, "") } }
  // 4: hat kopmuş, aynı kişi yeniden arıyor (B'nin sayfası haber veremeden ölür)
  await temiz(); ok = await bagla("ua", "ub", v); const eski = (await dur("ua")).id; await P.ub.evaluate(() => { CALL.pc.close(); CALL.id = null; const u = KDB.callUpdate; callCleanup("kopuk"); }); await ara("ub", "ua", v); k = await olana(async () => { const a = await dur("ua"); return a.f === "incoming" && a.id !== eski }, 5000); if (k) await bas("ua", "#cAcc"); const y = await faz("ua", "live") && await faz("ub", "live"); kaydet(`${t}: hat kopunca aynı kişi yeniden arayınca eskisi kapanıyor, yenisi çalıyor ve bağlanıyor`, ok && k && y && C.get(eski).status === "end" && !hatalar.length, YZ({ ok, k, y, s: C.get(eski) && C.get(eski).status, hatalar }));
}
if (!process.env.ESKI) { // tür farklı: kimsenin kamerası sormadan açılmaz
  for (const sec of ["ua", "ub"]) { await temiz(); idSira = u => u === sec ? "a" : "z"; await Promise.all([ara("ua", "ub", 0), ara("ub", "ua", 1)]); const ok = await olana(async () => (await dur("ua")).f === "live" && (await dur("ub")).f === "live"), a = await dur("ua"), x = await dur("ub"); kaydet(`Biri sesli biri görüntülü aynı anda ararsa sesli bağlanıyor, kamera kapanıyor (${sec})`, ok && a.t === "voice" && x.t === "voice" && x.mik === "audio" && a.mik === "audio", YZ({ a, x })) }
}
const h = Object.values(P).flatMap(p => p._h).filter(x => !/ResizeObserver/.test(x)); kaydet("Sayfalarda hata yok", !h.length, h.slice(0, 3).join(" | "));
await b.close(); process.exit(sonuc.every(Boolean) ? 0 : 1);
