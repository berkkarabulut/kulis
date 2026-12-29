// iPhone uygulaması 1.4: telefon Apple'ın arama ekranıyla çalarken sitenin zili susar, arama biterse telefona söylenir (29 Aralık 2026).
// Capacitor ve KulisArama eklentisi taklit edilir. Eski iPhone uygulaması (eklentisiz) ve düz site eskisi gibi çalmalı.
import pw from "playwright";
const SITE = process.env.SITE || "http://localhost:8765/", sonuc = [], kaydet = (ad, ok, n = "") => { sonuc.push(ok); console.log(`${ok ? "✅" : "❌"} ${ad}${ok ? "" : " — " + n}`); };
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"] });
for (const tur of ["yeni", "eski", "site"]) {
  const x = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: "tr-TR", serviceWorkers: "block", permissions: ["microphone", "camera"] });
  await x.route(/gstatic|googleapis|cloudfunctions|google|facebook|run\.app|giphy|kulis-db/, r => /kulis-db/.test(r.request().url()) ? r.fulfill({ status: 200, contentType: "text/javascript", body: "" }) : r.abort());
  await x.addInitScript(tur => { try { localStorage.setItem("kulis_cerez", "0"); localStorage.setItem("arcana_consent", "no"); localStorage.setItem("kulis_push_asked", "true"); localStorage.setItem("kulis_ds_karsila", "1") } catch (e) {}
    window.K = []; window.D = {}; const g = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices); navigator.mediaDevices.getUserMedia = o => { K.push("mikrofon"); return g(o) };
    if (tur !== "site") { const bos = new Proxy({}, { get: () => async () => ({}) }), P = { App: bos, FirebaseMessaging: bos }; if (tur === "yeni") P.KulisArama = { addListener: (a, f) => { D[a] = f }, durum: async () => ({ anahtar: "ab".repeat(32), calan: "" }), bitir: async o => { K.push("bitir:" + o.id); D.durum && D.durum({ calan: "" }) }, konusuyor: async o => { K.push("konusuyor:" + o.v) } };
      window.Capacitor = { Plugins: P, getPlatform: () => "ios", isNativePlatform: () => true, isPluginAvailable: a => a in P } } }, tur);
  const p = await x.newPage(), h = []; p.on("pageerror", e => { if (!/ResizeObserver/.test(e.message)) h.push(e.message) }); await p.goto(SITE); await p.waitForFunction(() => typeof showIncoming === "function" && typeof REMOTE !== "undefined" && REMOTE); await p.waitForTimeout(500);
  await p.evaluate(() => { const bos = () => { const s = Promise.resolve(null), f = () => {}; f.then = s.then.bind(s); f.catch = s.catch.bind(s); return f }; const g = { uid: "ben", callUpdate: async (i, d) => { K.push("durum:" + d.status) }, getCall: async () => ({ status: "ring" }), listenCall: (i, cb) => { window._cb = cb } };
    window.KDB = new Proxy(g, { get: (o, k) => k in o ? o[k] : typeof k === "string" && k !== "then" ? bos : undefined, set: (o, k, v) => (o[k] = v, true) }); document.querySelector("#onb").hidden = true; document.querySelectorAll("#ckb,.ply-bant").forEach(x => x.remove());
    state.me = { n: "ben", s: "koc", g: "Erkek", c: "#ff8800", b: { d: 1, m: 1, y: 1990 }, bio: "" }; R.uid = "ben"; U.o = { n: "geceyarisi", s: "yay", g: "Kadın", c: "#8855ff" }; RTCPeerConnection.prototype.setRemoteDescription = () => new Promise(() => {});
    window.no = 0; window.cal = () => { const id = "arama000000" + (++no); showIncoming({ id, from: "o", type: "voice", ts: Date.now(), offer: { type: "offer", sdp: "" } }); return id }; window.zil = () => !!CALL.zil });
  const E = (f, a) => p.evaluate(f, a), w = ms => p.waitForTimeout(ms);
  await E(() => { K.length = 0; window.id1 = cal() }); await w(300); const once = await E(() => zil());
  if (tur !== "yeni") { kaydet(`${tur}: site kendi zilini çalıyor`, once); await E(() => document.querySelector("#cAcc").click()); await w(900); kaydet(`${tur}: cevaplanıyor`, await E(() => CALL.phase === "connecting" && !zil())); await E(() => hangUp()); kaydet(`${tur}: hata yok`, !h.length, h.join("|")); await x.close(); continue }
  await E(() => D.durum({ calan: id1 })); await w(100); kaydet("telefon çalmaya başlayınca sitenin zili susuyor, arama ekranı duruyor", once && await E(() => !zil() && CALL.phase === "incoming" && !!document.querySelector("#cAcc")));
  await E(() => document.dispatchEvent(new Event("visibilitychange"))); await w(100); kaydet("uygulamaya dönünce iki zil üst üste binmiyor", !await E(() => zil()));
  await E(() => { K.length = 0; document.querySelector("#cAcc").click() }); await w(1500); let k = await E(() => K.join()); kaydet("siteden cevaplayınca önce telefonun araması kapanıyor, sonra mikrofon açılıyor", k.indexOf("bitir:") >= 0 && k.indexOf("bitir:") < k.indexOf("mikrofon") && /konusuyor:true/.test(k), k);
  await E(() => { K.length = 0; hangUp() }); await w(200); k = await E(() => K.join()); kaydet("kapatınca telefona konuşmanın bittiği söyleniyor", /konusuyor:false/.test(k), k);
  await E(() => { window.id2 = cal(); D.durum({ calan: id2 }); K.length = 0; document.querySelector("#cDec").click() }); await w(200); k = await E(() => K.join()); kaydet("siteden reddedince telefon susuyor", /durum:decline/.test(k) && new RegExp("bitir:" + await E(() => id2)).test(k), k);
  await E(() => { window.id3 = cal(); D.durum({ calan: id3 }); K.length = 0; _cb({ status: "end" }) }); await w(200); k = await E(() => K.join()); kaydet("arayan vazgeçince telefon susuyor", /bitir:/.test(k) && await E(() => !CALL.id), k);
  await E(() => { K.length = 0; window.id4 = cal() }); await w(200); kaydet("sonraki aramada zil yeniden çalıyor", await E(() => zil())); await E(() => showIncoming({ id: id4 }, true)); await w(900); kaydet("Apple'ın ekranından cevaplanan arama sitede bağlanıyor", await E(() => CALL.id === id4 && CALL.phase === "connecting"));
  await E(() => hangUp()); kaydet("yeni: hata yok", !h.length, h.join("|")); await x.close();
}
await b.close(); process.exit(sonuc.every(Boolean) ? 0 : 1);
