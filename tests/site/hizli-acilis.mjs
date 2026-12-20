// Anında açılış testi (20 Aralık 2026): cihazdaki profille beklemeden açılış, arkadaki kontroller (ban, askı, silinen hesap,
// başka cihazda değişen profil), çıkış, hesap değiştirme, bozuk kayıt, misafir. Firebase emülatörlerinde, canlı veriye dokunmaz.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,functions --project kulis-1647d "node tests/site/hizli-acilis.mjs"
import pw from "playwright";
import fs from "fs";
const { chromium, devices } = pw;
const SITE = (process.env.SITE || "http://localhost:8765/") + "?emu";
const P = "kulis-1647d", AUTH = "http://127.0.0.1:9099", FS = "http://127.0.0.1:8080";
const OWNER = { Authorization: "Bearer owner", "Content-Type": "application/json" };
const EKRAN = process.env.EKRAN_DIR || "hizli-ekran";
fs.mkdirSync(EKRAN, { recursive: true });
const sonuc = [], sorun = [];
const kaydet = (ad, ok, not = "") => { sonuc.push({ ad, ok }); console.log((ok ? "✅ " : "❌ ") + ad + (not ? " — " + not : "")); if (!ok) sorun.push(ad + ": " + not); };
const val = v => v === null ? { nullValue: null } : v instanceof Date ? { timestampValue: v.toISOString() } : typeof v === "boolean" ? { booleanValue: v }
  : typeof v === "number" ? (Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v }) : typeof v === "string" ? { stringValue: v }
  : { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, val(x)])) } };
const yaz = async (yol, veri) => { const r = await fetch(`${FS}/v1/projects/${P}/databases/(default)/documents/${yol}`, { method: "PATCH", headers: OWNER, body: JSON.stringify({ fields: val(veri).mapValue.fields }) }); if (!r.ok) throw new Error(yol + " " + r.status + " " + await r.text()); };
const sil = yol => fetch(`${FS}/v1/projects/${P}/databases/(default)/documents/${yol}`, { method: "DELETE", headers: OWNER });
const YASAL = JSON.parse(fs.readFileSync(new URL("../../build/yasal-metinler.json", import.meta.url), "utf8")).surum;
async function uyeAc(uid, email, nick, g) {
  const r = await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${P}/accounts`, { method: "POST", headers: OWNER, body: JSON.stringify({ localId: uid, email, emailVerified: true, displayName: nick }) });
  if (!r.ok) throw new Error("hesap: " + await r.text());
  await yaz("users/" + uid, { n: nick, c: "#FF8A65", s: "yengec", g, age: "25-29", bio: "merhaba", createdAt: new Date(), lastSeen: new Date() });
  await yaz(`users/${uid}/private/info`, { ad: "Ad", soyad: "Soyad", email, b: { d: 1, m: 7, y: 1998 }, provider: "email" });
  await yaz(`users/${uid}/private/onay_${YASAL}`, { surum: YASAL, ts: new Date(), yol: "kayit" });
  await yaz("nicks/" + nick, { uid });
  // en az bir itiraf olsun ki akış boş kalmasın
  await yaz(`posts/p_${uid}`, { uid, t: "Test itirafı " + nick, cat: "genel", r: { bende: 0, saril: 0, yok: 0 }, cm: 0, ts: new Date(), a: { n: nick, c: "#FF8A65", s: "yengec", g } });
}
// her cihaz kendi iki hesabıyla çalışır (aynı adrese art arda kod istemek sunucunun hız sınırına takılır)
let A, B;
async function hesaplar(i) {
  A = { uid: `hizliUyeA${i}0000000000000000001`, email: `hizlia${i}@test.kulis`, nick: `hizlia${i}` };
  B = { uid: `hizliUyeB${i}0000000000000000001`, email: `hizlib${i}@test.kulis`, nick: `hizlib${i}` };
  await uyeAc(A.uid, A.email, A.nick, "Kadın"); await uyeAc(B.uid, B.email, B.nick, "Erkek");
}

async function sonKod() {
  for (let i = 0; i < 25; i++) { const r = await fetch(`${FS}/v1/projects/${P}/databases/(default)/documents/_test/sonKod`, { headers: OWNER }); if (r.ok) { const f = (await r.json()).fields; return f.kod.stringValue; } await new Promise(r => setTimeout(r, 300)); }
  throw new Error("kod yok");
}
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const icerde = (page, ms = 25000) => page.waitForFunction(() => window.KDB && KDB.uid && typeof state !== "undefined" && state.me && $("#onb").hidden && !$("#remLoad"), null, { timeout: ms }).then(() => true).catch(() => false);
async function girisYap(page, kim) {
  await page.evaluate(() => { document.querySelectorAll("#msfDuvar,.cf-scrim").forEach(x => x.remove()); ob.provider = null; ob.kodRef = null; ob.step = 0; startOnb(); });
  await sil("_test/sonKod");
  await page.click('#onb [data-prov="eposta"]'); await page.fill("#kim", kim.email); await page.click("#obN");
  await page.waitForSelector("#epIn", { timeout: 15000 });
  await page.type("#epIn", await sonKod(), { delay: 30 });
  return icerde(page);
}
async function yeniBaglam(ayar) {
  const ctx = await browser.newContext({ ...ayar, locale: "tr-TR", serviceWorkers: "block" });
  await ctx.addInitScript(() => { try { localStorage.setItem("arcana_consent", "no"); localStorage.setItem("kulis_yenilik_gordu", "2026-12-13"); } catch (e) {} });
  const page = await ctx.newPage(); page._hata = [];
  page.on("console", m => { if (m.type() === "error" && /hizli|acilis|remoteAfterAuth/i.test(m.text())) page._hata.push("konsol: " + m.text().slice(0, 200)) });
  page.on("pageerror", e => page._hata.push(String(e).slice(0, 300)));
  return { ctx, page };
}
// açılış: sayfa yüklenmeye başladıktan içeri girene kadar geçen süre, "Kulis açılıyor" ekranının ne kadar kaldığı, hangi yoldan açıldığı
async function ac(page) {
  const t0 = Date.now();
  await page.goto(SITE, { waitUntil: "commit" });
  const ok = await icerde(page);
  const sure = Date.now() - t0;
  const mod = await page.evaluate(() => window.__acilisMod || null).catch(() => null);
  return { ok, sure, mod };
}
const hizli = page => page.evaluate(() => { try { return JSON.parse(localStorage.getItem("kulis_hizli")) } catch (e) { return "bozuk" } });

const CIHAZ = [["iphone", devices["iPhone 13"]], ["android", devices["Pixel 7"]], ["ipad", devices["iPad (gen 7)"]], ["kucuk-320", { viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true }], ["bilgisayar", { viewport: { width: 1366, height: 800 } }]];
try {
  for (const [i, [ad, ayar]] of CIHAZ.entries()) {
    await hesaplar(i);
    const { ctx, page } = await yeniBaglam(ayar);
    // 1) ilk giriş: kodla girer, profil cihaza yazılır
    await page.goto(SITE, { waitUntil: "load" });
    await page.waitForFunction(() => window.KDB && typeof startOnb === "function", null, { timeout: 20000 });
    await page.waitForTimeout(800);
    kaydet(`[${ad}] misafir açılışı 'm' olarak ölçülüyor`, await page.evaluate(() => window.__acilisMod) === "m", String(await page.evaluate(() => window.__acilisMod)));
    kaydet(`[${ad}] kodla ilk giriş içeri alıyor`, await girisYap(page, A));
    const h1 = await hizli(page);
    kaydet(`[${ad}] girişten sonra profil cihaza yazıldı (doğru hesap, takma ad)`, h1 && h1.uid === A.uid && h1.pub.n === A.nick && h1.priv && h1.priv.email === A.email, JSON.stringify(h1).slice(0, 160));
    // 2) tekrar açılış: anında açılış
    const r2 = await ac(page);
    kaydet(`[${ad}] tekrar açılışta anında açılış (h) kullanıldı ve içeri girdi`, r2.ok && r2.mod === "h", JSON.stringify(r2));
    await page.waitForFunction(() => document.querySelectorAll("article.it").length > 0, null, { timeout: 15000 }).catch(() => {});
    kaydet(`[${ad}] anında açılışta akışta itiraf görünüyor`, await page.evaluate(() => document.querySelectorAll("article.it").length > 0));
    kaydet(`[${ad}] ekrandaki takma ad doğru`, await page.evaluate(n => state.me.n === n, A.nick));
    const tas = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    kaydet(`[${ad}] yatay taşma yok`, tas <= 2, tas + "px");
    await page.screenshot({ path: `${EKRAN}/${ad}-1-aninda.png` });
    // 3) profil başka cihazda değişti: önce cihazdaki görünür, birkaç saniyede sunucudaki gelir
    await yaz("users/" + A.uid, { n: A.nick, c: "#7CC4FF", s: "yengec", g: "Kadın", age: "25-29", bio: "yeni cümle", createdAt: new Date(), lastSeen: new Date() });
    const r3 = await ac(page);
    const g3 = await page.waitForFunction(() => state.me && state.me.bio === "yeni cümle" && state.me.c === "#7CC4FF", null, { timeout: 15000 }).then(() => true).catch(() => false);
    kaydet(`[${ad}] başka cihazda değişen profil arkadan geliyor ve ekranda tazeleniyor`, r3.ok && r3.mod === "h" && g3, JSON.stringify(r3));
    kaydet(`[${ad}] cihazdaki kopya da güncellendi`, await page.evaluate(() => { const h = JSON.parse(localStorage.getItem("kulis_hizli")); return h.pub.bio === "yeni cümle" && h.pub.c === "#7CC4FF" }));
    // 4) bozuk kayıt: normal yoldan açılır, çökmez, kayıt yeniden yazılır
    await page.evaluate(() => localStorage.setItem("kulis_hizli", "{bozuk"));
    const r4 = await ac(page);
    kaydet(`[${ad}] bozuk kayıtta normal açılış (n), hata yok`, r4.ok && r4.mod === "n", JSON.stringify(r4));
    kaydet(`[${ad}] bozuk kayıt düzgünüyle değişti`, await page.evaluate(u => { try { return JSON.parse(localStorage.getItem("kulis_hizli")).uid === u } catch (e) { return false } }, A.uid));
    // 5) başka hesabın kaydı: kullanılmaz
    await page.evaluate(u => { const h = JSON.parse(localStorage.getItem("kulis_hizli")); h.uid = u; h.pub.n = "yabanci"; localStorage.setItem("kulis_hizli", JSON.stringify(h)) }, B.uid);
    const r5 = await ac(page);
    kaydet(`[${ad}] başka hesabın kaydı kullanılmıyor (normal açılış, kendi adı)`, r5.ok && r5.mod === "n" && await page.evaluate(n => state.me.n === n, A.nick), JSON.stringify(r5));
    // 6) 30 günden eski kayıt kullanılmaz
    await page.evaluate(() => { const h = JSON.parse(localStorage.getItem("kulis_hizli")); h.t = Date.now() - 31 * 864e5; localStorage.setItem("kulis_hizli", JSON.stringify(h)) });
    const r6 = await ac(page);
    kaydet(`[${ad}] 30 günden eski kayıt kullanılmıyor`, r6.ok && r6.mod === "n", JSON.stringify(r6));
    kaydet(`[${ad}] sayfa hatası yok (1-6)`, !page._hata.length, page._hata.join(" | "));
    // 7) çıkış: kayıt silinir
    page._hata = [];
    await page.evaluate(() => { try { localStorage.removeItem("kulis_hizli") } catch (e) {} return KDB.signOut() });
    await page.evaluate(() => { localStorage.setItem("kulis_hizli", JSON.stringify({ v: 1, uid: "x", t: Date.now(), pub: { n: "x" } })) });
    await page.goto(SITE, { waitUntil: "load" }); await page.waitForTimeout(3500);
    kaydet(`[${ad}] çıkış yapmış cihazda kayıt silindi, misafir ekranı`, await page.evaluate(() => !localStorage.getItem("kulis_hizli") && !(window.KDB && KDB.uid)));
    // 8) B hesabıyla giriş: B'nin profili gelir, kayıt B'ye geçer
    kaydet(`[${ad}] başka hesapla giriş içeri alıyor`, await girisYap(page, B));
    kaydet(`[${ad}] B'nin profili görünüyor, kayıt B'ye geçti`, await page.evaluate(([n, u]) => state.me.n === n && JSON.parse(localStorage.getItem("kulis_hizli")).uid === u, [B.nick, B.uid]));
    const r8 = await ac(page);
    kaydet(`[${ad}] B tekrar açınca anında açılış, B'nin adı`, r8.ok && r8.mod === "h" && await page.evaluate(n => state.me.n === n, B.nick), JSON.stringify(r8));
    // 9) B banlandı: anında açılsa bile ban ekranı çıkar, oturum kapanır, kayıt silinir
    await yaz("bans/" + B.uid, { reason: "test", aciklama: "", ts: new Date() });
    await page.goto(SITE, { waitUntil: "commit" });
    const ban = await page.waitForFunction(() => /Hesabın (kapatıldı|askıya alındı)/.test(document.body.innerText), null, { timeout: 20000 }).then(() => true).catch(() => false);
    await page.screenshot({ path: `${EKRAN}/${ad}-2-ban.png` });
    kaydet(`[${ad}] banlı üye anında açılışta da engelleniyor`, ban);
    await page.waitForTimeout(800);
    kaydet(`[${ad}] banlıda oturum kapandı ve kayıt silindi`, await page.evaluate(() => !localStorage.getItem("kulis_hizli") && !(window.KDB && KDB.uid)));
    await sil("bans/" + B.uid);
    // 10) A askıda: anında açılış yerine askı ekranı
    await girisYap(page, A).catch(() => {});
    await page.goto(SITE, { waitUntil: "load" }); await icerde(page);
    await yaz("users/" + A.uid, { n: A.nick, c: "#7CC4FF", s: "yengec", g: "Kadın", age: "25-29", bio: "yeni cümle", askida: true, createdAt: new Date(), lastSeen: new Date() });
    await page.goto(SITE, { waitUntil: "commit" });
    const aski = await page.waitForFunction(() => !!document.querySelector("#askiAc"), null, { timeout: 25000 }).then(() => true).catch(() => false);
    await page.screenshot({ path: `${EKRAN}/${ad}-3-aski.png` });
    kaydet(`[${ad}] askıdaki hesap anında açılmıyor, 'Hesabın askıda' ekranı çıkıyor`, aski);
    await yaz("users/" + A.uid, { n: A.nick, c: "#FF8A65", s: "yengec", g: "Kadın", age: "25-29", bio: "merhaba", createdAt: new Date(), lastSeen: new Date() });
    // 11) profil silinmiş: kayıt silinir, çökmeden kayıt ekranına düşer
    await page.goto(SITE, { waitUntil: "load" }); await icerde(page);
    const yedek = await fetch(`${FS}/v1/projects/${P}/databases/(default)/documents/users/${A.uid}`, { headers: OWNER }).then(r => r.json());
    await sil("users/" + A.uid);
    await page.goto(SITE, { waitUntil: "commit" });
    const onb = await page.waitForFunction(() => !$("#onb").hidden && !localStorage.getItem("kulis_hizli"), null, { timeout: 25000 }).then(() => true).catch(() => false);
    kaydet(`[${ad}] profili silinmiş hesapta kayıt silindi, kayıt ekranı açıldı`, onb);
    await fetch(`${FS}/v1/projects/${P}/databases/(default)/documents/users/${A.uid}`, { method: "PATCH", headers: OWNER, body: JSON.stringify({ fields: yedek.fields }) });
    kaydet(`[${ad}] sayfa hatası yok (7-11)`, !page._hata.length, page._hata.join(" | "));
    await page.evaluate(() => KDB.signOut()).catch(() => {});
    await ctx.close();
  }
} catch (e) { kaydet("test akışı yarıda kaldı", false, String(e && e.stack || e).slice(0, 800)); }
await browser.close();
const bas = sonuc.filter(x => x.ok).length;
console.log(`\n${bas}/${sonuc.length} geçti`);
if (sorun.length) { console.log("SORUNLAR:\n" + sorun.join("\n")); process.exit(1); }
