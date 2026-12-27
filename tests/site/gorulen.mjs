// Gördüğüm görülmüş kalsın (24 Aralık 2026). Berk: "bildirimleri zamanında okudum ama her girdiğimde yine gösteriyor; eski perde ve eşleşme animasyonu bir anda çıkıyor".
// Aynı hesap üç cihazda, gerçek güvenlik kurallarıyla emülatörde: boş eşleşme, okundu bilgisi kapalı üye, geç düşen bildirim, silinmiş bildirim, eski kopyadan sonra gelen perde.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,database --project kulis-1647d "node tests/site/gorulen.mjs"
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


const A = { uid: "grAyse00000000000000000000001", n: "gr_ayse", g: "Kadın" }, B = { uid: "grMert00000000000000000000002", n: "gr_mert", g: "Erkek" };
const C = { uid: "grCan000000000000000000000003", n: "gr_can", g: "Erkek" }, D = { uid: "grDeniz0000000000000000000004", n: "gr_deniz", g: "Erkek" };
const E = { uid: "grEfe000000000000000000000005", n: "gr_efe", g: "Erkek" };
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
  await yaz(`users/${b.uid}/gizli/foto`, { av: `r/${b.uid}/a.jpg`, banner: null, ts: simdi() });// gerçek fotoğrafı olmayan perde açamaz
}
await yaz("posts/grben", { uid: A.uid, t: "kendi itirafım, itiraf kapısı açık olsun", cat: "ask", r: { bende: 0, saril: 0, yok: 0 }, cm: 0, ts: once(3000) });
const bos = x => ({ members: [A.uid, x.uid].sort(), reqBy: x.uid, status: "open", match: true, from: null, last: null, lastBy: x.uid, lastAt: once(3 * GUN) });
await yaz("chats/" + cid(A, B), bos(B)); await yaz("chats/" + cid(A, C), bos(C)); await yaz("chats/" + cid(A, E), bos(E));
await yaz("chats/" + cid(A, D), { members: [A.uid, D.uid].sort(), reqBy: A.uid, status: "open", match: false, from: null, last: "selam", lastBy: D.uid, lastAt: once(2 * GUN), n: 1 });
await yaz(`chats/${cid(A, D)}/messages/m1`, { uid: D.uid, t: "selam", ts: once(2 * GUN) });
await yaz(`users/${A.uid}/settings/main`, { okundu: false });// okundu bilgisi kapalı: karşıya "gördüm" gitmemeli ama kendi cihazlarında okunmuş kalmalı

const browser = await chromium.launch();
const sonuc = [];
const kaydet = (ad, ok, not = "") => { sonuc.push({ ad, ok }); console.log(`${ok ? "✅" : "❌"} ${ad}${not !== "" ? " — " + not : ""}`) };
const hatalar = [];
async function baglam(cihaz) {
  const ctx = await browser.newContext({ ...cihaz, locale: "tr-TR", serviceWorkers: "block" });
  if (process.env.FB_YEREL) await ctx.route("https://www.gstatic.com/firebasejs/**", r => r.fulfill({ contentType: "application/javascript", body: fs.readFileSync(process.env.FB_YEREL + "/" + r.request().url().split("/").pop(), "utf8") }));
  await ctx.addInitScript(() => { try { localStorage.setItem("kulis_cerez", "0"); localStorage.setItem("arcana_consent", "no"); localStorage.setItem("kulis_push_asked", "true") } catch (e) {}
    window._perde = 0; window._esles = 0; window._rozet = [];
    new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(n => { if (n.id === "perdeOv") window._perde++; if (n.classList && n.classList.contains("match-scrim")) window._esles++ }))).observe(document, { childList: true, subtree: true }) });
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
const okunmus = (p, x, ms) => bekle(p, id => { const c = state.chats.find(c => c.id === id), s = document.querySelector(`#view [data-cid="${id}"]`); return c && !sohbetOkunmamis(c) && !(okunmamisSayi(c) > 0) && s && !s.querySelector(".dot,.sl-n,.sl-sayi") }, cid(A, x), ms);
const rozet = p => p.evaluate(() => { render(); const a = document.querySelector("#pip"), z = document.querySelector("#bellPip"); return [a.hidden ? 0 : +a.textContent, z.hidden ? 0 : +z.textContent] });
const sohbetAc = async (p, x) => { await p.evaluate(id => openChat(state.chats.findIndex(c => c.id === id)), cid(A, x)); await p.waitForTimeout(1800) };
const kapat = async p => { await p.evaluate(() => closeChat()); await p.waitForTimeout(700) };

const TEL = devices["iPhone 13"], IPAD = devices["iPad Pro 11 landscape"], PC = { viewport: { width: 1280, height: 800 } };
const telC = await baglam(TEL), ipC = await baglam(IPAD), tel = await ac(telC, A), ipad = await ac(ipC, A);
kaydet("Başta 4 okunmamış sohbet var (iki cihazda)", (await rozet(tel))[0] === 4 && (await rozet(ipad))[0] === 4, [await rozet(tel), await rozet(ipad)].join(" / "));

// 1) boş eşleşme
await sohbetAc(tel, B); await kapat(tel);
kaydet("Boş eşleşme: baktığım telefonda okunmuş", await okunmus(tel, B)); kaydet("Boş eşleşme: açık duran iPad'de de okunmuş", await okunmus(ipad, B));
{ const c = await oku("chats/" + cid(A, B)); kaydet("Okundu bilgisi kapalı: karşı tarafa 'gördü' gitmedi", !(c.seen && c.seen.mapValue.fields && c.seen.mapValue.fields[A.uid])) }
// 2) mesajlı sohbet, okundu bilgisi kapalı, bildirimi listeden düşmüş
await sohbetAc(tel, D); await kapat(tel);
kaydet("Mesajlı sohbet (okundu bilgisi kapalı): iPad'de de okunmuş", await okunmus(ipad, D));
kaydet("Alttaki sayı iki cihazda da 2'ye indi", (await rozet(tel))[0] === 2 && (await rozet(ipad))[0] === 2, [await rozet(tel), await rozet(ipad)].join(" / "));
// 3) sohbet kapandıktan sonra düşen bildirim
await yaz(`users/${A.uid}/notifs/dm_${cid(A, D)}`, { type: "dm", from: D.uid, srv: true, text: "sana yazdı: selam", go: { chat: D.uid }, ts: simdi(), read: false, n: 1 });
await tel.waitForTimeout(3500);
{ const n = await oku(`users/${A.uid}/notifs/dm_${cid(A, D)}`), t = await rozet(tel), i = await rozet(ipad); kaydet("Okuduğum mesajın geç düşen bildirimi sayı yapmıyor (sohbet ve zil)", t.join() === "2,0" && i.join() === "2,0" && n.read.booleanValue === true, `${t} / ${i}`) }
// 4) gerçekten yeni mesaj yine görünmeli
await yaz(`chats/${cid(A, D)}/messages/m2`, { uid: D.uid, t: "orada mısın", ts: simdi() });
{ const t = simdi(); await yaz("chats/" + cid(A, D), { members: [A.uid, D.uid].sort(), reqBy: A.uid, status: "open", match: false, from: null, last: "orada mısın", lastBy: D.uid, lastAt: t, n: 2 });
  await yaz(`users/${A.uid}/notifs/dm_${cid(A, D)}`, { type: "dm", from: D.uid, srv: true, text: "sana yazdı: orada mısın", go: { chat: D.uid }, ts: simdi(), read: false, n: 1 }) }
await tel.waitForTimeout(3000);
{ const t = await rozet(tel), i = await rozet(ipad); kaydet("Yeni mesaj gelince iki cihazda da okunmamış ve zilde 1", t.join() === "3,1" && i.join() === "3,1", `${t} / ${i}`) }
await sohbetAc(ipad, D); await kapat(ipad); kaydet("Bu kez iPad'de okudum: telefonda da söndü", await okunmus(tel, D)); { const t = await rozet(tel); kaydet("Telefondaki zil de söndü", t.join() === "2,0", String(t)) }
// 5) eski sürümden kalan: sadece bu cihazda "görüldü" yazan eşleşme hesaba taşınır
await ipad.evaluate(id => { const s = JSON.parse(localStorage.getItem("kulis_seen") || "{}"); s[id] = Date.now() - 864e5; localStorage.setItem("kulis_seen", JSON.stringify(s)); state.chats.find(c => c.id === id).unread = false; render() }, cid(A, C));
kaydet("Eskiden iPad'de baktığım eşleşme telefonda da kendiliğinden söndü", await okunmus(tel, C));
// 6) silinmiş bildirim diğerlerini kilitlemesin
await yaz(`users/${A.uid}/notifs/grn1`, { type: "react", from: B.uid, text: "itirafına tepki verdi", go: { post: "grben" }, ts: simdi(), read: false }); await tel.waitForTimeout(1500);
{ const once1 = (await rozet(tel))[1]; await tel.evaluate(() => KDB.markNotifsRead(["grSilinmis", "grn1"]).catch(() => {})); await tel.waitForTimeout(1200);
  const n = await oku(`users/${A.uid}/notifs/grn1`), t = await rozet(tel), i = await rozet(ipad); kaydet("Listede silinmiş bildirim varken de okundu işaretleniyor", once1 === 1 && n.read.booleanValue === true && t[1] === 0 && i[1] === 0, `${once1} → ${t} / ${i}`) }
{ const y = await ac(await baglam({ ...PC }), A), t = await rozet(y); kaydet("Hiç girilmemiş bilgisayardan girince sadece bakmadığım eşleşme okunmamış", t.join() === "1,0", String(t)); await y.context().close() }
{ await tel.reload(); await bekle(tel, () => typeof state !== "undefined" && state.me && state.chats && state.chats.length > 3, null, 25000); let enCok = 0; for (let i = 0; i < 40; i++) { enCok = Math.max(enCok, (await rozet(tel))[0]); await tel.waitForTimeout(150) } kaydet("Yeniden girince sayı bir an bile fazla görünmüyor", enCok === 1, "en çok " + enCok) }

// 7) perde: cihazdaki kopya "istek", sunucuda 12 gün önce açılmış
const pid = cid(A, B), perde = (st, ts, by = A) => yaz("perde/" + pid, { members: [A.uid, B.uid].sort(), by: by.uid, status: st, ts });
const pc = await baglam(PC); let y = null;
await perde("istek", once(13 * GUN)); y = await ac(pc, A); await y.waitForTimeout(2500); await y.close(); await ipad.close(); await tel.close();
await perde("acik", once(12 * GUN)); y = await ac(pc); await y.waitForTimeout(6000);
kaydet("12 gün önce açılan perdenin animasyonu çıkmıyor", await y.evaluate(() => window._perde) === 0 && await y.evaluate(u => perdeState(u), B.uid) === "acik"); await y.close();
// 8) ben yokken yeni açılan perde: ilk girdiğim cihazda bir kez oynar, sonra hiçbir yerde oynamaz
await sil("perde/" + pid); y = await ac(pc); await y.waitForTimeout(3500); await y.close(); await perde("istek", once(200)); y = await ac(pc); await y.waitForTimeout(1500); await y.close();
{ const ip = await ac(ipC); await ip.waitForTimeout(1500); await ip.close() }
await perde("acik", once(120)); y = await ac(pc); kaydet("2 saat önce, ben yokken açılan perde ilk girişte oynuyor", await bekle(y, () => window._perde === 1, null, 9000)); await y.waitForTimeout(4000); await y.close();
{ const ip = await ac(ipC); await ip.waitForTimeout(6000); kaydet("Bilgisayarda izlediğim perde iPad'de tekrar oynamıyor", await ip.evaluate(() => window._perde) === 0); await ip.close() }
y = await ac(pc); await y.waitForTimeout(5000); kaydet("Aynı cihaza yeniden girince de oynamıyor", await y.evaluate(() => window._perde) === 0);
// 9) canlı açılış
await sil("perde/" + pid); await y.waitForTimeout(1500); await perde("istek", simdi(), B); await y.waitForTimeout(1500); await y.evaluate(u => KDB.perdeKabul(u), B.uid);
kaydet("Perdeyi şimdi kabul edince animasyon oynuyor", await bekle(y, () => window._perde === 1, null, 9000)); await y.waitForTimeout(3000); kaydet("Bir kabul, bir animasyon", await y.evaluate(() => window._perde) === 1);
await y.evaluate(() => { const o = document.querySelector("#perdeOv"); if (o) o.click() }); await y.waitForTimeout(1200);

// 10) eşleşme ekranı
const begen = (gecikme, gizle) => y.evaluate(async ([gecikme, gizle, u]) => {
  document.querySelectorAll(".match-scrim").forEach(x => x.remove()); window._esles = 0; state.tab = "kesfet"; render(); KDB.kaydir = () => {}; KDB.notify = () => {};
  KDB.like = () => new Promise(r => setTimeout(() => r("x_y"), gecikme)); decide({ id: "grk" + Math.random(), u, t: "bir itiraf" }, true);
  if (gizle) { Object.defineProperty(document, "hidden", { configurable: true, get: () => true }); document.dispatchEvent(new Event("visibilitychange")); await new Promise(r => setTimeout(r, 100)); delete document.hidden; document.dispatchEvent(new Event("visibilitychange")) }
  await new Promise(r => setTimeout(r, gecikme + 400)); const n = window._esles; document.querySelectorAll(".match-scrim").forEach(x => x.remove()); return n }, [gecikme, gizle, E.uid]);
kaydet("Beğenince hemen eşleşirsek eşleşme ekranı açılıyor", await begen(300, false) === 1); kaydet("Cevap uygulamadan çıkıp dönünce gelirse ekran açılmıyor", await begen(800, true) === 0);
kaydet("Hiçbir cihazda hata yok", !hatalar.length, hatalar.slice(0, 3).join(" | "));
await browser.close();
const kotu = sonuc.filter(x => !x.ok);
console.log(`\n${sonuc.length - kotu.length}/${sonuc.length} kontrol geçti`);
process.exit(kotu.length ? 1 : 0);
