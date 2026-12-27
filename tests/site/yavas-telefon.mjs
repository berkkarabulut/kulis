// Yavaş telefon testi (25 Aralık 2026): kalabalık veriyle, 6 ve 10 kat yavaş telefonda açılış. O gece akış bekçisi yavaş telefonları "takıldı" sanıp
// sayfayı boşuna yeniliyordu (bir saatte 9 üye). Kural: depo yavaşsa beklenir, sayfa yenilenmez. Sadece emülatör.
import pw from "playwright"; const { chromium, devices } = pw;
const SITE = "http://localhost:8765/?emu", P = "kulis-1647d", FS = "http://127.0.0.1:8080", AUTH = "http://127.0.0.1:9099";
const OWNER = { Authorization: "Bearer owner", "Content-Type": "application/json" };
const val = v => v === null ? { nullValue: null } : v instanceof Date ? { timestampValue: v.toISOString() } : Array.isArray(v) ? { arrayValue: { values: v.map(val) } } : typeof v === "boolean" ? { booleanValue: v } : typeof v === "number" ? { integerValue: String(v) } : typeof v === "string" ? { stringValue: v } : { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, val(x)])) } };
const kok = `projects/${P}/databases/(default)/documents`, isler = [];
const yaz = (yol, veri) => isler.push({ update: { name: `${kok}/${yol}`, fields: val(veri).mapValue.fields } });
const bosalt = async () => { while (isler.length) { const r = await fetch(`${FS}/v1/${kok}:commit`, { method: "POST", headers: OWNER, body: JSON.stringify({ writes: isler.splice(0, 200) }) }); if (!r.ok) throw new Error(await r.text()); } };
const b64 = o => Buffer.from(JSON.stringify(o)).toString("base64url");
const anahtar = uid => { const t = Math.floor(Date.now() / 1000); return b64({ alg: "none", typ: "JWT" }) + "." + b64({ iss: "bot@kulis.test", sub: "bot@kulis.test", aud: "https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit", iat: t, exp: t + 3600, uid }) + "."; };
import fs from "fs"; const YASAL = JSON.parse(fs.readFileSync(new URL("../../build/yasal-metinler.json", import.meta.url), "utf8")).surum;
const ben = "olcumBen00000000000000000001", ad = i => `olcumUye${String(i).padStart(4, "0")}0000000000000001`.slice(0, 28), once = m => new Date(Date.now() - m * 6e4);
{ const r = await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${P}/accounts`, { method: "POST", headers: OWNER, body: JSON.stringify({ localId: ben, email: "olcum@test.kulis", emailVerified: true, displayName: "olcum" }) }); if (!r.ok) throw new Error(await r.text()); }
const M = "Bugün yine aynı şeyi düşündüm, kimseye anlatamadım. ".repeat(4);
yaz("users/" + ben, { n: "olcum", c: "#FF8A65", s: "yengec", g: "Kadın", age: "25-29", bio: "merhaba", createdAt: once(9e3), lastSeen: new Date() });
yaz(`users/${ben}/private/info`, { ad: "Ad", soyad: "Soyad", email: "olcum@test.kulis", b: { d: 1, m: 7, y: 1998 }, provider: "email" }); yaz(`users/${ben}/private/onay_${YASAL}`, { surum: YASAL, ts: new Date(), yol: "kayit" }); yaz("nicks/olcum", { uid: ben });
for (let i = 0; i < 370; i++) yaz("users/" + ad(i), { n: "guncel" + i, c: "#7CC4FF", s: "koc", g: i % 2 ? "Kadın" : "Erkek", age: "25-29", bio: "Kendi halinde biri", createdAt: once(9e3 + i), lastSeen: once(i * 7), av: "preset:a1" });
for (let i = 0; i < 734; i++) yaz("posts/op" + i, { uid: ad(i % 370), t: M, cat: "genel", r: { bende: i % 9, saril: 0, yok: 0 }, cm: i % 4, ts: once(i * 40), a: { n: "uye" + (i % 370), c: "#7CC4FF", s: "koc", g: "Erkek" } });
for (let i = 0; i < 25; i++) yaz(`chats/${[ben, ad(i)].sort().join("_")}`, { members: [ben, ad(i)].sort(), reqBy: ben, status: "open", match: true, from: null, last: "selam", lastBy: ad(i), lastAt: once(i * 30), n: 1 });
for (let i = 0; i < 80; i++) yaz(`users/${ben}/notifs/n${i}`, { type: "like", from: ad(i), text: "itirafını beğendi", ts: once(i * 20), read: i > 3 });
for (let i = 0; i < 60; i++) yaz(`likes/l${i}`, { from: ad(i), to: ben, pid: "op" + i, ts: once(i * 11) });
await bosalt(); console.log("OLCUM veri hazır");
const br = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const ctx = await br.newContext({ ...devices["Pixel 7"], locale: "tr-TR", serviceWorkers: "block" });
await ctx.addInitScript(() => { try { localStorage.setItem("arcana_consent", "no"); localStorage.setItem("kulis_yenilik_gordu", "2026-12-13"); } catch (e) {}
  if (window === top) try { sessionStorage.setItem("t_yuk", String((+sessionStorage.getItem("t_yuk") || 0) + 1)); } catch (e) {}
  // t_gec: depo sağlam ama açılması bu kadar ms sürüyor
  const go0 = IDBFactory.prototype.open; IDBFactory.prototype.open = function (ad) { let g = 0; try { g = +localStorage.getItem("t_gec") || 0; } catch (e) {} if (!g || !/^firestore/.test(String(ad))) return go0.apply(this, arguments);
    const q = new EventTarget(), arg = arguments, me = this; setTimeout(() => { const h = go0.apply(me, arg); for (const t of ["upgradeneeded", "success", "error", "blocked"]) h.addEventListener(t, e => { q.result = t === "error" ? undefined : h.result; q.transaction = h.transaction; q.error = t === "error" ? h.error : null; const f = q["on" + t]; if (f) f.call(q, { type: t, target: h, oldVersion: e.oldVersion, newVersion: e.newVersion }); }); }, g); return q; };
  const O = window.__o = { is: 0, ms: 0 }, N = () => Math.round(performance.now());
  const ot = IDBDatabase.prototype.transaction; IDBDatabase.prototype.transaction = function (...a) { const t = ot.apply(this, a); if (/firestore/.test(this.name)) O.is++; return t; };
  const op = indexedDB.open.bind(indexedDB); indexedDB.open = (...a) => { const t0 = N(), q = op(...a); if (/firestore/.test(a[0])) q.addEventListener("success", () => { O.acma = N() - t0; O.acmaT = N(); }); return q; };
  // isD: depo cevap verdiği AN kaç iş başlamıştı. 15 ms'de bir bakıp saymak yetmiyordu: hızlı telefonda cevapla bakış arasında başlayan işler de
  // sayılıyor, aynı kod 6 ile 15 arasında ölçülüyordu (27 Aralık 2026, sınır 14, boşuna kırmızı). Kanca kaçırırsa eskisi gibi bakışta sayılır.
  const kanca = () => { let v = AKB.depo; Object.defineProperty(AKB, "depo", { configurable: true, get: () => v, set: x => { if (x && !v && O.isD === undefined) O.isD = O.is; v = x; } }); O.kanca = 1; };
  const t = setInterval(() => { try { if (!O.kanca) kanca(); if (O.giris === undefined && AKB.t) { O.giris = N(); O.isG = O.is; } if (AKB.t && window.__dondur) AKB.sn = 0; if (window.KDB && KDB.userPub && !O.pub0) { O.pub0 = 1; O.pub = 0; const f = KDB.userPub; KDB.userPub = function () { O.pub++; return f.apply(KDB, arguments); }; }
    if (O.giris !== undefined) { if (!O.depo && AKB.depo) { O.depo = N() - O.giris; O.isB = O.is; if (O.isD === undefined) O.isD = O.is; } if (!O.uye && (R.usersRaw || []).length) { O.uye = N() - O.giris; O.isU = O.is; } if (!O.akis && R.postsHam) { O.akis = N() - O.giris; O.isA = O.is; } if (!O.sohbet && state.chats && state.chats.length) O.sohbet = N() - O.giris; if (!O.bildirim && state.notifs && state.notifs.length) O.bildirim = N() - O.giris; if (!O.ekran && document.querySelector("article.it")) O.ekran = N() - O.giris; } } catch (e) {} }, 15); });
const page = await ctx.newPage(), cdp = await ctx.newCDPSession(page);
await page.goto(SITE); await page.waitForFunction(() => window.KDB && window.__emuGiris && typeof remoteAfterAuth === "function", null, { timeout: 30000 }); await page.waitForTimeout(1000);
await page.evaluate(async t => { const c = await window.__emuGiris(t); await remoteAfterAuth(c.user, "google"); }, anahtar(ben));
await page.waitForFunction(() => R.postsHam, null, { timeout: 30000 }); await page.waitForTimeout(9000);
const sorun = []; let n = 0; const kaydet = (a, ok, not = "") => { n++; console.log((ok ? "✅ " : "❌ ") + a + " — " + not); if (!ok) sorun.push(a + ": " + not); };
const hataYok = []; page.on("pageerror", e => hataYok.push(String(e).slice(0, 200)));
async function ac(hiz, net, gec) {
  await page.evaluate(g => { localStorage.removeItem("kulis_depo3"); localStorage.removeItem("kulis_lp"); g ? localStorage.setItem("t_gec", g) : localStorage.removeItem("t_gec"); }, gec || 0);
  await page.goto("http://localhost:8765/manifest.json").catch(() => {}); await page.waitForTimeout(1500); await page.evaluate(() => { sessionStorage.clear(); sessionStorage.setItem("t_yuk", "0"); });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: hiz }); await cdp.send("Network.enable"); await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: net, downloadThroughput: net ? 2e5 : -1, uploadThroughput: net ? 1e5 : -1 });
  await page.goto(SITE, { waitUntil: "commit", timeout: 120000 }); await page.waitForFunction(() => window.__o && __o.depo !== undefined && __o.ekran && __o.uye && __o.sohbet && __o.bildirim, null, { timeout: 90000 }).catch(() => {}); await page.waitForTimeout(6000);
  const o = await page.evaluate(() => ({ ...__o, yuk: +sessionStorage.getItem("t_yuk"), isaret: localStorage.getItem("kulis_depo3"), bellek: sessionStorage.getItem("kulis_bellek") }));
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 }); await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 }); await page.waitForTimeout(2500); return o;
}
for (const [h, ag, gec] of [[1, 0], [1, 0, 3600], [1, 0, 3600], [1, 0, 3600], [1, 0, 3600], [1, 0, 3600], [1, 0, 3600], [1, 0, 3600], [1, 0, 3600], [6, 0], [6, 0, 2500], [1, 0], [1, 0], [1, 0]]) {
  const o = await ac(h, ag, gec), ad2 = `[${h} kat yavaş${ag ? ", internet de yavaş" : ""}${gec ? ", depo " + gec / 1000 + " sn'de açılıyor" : ""}]`;
  console.log(`OLCUM ${ad2} giriş ${o.giris} | depo cevabı ${o.depo} (cevap anında ${o.isD}, bakışta ${o.isB} iş) | AKIŞ ${o.akis} (${o.isA} iş) | ekran ${o.ekran} | üye ${o.uye} (${o.isU} iş) | sohbetler ${o.sohbet} | bildirimler ${o.bildirim} | tek tek sorulan üye ${o.pub}`);
  kaydet(ad2 + " sayfa yenilenmedi, telefon takıldı diye işaretlenmedi", o.yuk === 1 && !o.isaret && !o.bellek, JSON.stringify({ yuk: o.yuk, isaret: o.isaret, bellek: o.bellek }));
  kaydet(ad2 + " itiraflar, sohbetler ve bildirimler geldi", o.ekran > 0 && o.sohbet > 0 && o.bildirim > 0, `akış ${o.akis}, sohbet ${o.sohbet}, bildirim ${o.bildirim} ms`);
  kaydet(ad2 + " depo sorusu en başta cevaplandı", o.isD <= 14, o.isD + " iş");
  kaydet(ad2 + " listedeki üyeler tek tek sorulmadı", o.pub <= 5, o.pub + " okuma");
}
{ // depo cevap veriyor ama işi bitmiyor (çok yavaş telefon): 8. saniyede yenilenmez, itiraflar gelince bekçi susar
  await ac(1, 0); const r = await page.evaluate(async () => { const c = KDB.depoCevap; let coz; KDB.depoCevap = () => new Promise(r => coz = r); window._ph = R.postsHam; window._ur = R.usersRaw; R.postsHam = null; R.usersRaw = []; akBekciBasla(Promise.resolve());
    await new Promise(r => setTimeout(r, 11500)); const o = { yuk: +sessionStorage.getItem("t_yuk"), mesgul: AKB.mesgul, sn: AKB.sn }; coz(); R.postsHam = window._ph; R.usersRaw = window._ur; KDB.depoCevap = c; await new Promise(r => setTimeout(r, 1500)); o.durdu = !AKB.t; return o; }).catch(e => ({ hata: String(e).slice(0, 120) }));
  kaydet("[depo meşgul] 8. saniyede sayfa yenilenmiyor, bekleniyor", r.yuk === 1 && r.mesgul && r.sn > 8 && r.durdu, JSON.stringify(r)); }
kaydet("adını değiştiren üyenin itirafında güncel adı yazıyor", await page.evaluate(() => { const t = document.querySelector("#view").innerText; return /guncel\d+/.test(t) && !/\buye\d+/.test(t) && !document.documentElement.classList.contains("aciliyor"); }), await page.evaluate(() => document.querySelector("#view").innerText.slice(0, 160).replace(/\n+/g, " / ")));
kaydet("sayfa hatası yok", !hataYok.length, hataYok.join(" | "));
await br.close(); console.log(`\n${n - sorun.length}/${n} geçti`); if (sorun.length) { console.log("SORUNLAR:\n" + sorun.join("\n")); process.exit(1); } process.exit(0);
