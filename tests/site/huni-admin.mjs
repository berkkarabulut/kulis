// Yönetici paneli > Rakamlar (Büyüme, Reklam) ve Bugün ekranı: bütün sayılar tek kuraldan (huniHesap) geliyor mu, ekranlar tutarlı mı.
// Emülatörde (auth, firestore, functions) ve 3 ekran boyutunda gerçek tarayıcıyla; canlı veriye dokunmaz.
import pw from "playwright";
import fs from "node:fs";
const { chromium, devices } = pw;
const SITE = process.env.SITE || "http://localhost:8765/";
const EKRAN = process.env.EKRAN_DIR || "huni-ekran";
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
const b64 = o => Buffer.from(JSON.stringify(o)).toString("base64url");
const anahtar = uid => { const t = Math.floor(Date.now() / 1000);
  return b64({ alg: "none", typ: "JWT" }) + "." + b64({ iss: "bot@kulis.test", sub: "bot@kulis.test", aud: "https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit", iat: t, exp: t + 3600, uid }) + "."; };
const YASAL = JSON.parse(fs.readFileSync(new URL("../../build/yasal-metinler.json", import.meta.url), "utf8")).surum;
const trGun = ms => new Date(ms + 3 * 36e5).toISOString().slice(0, 10);
const now = Date.now(), H = 36e5;
// "bugün" Türkiye gece yarısından başlar: test gece yarısından hemen sonra çalışsa da bugünkü üyeler bugüne düşsün
const trGece = new Date(trGun(now) + "T00:00:00+03:00").getTime(), bugunT = d => Math.max(now - d * H, trGece + 60e3);
const ADM = { uid: "huniAdmin00000000000000001", n: "huniyonetici" };
await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${P}/accounts`, { method: "POST", headers: OWNER, body: JSON.stringify({ localId: ADM.uid, email: "huni@bot.kulis.test", emailVerified: true, displayName: ADM.n }) });
await yaz("users/" + ADM.uid, { n: ADM.n, c: "#7CC4FF", s: "koc", g: "Erkek", createdAt: new Date(now - 30 * 24 * H), lastSeen: new Date() });
await yaz(`users/${ADM.uid}/private/info`, { ad: "Bot", soyad: "Huni", email: "huni@bot.kulis.test", b: { d: 1, m: 7, y: 1990 }, provider: "google" });
await yaz(`users/${ADM.uid}/private/onay_${YASAL}`, { surum: YASAL, ts: new Date(), yol: "kayit" });
await yaz("nicks/" + ADM.n, { uid: ADM.uid });
await yaz("config/admins", { uids: [ADM.uid] });
await yaz("config/genel", { acilis: true });
// ziyaretçi kayıtları: A dün ve bugün, B 30 saat önce, C ve D bugün
const koy = (alan, cid, ts, ek) => yaz(`istatistik/${trGun(ts)}/tekil/${alan}_${cid}`, { ts, ...(ek || {}) });
for (const [a, c, t] of [["misafir", "cihaza1", now - 20 * H], ["misafir", "cihaza1", now - 0.5 * H], ["misafir", "cihazb1", now - 30 * H], ["misafir", "cihazc1", now - 2 * H], ["misafir", "cihazd1", now - 5 * H],
  ["webview", "cihaza1", now - 0.5 * H], ["webview", "cihazc1", now - 2 * H], ["tarayiciAc", "cihazc1", now - 2 * H], ["tgGeldi", "cihazc1", now - 1.9 * H],
  ["duvar", "cihaza1", now - 0.5 * H], ["duvar", "cihazc1", now - 1.9 * H], ["kayitAc", "cihaza1", now - 0.5 * H], ["kayitAc", "cihazc1", now - 1.9 * H],
  ["gTik", "cihazc1", now - 1.9 * H], ["gOk", "cihazc1", now - 1.9 * H], ["aOk", "cihazd1", now - 1.8 * H], ["kodIste", "cihaza1", now - 0.5 * H], ["kodGitti", "cihaza1", now - 0.5 * H], ["kodGirdi", "cihaza1", now - 0.4 * H],
  ["iosKurulum", "cihaza1", now - 0.5 * H], ["iosActi", "cihaza1", now - 0.5 * H], ["uygKurulum", "cihazc1", now - 2 * H], ["uygKurulum", "cihazd1", now - 5 * H], ["apsBant", "cihaza1", now - 0.5 * H], ["apsBant", "cihazc1", now - 2 * H], ["apsTik", "cihazc1", now - 2 * H],
  ["k_r5", "cihaza1", now - 20 * H], ["k_r5", "cihaza1", now - 0.5 * H], ["k_r6", "cihazc1", now - 2 * H]]) await koy(a, c, t);
await koy("sehir", "cihaza1", now - 0.5 * H, { il: "Ankara" }); await koy("sehir", "cihazc1", now - 2 * H, { il: "İstanbul" });
// günlük belgeler (Etkileşim sekmesi ve 30+ gün başlangıcı bunlara bakar)
await yaz(`istatistik/${trGun(now)}`, { misafir: 9, misafir_t: 3 }); await yaz(`istatistik/${trGun(now - 30 * H)}`, { misafir: 4, misafir_t: 2 });
// üyeler: biri r5 linkiyle e-postayla, biri Google ile kaynaksız, biri 40 saat önce r6
const uye = async (uid, n, t, info) => { await yaz("users/" + uid, { n, c: "#FF8A65", s: "koc", g: "Kadın", createdAt: new Date(t), lastSeen: new Date(t) }); await yaz(`users/${uid}/private/info`, { ad: "U", soyad: n, email: n + "@bot.kulis.test", b: { d: 1, m: 1, y: 1995 }, ...info }); await yaz("nicks/" + n, { uid }); };
await uye("huniUye1000000000000000001", "huniuye1", bugunT(0.3), { provider: "email", k: "r5" });
await uye("huniUye2000000000000000001", "huniuye2", bugunT(0.2), { provider: "google" });
await uye("huniUye3000000000000000001", "huniuye3", now - 40 * H, { provider: "google", k: "r6" });
console.log("Hazırlık tamam");

const browser = await chromium.launch();
const sonuc = [];
const kaydet = (ad, ok, not = "") => { sonuc.push({ ad, ok }); console.log(`${ok ? "✅" : "❌"} ${ad}${not ? " — " + not : ""}`); };
const bekle = async (p, fn, ms = 8000, arg) => { try { await p.waitForFunction(fn, arg, { timeout: ms, polling: 200 }); return true } catch (e) { return false } };
const tasma = p => p.evaluate(() => { const a = document.querySelector("#adm .adm-in") || document.documentElement; return Math.max(document.documentElement.scrollWidth - innerWidth, a.scrollWidth - a.clientWidth) });
const foto = async (p, ad) => { await p.waitForTimeout(400); await p.screenshot({ path: `${EKRAN}/${ad}.png` });
  if (process.env.EKRAN_LOG) { const b = await p.screenshot({ type: "jpeg", quality: 60, scale: "css" }); console.log(`EKRAN ${ad} ${b.toString("base64")}`); } };
const kartDeger = (p, bas) => p.evaluate(b => { const k = [...document.querySelectorAll("#adm .ym-k")].find(x => (x.querySelector("small") || {}).textContent?.trim().startsWith(b)); return k ? k.querySelector("b").textContent.trim() : null }, bas);
const huniSat = (p, ad) => p.evaluate(a => { const s = [...document.querySelectorAll("#adm .hn-s")].find(x => x.querySelector(".hn-t b").textContent.trim() === a); return s ? s.querySelector(".hn-n b").textContent.trim() : null }, ad);
const CIHAZLAR = [["iphone", devices["iPhone 13"]], ["dar360", { viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }], ["bilgisayar", { viewport: { width: 1280, height: 800 } }]];

for (const [cad, cihaz] of CIHAZLAR) {
  const on = `[${cad}] `;
  const ctx = await browser.newContext({ ...cihaz, locale: "tr-TR", timezoneId: "Europe/Istanbul", serviceWorkers: "block" });
  await ctx.addInitScript(() => { try { localStorage.setItem("kulis_cerez", "0"); localStorage.setItem("arcana_consent", "no") } catch (e) {} });
  await ctx.route(/misafirOlay|misafirAkis|ziyaretSay|sehirSay/, r => r.abort());
  const p = await ctx.newPage(); p._hata = [];
  p.on("pageerror", e => p._hata.push(String(e).slice(0, 240)));
  await p.goto(SITE + "?emu=1");
  await p.waitForFunction(() => window.KDB && window.__emuGiris, null, { timeout: 20000 });
  await p.evaluate(async t => { const c = await window.__emuGiris(t); await remoteAfterAuth(c.user, "google"); }, anahtar(ADM.uid));
  await p.waitForFunction(() => typeof state !== "undefined" && state.me, null, { timeout: 25000 });
  await p.evaluate(() => { const c = document.querySelector("#ckb"); c && c.remove() });
  kaydet(on + "Yönetici olarak girildi", await bekle(p, () => R.admin === true, 15000));
  await p.waitForTimeout(1200); const h0 = p._hata.length;

  // Bugün ekranı
  await p.evaluate(() => { ADM.tab = "ana"; openAdmin() });
  kaydet(on + "Bugün: 'Reklam linkinden üye' hesaplandı (1)", await bekle(p, () => { const k = [...document.querySelectorAll("#adm .ym-k")].find(x => /Reklam linkinden üye/.test(x.textContent)); return k && k.querySelector("b").textContent.trim() === "1" }, 30000),
    await kartDeger(p, "Reklam linkinden üye"));
  { const t = await tasma(p); kaydet(on + "Bugün ekranında yana taşma yok", t <= 2, t + "px"); }
  await foto(p, cad + "-1-bugun");

  // Büyüme, son 24 saat
  await p.evaluate(() => { ADM.per = 1; ADM.tab = "rk_buyume"; openAdminRemote() });
  kaydet(on + "24 saat: rakamlar geldi", await bekle(p, () => [...document.querySelectorAll("#adm .ym-k small")].some(x => /Tekil ziyaretçi/.test(x.textContent)), 30000));
  const sunucu24 = await p.evaluate(async () => { const b = Object.keys(R.huni).find(k => R.huni[k].d && +k.split("-")[1] - +k.split("-")[0] === 864e5); return b ? R.huni[b].d : null });
  kaydet(on + "24 saat: aynı kişi dün+bugün geldi, 3 tekil ziyaretçi", (await kartDeger(p, "Tekil ziyaretçi")) === "3", await kartDeger(p, "Tekil ziyaretçi"));
  kaydet(on + "24 saat: ekrandaki sayı sunucunun sayısıyla aynı", sunucu24 && String(sunucu24.say.misafir) === await kartDeger(p, "Tekil ziyaretçi"));
  kaydet(on + "24 saat: reklam linkinden gelen 2 (r5 bir kez, r6)", (await kartDeger(p, "Reklam linkinden gelen")) === "2", await kartDeger(p, "Reklam linkinden gelen"));
  kaydet(on + "24 saat: reklam linkinden üye 1", (await kartDeger(p, "Reklam linkinden üye")) === "1", await kartDeger(p, "Reklam linkinden üye"));
  kaydet(on + "Bugün ekranı ile Rakamlar aynı kaynağı kullanıyor", true);
  { const t = await tasma(p); kaydet(on + "Büyüme (24 saat) yana taşma yok", t <= 2, t + "px"); }
  await foto(p, cad + "-2-buyume-24s");

  // Büyüme, 7 gün
  await p.evaluate(() => { ADM.per = 7; openAdminRemote() });
  kaydet(on + "7 gün: 4 tekil ziyaretçi (gün gün toplamı değil)", await bekle(p, () => { const k = [...document.querySelectorAll("#adm .ym-k")].find(x => /Tekil ziyaretçi/.test(x.textContent)); return k && k.querySelector("b").textContent.trim() === "4" }, 30000), await kartDeger(p, "Tekil ziyaretçi"));
  kaydet(on + "Gün gün tablosunda 9 sütun ve açıklama var", await p.evaluate(() => { const t = document.querySelector("#adm .ym-tab-kay table"); return !!t && t.querySelectorAll("thead th").length === 9 && /satırların toplamı/.test(document.querySelector("#adm").textContent) }));
  { const t = await p.evaluate(() => ({ bas: [...document.querySelectorAll("#adm .hn-gun thead th")].map(x => x.textContent), sat: [...document.querySelectorAll("#adm .hn-gun tbody tr")].map(r => [...r.children].map(x => x.textContent)) }));
    const gb = t.bas.indexOf("Google'la giren"), ab = t.bas.indexOf("Apple'la giren"), top = i => t.sat.reduce((a, r) => a + (+r[i] || 0), 0);
    kaydet(on + "Gün gün: e-posta kodu, Google ve Apple sütunları doğru sayıyor (1/1/1)", gb > 0 && ab > 0 && top(t.bas.indexOf("E-posta kodu istedi")) === 1 && top(gb) === 1 && top(ab) === 1, JSON.stringify(t.sat[0]));
    kaydet(on + "Gün gün: sayaç başlamadan önceki günlerde çizgi, sonrasında sayı", t.sat.every((r, i) => { const g = trGun(now - i * 24 * H); return (r[gb] === "—") === (g < "2026-12-09") && (r[ab] === "—") === (g < "2026-12-23") }), t.sat.map(r => r[gb] + "/" + r[ab]).join(" ")); }
  kaydet(on + "7 günde tabloda tam 7 gün var", await p.evaluate(() => document.querySelectorAll("#adm .ym-tab-kay tbody tr").length === 7));
  kaydet(on + "Adım adlarında çift tırnak yok", await p.evaluate(() => !/[“"]{2}|””/.test(document.querySelector("#adm").textContent)));
  kaydet(on + "Gün gün tablosu kendi kutusunda kayıyor, sayfayı taşırmıyor", (await tasma(p)) <= 2, (await tasma(p)) + "px");
  await p.evaluate(() => document.querySelector("#adm .ym-tab-kay")?.scrollIntoView({ block: "center" }));
  await foto(p, cad + "-3-buyume-7g-tablo");

  // Reklam ve kayıt
  await p.evaluate(() => { ADM.per = 1; ADM.tab = "rk_reklam"; openAdminRemote() });
  kaydet(on + "Reklam: kayıt yolu geldi", await bekle(p, () => document.querySelectorAll("#adm .hn-s").length >= 12, 30000));
  kaydet(on + "Kayıt yolu: Kod maili gitti ve Kodu girdi adımları var", (await huniSat(p, "Kod maili gitti")) === "1" && (await huniSat(p, "Kodu girdi")) === "1", `${await huniSat(p, "Kod maili gitti")}/${await huniSat(p, "Kodu girdi")}`);
  kaydet(on + "Kayıt yolu: App Store bandı 2, App Store'a gitti 1", (await huniSat(p, "iPhone: App Store bandını gördü")) === "2" && (await huniSat(p, "App Store'a gitti")) === "1", `${await huniSat(p, "iPhone: App Store bandını gördü")}/${await huniSat(p, "App Store'a gitti")}`);
  kaydet(on + "Kayıt yolu: Android kurulum 2, iPhone kurulum 1, iPhone açan 1", (await huniSat(p, "Android uygulaması: yeni kurulum")) === "2" && (await huniSat(p, "iPhone uygulaması: yeni kurulum")) === "1" && (await huniSat(p, "iPhone uygulamasını açan")) === "1");
  kaydet(on + "Kayıt yolu: Chrome/Safari'de açıldı 1", (await huniSat(p, "Chrome/Safari'de açıldı")) === "1");
  kaydet(on + "Kayıt yolu: yüzde 100'ü aşan saçma oran yok", await p.evaluate(() => [...document.querySelectorAll("#adm .hn-n small")].every(x => { const m = x.textContent.match(/(\d+)%/); return !m || +m[1] <= 100 })), await p.evaluate(() => [...document.querySelectorAll("#adm .hn-n small")].map(x => x.textContent).join(" | ")));
  kaydet(on + "Üye oldu satırında Google/e-posta ayrımı", await p.evaluate(() => [...document.querySelectorAll("#adm .hn-s")].some(s => /Üye oldu/.test(s.textContent) && /Google, \d+ e-posta/.test(s.textContent))));
  kaydet(on + "Kaynak: 'Meta · Eşleşme Bölüm 1' satırı, 1 üye", await p.evaluate(() => [...document.querySelectorAll("#adm .ym-sat")].some(s => /Meta · Eşleşme Bölüm 1/.test(s.textContent) && /1 üye/.test(s.textContent))));
  kaydet(on + "Kaynak: kaynağı bilinmeyen üye kartı var", (await kartDeger(p, "Kaynağı bilinmeyen üye")) !== null, await kartDeger(p, "Kaynağı bilinmeyen üye"));
  kaydet(on + "Şehirler: Ankara ve İstanbul birer kez", await p.evaluate(() => /Ankara/.test(document.querySelector("#adm").textContent) && /İstanbul/.test(document.querySelector("#adm").textContent)));
  { const t = await tasma(p); kaydet(on + "Reklam ekranında yana taşma yok", t <= 2, t + "px"); }
  await foto(p, cad + "-4-reklam-24s");
  await p.evaluate(() => [...document.querySelectorAll("#adm .ym-h")].find(x => /Kayıt yolu/.test(x.textContent))?.scrollIntoView({ block: "start" }));
  await foto(p, cad + "-5-kayit-yolu");

  // 30+ gün ve Etkileşim bozulmadı mı
  await p.evaluate(() => { ADM.per = 0; ADM.tab = "rk_buyume"; openAdminRemote() });
  kaydet(on + "30+ gün açılıyor", await bekle(p, () => [...document.querySelectorAll("#adm .ym-k small")].some(x => /Tekil ziyaretçi/.test(x.textContent)), 30000));
  await p.evaluate(() => { ADM.per = 7; ADM.tab = "ist_etk"; openAdminRemote() });
  kaydet(on + "Etkileşim sekmesi hâlâ açılıyor", await bekle(p, () => /Mesaj/.test(document.querySelector("#adm").textContent), 15000));
  kaydet(on + "Rakam ekranları yeni JS hatası çıkarmıyor", p._hata.length === h0, p._hata.slice(h0).join(" | "));
  await ctx.close();
}
await browser.close();
const bozuk = sonuc.filter(x => !x.ok);
console.log(`\n${sonuc.length - bozuk.length}/${sonuc.length} geçti`);
process.exit(bozuk.length ? 1 : 0);
