// Uygulama simgesindeki sayı (24 Aralık 2026). Berk: "bildirim olunca uygulamanın ana ekranında sayı görünse".
// Site tarafı: sayı Mesajlar + zil ile aynı mı, okuyunca düşüyor mu, iki cihaz birbirini bozuyor mu, service worker sayıyı yazıyor mu. Sunucu tarafı: tests/sunucu/rozet.cjs
// Kullanım (CI): firebase emulators:exec --only auth,firestore,database --project kulis-1647d "node tests/site/rozet.mjs"
import vm from "node:vm";
import pw from "playwright";
import fs from "node:fs";
const { chromium, devices } = pw;
const SITE = process.env.SITE || "http://localhost:8765/";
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
async function sil(yol) { await fetch(`${FS}/v1/projects/${P}/databases/(default)/documents/${yol}`, { method: "DELETE", headers: OWNER }) }
const b64 = o => Buffer.from(JSON.stringify(o)).toString("base64url");
const anahtar = uid => { const t = Math.floor(Date.now() / 1000);
  return b64({ alg: "none", typ: "JWT" }) + "." + b64({ iss: "bot@kulis.test", sub: "bot@kulis.test", aud: "https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit", iat: t, exp: t + 3600, uid }) + "."; };


const A = { uid: "rzAyse00000000000000000000001", n: "rz_ayse", g: "Kadın" }, B = { uid: "rzMert00000000000000000000002", n: "rz_mert", g: "Erkek" };
const C = { uid: "rzCan000000000000000000000003", n: "rz_can", g: "Erkek" }, D = { uid: "rzDeniz0000000000000000000004", n: "rz_deniz", g: "Erkek" };
const E = { uid: "rzEfe000000000000000000000005", n: "rz_efe", g: "Erkek" };
const cid = (x, y) => [x.uid, y.uid].sort().join("_");
const once = dk => new Date(Date.now() - dk * 60e3), GUN = 1440, simdi = () => new Date();
const YASAL = JSON.parse(fs.readFileSync(new URL("../../build/yasal-metinler.json", import.meta.url), "utf8")).surum;
for (const b of [A, B, C, D, E]) {
  const r = await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${P}/accounts`, { method: "POST", headers: OWNER, body: JSON.stringify({ localId: b.uid, email: b.n + "@bot.kulis.test", emailVerified: true, displayName: b.n }) });
  if (!r.ok) throw new Error("hesap açılamadı: " + await r.text());
  await yaz("users/" + b.uid, { n: b.n, c: "#7CC4FF", s: "koc", g: b.g, age: "25-29", bio: "Ben bir test botuyum.", createdAt: simdi(), lastSeen: simdi() });
  await yaz(`users/${b.uid}/private/info`, { ad: "Bot", soyad: b.n, email: b.n + "@bot.kulis.test", b: { d: 1, m: 7, y: 1998 }, provider: "google" });
  await yaz(`users/${b.uid}/private/onay_${YASAL}`, { surum: YASAL, ts: simdi(), yol: "kayit" });
  await yaz(`users/${b.uid}/anon/onceki`, { ts: once(9999) });// itirafı var: yoksa Mesajlar kilitli (h14-mesaj-kilidi.js)
  await yaz(`users/${b.uid}/private/premium`, { active: true, until: Date.now() + 864e5 * 30, tier: "tam" });
  await yaz("nicks/" + b.n, { uid: b.uid });
}

const sohbet = (x, son, o) => ({ members: [A.uid, x.uid].sort(), reqBy: x.uid, status: "open", match: !son, from: null, last: son, lastBy: x.uid, lastAt: once(300), n: son ? 1 : 0, ...o });
await yaz("posts/rzben", { uid: A.uid, t: "kendi itirafım, itiraf kapısı açık olsun", cat: "ask", r: { bende: 0, saril: 0, yok: 0 }, cm: 0, ts: once(3000) });
await yaz("chats/" + cid(A, B), sohbet(B, "selam")); await yaz(`chats/${cid(A, B)}/messages/m1`, { uid: B.uid, t: "selam", ts: once(300) });
await yaz(`users/${A.uid}/notifs/dm_${cid(A, B)}`, { type: "dm", from: B.uid, srv: true, text: "sana yazdı: selam", go: { chat: B.uid }, ts: once(300), read: false, n: 1 });
await yaz("chats/" + cid(A, C), sohbet(C, null)); await yaz(`users/${A.uid}/notifs/rzEs`, { type: "match", from: C.uid, text: "ile eşleştin", go: { chat: C.uid }, ts: once(300), read: false });
await yaz("chats/" + cid(A, D), sohbet(D, "tanışalım mı", { status: "wait" })); await yaz(`users/${A.uid}/notifs/rzIs`, { type: "req", from: D.uid, text: "sana mesaj isteği gönderdi", go: { req: 1 }, ts: once(300), read: false });
await yaz(`users/${A.uid}/notifs/rzTe`, { type: "react", from: E.uid, text: "itirafına tepki verdi", go: { post: "rzben" }, ts: once(300), read: false });
const RZT = `users/${A.uid}/senkron/rozet`;
await yaz(RZT, { n: 9, k: "sunucu", ts: once(1) });
const browser = await chromium.launch();
const sonuc = [];
const kaydet = (ad, ok, not = "") => { sonuc.push({ ad, ok }); console.log(`${ok ? "✅" : "❌"} ${ad}${not !== "" ? " — " + not : ""}`) };
const hatalar = [];
async function baglam(cihaz) {
  const ctx = await browser.newContext({ ...cihaz, locale: "tr-TR", serviceWorkers: "block" });
  if (process.env.FB_YEREL) await ctx.route("https://www.gstatic.com/firebasejs/**", r => r.fulfill({ contentType: "application/javascript", body: fs.readFileSync(process.env.FB_YEREL + "/" + r.request().url().split("/").pop(), "utf8") }));
  await ctx.addInitScript(() => { try { localStorage.setItem("kulis_cerez", "0"); localStorage.setItem("arcana_consent", "no"); localStorage.setItem("kulis_push_asked", "true") } catch (e) {}
    window._rozet = null; try { Object.defineProperty(navigator, 'setAppBadge', { configurable: true, value: n => { window._rozet = n; return Promise.resolve() } }); Object.defineProperty(navigator, 'clearAppBadge', { configurable: true, value: () => { window._rozet = 0; return Promise.resolve() } }) } catch (e) {}
  });
  return ctx;
}
async function ac(ctx, b) {
  const p = await ctx.newPage(); p.on("pageerror", e => hatalar.push(String(e.stack || e).replace(/\s+/g, " ").slice(0, 400)));
  await p.goto(SITE + "?emu=1"); await p.waitForFunction(() => window.KDB && window.__emuGiris, null, { timeout: 25000 });
  if (b) await p.evaluate(async t => { const c = await window.__emuGiris(t); await remoteAfterAuth(c.user, "google") }, anahtar(b.uid));
  await p.waitForFunction(() => typeof state !== "undefined" && state.me && state.chats && state.chats.length > 0, null, { timeout: 30000 });
  await p.waitForTimeout(3500);
  await p.evaluate(() => { closeSheet(); document.querySelectorAll("#ckb,#dsKarsila,.ynk,.gip,.ipb").forEach(x => x.remove()); state.tab = "mesajlar"; render() });
  return p;
}
const bekle = async (p, fn, arg, ms = 10000) => { try { await p.waitForFunction(fn, arg, { timeout: ms, polling: 100 }); return true } catch (e) { return false } };

const kayit = async () => { const d = await oku(RZT); return d ? [+d.n.integerValue, d.k.stringValue, d.ts.timestampValue].slice(0, 2).join() : null };
const olsun = async (n, ms = 12000) => { const t = Date.now(); let k; while (Date.now() - t < ms) { k = await kayit(); if (k === n + ",site") return true; await new Promise(r => setTimeout(r, 250)) } return false };
const simge = (p, n) => bekle(p, n => window._rozet === n, n, 12000);
const telC = await baglam(devices["iPhone 13"]), tel = await ac(telC, A), pc = await ac(await baglam({ viewport: { width: 1280, height: 800 } }), A);

kaydet("Açılınca gerçek sayı yazılıyor (9 değil 4: 1 mesaj, 1 eşleşme, 1 istek, 1 tepki)", await olsun(4), await kayit());
kaydet("Ana ekrandaki simgede 4 (iki cihazda)", await simge(tel, 4) && await simge(pc, 4));
await tel.evaluate(id => openChat(state.chats.findIndex(c => c.id === id)), cid(A, B)); await tel.waitForTimeout(1500); await tel.evaluate(() => closeChat());
kaydet("Mesajı okuyunca 3'e düştü", await olsun(3) && await simge(tel, 3), await kayit()); kaydet("Bilgisayardaki simge de 3", await simge(pc, 3));
await tel.evaluate(() => { showNotifs(); closeSheet(); render() }); kaydet("Zile bakınca tepki düştü, bakılmamış eşleşme ve istek kaldı: 2", await olsun(2) && await simge(pc, 2), await kayit());
// telefona bildirim gelir gibi: sunucu artırır
await yaz(`users/${A.uid}/notifs/rzT2`, { type: "react", from: B.uid, text: "itirafına tepki verdi", go: { post: "rzben" }, ts: simdi(), read: false }); await yaz(RZT, { n: 3, k: "sunucu", ts: simdi() });
await tel.waitForTimeout(4000); kaydet("Yeni bildirimde sayı 3, site sunucuyla aynı", (await kayit()).startsWith("3,") && await simge(tel, 3), await kayit());
// iki cihaz açıkken sayı durmadan yazılmıyor
{ const z = async () => (await oku(RZT)).ts.timestampValue, a = await z(); await tel.waitForTimeout(7000); for (const p of [tel, pc]) await p.evaluate(() => { for (let i = 0; i < 5; i++) render() }); await tel.waitForTimeout(4000); kaydet("Bir şey değişmeyince boşuna yazmıyor", await z() === a) }
// sunucu fazla saydıysa (bildirim silinmiş) uygulamadan çıkarken doğrusu yazılır
await pc.close(); await yaz(RZT, { n: 40, k: "sunucu", ts: simdi() }); await tel.waitForTimeout(400);
await tel.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => true }); document.dispatchEvent(new Event("visibilitychange")) });
kaydet("Çıkarken yanlış sayı düzeliyor", await olsun(3), await kayit()); await tel.evaluate(() => { delete document.hidden; document.dispatchEvent(new Event("visibilitychange")) });
// Android: okunan sohbetin bekleyen bildirimi kaldırılır, hepsi okununca hepsi
await tel.evaluate(() => { window._kaldir = []; KDB.bildirimKaldir = t => { window._kaldir.push(t || "hepsi"); return Promise.resolve() } });
await tel.evaluate(id => openChat(state.chats.findIndex(c => c.id === id)), cid(A, C)); await tel.waitForTimeout(1500); await tel.evaluate(() => { closeChat(); showNotifs(); closeSheet(); render() });
await yaz("chats/" + cid(A, D), sohbet(D, "tanışalım mı", { status: "open", lastBy: A.uid }));
kaydet("Hepsi okununca sayı 0", await olsun(0) && await simge(tel, 0), await kayit());
{ const l = await tel.evaluate(() => window._kaldir); kaydet("Okunan sohbetin bildirimi, sonunda hepsi kaldırıldı", l.includes("dm-" + cid(A, C)) && l.includes("hepsi"), l.join()) }
// hiç bildirim almamış üyede boşuna kayıt açılmaz
{ const p = await ac(await baglam({ viewport: { width: 390, height: 800 } }), B); await p.waitForTimeout(6000); kaydet("Hiç bildirim almamış üyeye kayıt açılmadı", await oku(`users/${B.uid}/senkron/rozet`) === null)
  // çıkınca telefonun bildirim kaydı kalkar (1 Ocak 2027); öbür telefonununki durur
  const K = t => `users/${B.uid}/push/${t}`, cik = () => p.evaluate(async () => { const t = Date.now(); await KDB.signOut(); return { ms: Date.now() - t, uid: KDB.uid || null, anahtar: localStorage.getItem("kulis_push") } });
  await yaz(K("buTelefon"), { ua: "kulis-app iPhone", ts: simdi() }); await yaz(K("obur"), { ua: "kulis-app iPhone", ts: simdi() });
  await p.evaluate(() => localStorage.setItem("kulis_push", "buTelefon"));
  const c = await cik(); kaydet("Çıkınca bu telefonun bildirim kaydı silindi", await oku(K("buTelefon")) === null); kaydet("Öbür telefonun kaydı duruyor", await oku(K("obur")) !== null);
  kaydet("Hesaptan çıkıldı, yeniden girince bildirim kendiliğinden açılsın diye anahtar cihazda", !c.uid && c.anahtar === "buTelefon", JSON.stringify(c)) }
// internet yokken çıkış takılmaz
{ const x = await baglam({ viewport: { width: 390, height: 800 } }), p = await ac(x, C); await p.waitForTimeout(3000); await p.evaluate(() => localStorage.setItem("kulis_push", "kopuk")); await x.setOffline(true);
  const ms = await p.evaluate(async () => { const t = Date.now(); await Promise.race([KDB.signOut(), new Promise(r => setTimeout(r, 9000))]); return Date.now() - t }); kaydet("İnternet yokken çıkış 3 saniyeden kısa", ms < 3000, ms + " ms"); await x.close() }

// service worker: bildirimle gelen sayı simgeye yazılır
{ const dinle = {}, yazilan = [], gosterilen = []; let acik = [];
  const self = { addEventListener: (a, f) => dinle[a] = f, registration: { scope: SITE, showNotification: async (t, o) => gosterilen.push([t, o.tag]), getNotifications: async () => [] }, clients: { matchAll: async () => acik, claim: async () => {} }, navigator: { setAppBadge: async n => yazilan.push(n) }, skipWaiting() {} };
  const kod = fs.readFileSync(new URL("../../src/sw.js", import.meta.url), "utf8").replace("{{VARLIK}}", "[]").replace("{{VER}}", "t");
  vm.runInNewContext(kod, { self, caches: {}, fetch, URL, location: { origin: SITE }, setTimeout, Promise, console, parseInt });
  const it = async d => { const w = []; dinle.push({ data: { json: () => ({ data: d }) }, waitUntil: p => w.push(p) }); await Promise.all(w) };
  await it({ title: "Kulis", body: "x", tag: "dm-1", rozet: "5" }); kaydet("Kapalıyken gelen bildirim: gösterildi ve simgeye 5 yazıldı", yazilan.join() === "5" && gosterilen.length === 1, yazilan.join());
  await it({ title: "Kulis", body: "x", tag: "dm-2" }); kaydet("Sayısız bildirim simgeye dokunmuyor", yazilan.join() === "5" && gosterilen.length === 2);
  self.navigator = {}; await it({ title: "Kulis", body: "x", tag: "dm-3", rozet: "6" }); kaydet("Simge sayısı olmayan tarayıcıda bildirim yine çıkıyor", gosterilen.length === 3); }
kaydet("Hiçbir cihazda hata yok", !hatalar.length, hatalar.slice(0, 3).join(" | "));
await browser.close();
const kotu = sonuc.filter(x => !x.ok);
console.log(`\n${sonuc.length - kotu.length}/${sonuc.length} kontrol geçti`);
process.exit(kotu.length ? 1 : 0);
