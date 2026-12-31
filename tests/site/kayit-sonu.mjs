// Kaydın son adımı (26 Aralık 2026): hesabı açılan kişiye "Kayıt tamamlanamadı" yazılmasın, hesabı açılmayana da yazılsın.
// iPhone uygulamasında eklentisi eksik pakette Google'a basınca buton ölü kalmasın (gerçek kulis-db.js ile denenir).
// Kullanım: derlenmiş site 8765'te açıkken  node tests/site/kayit-sonu.mjs   (CHROME=/usr/bin/google-chrome)
import pw from "playwright";
const { chromium } = pw, U = process.env.HEDEF_URL || "http://127.0.0.1:8765/";
const IOS = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 KulisIOS/";
const AND = "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
const br = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
let g = 0, h = 0; const k = (ad, ok, not) => { ok ? g++ : h++; console.log((ok ? "✅ " : "❌ ") + ad + (ok ? "" : " — " + JSON.stringify(not))) };
async function ac(ort, w = 390, hh = 797) {
  const plat = /^ios/.test(ort) ? "ios" : ort === "and" ? "android" : null;
  const ctx = await br.newContext({ viewport: { width: w, height: hh }, isMobile: true, hasTouch: true, locale: "tr-TR", serviceWorkers: "block", userAgent: plat === "ios" ? IOS + (ort === "ios12" ? 12 : 11) : AND });
  await ctx.route(u => u.hostname !== new URL(U).hostname, r => r.abort());
  const list = Array.from({ length: 5 }, (_, i) => ({ id: "p" + i, k: "m" + i, anon: false, t: "Deneme itirafı " + i, cat: "ask", cm: i, r: { bende: 1, saril: 4, yok: 0 }, ts: Date.now() - i * 36e5, a: { n: "kisi" + i, c: "#7CC4FF", s: "koc", g: "Kadın" } }));
  await ctx.route(/misafirAkis/, r => r.fulfill({ contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify({ result: { list } }) }));
  await ctx.route(/assets\/kulis-db|kulis-db\.js/, r => r.fulfill({ status: 200, contentType: "text/javascript", body: "" }));
  await ctx.addInitScript(p => { if (p) window.Capacitor = { isNativePlatform: () => true, getPlatform: () => p, Plugins: {}, isPluginAvailable: () => false };
    const bos = () => { const s = Promise.resolve(null), f = () => {}; f.then = s.then.bind(s); f.catch = s.catch.bind(s); f.finally = s.finally.bind(s); return f };
    window.ISTEK = 0; window.HATALAR = []; window.HESAP = null; window.KIP = "tamam";
    const o = { uid: "u_yeni", owners: [], onAuth: f => setTimeout(() => f(null), 50), nickFree: async () => true, myBan: async () => null, getPrivate: async () => null, getProfile: async () => { if (KIP === "kopuk") throw new Error("offline"); return HESAP }, logError: async (m, w) => { HATALAR.push(w + ":" + m) },
      createProfile: async pub => { ISTEK++; await new Promise(r => setTimeout(r, 400)); if (KIP === "red" || KIP === "kopuk") throw Object.assign(new Error("x"), { code: KIP === "red" ? "permission-denied" : "unavailable" }); if (HESAP) throw Object.assign(new Error("var"), { code: "permission-denied" }); HESAP = pub; if (KIP === "cevapyok") throw Object.assign(new Error("yol"), { code: "unavailable" }) } };
    window.KDB = new Proxy(o, { get: (t, a) => a in t ? t[a] : typeof a === "string" && a !== "then" ? bos : undefined, set: (t, a, v) => (t[a] = v, true) }) }, plat);
  const p = await ctx.newPage(); await p.goto(U + (plat ? "?src=cap" : ""), { waitUntil: "load" });
  await p.waitForFunction(() => typeof remoteFinishOnb === "function" && document.querySelector("[data-msf-uye]"), null, { timeout: 20000 }); await p.waitForTimeout(500);
  await p.evaluate(() => { window.SAY = []; const m = msfSay; msfSay = function (x) { SAY.push(x); try { return m.apply(this, arguments) } catch (e) {} }; window.YAZI = []; const t = toast; toast = function (x) { YAZI.push(String(x)); return t.apply(this, arguments) };
    Object.assign(ob, { ad: "Ayşe", soyad: "Yılmaz", email: "y@ornek.com", n: "yenibiri", c: "#7CC4FF", g: "Kadın", d: 12, m: 5, y: 1996, provider: "google" }) });
  return p }
const son = p => p.evaluate(() => ({ ic: !!state.me && document.querySelector("#onb").hidden, istek: ISTEK, say: SAY.filter(x => /^ob(Bitti|Hata)/.test(x)), yazi: YAZI, hata: HATALAR, yuk: !!document.querySelector("#remLoad") }));
for (const ort of ["web", "and", "ios", "ios12"]) {
  let p = await ac(ort); await p.evaluate(() => Promise.all([remoteFinishOnb(), remoteFinishOnb()])); let r = await son(p);
  k(`${ort}: butona iki kez basınca tek istek, içeride, hata yazısı yok`, r.ic && r.istek === 1 && r.say.join() === "obBitti" && !r.yazi.some(x => /tamamlanamadı/.test(x)) && r.yazi.some(x => /Hoş geldin/.test(x)) && !r.yuk, r); await p.context().close();
  p = await ac(ort); await p.evaluate(() => { KIP = "cevapyok"; return remoteFinishOnb() }); r = await son(p);
  k(`${ort}: hesap açıldı ama cevabı yolda kayboldu: içeride, hata yazısı yok`, r.ic && r.say.join() === "obBitti" && !r.yazi.some(x => /tamamlanamadı/.test(x)), r); await p.context().close();
  p = await ac(ort); await p.evaluate(() => { const e = ilkBasla; ilkBasla = () => { ilkBasla = e; throw new Error("bozuk") }; return remoteFinishOnb() }); r = await son(p);
  k(`${ort}: kayıttan sonraki bir parça bozulsa da içeride, sebebi panele düşüyor`, r.ic && r.say.join() === "obBitti" && !r.yazi.some(x => /tamamlanamadı/.test(x)) && r.hata.some(x => /kayıt sonrası/.test(x)), r); await p.context().close();
  p = await ac(ort); await p.evaluate(() => { KIP = "red"; ob.step = 4; document.querySelector("#onb").hidden = false; drawOnb(); return remoteFinishOnb() }); r = await son(p);
  // 31 Aralık 2026 (Berk: "ok"): sunucu "olmaz" dediyse sebep internet değil, takma addır. Kişi ad adımına döner, adını değiştirip aynı yerden üye olabilir.
  k(`${ort}: sunucu adı kabul etmediyse ad adımında söyleniyor, internet demiyor, sebebi panele düşüyor`, !r.ic && r.say.join() === "obHata" && r.yazi.some(x => /Başka bir ad dene/.test(x)) && !r.yazi.some(x => /nternet/.test(x)) && r.hata.length === 1 && /Bir kişi üye olamadı\. Sebep: sunucu kabul etmedi/.test(r.hata[0]) && !r.yuk && await p.evaluate(() => ob.step === 1 && !document.querySelector("#onb").hidden && !!document.querySelector("#nk")), r);
  await p.evaluate(() => { KIP = "tamam"; ob.n = "baskaad"; return remoteFinishOnb() }); r = await son(p); k(`${ort}: reddedilen kişi adını değiştirince üye oluyor`, r.ic && r.say.join() === "obHata,obBitti" && r.yazi.some(x => /Hoş geldin baskaad/.test(x)), r); await p.context().close();
  p = await ac(ort); await p.evaluate(() => { KIP = "kopuk"; return remoteFinishOnb() }); r = await son(p);
  k(`${ort}: internet koptuysa hesap açılmadı diye söyleniyor, sebebi panele düşüyor`, !r.ic && r.say.join() === "obHata" && r.yazi.some(x => /tamamlanamadı.*nternet/.test(x)) && r.hata.some(x => /sunucudan cevap gelmedi/.test(x)) && !r.yuk, r);
  await p.evaluate(() => { KIP = "tamam"; return remoteFinishOnb() }); r = await son(p); k(`${ort}: tekrar basınca kayıt tamamlanıyor`, r.ic && r.istek === 2, r); await p.context().close();
}
// Gerçek kulis-db.js içindeki kural: 1.2 ve öncesi iPhone paketinde Google eklentisi çağrılmaz, hemen e-posta koduna düşülür
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const db = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "../../src/kulis-db.js"), "utf8"), parca = db.slice(db.indexOf("const capGoogle = "), db.indexOf("// iPhone uygulaması: Apple ile giriş"));
for (const [ad, plat, ua, bek] of [["iPhone 1.1", "ios", IOS + 11, "kulis/ios-google-yok"], ["iPhone 1.0 (imzasız)", "ios", "Mozilla iPhone", "kulis/ios-google-yok"], ["iPhone 1.3", "ios", IOS + 12, "jeton"], ["Android", "android", AND, "jeton"]]) {
  const f = new Function("window", "navigator", "GoogleAuthProvider", "capIOS", parca + "\nreturn capGoogleCred();"); let r; const FA = { signInWithGoogle: () => plat === "ios" && ua !== IOS + 12 ? new Promise(() => {}) : Promise.resolve({ credential: { idToken: "jeton" } }) };
  try { r = await Promise.race([f({ Capacitor: { isNativePlatform: () => true, getPlatform: () => plat, Plugins: { FirebaseAuthentication: FA } } }, { userAgent: ua }, { credential: t => t }, () => plat === "ios"), new Promise(r => setTimeout(() => r("ÖLÜ"), 1500))]) } catch (e) { r = e.code }
  k(`${ad}: Google ${bek === "jeton" ? "açılıyor" : "yerine e-posta kodu"}`, r === bek, r);
}
await br.close(); console.log(`${g}/${g + h} geçti`); process.exit(h ? 1 : 0);
