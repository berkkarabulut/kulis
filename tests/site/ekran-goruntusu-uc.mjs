// Ekran görüntüsü haberi uçtan uca (25 Aralık 2026): iki kişi, gerçek güvenlik kuralları (Firebase emülatörü). Canlı veriye dokunmaz.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,database --project kulis-1647d "node tests/site/ekran-goruntusu-uc.mjs"
import pw from "playwright";
import fs from "node:fs";
const { chromium, devices } = pw;
const SITE = process.env.SITE || "http://localhost:8765/";
const EKRAN = process.env.EKRAN_DIR || "ekran-goruntusu-ekran";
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

const A = { uid: "waAyse00000000000000000000001", n: "wa_ayse", g: "Kadın", s: "yengec", c: "#FF8A65" };
const B = { uid: "waMert00000000000000000000002", n: "wa_mert", g: "Erkek", s: "akrep", c: "#7CC4FF" };
const C = { uid: "waCan000000000000000000000003", n: "wa_can", g: "Erkek", s: "koc", c: "#9CCC65" };
const CID = [A.uid, B.uid].sort().join("_"), CID2 = [A.uid, C.uid].sort().join("_");
const simdi = () => new Date(), once = dk => new Date(Date.now() - dk * 60e3);
const YASAL = JSON.parse(fs.readFileSync(new URL("../../build/yasal-metinler.json", import.meta.url), "utf8")).surum;
for (const b of [A, B, C]) {
  const r = await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${P}/accounts`, { method: "POST", headers: OWNER, body: JSON.stringify({ localId: b.uid, email: b.n + "@bot.kulis.test", emailVerified: true, displayName: b.n }) });
  if (!r.ok) throw new Error("hesap açılamadı: " + await r.text());
  await yaz("users/" + b.uid, { n: b.n, c: b.c, s: b.s, g: b.g, age: "25-29", bio: "Ben bir test botuyum.", createdAt: simdi(), lastSeen: simdi() });
  await yaz(`users/${b.uid}/private/info`, { ad: "Bot", soyad: b.n, email: b.n + "@bot.kulis.test", b: { d: 1, m: 7, y: 1998 }, provider: "google" });
  await yaz(`users/${b.uid}/private/onay_${YASAL}`, { surum: YASAL, ts: simdi(), yol: "kayit" });
  await yaz(`users/${b.uid}/anon/onceki`, { ts: once(9999) });// itirafı var: yoksa Mesajlar kilitli (h14-mesaj-kilidi.js)
  await yaz(`users/${b.uid}/private/premium`, { active: true, until: Date.now() + 864e5 * 30, tier: "tam" });
  await yaz("nicks/" + b.n, { uid: b.uid });
}
const MSJ = Array.from({ length: 12 }, (_, i) => ({ id: "w" + String(i).padStart(2, "0"), uid: i % 2 ? B.uid : A.uid, t: "mesaj " + i, ts: once(60 - i * 3) }));
await yaz("chats/" + CID, { members: [A.uid, B.uid].sort(), reqBy: A.uid, status: "open", match: false, from: null, last: "mesaj 11", lastBy: B.uid, lastAt: once(27), n: 12, seen: {} });
for (const { id, ...d } of MSJ) await yaz(`chats/${CID}/messages/${id}`, d);

const browser = await chromium.launch();
const sonuc = [];
const kaydet = (ad, ok, not = "") => { sonuc.push({ ad, ok }); console.log(`${ok ? "✅" : "❌"} ${ad}${not ? " — " + not : ""}`); };
async function ac(b, cihaz, tema, kabuk) {
  const ctx = await browser.newContext({ ...cihaz, locale: "tr-TR", serviceWorkers: "block", colorScheme: tema === "acik" ? "light" : "dark" });
  await ctx.addInitScript(t => { try { localStorage.setItem("kulis_cerez", "0"); localStorage.setItem("arcana_consent", "no"); localStorage.setItem("kulis_tema", t === "acik" ? "acik" : "koyu") } catch (e) {} }, tema);
  if (kabuk) await ctx.addInitScript(() => { window.KE = []; window.KulisEkran = { koru: x => KE.push(x) } });
  const p = await ctx.newPage(); p._hata = [];
  p.on("pageerror", e => p._hata.push(String(e).slice(0, 240)));
  await p.goto(SITE + "?emu=1");
  await p.waitForFunction(() => window.KDB && window.__emuGiris, null, { timeout: 20000 });
  await p.evaluate(async t => { const c = await window.__emuGiris(t); await remoteAfterAuth(c.user, "google"); }, anahtar(b.uid));
  await p.waitForFunction(() => typeof state !== "undefined" && state.me && state.chats && state.chats.length > 0, null, { timeout: 25000 });
  await p.evaluate(() => { const c = document.querySelector("#ckb"); c && c.remove() });
  await p.waitForSelector("#ckNo", { timeout: 3000 }).then(() => p.click("#ckNo")).catch(() => {});
  await p.waitForTimeout(1200);
  return { ctx, p };
}
const bekle = async (p, fn, ms = 8000, arg) => { try { await p.waitForFunction(fn, arg, { timeout: ms, polling: 120 }); return true } catch (e) { return false } };
const tasma = p => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
const ackapa = (p, uid) => p.evaluate(u => { closeSheet(); state.tab = "mesajlar"; render(); openChat(state.chats.findIndex(c => c.u === u)) }, uid);
const satirlar = p => p.evaluate(() => [...document.querySelectorAll("#msgs .callmsg")].map(e => e.innerText.replace(/\s+/g, " ").trim()));
const TEL = { viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
const a = await ac(A, devices["iPhone 13"], "koyu"), m = await ac(B, TEL, "acik", true);
await ackapa(a.p, B.uid); await ackapa(m.p, A.uid);
await a.p.waitForSelector("#chat.open #mIn"); await m.p.waitForSelector("#chat.open #mIn"); await a.p.waitForTimeout(1500);
const once_ = await oku("chats/" + CID);
kaydet("iPhone'da görüntü alınınca haber gidiyor", await a.p.evaluate(() => kulisEkranAlindi()));
kaydet("Karşı taraf sohbette anında görüyor", await bekle(m.p, () => /^wa_ayse ekran görüntüsü aldı/.test((document.querySelector("#msgs .callmsg") || {}).innerText || "")), JSON.stringify(await satirlar(m.p)));
kaydet("Alan kişide 'aldın' yazıyor", await bekle(a.p, () => /^Ekran görüntüsü aldın/.test((document.querySelector("#msgs .callmsg") || {}).innerText || "")), JSON.stringify(await satirlar(a.p)));
await a.p.waitForTimeout(1500);
const s1 = await oku("chats/" + CID); kaydet("Sohbet kaydı: son mesaj, sayaç bir arttı", s1.last.stringValue === "📸 Ekran görüntüsü aldı" && +s1.n.integerValue === +once_.n.integerValue + 1, JSON.stringify([s1.last, s1.n, once_.n]));
kaydet("Kuyrukta bekleyen ya da hatalı kalmadı", await a.p.evaluate(() => { const d = KDB._mkDurum(); return !d.sira && !d.hata }));
// normal mesajlaşma sürüyor
await a.p.fill("#mIn", "görüntüden sonra mesaj"); await a.p.click("#mGo");
kaydet("Ardından yazılan mesaj gidiyor, sırası doğru", await bekle(m.p, () => { const l = [...document.querySelectorAll("#msgs .callmsg,#msgs .m[data-mid]")]; return /görüntüden sonra mesaj/.test(l[l.length - 1].innerText) && l[l.length - 2].classList.contains("callmsg") }));
kaydet("Android tarafında sohbet boyunca koruma açık", await m.p.evaluate(() => KE[KE.length - 1] === true)); await m.p.evaluate(() => closeChat()); await m.p.waitForTimeout(200); kaydet("Sohbetten çıkınca koruma kalkıyor", await m.p.evaluate(() => KE[KE.length - 1] === false));
// yenileyince satır duruyor; bağlantı yokken alınan görüntünün haberi bağlantı gelince gidiyor
await ackapa(m.p, A.uid); await a.ctx.setOffline(true); await a.p.waitForTimeout(16000); const cev = await a.p.evaluate(() => kulisEkranAlindi()); await a.p.waitForTimeout(1500); await a.ctx.setOffline(false);
kaydet("Bağlantı yokken alınan görüntünün haberi sonradan gidiyor", cev && await bekle(m.p, () => document.querySelectorAll("#msgs .callmsg").length === 2, 40000), JSON.stringify(await satirlar(m.p)));
// Mert Ayşe'yi engelledi: haber gitmez, ekranda hata da kalmaz
await yaz(`users/${B.uid}/blocks/${A.uid}`, { ts: new Date() }); await a.p.waitForTimeout(15500); await a.p.evaluate(() => { if (openIdx < 0) openChat(state.chats.findIndex(c => c.status === "open")); return kulisEkranAlindi() }); await a.p.waitForTimeout(14000);
kaydet("Engelleyen kişiye haber gitmiyor, ekranda 'Gönderilemedi' kalmıyor", await a.p.evaluate(() => !document.querySelector("#msgs .m-hata-sat") && !KDB._mkDurum().hata) && +(await oku("chats/" + CID)).n.integerValue === +s1.n.integerValue + 2, JSON.stringify((await oku("chats/" + CID)).n));
kaydet("Sayfalarda hata yok", !a.p._hata.length && !m.p._hata.length, JSON.stringify([a.p._hata, m.p._hata]));
await browser.close(); const kal = sonuc.filter(x => !x.ok).length; console.log(`${sonuc.length - kal}/${sonuc.length} kontrol geçti`); process.exit(kal ? 1 : 0);
