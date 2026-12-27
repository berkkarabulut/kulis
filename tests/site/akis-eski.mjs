// Akışta eskiler ve sıra gerçek veritabanı kurallarıyla (24 Aralık 2026): 230 itirafın hepsine inilebiliyor mu, arada yeni gelen, silinen,
// tepki alan ne oluyor. Emülatörde, canlı veriye dokunmaz.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,database --project kulis-1647d "node tests/site/akis-eski.mjs"
import pw from "playwright";
import fs from "node:fs";
const { chromium, devices } = pw;
const SITE = process.env.SITE || "http://localhost:8765/";
const EKRAN = process.env.EKRAN_DIR || "pc-ekran";
fs.mkdirSync(EKRAN, { recursive: true });
const P = "kulis-1647d", AUTH = "http://127.0.0.1:9099", FS = "http://127.0.0.1:8080";
const OWNER = { Authorization: "Bearer owner", "Content-Type": "application/json" };
const val = v => v === null ? { nullValue: null } : v instanceof Date ? { timestampValue: v.toISOString() } : typeof v === "boolean" ? { booleanValue: v }
  : typeof v === "number" ? (Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v }) : typeof v === "string" ? { stringValue: v }
  : Array.isArray(v) ? { arrayValue: { values: v.map(val) } } : { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, val(x)])) } };
async function yaz(yol, veri) {
  const r = await fetch(`${FS}/v1/projects/${P}/databases/(default)/documents/${yol}`, { method: "PATCH", headers: OWNER, body: JSON.stringify({ fields: val(veri).mapValue.fields }) });
  if (!r.ok) throw new Error(yol + " yazılamadı: " + r.status + " " + await r.text());
}
async function oku(yol) { const r = await fetch(`${FS}/v1/projects/${P}/databases/(default)/documents/${yol}`, { headers: OWNER }); return r.ok ? (await r.json()).fields || {} : null; }
const b64 = o => Buffer.from(JSON.stringify(o)).toString("base64url");
const anahtar = uid => { const t = Math.floor(Date.now() / 1000);
  return b64({ alg: "none", typ: "JWT" }) + "." + b64({ iss: "bot@kulis.test", sub: "bot@kulis.test", aud: "https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit", iat: t, exp: t + 3600, uid }) + "."; };


const A = { uid: "akAyse00000000000000000000001", n: "ak_ayse", g: "Kadın", s: "yengec", c: "#FF8A65" };
const B = { uid: "akMert00000000000000000000002", n: "ak_mert", g: "Erkek", s: "akrep", c: "#7CC4FF" };
const C = { uid: "akCan000000000000000000000003", n: "ak_can", g: "Erkek", s: "koc", c: "#9CCC65" };
const once = dk => new Date(Date.now() - dk * 60e3), simdi = () => new Date();
const YASAL = JSON.parse(fs.readFileSync(new URL("../../build/yasal-metinler.json", import.meta.url), "utf8")).surum;
for (const b of [A, B, C]) {
  const r = await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${P}/accounts`, { method: "POST", headers: OWNER, body: JSON.stringify({ localId: b.uid, email: b.n + "@bot.kulis.test", emailVerified: true, displayName: b.n }) });
  if (!r.ok) throw new Error("hesap açılamadı: " + await r.text());
  await yaz("users/" + b.uid, { n: b.n, c: b.c, s: b.s, g: b.g, age: "25-29", bio: "Ben bir test botuyum, biraz da uzun bir tanıtım cümlem var.", createdAt: once(60 * 24 * 9), lastSeen: simdi() });
  await yaz(`users/${b.uid}/private/info`, { ad: "Bot", soyad: b.n, email: b.n + "@bot.kulis.test", b: { d: 1, m: 7, y: 1998 }, provider: "google" });
  await yaz(`users/${b.uid}/private/onay_${YASAL}`, { surum: YASAL, ts: simdi(), yol: "kayit" });
  await yaz(`users/${b.uid}/anon/onceki`, { ts: once(9999) });// itirafı var: yoksa Mesajlar kilitli (h14-mesaj-kilidi.js)
  await yaz(`users/${b.uid}/private/premium`, { active: true, until: Date.now() + 864e5 * 30, tier: "tam" });
  await yaz("nicks/" + b.n, { uid: b.uid });
}
const kisi = b => ({ n: b.n, c: b.c, s: b.s, g: b.g, age: "25-29", av: null });
await yaz("config/genel", { herkesGorsun: true });
const N = 230, id = i => "akp" + String(i).padStart(3, "0");
for (let i = 0; i < N; i += 20) await Promise.all(Array.from({ length: Math.min(20, N - i) }, (_, j) => { const n = i + j, b = n % 2 ? B : C; return yaz("posts/" + id(n), { uid: b.uid, t: `itiraf numara ${n}, akış denemesi`, cat: "kimse", r: { bende: n % 5, saril: 0, yok: 0 }, cm: 0, ts: once(30 + n * 11), a: kisi(b) }) }));
const CB = [A.uid, B.uid].sort().join("_");
await yaz("chats/" + CB, { members: [A.uid, B.uid].sort(), reqBy: B.uid, status: "open", match: false, from: null, last: "selam", lastBy: B.uid, lastAt: once(3), n: 1, seen: { [A.uid]: Date.now(), [B.uid]: Date.now() } });
await yaz(`chats/${CB}/messages/m0`, { uid: B.uid, t: "selam", ts: once(3) });
const sil = y => fetch(`${FS}/v1/projects/${P}/databases/(default)/documents/${y}`, { method: "DELETE", headers: OWNER });
console.log("Hazırlık tamam");
const browser = await chromium.launch();
const sonuc = [];
const kaydet = (ad, ok, not = "") => { sonuc.push({ ad, ok }); console.log(`${ok ? "✅" : "❌"} ${ad}${not !== "" ? " — " + not : ""}`); };
async function ac(b, cihaz, tema) {
  const ctx = await browser.newContext({ ...cihaz, locale: "tr-TR", serviceWorkers: "block", colorScheme: tema === "acik" ? "light" : "dark" });
  await ctx.addInitScript(t => { try { localStorage.setItem("kulis_cerez", "0"); localStorage.setItem("arcana_consent", "no"); localStorage.setItem("kulis_tema", t === "acik" ? "acik" : "koyu") } catch (e) {} }, tema);
  const p = await ctx.newPage(); p._hata = [];
  p.on("pageerror", e => p._hata.push(String(e).slice(0, 240)));
  await p.goto(SITE + "?emu=1");
  await p.waitForFunction(() => window.KDB && window.__emuGiris, null, { timeout: 20000 });
  await p.evaluate(async t => { const c = await window.__emuGiris(t); await remoteAfterAuth(c.user, "google"); }, anahtar(b.uid));
  await p.waitForFunction(() => typeof state !== "undefined" && state.me && state.chats && state.chats.length > 0 && allPosts().length > 2, null, { timeout: 25000 });
  await p.evaluate(() => { const c = document.querySelector("#ckb"); c && c.remove() });
  await p.waitForSelector("#ckNo", { timeout: 3000 }).then(() => p.click("#ckNo")).catch(() => {});
  await p.waitForTimeout(1200);
  return { ctx, p };
}

const { ctx, p } = await ac(A, devices["iPhone 13"], "koyu");
await p.evaluate(() => { window.idler = () => [...document.querySelectorAll("#view article.it")].map(akKimlik); window.uyu = t => new Promise(r => setTimeout(r, t)); window.sona = async (dur) => { for (let i = 0; i < 160 && !(dur ? dur() : AKESK.bitti && !AKC.kalan.length); i++) { scrollTo(0, document.documentElement.scrollHeight); await uyu(110) } }; closeSheet(); state.tab = "akis"; state.sort = "yeni"; render() });
await p.waitForFunction(() => R.postsHam && R.postsHam.length === 150, null, { timeout: 15000 });
kaydet("Açılışta son 150 itiraf geliyor", true);
let r = await p.evaluate(async () => { await sona(() => KDB.akisEskiMi("akp155")); return { n: R.postsHam.length } });
kaydet("Sona gelince eskiler geliyor", r.n > 150, String(r.n));
// arada yeni itiraf: canlı listenin sonundaki kaybolmamalı
for (let i = 0; i < 3; i++) await yaz("posts/akyeni" + i, { uid: B.uid, t: "arada gelen " + i, cat: "kimse", r: { bende: 0, saril: 0, yok: 0 }, cm: 0, ts: simdi(), a: kisi(B) });
await p.waitForFunction(() => R.postsHam.some(x => x.id === "akyeni2"), null, { timeout: 10000 }); await p.waitForTimeout(500);
r = await p.evaluate(async () => { await sona(); const l = R.postsHam.map(x => x.id); return { n: l.length, tek: new Set(l).size, var149: l.includes("akp149"), var229: l.includes("akp229"), ekran: idler().length, ekranTek: new Set(idler()).size, son: (document.querySelector("#akEski") || {}).textContent } });
kaydet("230 + 3 itirafın hepsi var, tekrar yok, arada kaybolan yok", r.n === 233 && r.tek === 233 && r.var149 && r.var229, JSON.stringify(r));
kaydet("Hepsi ekrana çiziliyor, sonunda bittiği yazıyor", r.ekran >= 230 && r.ekran === r.ekranTek && /En başa geldin/.test(r.son || ""), JSON.stringify(r));
r = await p.evaluate(async () => { closeSheet(); const b = () => document.querySelector('#view [data-react="akp220:bende"]'); b().scrollIntoView({ block: "center" }); await uyu(300); const o = { pencere: document.querySelector("#scrim").classList.contains("open") ? document.querySelector("#sheet").textContent.trim().slice(0, 80) : "", once: R.postsHam.find(x => x.id === "akp220").r.bende || 0 }; const t0 = Date.now(), say = () => R.postsHam.find(x => x.id === "akp220").r.bende; b().click(); while (say() === o.once && Date.now() - t0 < 9000) await uyu(50); o.ms = Date.now() - t0; await uyu(2500); o.sonra = say(); o.kart = b().textContent; o.sunucu = await KDB.benimTepkim("akp220"); o.basili = b().getAttribute("aria-pressed"); return o });
kaydet("Eski itirafa tepki gerçek kurallardan geçiyor, sayı artıyor", r.sonra === r.once + 1 && r.basili === "true" && r.sunucu === "bende" && r.ms < 300, JSON.stringify(r));
// yazma bitene kadar beklenir: test sunucusunda bir yazma 1-3 saniye sürebiliyor
r = await p.evaluate(async () => { const b = () => document.querySelector('#view [data-react="akp220:bende"]'), say = () => R.postsHam.find(x => x.id === "akp220").r.bende, bas = () => b().getAttribute("aria-pressed"), otur = async () => { const t = Date.now(); await uyu(100); while (TEPKI_YAZ.akp220.is && Date.now() - t < 25000) await uyu(100); await uyu(1500); return Date.now() - t };
  const o = { kapi: ITK.durum, pencere: document.querySelector("#scrim").classList.contains("open") ? document.querySelector("#sheet").textContent.trim().slice(0, 50) : "" };
  localStorage.setItem(itkAnahtar(), "1"); closeSheet(); /* itirafı olmayan üye ikinci tepkide "Önce bir itiraf yaz" kapısına takılır; burada denenen o değil */
  await otur(); for (let i = 0; i < 4; i++) { b().click(); await uyu(40) } o.ms1 = await otur(); o.son = say(); o.basili = bas(); o.sunucu = await KDB.benimTepkim("akp220"); b().click(); await uyu(60); o.geriAn = say(); o.geriBasili = bas(); o.ms2 = await otur(); o.geri = say(); o.geriSunucu = await KDB.benimTepkim("akp220"); return o });
kaydet("Eski itirafta hızlı basıp geri alınca sayı sunucuyla aynı kalıyor", r.son === 1 && r.basili === "true" && r.sunucu === "bende" && r.geriAn === 0 && r.geriBasili === "false" && r.geri === 0 && !r.geriSunucu, JSON.stringify(r));
await sil("posts/akp221"); r = await p.evaluate(async () => { closeSheet(); await KDB.eskiTazele("akp221"); for (let i = 0; i < 40 && idler().includes("akp221"); i++) await uyu(100); return { liste: R.postsHam.some(x => x.id === "akp221"), ekran: idler().includes("akp221"), akis: akListe().some(x => x.id === "akp221"), y: Math.round(scrollY), sekme: state.tab, sayfa: document.querySelector("#scrim").className, cm: R.cmPid || null, imza: AKC.imza === akImza(), son: !!document.querySelector("#view #akSon") } });
kaydet("Silinen eski itiraf açılınca akıştan kalkıyor", !r.liste && !r.ekran, JSON.stringify(r));
await sil("posts/akp010"); await p.waitForFunction(() => !R.postsHam.some(x => x.id === "akp010"), null, { timeout: 10000 }).then(() => kaydet("Silinen yeni itiraf eskilere kaçmıyor", true)).catch(() => kaydet("Silinen yeni itiraf eskilere kaçmıyor", false));
r = await p.evaluate(async () => { scrollTo(0, 0); state.sort = "populer"; render(); await uyu(400); const l = idler(); return { ilk: l.slice(0, 5), tek: new Set(l).size === l.length } });
kaydet("Senin için: en üstte yeniler, tekrar yok", r.tek && r.ilk.some(x => /^akyeni/.test(x)) && !r.ilk.some(x => /^akp2/.test(x)), JSON.stringify(r));
kaydet("Sayfada hata yok", !p._hata.length, p._hata.join(" | "));
await browser.close();
const kotu = sonuc.filter(x => !x.ok); console.log(`\n${sonuc.length - kotu.length}/${sonuc.length} kontrol geçti`); process.exit(kotu.length ? 1 : 0);
