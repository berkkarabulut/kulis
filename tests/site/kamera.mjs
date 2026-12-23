// Kulis kamerası (23 Aralık 2026, "kamerayla çekince fotoğraf ters çıkıyor").
// Kural: ön kamerada fotoğraf ekranda göründüğü gibi çıkar, arka kamerada düz kalır, galeriden seçilene dokunulmaz, kapanınca kamera açık kalmaz.
// Sahte kamera: görüntünün solu kırmızı, sağı mavi. Kullanım: (cd dist && python3 -m http.server 8765 &) ; node tests/site/kamera.mjs
import pw from "playwright";
const { devices } = pw, MOTOR = process.env.MOTOR || "chromium", EKRAN = process.env.EKRAN_DIR;
const SITE = process.env.SITE || "http://localhost:8765/";
const browser = await pw[MOTOR].launch(process.env.CHROME && MOTOR === "chromium" ? { executablePath: process.env.CHROME } : {});
const sonuc = [], kaydet = (ad, ok, not = "") => { sonuc.push({ ad, ok }); console.log(`${ok ? "✅" : "❌"} ${ad}${not !== "" ? " — " + not : ""}`) };
const CIHAZLAR = [["iphone", devices["iPhone 13"]], ["dar360", { viewport: { width: 360, height: 640 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }], ["yan-yatik", { viewport: { width: 740, height: 360 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }], ["ipad", devices["iPad (gen 7)"]], ["bilgisayar", { viewport: { width: 1280, height: 800 } }]];
// Ortam yoklaması: Kulis kodu olmadan, bu tarayıcı sahte kamera görüntüsünü oynatabiliyor mu?
{ const p = await browser.newPage(); const y = await p.evaluate(async () => { try { const c = document.createElement("canvas"); c.width = c.height = 200; const x = c.getContext("2d"), iv = setInterval(() => { x.fillStyle = "#f00"; x.fillRect(0, 0, 200, 200) }, 50), v = document.createElement("video"); document.body.appendChild(v); v.muted = v.playsInline = true; v.srcObject = c.captureStream(15); let oynat = "beklemede"; v.play().then(() => { oynat = "oynadı" }, e => { oynat = String(e) }); await new Promise(r => setTimeout(r, 4000)); clearInterval(iv); return { w: v.videoWidth, hazir: v.readyState, oynat } } catch (e) { return { hata: String(e) } } }); await p.close();
  console.log("Ortam (" + MOTOR + "): " + JSON.stringify(y)); if (!y.w) { console.log("⚠️ Bu ortam sahte kamerayı hiç oynatamıyor, kamera senaryoları burada denenemez."); await browser.close(); process.exit(process.env.ORTAM_ZORUNLU ? 1 : 0) } }
for (const [cad, cihaz0] of CIHAZLAR) for (const tema of cad === "iphone" ? ["dark", "light"] : ["dark"]) {
  const { defaultBrowserType, ...cihaz } = cihaz0, on = `[${cad}${tema === "light" ? " açık" : ""}] `;
  const ctx = await browser.newContext({ ...cihaz, locale: "tr-TR", serviceWorkers: "block" });
  await ctx.route(/gstatic|googleapis|cloudfunctions|google|facebook|run\.app/, r => r.abort());
  await ctx.route(/assets\/kulis-db|kulis-db\.js/, r => r.fulfill({ status: 200, contentType: "text/javascript", body: "" }));
  await ctx.addInitScript(tema => {
    try { localStorage.setItem("kulis_cerez", "0"); localStorage.setItem("arcana_consent", "no"); localStorage.setItem("kulis_push_asked", "true"); localStorage.setItem("kulis_ds_karsila", "1"); localStorage.setItem("kulis_tema", tema === "light" ? "acik" : "koyu") } catch (e) {}
    const S = window.S = { akis: [], hata: null, bekle: 0, kamera: 2, zorla: null, istek: [] };
    // Safari motoru navigator.mediaDevices'a sonradan yazılan işlevi tutmuyor: nesnenin tamamı değiştirilir
    const md = window.__md = { addEventListener() {}, removeEventListener() {} }; Object.defineProperty(Navigator.prototype, "mediaDevices", { get: () => md, configurable: true });
    md.getUserMedia = async k => {
      S.istek.push(k.video.facingMode.ideal); if (S.bekle) await new Promise(r => setTimeout(r, S.bekle));
      if (S.hata) throw new DOMException("x", S.hata);
      const yon = S.zorla || k.video.facingMode.ideal, c = document.createElement("canvas"), dik = innerHeight > innerWidth; c.width = dik ? 1440 : 1920; c.height = dik ? 1920 : 1440;
      const x = c.getContext("2d"), ciz = () => { x.fillStyle = "#f00"; x.fillRect(0, 0, c.width / 2, c.height); x.fillStyle = "#00f"; x.fillRect(c.width / 2, 0, c.width / 2, c.height); x.fillStyle = yon === "user" ? "#0f0" : "#ff0"; x.fillRect(0, 0, c.width, 60) }; ciz(); const iv = setInterval(ciz, 60);
      const s = c.captureStream(15), t = s.getVideoTracks()[0]; const d = t.stop.bind(t); t.stop = () => { clearInterval(iv); d() }; t.getSettings = () => S.zorla === "yok" ? {} : { facingMode: yon }; S.akis.push(t); return s };
    md.enumerateDevices = async () => Array.from({ length: S.kamera }, () => ({ kind: "videoinput" }));
  }, tema);
  const p = await ctx.newPage(); p._hata = []; p.on("pageerror", e => p._hata.push(String(e).slice(0, 300)));
  await p.goto(SITE, { waitUntil: "commit", timeout: 90000 }); await p.waitForFunction(() => typeof fotoKaynak === "function" && REMOTE, null, { timeout: 90000 }); await p.waitForTimeout(600);
  await p.evaluate(tema => {
    document.documentElement.dataset.theme = tema;
    const bos = () => { const s = Promise.resolve(null), f = () => {}; f.then = s.then.bind(s); f.catch = s.catch.bind(s); f.finally = s.finally.bind(s); return f };
    const Y = window.Y = { giden: [], liste: [] };
    const g = { uid: "u_ben", yeniMesajId: () => "k" + Math.random().toString(36).slice(2), upload: async (d, b) => { Y.son = b; return URL.createObjectURL(b) },
      sendMedia: async (cid, m, cikar, kid) => { Y.giden.push(m); cikar && cikar(); Y.liste.push({ id: kid, uid: "u_ben", ...m, t: m.t || "", ts: Date.now() }); Y.cb([...Y.liste], { hepsi: true, n: 50 }) },
      listenMsgs: (cid, cb) => { Y.cb = cb; setTimeout(() => cb([], { hepsi: true, n: 50 }), 30); return () => {} } };
    window.KDB = new Proxy(g, { get: (o, k) => k in o ? o[k] : typeof k === "string" && k !== "then" ? bos : undefined, set: (o, k, v) => (o[k] = v, true) });
    const ob = document.querySelector("#onb"); if (ob) ob.hidden = true; document.querySelectorAll("#ckb,.ply-bant").forEach(x => x.remove());
    state.me = { n: "ben", s: "koc", g: "Erkek", c: "#ff8800", b: { d: 1, m: 1, y: 1990 }, age: "25-34", bio: "" }; state.premium = true; R.uid = "u_ben"; R.acilis = R.acilis || true;
    U.u_o = { n: "karsi", s: "akrep", c: "#7CC4FF", g: "Kadın", age: "25-29", bio: "", stat: [0, 0, 0], since: "" };
    state.chats = [{ id: "c1", u: "u_o", status: "open", msgs: [], lastAt: Date.now(), srvN: 0 }]; openChat(0);
    // sonuçtaki resmin solu/sağı
    window.renkler = async src => { const i = new Image(); i.src = src; await i.decode(); const c = document.createElement("canvas"); c.width = i.naturalWidth; c.height = i.naturalHeight; const x = c.getContext("2d"); for (let n = 0; n < 40; n++) { x.drawImage(i, 0, 0); if (x.getImageData(5, 5, 1, 1).data[3]) break; await new Promise(r => setTimeout(r, 50)) } const r = a => { const q = x.getImageData(c.width * a | 0, c.height * .6 | 0, 1, 1).data; return q[0] > 180 && q[2] < 80 ? "kirmizi" : q[2] > 180 && q[0] < 80 ? "mavi" : [...q].join() }; return { sol: r(.15), sag: r(.85), w: c.width, h: c.height } };
    window.canli = () => S.akis.filter(t => t.readyState === "live").length;
  }, tema);
  await p.waitForTimeout(500);
  const foto = ad => EKRAN && p.screenshot({ path: `${EKRAN}/${cad}-${tema}-${ad}.png` });
  const sohbetFoto = () => p.evaluate(() => { document.querySelector('#chatIn [data-media="photo"]').click() });
  // ekranda görünen (aynalama dahil) sol/sağ
  const ekranda = async () => { const k = await p.locator("#kmOn video").boundingBox(), b = await p.screenshot(); return p.evaluate(async ([b64, k, vw]) => {
    const i = new Image(); i.src = "data:image/png;base64," + b64; await i.decode(); const o = i.naturalWidth / vw, c = document.createElement("canvas"); c.width = i.naturalWidth; c.height = i.naturalHeight; const x = c.getContext("2d"); x.drawImage(i, 0, 0);
    const r = a => { const q = x.getImageData((k.x + k.width * a) * o | 0, (k.y + k.height * .6) * o | 0, 1, 1).data; return q[0] > 180 && q[2] < 80 ? "kirmizi" : q[2] > 180 && q[0] < 80 ? "mavi" : [...q].join() }; return { sol: r(.4), sag: r(.6) } }, [b.toString("base64"), k, p.viewportSize().width]) };
  const hazir = () => p.waitForFunction(() => { const c = document.querySelector("#kmCek"); return c && !c.disabled && document.querySelector("#kmOn video").videoWidth > 0 }, null, { timeout: 8000 });
  const adim = async (ad, fn) => { try { await fn() } catch (e) { kaydet(on + ad + ": yarıda kesildi", false, String(e.message || e).replace(/\s+/g, " ").slice(0, 300) + " " + await p.evaluate(() => { const v = document.querySelector("#kmOn video"); return v ? JSON.stringify({ rs: v.readyState, w: v.videoWidth, dur: v.paused, akis: v.srcObject && v.srcObject.getVideoTracks().map(t => t.readyState + t.muted) }) : "" })); await p.evaluate(() => { try { KM.kapat && KM.kapat() } catch (e) {} document.querySelectorAll("#kmSec,#mdOn,.cf-scrim").forEach(x => x.remove()); S.hata = null; S.bekle = 0; S.zorla = null }) } };
  if (cad === "bilgisayar") {
    await adim("bilgisayar", async () => { const [fc] = await Promise.all([p.waitForEvent("filechooser", { timeout: 5000 }), sohbetFoto()]); kaydet(on + "Bilgisayarda eskisi gibi doğrudan dosya seçme açılıyor", !!fc && !(await p.$("#kmSec"))) });
  } else {
    await adim("galeri", async () => {
      await sohbetFoto(); await p.waitForSelector("#kmSec"); await p.waitForTimeout(350); await foto("1-secim");
      const [fc] = await Promise.all([p.waitForEvent("filechooser", { timeout: 5000 }), p.click("#kmGalSec")]);
      const b64 = await p.evaluate(() => { const c = document.createElement("canvas"); c.width = 800; c.height = 600; const x = c.getContext("2d"); x.fillStyle = "#f00"; x.fillRect(0, 0, 400, 600); x.fillStyle = "#00f"; x.fillRect(400, 0, 400, 600); return c.toDataURL("image/jpeg", .95).split(",")[1] });
      await fc.setFiles({ name: "IMG_1.jpg", mimeType: "image/jpeg", buffer: Buffer.from(b64, "base64") }); await p.waitForFunction(() => { const i = document.querySelector("#mdOn img"); return i && i.naturalWidth });
      const r = await p.evaluate(() => renkler(document.querySelector("#mdOn img").src)); kaydet(on + "Galeriden seçilen fotoğraf çevrilmiyor", r.sol === "kirmizi" && r.sag === "mavi", JSON.stringify(r));
      kaydet(on + "Galeride kamera hiç açılmıyor", await p.evaluate(() => S.akis.length === 0)); await p.click("#mdX") });
    await adim("ön kamera", async () => {
      await sohbetFoto(); await p.click("#kmCekSec"); await hazir(); await p.waitForTimeout(400); await foto("2-kamera"); const e = await ekranda();
      const kutu = await p.evaluate(() => ["#kmX", "#kmCek", "#kmCevir"].map(s => { const r = document.querySelector(s).getBoundingClientRect(); return r.width >= 44 && r.height >= 44 && r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight && r.right <= innerWidth }));
      kaydet(on + "Kapat, çek ve kamera değiştir ekrana sığıyor, parmakla basılacak boyda", kutu.every(Boolean), kutu.join());
      await p.click("#kmCek"); await p.waitForFunction(() => { const i = document.querySelector("#mdOn img"); return i && i.naturalWidth }); await p.waitForTimeout(200); await foto("3-onizleme"); const r = await p.evaluate(() => renkler(document.querySelector("#mdOn img").src));
      kaydet(on + "Ön kamera: fotoğraf ekranda göründüğü gibi çıkıyor", e.sol === "mavi" && e.sag === "kirmizi" && r.sol === e.sol && r.sag === e.sag, JSON.stringify({ e, r }));
      kaydet(on + "Fotoğraf en fazla 1600 px, oranı doğru", Math.max(r.w, r.h) === 1600 && Math.min(r.w, r.h) === 1200, r.w + "x" + r.h);
      kaydet(on + "Çekince kamera kapanıyor", await p.evaluate(() => canli() === 0 && !document.querySelector("#kmOn")));
      await p.fill("#mdT", "selfie"); await p.click("#mdG"); await p.waitForFunction(() => Y.giden.length === 1); const y = await p.evaluate(() => renkler(URL.createObjectURL(Y.son))); await p.waitForTimeout(300);
      kaydet(on + "Karşı tarafa giden dosya da aynı yönde, açıklaması var", y.sol === "mavi" && y.sag === "kirmizi" && await p.evaluate(() => Y.giden[0].t === "selfie" && document.querySelectorAll("#msgs .m.me img").length === 1), JSON.stringify(y)); await foto("4-sohbet") });
    await adim("arka kamera", async () => {
      await sohbetFoto(); await p.click("#kmCekSec"); await hazir(); await p.click("#kmCevir"); await p.waitForFunction(() => S.istek.at(-1) === "environment"); await hazir(); await p.waitForTimeout(400); const e = await ekranda();
      const tek = await p.evaluate(() => canli()); await p.click("#kmCek"); await p.waitForFunction(() => { const i = document.querySelector("#mdOn img"); return i && i.naturalWidth }); const r = await p.evaluate(() => renkler(document.querySelector("#mdOn img").src));
      kaydet(on + "Arka kamera: fotoğraf düz kalıyor, yazılar ters dönmez", e.sol === "kirmizi" && r.sol === "kirmizi" && r.sag === "mavi", JSON.stringify({ e, r })); kaydet(on + "Kamera değişince eskisi kapanıyor", tek === 1, tek); await p.click("#mdX") });
    await adim("başka kamera", async () => {
      await p.evaluate(() => { S.zorla = "environment"; S.kamera = 1 }); await sohbetFoto(); await p.click("#kmCekSec"); await hazir(); await p.waitForTimeout(200); const r = await p.evaluate(() => ({ ayna: document.querySelector("#kmOn video").classList.contains("km-ayna"), cevir: document.querySelector("#kmCevir").hidden }));
      kaydet(on + "Ön kamera yoksa açılan arka kamera aynalanmıyor, tek kamerada değiştirme butonu yok", !r.ayna && r.cevir, JSON.stringify(r)); await p.click("#kmX"); await p.evaluate(() => { S.zorla = null; S.kamera = 2 }) });
    await adim("izin yok", async () => {
      await p.evaluate(() => { S.hata = "NotAllowedError" }); await sohbetFoto(); await p.click("#kmCekSec"); await p.waitForSelector("#kmOlmadi:not([hidden])"); await foto("5-izin-yok"); const m = await p.textContent("#kmOlmadi p");
      const [fc] = await Promise.all([p.waitForEvent("filechooser", { timeout: 5000 }), p.click("#kmGal")]); kaydet(on + "Kamera izni yoksa anlatılıyor, oradan galeri açılıyor", /izin/.test(m) && !!fc && !(await p.$("#kmOn"))); await p.evaluate(() => { S.hata = null }) });
    await adim("kapatma", async () => {
      await p.evaluate(() => { S.bekle = 600 }); await sohbetFoto(); await p.click("#kmCekSec"); await p.waitForSelector("#kmOn"); await p.click("#kmX"); await p.waitForTimeout(900); kaydet(on + "Kamera açılırken kapatılırsa arkada açık kalmıyor", await p.evaluate(() => canli() === 0 && !document.querySelector("#kmOn"))); await p.evaluate(() => { S.bekle = 0 });
      await sohbetFoto(); await p.click("#kmCekSec"); await hazir(); await p.waitForTimeout(500); await p.evaluate(() => history.back()); await p.waitForTimeout(400); kaydet(on + "Geri tuşu sadece kamerayı kapatıyor, sohbet açık kalıyor", await p.evaluate(() => canli() === 0 && !document.querySelector("#kmOn") && document.querySelector("#chat").classList.contains("open")));
      await sohbetFoto(); await p.waitForSelector("#kmSec"); await p.waitForTimeout(500); await p.evaluate(() => history.back()); await p.waitForTimeout(400); kaydet(on + "Geri tuşu seçim penceresini kapatıyor", await p.evaluate(() => !document.querySelector("#kmSec") && document.querySelector("#chat").classList.contains("open")));
      await sohbetFoto(); await p.click("#kmCekSec"); await hazir(); const r = await p.evaluate(async () => { const g = d => { Object.defineProperty(document, "hidden", { value: d, configurable: true }); document.dispatchEvent(new Event("visibilitychange")) }; g(true); const a = canli(); g(false); await new Promise(r => setTimeout(r, 900)); return { a, b: canli(), hazir: !document.querySelector("#kmCek").disabled, mesgul: oyMesgul() } }); kaydet(on + "Uygulamadan çıkınca kamera bırakılıyor, dönünce açılıyor", r.a === 0 && r.b === 1 && r.hazir, JSON.stringify(r)); kaydet(on + "Kamera açıkken site kendini yenilemiyor", r.mesgul);
      await p.evaluate(() => { const c = document.querySelector("#kmCek"); c.click(); c.click(); c.click() }); await p.waitForSelector("#mdOn img:not([hidden])"); kaydet(on + "Üst üste basınca tek önizleme açılıyor", await p.evaluate(() => document.querySelectorAll("#mdOn").length === 1 && canli() === 0)); await p.click("#mdX") });
    await adim("profil", async () => {
      await p.evaluate(() => { closeChat(); showEditProfile("perde") }); await p.waitForSelector("#rAvUp"); await p.click("#rAvUp"); await p.click("#kmCekSec"); await hazir(); await p.waitForTimeout(300); await p.click("#kmCek"); await p.waitForSelector("#cfr"); await p.waitForTimeout(300); await foto("6-profil-kirp"); await p.click("#crY"); await p.waitForSelector("#rAvUp img");
      const r = await p.evaluate(() => renkler(document.querySelector("#rAvUp img").src)); kaydet(on + "Profil fotoğrafı da ekranda göründüğü gibi", r.sol === "mavi" && r.sag === "kirmizi", JSON.stringify(r));
      await p.click("#rBnUp"); await p.click("#kmCekSec"); await hazir(); const y = await p.evaluate(() => S.istek.at(-1)); await p.click("#kmCek"); await p.waitForSelector("#cfr"); await p.waitForTimeout(200); await p.click("#crY"); await p.waitForSelector("#rBnUp img"); const k = await p.evaluate(() => renkler(document.querySelector("#rBnUp img").src)); kaydet(on + "Kapak fotoğrafı arka kamerayla başlıyor, düz çıkıyor", y === "environment" && k.sol === "kirmizi" && k.sag === "mavi", JSON.stringify({ y, k })) });
    await adim("hikâye", async () => {
      await p.evaluate(() => { try { sheetGuard = null; closeSheet() } catch (e) {} hkSec() }); await p.click("#kmCekSec"); await hazir(); await p.waitForTimeout(200); await p.click("#kmCek"); await p.waitForFunction(() => { const i = document.querySelector("#hkO img"); return i && i.naturalWidth }); const r = await p.evaluate(() => renkler(document.querySelector("#hkO img").src)); kaydet(on + "Hikâye fotoğrafı da ekranda göründüğü gibi", r.sol === "mavi" && r.sag === "kirmizi", JSON.stringify(r)); await p.click("#hkOX") });
    await adim("arama", async () => {
      await p.evaluate(() => { kameraAc(() => {}, () => {}, "user") }); await hazir(); const r = await p.evaluate(() => { try { CALL.phase = "incoming"; CALL.id = "x"; CALL.peer = "u_o"; showIncoming({ id: "x", from: "u_o", type: "video" }) } catch (e) { return { h: String(e) } } return { a: canli(), k: !!document.querySelector("#kmOn") } }); kaydet(on + "Arama gelince kamera bırakılıyor", r.a === 0 && !r.k, JSON.stringify(r)); await p.evaluate(() => { try { callCleanup() } catch (e) {} }) });
  }
  kaydet(on + "Sayfada hata yok", !p._hata.length, [...new Set(p._hata)].join(" | "));
  await ctx.close();
}
await browser.close();
const kotu = sonuc.filter(x => !x.ok); console.log(`\n${sonuc.length - kotu.length}/${sonuc.length} kontrol geçti`); if (kotu.length) console.log("TUTMAYANLAR:\n" + kotu.map(x => "- " + x.ad).join("\n"));
process.exit(kotu.length ? 1 : 0);
