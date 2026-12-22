// Sohbette fotoğraf, GIF, ses, emoji ve oyun: ekran donuyor mu (22 Aralık 2026, "fotoğraf gönderince donuyor").
// Telefon hızı (işlemci 4 kat yavaş), telefon kamerası boyunda (12 megapiksel) gerçek JPEG. Sunucu gerekmez: KDB sahte, yükleme gecikmeli.
// Donma ölçüsü: iki ekran karesi arasındaki en uzun süre. Kullanım: (cd dist && python3 -m http.server 8765 &) ; node tests/site/sohbet-medya.mjs
import pw from "playwright";
const { chromium, devices } = pw;
const SITE = process.env.SITE || "http://localhost:8765/", SINIR = +process.env.SINIR || 400;
const browser = await chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"] });
const sonuc = [];
const kaydet = (ad, ok, not = "") => { sonuc.push({ ad, ok }); console.log(`${ok ? "✅" : "❌"} ${ad}${not !== "" ? " — " + not : ""}`); };
const CIHAZLAR = [["iphone", devices["iPhone 13"]], ["dar360", { viewport: { width: 360, height: 640 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }], ["bilgisayar", { viewport: { width: 1280, height: 800 } }]].filter(c => !process.env.CIHAZ || process.env.CIHAZ.split(",").includes(c[0]));
// 12 megapiksel JPEG bir kez üretilir (yan duran çekim: EXIF döndürmesi de denenir)
let FOTO;
{ const p = await browser.newPage(); FOTO = Buffer.from(await p.evaluate(async () => { const c = document.createElement("canvas"); c.width = 4032; c.height = 3024; const x = c.getContext("2d"); for (let i = 0; i < 6000; i++) { x.fillStyle = `hsl(${i * 37 % 360} 70% ${30 + i % 50}%)`; x.fillRect(i * 97 % 4032, i * 61 % 3024, 160, 120) } x.fillStyle = "#f00"; x.fillRect(0, 0, 4032, 300); const b = await new Promise(r => c.toBlob(r, "image/jpeg", .92)); return await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result.split(",")[1]); f.readAsDataURL(b) }) }), "base64"); await p.close(); }
// EXIF yön = 6 (telefon dik tutulmuş: görüntü 90° sağa döner)
const EXIF = Buffer.from("ffe1002245786966000049492a00080000000100120103000100000006000000000000000000", "hex"); EXIF.writeUInt16BE(EXIF.length - 2, 2);
const FOTO_DIK = Buffer.concat([FOTO.subarray(0, 2), EXIF, FOTO.subarray(2)]);
const GIF = Buffer.from("47494638396164006400f00000ff8a65000000" + "21f90404140000002c000000006400640000024b848fa9cbed0fa39cb4da8bb3debcfb0f86e24896e689a6eacab6ee0bc7f24cd7f68de7facef7fe0f0c0a87c4a2f1884c2a97cca6f3098d4aa7d4aaf58acd6ab7dcaef70b0e8bc7e4b2f98c4ead1700".slice(0, 200) + "003b", "hex");
for (const [cad, cihaz] of CIHAZLAR) {
  const ctx = await browser.newContext({ ...cihaz, locale: "tr-TR", serviceWorkers: "block", permissions: ["microphone"] }), on = `[${cad}] `;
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
  await p.waitForTimeout(600); const cdp = await ctx.newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 }); let r;
  const adim = async (ad, fn) => { try { await fn() } catch (e) { kaydet(on + ad + ": yarıda kesildi", false, String(e.message || e).replace(/\s+/g, " ").slice(0, 300)) } };
  const dosya = (b, ad) => p.evaluateHandle(([b64, ad]) => { const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new File([u], ad, { type: "image/jpeg" }) }, [b.toString("base64"), ad]);
  await adim("fotoğraf", async () => {
    const f = await dosya(FOTO, "IMG_1.jpg"), dik = await dosya(FOTO_DIK, "IMG_2.jpg");
    r = await p.evaluate(async f => { const o = {}; kareBas(); fotoOnizle(state.chats[0], f); o.gorundu = await olana(() => { const i = document.querySelector("#mdOn .md-gorsel img"); return i && i.complete && i.naturalWidth > 0 }); await uyu(300); o.onizleme = kareBit(); o.onW = document.querySelector("#mdOn .md-gorsel img").naturalWidth;
      document.querySelector("#mdT").value = "tatilden"; kareBas(); const b = performance.now(); document.querySelector("#mdG").click(); o.balon = await olana(() => [...document.querySelectorAll("#msgs .m.me img")].length === 1); o.balonMs = Math.round(performance.now() - b); await uyu(500); const t = document.querySelector("#mIn"); if (t) { t.value = "yazabiliyor muyum"; t.dispatchEvent(new Event("input", { bubbles: true })) }
      await olana(() => Y.giden.length === 1, 12000); await uyu(500); o.gonder = kareBit(); const im = [...document.querySelectorAll("#msgs .m.me img")].pop(); await olana(() => im.naturalWidth > 0); o.balonW = im.naturalWidth; o.yuk = [Y.son.w, Y.son.h, Y.son.kb]; o.yazi = document.querySelector("#mIn").value; o.cap = document.querySelector("#msgs").textContent.includes("tatilden"); const m = document.querySelector("#msgs"); o.alt = Math.round(m.scrollHeight - m.scrollTop - m.clientHeight); t.value = ""; return o }, f);
    kaydet(on + `Fotoğraf önizlemesi ekranı dondurmuyor (${SINIR} ms altı)`, r.gorundu && r.onizleme < SINIR, r.onizleme + " ms"); kaydet(on + "Fotoğraf gönderirken ekran donmuyor", r.gonder < SINIR, r.gonder + " ms"); kaydet(on + "Gönder'e basınca balon hemen geliyor (0,6 sn)", r.balon && r.balonMs < 600, r.balonMs + " ms");
    kaydet(on + "Sohbette fotoğrafın dev hâli durmuyor", r.balonW > 0 && r.balonW <= 1600, r.balonW + " px"); kaydet(on + "Yüklenen fotoğraf küçültülmüş, açıklaması var, yazılan yazı duruyor, en altta", Math.max(r.yuk[0], r.yuk[1]) === 1600 && r.cap && r.yazi === "yazabiliyor muyum" && r.alt <= 2, JSON.stringify(r));
    r = await p.evaluate(async f => { const o = {}; fotoOnizle(state.chats[0], f); await olana(() => { const i = document.querySelector("#mdOn .md-gorsel img"); return i && i.complete && i.naturalWidth }); document.querySelector("#mdG").click(); await olana(() => Y.giden.length === 2, 12000); const b = await createImageBitmap(Y.son.blob), c = document.createElement("canvas"); c.width = b.width; c.height = b.height; const x = c.getContext("2d"); x.drawImage(b, 0, 0); const px = (a, d) => { const q = x.getImageData(a, d, 1, 1).data; return q[0] > 200 && q[1] < 60 && q[2] < 60 }; return { w: Y.son.w, h: Y.son.h, sag: px(b.width - 20, b.height / 2 | 0), ust: px(b.width / 2 | 0, 20) && px(20, 20) } }, dik);
    kaydet(on + "Dik çekilen fotoğraf yan gitmiyor", r.h > r.w && r.sag && !r.ust, JSON.stringify(r));
    r = await p.evaluate(async f => { const o = {}; Y.yukleme = 700; kareBas(); for (let i = 0; i < 5; i++) { fotoOnizle(state.chats[0], new File([f], "x" + i + ".jpg", { type: "image/jpeg" })); await olana(() => document.querySelector("#mdG")); document.querySelector("#mdG").click(); await uyu(60) } o.hepsi = await olana(() => Y.giden.length === 7, 30000); await uyu(400); o.don = kareBit(); o.n = document.querySelectorAll("#msgs .m.me img").length; o.kid = new Set(Y.giden.map(x => x.kid)).size; o.max = Math.max(...[...document.querySelectorAll("#msgs img")].map(i => i.naturalWidth)); kareBas(); const m = document.querySelector("#msgs"); for (let y = m.scrollHeight; y > 0; y -= 160) { m.scrollTop = y; await uyu(16) } o.kaydir = kareBit(); m.scrollTop = m.scrollHeight; return o }, f);
    kaydet(on + "Art arda 5 fotoğraf (önizlemeyi beklemeden Gönder): hepsi bir kez gidiyor, ekran donmuyor", r.hepsi && r.n === 7 && r.kid === 7 && r.don < SINIR * 1.6, JSON.stringify(r)); kaydet(on + "Fotoğraflı sohbette kaydırma takılmıyor", r.kaydir < 200, r.kaydir + " ms");
    r = await p.evaluate(async f => { Y.hata = 1; const n = Y.giden.length; fotoOnizle(state.chats[0], f); await olana(() => document.querySelector("#mdG")); document.querySelector("#mdG").click(); const a = await olana(() => document.querySelector("[data-mtekrarm]"), 9000); if (a) document.querySelector("[data-mtekrarm]").click(); return { a, b: await olana(() => Y.giden.length === n + 1, 9000), tek: document.querySelectorAll("[data-mtekrarm]").length } }, f);
    kaydet(on + "Gidemeyen fotoğraf 'Tekrar dene' ile gidiyor", r.a && r.b, JSON.stringify(r));
    r = await p.evaluate(async f => { const n = Y.giden.length; kareBas(); fotoOnizle(state.chats[0], f); await olana(() => document.querySelector("#mdTek")); document.querySelector("#mdTek").click(); await uyu(100); document.querySelector("#mdG").click(); const b = await olana(() => Y.giden.length === n + 1, 9000); await uyu(300); const l = document.querySelectorAll("#msgs .tek-m"); return { b, tek: Y.giden[n] && Y.giden[n].tek, bal: l.length, don: kareBit() } }, f);
    kaydet(on + "Tek görünümlük fotoğraf gidiyor, ekran donmuyor", r.b && r.tek && r.bal === 1 && r.don < SINIR, JSON.stringify(r));
    r = await p.evaluate(async () => { const f = new File([new Uint8Array(500)], "bozuk.jpg", { type: "image/jpeg" }), n = Y.giden.length; fotoOnizle(state.chats[0], f); await uyu(900); const u = document.querySelector("#mdW"), o = { uyari: !!(u && !u.hidden && u.textContent) || !document.querySelector("#mdOn") }; const x = document.querySelector("#mdX"); if (x) x.click(); await uyu(200); o.kapandi = !document.querySelector("#mdOn"); o.gitmedi = Y.giden.length === n; return o });
    kaydet(on + "Açılamayan dosyada uyarı çıkıyor, ekran takılı kalmıyor", r.uyari && r.kapandi && r.gitmedi, JSON.stringify(r));
  });
  await adim("gif", async () => {
    r = await p.evaluate(async () => { const o = {}, n = Y.giden.length; kareBas(); document.querySelector("#gifB").click(); o.liste = await olana(() => document.querySelectorAll("#gifL [data-gid]").length === 24); await uyu(500); o.ac = kareBit(); const q = document.querySelector("#gifQ"); q.value = "kahkaha"; q.dispatchEvent(new Event("input", { bubbles: true })); o.ara = await olana(() => { const e = document.querySelector("#gifL [data-gid]"); return e && e.dataset.gid.includes("q") });
      document.querySelector("#gifL [data-gid]").click(); await olana(() => document.querySelector("#gifGit")); document.querySelector("#gifGeri").click(); await uyu(700); o.geri = !!document.querySelector("#gifL [data-gid]"); document.querySelector("#gifL [data-gid]").click(); await olana(() => document.querySelector("#gifGit")); kareBas(); document.querySelector("#gifGit").click(); o.gitti = await olana(() => Y.giden.length === n + 1); await uyu(400); o.don = kareBit(); o.bal = document.querySelectorAll("#msgs .m.gif").length; const m = document.querySelector("#msgs"); o.alt = Math.round(m.scrollHeight - m.scrollTop - m.clientHeight); return o });
    kaydet(on + "GIF penceresi açılıyor, aranıyor, geri dönülüyor", r.liste && r.ara && r.geri && r.ac < 400, JSON.stringify(r)); kaydet(on + "GIF gidiyor, ekran donmuyor, en altta", r.gitti && r.bal === 1 && r.don < SINIR && r.alt <= 2, `${r.don} ms, ${r.alt} px`);
    r = await p.evaluate(async () => { for (let i = 0; i < 30; i++) Y.liste.push({ id: "gg" + i, uid: i % 2 ? "u_o" : "u_ben", t: "", g: "gifKimlika" + i % 24, ts: Date.now() + i }); kareBas(); Y.cb([...Y.liste], { hepsi: true, n: 100 }); await uyu(700); const m = document.querySelector("#msgs"); for (let y = m.scrollHeight; y > 0; y -= 200) { m.scrollTop = y; await uyu(16) } const d = kareBit(); m.scrollTop = m.scrollHeight; await uyu(200); return { d, oynayan: [...document.querySelectorAll("#msgs .m.gif img")].filter(i => i.src && !i.dataset.dur).length } });
    kaydet(on + "30 GIF'li sohbet açılıyor ve kayıyor, takılmıyor", r.d < SINIR, JSON.stringify(r));
  });
  await adim("ses", async () => {
    r = await p.evaluate(async () => { const o = {}, n = Y.giden.length; kareBas(); recordVoiceRemote(state.chats[0]); o.basla = await olana(() => { const b = document.querySelector("#skDur"); return b && !b.disabled }); await uyu(1600); document.querySelector("#skDur").click(); o.dinle = await olana(() => document.querySelector("#skPl")); if (o.dinle) { document.querySelector("#skPl").click(); await uyu(400); document.querySelector("#skGo").click() } o.gitti = await olana(() => Y.giden.length === n + 1, 8000); await uyu(300); o.don = kareBit(); o.dur = Y.giden[n] && Y.giden[n].dur; o.bal = document.querySelectorAll("#msgs .m.me .voice").length; return o });
    kaydet(on + "Ses kaydı: kaydet, dinle, gönder; ekran donmuyor", r.basla && r.dinle && r.gitti && r.bal === 1 && r.don < 400, JSON.stringify(r));
  });
  await adim("emoji-oyun", async () => {
    r = await p.evaluate(async () => { const o = {}; const e = document.querySelector("#emoB"); if (e) { kareBas(); e.click(); await uyu(400); o.emo = document.querySelectorAll("#emoPanel button").length; o.emoDon = kareBit(); const b = [...document.querySelectorAll("#emoPanel button")].find(x => /\p{Extended_Pictographic}/u.test(x.textContent)); if (b) b.click(); await uyu(100); o.kutu = document.querySelector("#mIn").value; document.querySelector("#mIn").value = "" }
      const k = document.querySelector("#oyB"); if (k) { kareBas(); k.click(); await uyu(600); o.oyun = document.querySelector("#sheet").textContent.length; o.oyDon = kareBit(); closeSheet() } return o });
    kaydet(on + "Emoji paneli ve oyun menüsü açılıyor, donmuyor", (r.emo === undefined || (r.emo > 20 && r.emoDon < 400 && !!r.kutu)) && (r.oyun === undefined || (r.oyun > 20 && r.oyDon < 400)), JSON.stringify(r));
  });
  kaydet(on + "Sayfada hata yok", !p._hata.length, [...new Set(p._hata)].join(" | ").slice(0, 600));
  await ctx.close();
}
await browser.close();
const kotu = sonuc.filter(x => !x.ok);
console.log(`\n${sonuc.length - kotu.length}/${sonuc.length} kontrol geçti`);
if (kotu.length) console.log("TUTMAYANLAR:\n" + kotu.map(x => "- " + x.ad).join("\n"));
process.exit(kotu.length ? 1 : 0);
