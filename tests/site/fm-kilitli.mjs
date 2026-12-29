// Kulis FM: ekranı kapalı dinleyenler (29 Aralık 2026). Telefon kilitlenince ya da başka uygulamaya geçince bağlantı kopar, müzik çalmaya devam eder.
// 1) Görünüm (sahte veri): yönetici soluk listeyi görür, üye görmez, sayı şişmez, fazlası gösterilmez, taşma yok.
// 2) EMU=1 ile gerçek veritabanı emülatörü: bağlantı kopunca kayıt eksiye döner, gelince artıya, Durdur'da silinir.
// Elle: HEDEF_URL=http://localhost:8765/ CHROME=/usr/bin/google-chrome node tests/site/fm-kilitli.mjs
import { chromium } from "playwright";
const SITE = process.env.HEDEF_URL || "https://kulistr.com/beta/", kaynak = new URL(SITE).origin, EKRAN = process.env.EKRAN_DIR;
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), sonuc = [];
const k = (ad, ok, not = "") => { sonuc.push(ok); console.log(`${ok ? "✅" : "❌"} ${ad}${ok ? "" : " — " + JSON.stringify(not)}`); };
const uyku = n => new Promise(r => setTimeout(r, n));

for (const [ad, vp] of [["320", { viewport: { width: 320, height: 640 } }], ["telefon", { viewport: { width: 390, height: 844 } }], ["bilgisayar", { viewport: { width: 1366, height: 800 } }]]) {
  const ctx = await b.newContext({ ...vp, locale: "tr-TR", timezoneId: "Europe/Istanbul", serviceWorkers: "block" });
  await ctx.route("**/*", r => { const u = r.request().url(); if (/kulis-db/.test(u)) return r.fulfill({ status: 200, contentType: "text/javascript", body: "" }); return u.startsWith(kaynak) || /^(data|blob):/.test(u) ? r.continue() : r.abort(); });
  const p = await ctx.newPage(), hata = []; p.on("pageerror", e => { const t = String(e.stack || e); if (!/dynamically imported/.test(t)) hata.push(t.slice(0, 250)); });
  await p.goto(SITE + "?_=" + Date.now(), { waitUntil: "load" }); await p.waitForFunction(() => typeof fmKimKontrol === "function" && typeof FMSR !== "undefined");
  const kur = (admin, ice) => p.evaluate(({ admin, ice }) => {
    const n = Date.now(), dk = 6e4, ADLAR = { a: "gecemavisi", b: "kahvekokusu", c: "yildiztozu", d: "sessizdeniz", e: "cokuzuntakmaadli123", f: "eskikayit", g: "ikicihazli" };
    window.veri = { a: { x: n - 5 * dk }, b: { x: n - 40 * dk, y: n - 3 * dk }, c: { x: -(n - 4 * dk) }, d: { x: -(n - 30 * dk) }, e: { x: -(n - 70 * dk) }, f: { x: -(n - 95 * dk) }, g: { x: -(n - 2 * dk), y: n - 9 * dk } };
    R.uid = "ben"; R.admin = admin; R.fm = "kendi"; FMSR.ice = ice; fmSarkiSor = () => {};
    window.KDB = { ready: true, uid: "ben", adminFmKimDinle: cb => { cb(window.veri); return () => {}; }, adminFmDinleyen: () => Promise.resolve({ kisi: 3, cihaz: 4 }), getProfile: u => Promise.resolve({ n: ADLAR[u], c: "#FF8A65" }) };
    fmKimBirak(); fmCanliPencere(); fmKimKontrol();
  }, { admin, ice });
  const oku = () => p.evaluate(() => { const s = document.querySelector("#fmCp .fm-kim"), e = document.querySelector("#fmDinleyen"); return { acik: [...s.querySelectorAll(".fm-kim-k:not(.kopuk) b")].map(x => x.textContent), kopuk: [...s.querySelectorAll(".kopuk b")].map(x => x.textContent), bas: !!s.querySelector(".fm-kim-bas"), yazi: e.textContent.replace(/\s+/g, " "), tasma: s.scrollWidth > s.clientWidth + 1 || document.documentElement.scrollWidth > innerWidth + 1 }; });
  await kur(true, 20); await uyku(1800); let o = await oku();
  k(`${ad}: dinleyenler eskisi gibi`, o.acik.join() === "kahvekokusu,ikicihazli,gecemavisi", o);
  k(`${ad}: ekranı kapalı olanlar en yenisi üstte, 90 dakikayı geçen yok, açık cihazı olan iki kez yazmıyor`, o.kopuk.join() === "yildiztozu,sessizdeniz,cokuzuntakmaadli123" && o.bas, o);
  k(`${ad}: kişi sayısı şişmiyor, yazı doğru`, /Şu an 3 kişi/.test(o.yazi) && /20 bağlantı/.test(o.yazi) && /16 tanesinin adı kesin değil/.test(o.yazi), o.yazi);
  k(`${ad}: taşma yok`, !o.tasma, o); if (EKRAN) await p.evaluate(() => { for (let i = 0; i < 6; i++) { let e = document.elementFromPoint(innerWidth / 2, innerHeight - 40); if (!e || e.closest("#scrim")) break; while (e.parentElement && e.parentElement !== document.body) e = e.parentElement; e.style.display = "none"; } document.querySelector("#fmCp .fm-kim").scrollIntoView({ block: "center" }); }); if (EKRAN) await p.screenshot({ path: `${EKRAN}/fm-${ad}.png` });
  await kur(true, 5); await uyku(400); o = await oku(); k(`${ad}: radyoda 1 isimsiz bağlantı varsa en fazla 1 kişi görünür`, o.kopuk.join() === "yildiztozu", o);
  await kur(true, 4); await uyku(400); o = await oku(); k(`${ad}: isimsiz bağlantı yoksa liste hiç çıkmaz`, !o.kopuk.length && !o.bas, o);
  await kur(false, 20); await uyku(400); o = await oku(); k(`${ad}: üye soluk listeyi görmez, dinleyenleri görür`, !o.kopuk.length && !o.bas && o.acik.length === 3, o);
  k(`${ad}: sayfa hatası yok`, !hata.length, hata); await ctx.close();
}

if (process.env.EMU) {
  const P = "kulis-1647d", OWNER = { Authorization: "Bearer owner", "Content-Type": "application/json" }, uid = "fmKilitliUye0000000000000001";
  const b64 = o => Buffer.from(JSON.stringify(o)).toString("base64url"), t = Math.floor(Date.now() / 1000);
  const anahtar = b64({ alg: "none", typ: "JWT" }) + "." + b64({ iss: "bot@kulis.test", sub: "bot@kulis.test", aud: "https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit", iat: t, exp: t + 3600, uid }) + ".";
  await fetch(`http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/projects/${P}/accounts`, { method: "POST", headers: OWNER, body: JSON.stringify({ localId: uid, email: "fmkilit@test.kulis", emailVerified: true }) });
  const YOL = `http://127.0.0.1:9000/fmDinle/${uid}.json?ns=kulis-1647d-default-rtdb`, al = async () => (await fetch(YOL, { headers: OWNER })).json();
  const bekle = async (ist, ms = 90000) => { const son = Date.now() + ms; let v; do { v = await al(); if (ist(v)) return v; await uyku(500); } while (Date.now() < son); return v; };
  const tek = v => v && Object.values(v).length === 1 ? Object.values(v)[0] : null;
  await fetch(YOL, { method: "PUT", headers: OWNER, body: JSON.stringify({ eskikopuk: -(Date.now() - 3 * 36e5) }) });
  const ctx = await b.newContext({ locale: "tr-TR", serviceWorkers: "block" }), p = await ctx.newPage();
  const giris = async () => { await p.goto("http://localhost:8765/?emu"); await p.waitForFunction(() => window.__emuGiris && window.KDB); await p.evaluate(a => window.__emuGiris(a), anahtar); await p.waitForFunction(u => KDB.uid === u, uid); };
  await giris(); await p.evaluate(() => KDB.fmDinliyor(true));
  let v = await bekle(x => tek(x) > 0); k("Emülatör: Oynat'a basınca artı kayıt, 3 saatlik kopuk kayıt temizlendi", tek(v) > 0, v); const bas = tek(v);
  // RTDB bağlantısını kopar (kilitlenen telefon gibi), sayfa ve müzik yaşıyor
  const kop = async ac => p.evaluate(async ac => { const m = await KDB._fmDeneme(); ac ? m.m.goOnline(m.d) : m.m.goOffline(m.d); }, ac);
  await p.evaluate(() => { const s = KDB._fmIz; KDB._fmDeneme = () => new Promise(r => { KDB._fmIz = function (m, x) { KDB._fmIz = s; r({ m, d: m.getDatabase(undefined, "https://kulis-1647d-default-rtdb.europe-west1.firebasedatabase.app") }); return s.call(KDB, m, x); }; KDB.fmDinliyor(true); }); window.__rt = null; KDB._fmDeneme().then(x => { window.__rt = x; }); });
  await p.waitForFunction(() => window.__rt); await uyku(1500); await p.evaluate(() => { KDB._fmDeneme = () => Promise.resolve(window.__rt); });
  await kop(false); v = await bekle(x => tek(x) < 0, 20000); k("Emülatör: bağlantı kopunca kayıt silinmiyor, eksiye dönüyor", tek(v) < 0 && Date.now() + tek(v) < 120000, v);
  await kop(true); v = await bekle(x => tek(x) > 0, 20000); k("Emülatör: geri gelince aynı kayıt, başlama zamanı korunuyor", tek(v) > 0 && Math.abs(tek(v) - bas) < 15000, { v, bas });
  await p.evaluate(() => KDB.fmDinliyor(false)); v = await bekle(x => x === null, 20000); k("Emülatör: Durdur'a basınca kayıt siliniyor", v === null, v);
  await kop(false); await uyku(2000); v = await al(); k("Emülatör: durdurduktan sonra kopunca hayalet kayıt oluşmuyor", v === null, v); await kop(true);
  await p.evaluate(() => KDB.fmDinliyor(true)); await bekle(x => tek(x) > 0, 20000);
  await p.goto("about:blank"); v = await bekle(x => x === null || tek(x) < 0, 20000); k("Emülatör: sayfa kapanınca dinliyor görünmüyor", v === null || tek(v) < 0, v); console.log("   sayfa kapanınca kayıt:", JSON.stringify(v));
  await ctx.close();
}
await b.close();
console.log(sonuc.every(Boolean) ? "HEPSİ TEMİZ" : "HATA VAR"); process.exit(sonuc.every(Boolean) ? 0 : 1);
