// Öldürülen uygulama testi (27 Aralık 2026). "Bir üyede itiraflar geç geldi: telefondaki kayıtlı kopya açılmadı" kaydının asıl sebebi:
// Android arka plandaki uygulamayı haber vermeden öldürüyor. Çok sekmeli depo kipinde ölen oturum 30 dakika "hâlâ açık" sayılıyordu; yeni açılış,
// onun bütün dinlemelerini telefondaki kopyadan tek tek baştan hesaplamadan hiçbir soruya cevap vermiyordu. Ucuz telefonda bu 5 saniyeyi geçiyordu.
// Eski testler uygulamayı hep düzgün kapatıyordu, bu yüzden yakalamadı. Burada Chrome kill -9 ile öldürülüp aynı telefonla yeniden açılır. Sadece emülatör.
import pw from "playwright"; import fs from "fs"; import { execSync } from "child_process"; const { chromium, devices } = pw;
const HEDEF = JSON.parse(process.env.HEDEFLER || '[["","http://localhost:8765/?emu"]]'), P = "kulis-1647d", FS = "http://127.0.0.1:8080", AUTH = "http://127.0.0.1:9099";
const UA = "Mozilla/5.0 (Linux; Android 14; SM-A045F Build/UP1A.231005.007; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.0.0 Mobile Safari/537.36";
const OWNER = { Authorization: "Bearer owner", "Content-Type": "application/json" };
const val = v => v === null ? { nullValue: null } : v instanceof Date ? { timestampValue: v.toISOString() } : Array.isArray(v) ? { arrayValue: { values: v.map(val) } } : typeof v === "boolean" ? { booleanValue: v } : typeof v === "number" ? { integerValue: String(v) } : typeof v === "string" ? { stringValue: v } : { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, val(x)])) } };
const kok = `projects/${P}/databases/(default)/documents`, isler = [], yaz = (yol, veri) => isler.push({ update: { name: `${kok}/${yol}`, fields: val(veri).mapValue.fields } });
const bosalt = async () => { while (isler.length) { const r = await fetch(`${FS}/v1/${kok}:commit`, { method: "POST", headers: OWNER, body: JSON.stringify({ writes: isler.splice(0, 200) }) }); if (!r.ok) throw new Error(await r.text()); } };
const b64 = o => Buffer.from(JSON.stringify(o)).toString("base64url");
const anahtar = uid => { const t = Math.floor(Date.now() / 1000); return b64({ alg: "none", typ: "JWT" }) + "." + b64({ iss: "bot@kulis.test", sub: "bot@kulis.test", aud: "https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit", iat: t, exp: t + 3600, uid }) + "."; };
const YASAL = JSON.parse(fs.readFileSync(new URL("../../build/yasal-metinler.json", import.meta.url), "utf8")).surum;
const ben = "oldurBen00000000000000000001", ad = i => `oldurUye${String(i).padStart(4, "0")}0000000000000001`.slice(0, 28), once = m => new Date(Date.now() - m * 6e4), uyku = n => new Promise(r => setTimeout(r, n));
{ const r = await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${P}/accounts`, { method: "POST", headers: OWNER, body: JSON.stringify({ localId: ben, email: "oldur@test.kulis", emailVerified: true, displayName: "oldur" }) }); if (!r.ok) throw new Error(await r.text()); }
yaz("users/" + ben, { n: "oldur", c: "#FF8A65", s: "yengec", g: "Kadın", age: "25-29", bio: "merhaba", createdAt: once(9e3), lastSeen: new Date() });
yaz(`users/${ben}/private/info`, { ad: "Ad", soyad: "Soyad", email: "oldur@test.kulis", b: { d: 1, m: 7, y: 1998 }, provider: "email" }); yaz(`users/${ben}/private/onay_${YASAL}`, { surum: YASAL, ts: new Date(), yol: "kayit" }); yaz("nicks/oldur", { uid: ben });
for (let i = 0; i < 370; i++) yaz("users/" + ad(i), { n: "uye" + i, c: "#7CC4FF", s: "koc", g: i % 2 ? "Kadın" : "Erkek", age: "25-29", bio: "Kendi halinde biri", createdAt: once(9e3 + i), lastSeen: once(i * 7), av: "preset:a1" });
for (let i = 0; i < 400; i++) yaz("posts/op" + i, { uid: ad(i % 370), t: "Bugün yine aynı şeyi düşündüm, kimseye anlatamadım. ".repeat(4), cat: "genel", r: { bende: i % 9, saril: 0, yok: 0 }, cm: i % 4, ts: once(i * 40), a: { n: "uye" + (i % 370), c: "#7CC4FF", s: "koc", g: "Erkek" } });
for (let i = 0; i < 25; i++) { const c = [ben, ad(i)].sort().join("_"); yaz("chats/" + c, { members: [ben, ad(i)].sort(), reqBy: ben, status: "open", match: true, from: null, last: "selam", lastBy: ad(i), lastAt: once(i * 30), n: 1 }); if (i < 4) for (let j = 0; j < 60; j++) yaz(`chats/${c}/messages/m${j}`, { uid: j % 2 ? ben : ad(i), t: "mesaj " + j, ts: once(600 - j) }); }
for (let i = 0; i < 80; i++) yaz(`users/${ben}/notifs/n${i}`, { type: "like", from: ad(i), text: "itirafını beğendi", ts: once(i * 20), read: i > 3 });
for (let i = 0; i < 60; i++) yaz(`likes/l${i}`, { from: ad(i), to: ben, pid: "op" + i, ts: once(i * 11) });
await bosalt(); console.log("veri hazır");
const sorun = []; let n = 0; const kaydet = (a, ok, not = "") => { n++; console.log((ok ? "✅ " : "❌ ") + a + " — " + not); if (!ok) sorun.push(a + ": " + not); };
const olc = () => { try { localStorage.setItem("arcana_consent", "no"); localStorage.setItem("kulis_yenilik_gordu", "2026-12-13"); } catch (e) {}
  window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "android", Plugins: {}, isPluginAvailable: () => false };
  if (window === top) try { sessionStorage.setItem("t_yuk", String((+sessionStorage.getItem("t_yuk") || 0) + 1)); } catch (e) {}
  const O = window.__o = { is: 0 }, N = () => Math.round(performance.now()), ot = IDBDatabase.prototype.transaction; IDBDatabase.prototype.transaction = function (...a) { if (/^firestore/.test(this.name)) O.is++; return ot.apply(this, a); };
  setInterval(() => { try { if (O.giris === undefined && AKB.t) { O.giris = N(); O.isG = O.is; } if (O.giris === undefined) return; if (O.depo === undefined && AKB.depo) { O.depo = N() - O.giris; O.isD = O.is - O.isG; } if (!O.akis && R.postsHam) O.akis = N() - O.giris; if (!O.sohbet && state.chats && state.chats.length) O.sohbet = N() - O.giris; if (!O.ekran && document.querySelector("#view article.it") && !document.querySelector(".ak-anlik")) O.ekran = N() - O.giris; } catch (e) {} }, 15); };
async function telefon(ev) { const ctx = await chromium.launchPersistentContext(ev, { ...devices["Pixel 7"], userAgent: UA, locale: "tr-TR", serviceWorkers: "block", ...(process.env.CHROME ? { executablePath: process.env.CHROME, args: ["--no-sandbox"] } : {}) }); await ctx.addInitScript(olc); const page = ctx.pages()[0] || await ctx.newPage(); return { ctx, page, cdp: await ctx.newCDPSession(page) }; }
const oldur = async (ev, t) => { try { execSync(`pkill -9 -f "[u]ser-data-dir=${ev}"`); } catch (e) {} await uyku(400); await t.ctx.close().catch(() => {}); };
async function ac(t, url, hiz) { await t.cdp.send("Emulation.setCPUThrottlingRate", { rate: hiz }); await t.page.goto(url, { waitUntil: "commit", timeout: 120000 });
  await t.page.waitForFunction(() => window.__o && __o.depo !== undefined && __o.ekran && __o.sohbet, null, { timeout: 90000 }).catch(() => {}); await uyku(2500);
  const o = await t.page.evaluate(() => ({ ...__o, yuk: +sessionStorage.getItem("t_yuk"), isaret: localStorage.getItem("kulis_depo3"), eski: Object.keys(localStorage).filter(k => k.startsWith("firestore_clients_")).length })); await t.cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 }); return o; }
const yazi = o => `depo cevabı ${o.depo} ms (${o.isD} iş) | akış ${o.akis} | ekran ${o.ekran} | sohbetler ${o.sohbet} | yükleme ${o.yuk} | takıldı işareti ${o.isaret ? "VAR" : "yok"} | kayıtlı oturum ${o.eski}`;
for (const [surum, url] of HEDEF) { const on = surum ? `[${surum}] ` : "", ev = "/tmp/kulis-telefon-" + (surum || "tek"); fs.rmSync(ev, { recursive: true, force: true });
  let t = await telefon(ev); await t.page.goto(url); await t.page.waitForFunction(() => window.KDB && window.__emuGiris && typeof remoteAfterAuth === "function", null, { timeout: 30000 }); await uyku(1000);
  await t.page.evaluate(async k => { const c = await window.__emuGiris(k); await remoteAfterAuth(c.user, "google"); }, anahtar(ben)); await t.page.waitForFunction(() => R.postsHam && state.chats.length, null, { timeout: 30000 });
  // üye sohbetlere girip çıkar, sonra uygulama arka planda öldürülür (telefon localStorage'ı diske birkaç saniyede bir yazar)
  for (let i = 0; i < 3; i++) { await t.page.evaluate(i => openChat(i), i); await uyku(900); await t.page.evaluate(() => closeChat()); await uyku(300); } await uyku(12000);
  // 1) düzgün kapanış: karşılaştırma için
  await t.page.goto(url.replace(/\/\?.*/, "/manifest.json")).catch(() => {}); await uyku(1500); await t.page.evaluate(() => sessionStorage.clear()); const a = await ac(t, url, 6); console.log(`OLCUM ${on}düzgün kapanmış, 6 kat yavaş: ${yazi(a)}`);
  for (const [hiz, bekle, not] of [[6, 7000, "öldürülmüş, 7 sn sonra açıldı"], [10, 7000, "ikinci kez öldürülmüş"], [6, 500, "öldürülüp hemen açıldı"]]) { await uyku(12000); await oldur(ev, t); await uyku(bekle); t = await telefon(ev); const o = await ac(t, url, hiz), b = `${on}${not}, ${hiz} kat yavaş`; console.log(`OLCUM ${b}: ${yazi(o)}`);
    kaydet(b + ": eski oturumun işleri üstlenilmiyor", o.isD <= a.isD + 6, `depo cevabına kadar ${o.isD} iş, düzgün kapanışta ${a.isD}`); kaydet(b + ": sayfa yenilenmedi, telefon takıldı sayılmadı", o.yuk === 1 && !o.isaret, `yükleme ${o.yuk}`); kaydet(b + ": itiraflar ve sohbetler geldi", o.ekran > 0 && o.sohbet > 0, `ekran ${o.ekran}, sohbet ${o.sohbet} ms`); }
  await oldur(ev, t); }
console.log(`\n${n - sorun.length}/${n} geçti`); if (sorun.length) { console.log("SORUNLAR:\n" + sorun.join("\n")); process.exit(1); } process.exit(0);
