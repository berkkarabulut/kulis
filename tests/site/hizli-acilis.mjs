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
    // 8b) Kulis açıkken ban gelirse yenilemeden pencere çıkar (27 Aralık 2026). Süresi dolmuş ban kaydı kimseyi atmaz.
    const pencere = () => page.waitForFunction(() => !!document.querySelector("#banOk"), null, { timeout: 15000 }).then(() => true).catch(() => false);
    await yaz("bans/" + B.uid, { reason: "eski", aciklama: "", until: new Date(Date.now() - 6e4), ts: new Date() });
    await page.waitForTimeout(2500);
    kaydet(`[${ad}] süresi dolmuş ban içeriden atmıyor`, await page.evaluate(() => !document.querySelector("#banOk") && !!KDB.uid));
    await yaz("bans/" + B.uid, { reason: "Spam / reklam", aciklama: "deneme", until: new Date(Date.now() + 864e5), ts: new Date() });
    kaydet(`[${ad}] açıkken banlanan pencereyi hemen görüyor`, await pencere() && await page.evaluate(() => /askıya alındı/.test(document.querySelector("#banOk").closest(".cf").innerText) && document.querySelectorAll("#banOk").length === 1));
    await page.waitForTimeout(800);
    await page.screenshot({ path: `${EKRAN}/${ad}-2-acikken-ban.png` });
    kaydet(`[${ad}] açıkken banlananın oturumu kapandı`, await page.evaluate(() => !localStorage.getItem("kulis_hizli") && !KDB.uid));
    await sil("bans/" + B.uid);
    kaydet(`[${ad}] ban kalkınca yeniden girebiliyor`, await girisYap(page, B) && await page.waitForTimeout(2500).then(() => page.evaluate(() => !document.querySelector("#banOk") && !!KDB.uid)));
    // 9) B banlandı: anında açılsa bile ban ekranı çıkar, oturum kapanır, kayıt silinir
    // ban Kulis kapalıyken gelir: sayfa açık kalsa 8b'deki anında pencere araya girer, bu adım açılışı ölçemezdi
    await page.goto("about:blank");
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
    // 11) hesabı yönetici silmiş: giriş kaydı durur, kayıt silinir, çökmeden kayıt ekranına düşer
    await page.goto(SITE, { waitUntil: "load" }); await icerde(page);
    const yedek = await fetch(`${FS}/v1/projects/${P}/databases/(default)/documents/users/${A.uid}`, { headers: OWNER }).then(r => r.json());
    await yaz("silinenler/" + A.uid, { by: "yonetici" });
    await sil("users/" + A.uid);
    await page.goto(SITE, { waitUntil: "commit" });
    const onb = await page.waitForFunction(() => !$("#onb").hidden && !localStorage.getItem("kulis_hizli"), null, { timeout: 25000 }).then(() => true).catch(() => false);
    kaydet(`[${ad}] profili silinmiş hesapta kayıt silindi, kayıt ekranı açıldı`, onb);
    await fetch(`${FS}/v1/projects/${P}/databases/(default)/documents/users/${A.uid}`, { method: "PATCH", headers: OWNER, body: JSON.stringify({ fields: yedek.fields }) });
    // 11b) hesabını kendisi silmiş (27 Aralık 2026): giriş kaydı da silinir (hesapDosyaTemizle). Başka cihazda açık kalan Kulis takılmadan misafir
    // ekranına düşer ve oradan kayıt açılabilir. Eskiden bu üye de kayıt ekranına düşüyordu; giriş kaydı artık bilerek siliniyor.
    await sil("silinenler/" + A.uid);
    await page.goto(SITE, { waitUntil: "load" });
    kaydet(`[${ad}] profil yerine gelince yeniden içeride`, await icerde(page) || await page.waitForTimeout(1500).then(() => girisYap(page, A)));
    await sil("users/" + A.uid);
    const girisVar = () => fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${P}/accounts:lookup`, { method: "POST", headers: OWNER, body: JSON.stringify({ localId: [A.uid] }) }).then(r => r.json()).then(j => !!(j.users || []).length);
    let gitti = false; for (let k = 0; k < 40 && !gitti; k++) { gitti = !(await girisVar()); if (!gitti) await new Promise(r => setTimeout(r, 250)); }
    kaydet(`[${ad}] kendisi silenin giriş kaydı da silindi`, gitti);
    await page.goto(SITE, { waitUntil: "commit" });
    const misafir = await page.waitForFunction(() => window.KDB && !KDB.uid && !localStorage.getItem("kulis_hizli") && typeof MSF !== "undefined" && MSF.on && !state.me && !$("#remLoad") && document.querySelectorAll("article.it").length > 0, null, { timeout: 25000 }).then(() => true).catch(() => false);
    await page.screenshot({ path: `${EKRAN}/${ad}-4-kendisi-silmis.png` });
    kaydet(`[${ad}] kendisi silenin açık kalan cihazı misafir ekranına düşüyor, takılmıyor`, misafir, misafir ? "" : JSON.stringify(await page.evaluate(() => ({ uid: !!(window.KDB && KDB.uid), hizli: !!localStorage.getItem("kulis_hizli"), msf: typeof MSF !== "undefined" && MSF.on, me: !!state.me, onb: !$("#onb").hidden, yuk: !!$("#remLoad"), itiraf: document.querySelectorAll("article.it").length })).catch(e => String(e))));
    await page.evaluate(() => { document.querySelectorAll("#msfDuvar,.cf-scrim").forEach(x => x.remove()); ob.provider = null; ob.step = 0; startOnb(); });
    kaydet(`[${ad}] oradan yeniden kayıt açılabiliyor`, await page.waitForSelector('#onb [data-prov="eposta"]', { timeout: 8000 }).then(() => true).catch(() => false));
    kaydet(`[${ad}] sayfa hatası yok (7-11)`, !page._hata.length, page._hata.join(" | "));
    await page.evaluate(() => KDB.signOut()).catch(() => {});
    await ctx.close();
  }
  // 12) Bildirimden açılış (23 Aralık 2026): kilit ekranındaki bildirime dokununca akış gri kutularda kalıyordu
  {
    await hesaplar(8); const { ctx, page } = await yeniBaglam(devices["iPhone 13"]);
    // iPhone uygulaması gibi: Capacitor köprüsü. window.test_donuk varsa telefondaki veri deposu cevap vermez (iPhone'daki takılma)
    await ctx.addInitScript(() => {
      if (window === top) try { sessionStorage.setItem("t_yuk", String((+sessionStorage.getItem("t_yuk") || 0) + 1)) } catch (e) {}
      const o = IDBFactory.prototype.open; IDBFactory.prototype.open = function (ad) { let d = null; try { d = localStorage.getItem("t_donuk") } catch (e) {} if (d && /^firestore/.test(String(ad))) return new EventTarget(); return o.apply(this, arguments) };
      window.__dinle = {}; const bos = new Proxy({}, { get: (t, k) => k === "then" ? undefined : k === "addListener" ? (n, f) => { window.__dinle[n] = f; return Promise.resolve({ remove() {} }) } : () => Promise.resolve({}) });
      try { if (localStorage.getItem("t_cap")) window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "ios", Plugins: { FirebaseMessaging: bos, App: bos } } } catch (e) {}
    });
    const yuk = () => page.evaluate(() => +sessionStorage.getItem("t_yuk") || 0), sifirla = () => page.evaluate(() => { sessionStorage.setItem("t_yuk", "0"); sessionStorage.removeItem("kulis_akb"); sessionStorage.removeItem("kulis_bellek"); localStorage.removeItem("kulis_lp"); localStorage.removeItem("kulis_depo3") });
    const itirafVar = (ms = 40000) => page.waitForFunction(() => document.querySelectorAll("#view article.it").length > 0 && !document.querySelector(".ak-bekle"), null, { timeout: ms }).then(() => true).catch(() => false);
    const pencere = (re, ms = 20000) => page.waitForFunction(r => document.querySelector("#scrim.open") && new RegExp(r).test(document.querySelector("#sheet").textContent), re, { timeout: ms }).then(() => true).catch(() => false);
    await page.goto(SITE, { waitUntil: "load" }); await page.waitForFunction(() => window.KDB && typeof startOnb === "function", null, { timeout: 20000 }); await page.waitForTimeout(800); await girisYap(page, A);
    await yaz(`users/${A.uid}/notifs/nt1`, { from: B.uid, type: "cm", text: "itirafına yorum yaptı", go: { post: `p_${A.uid}` }, ts: new Date(), read: false });
    const LINK = "https://kulistr.com/?nf=nt1", dokun = l => page.evaluate(l => { const f = window.__dinle.notificationActionPerformed; if (!f) return false; f({ notification: { data: { link: l } } }); return true }, l), yerel = LINK.replace("https://kulistr.com/", SITE.split("?")[0]);
    await page.evaluate(() => localStorage.setItem("t_cap", "1"));
    // a) uygulama kapalıyken: sayfa daha yüklenirken bildirim gelir
    await sifirla(); await page.goto(SITE, { waitUntil: "commit" }); await page.waitForFunction(() => window.__dinle && window.__dinle.notificationActionPerformed, null, { timeout: 20000 });
    await page.evaluate(() => { const b = window.bildirimAc; window.bildirimAc = l => b(l.replace("https://kulistr.com", location.origin)) }); const dk = await dokun(LINK);
    const pa = await pencere("Yorumlar"), ya = await yuk(); kaydet("[bildirim] kapalıyken dokununca ilgili itiraf açılıyor, sayfa ikinci kez yüklenmiyor", dk && pa && ya === 1, JSON.stringify({ dk, pa, ya }));
    kaydet("[bildirim] arkada akış dolu, gri kutu yok", await itirafVar(8000)); await page.screenshot({ path: `${EKRAN}/bildirim-1-acilis.png` });
    // b) uygulama açıkken
    await page.evaluate(() => closeSheet()); await dokun(LINK); kaydet("[bildirim] uygulama açıkken de sayfa yenilenmeden açılıyor", await pencere("Yorumlar") && await yuk() === 1);
    await page.evaluate(() => closeSheet()); await dokun("https://kulistr.com/"); await page.waitForTimeout(700); kaydet("[bildirim] gidecek yeri olmayan bildirim sayfayı yenilemiyor", await yuk() === 1);
    await dokun("https://kotu.example/"); await page.waitForTimeout(500); kaydet("[bildirim] yabancı adrese gidilmiyor", page.url().startsWith(SITE.split("?")[0]) && await yuk() === 1);
    // c) telefondaki veri deposu takılırsa: bekçi kendiliğinden açar, bildirimin gösterdiği yere yine gider
    await sifirla(); await page.evaluate(() => localStorage.setItem("t_donuk", "1")); const t0 = Date.now(); await page.evaluate(l => sessionStorage.setItem("kulis_blink", JSON.stringify({ l, t: Date.now() })), yerel); await page.evaluate(([a, b]) => localStorage.setItem("kulis_bekleyen", JSON.stringify([{ k: "tkl1", cid: "yok_sohbet", t: "bekleyen", re: null, g: null, at: Date.now(), sahip: a }])), [A.uid, B.uid]); await page.goto(SITE, { waitUntil: "commit" }); await icerde(page); const ti = Date.now();
    await page.waitForTimeout(1500); const gri = await page.evaluate(() => !!document.querySelector(".ak-bekle")); await page.screenshot({ path: `${EKRAN}/bildirim-2-takildi.png` });
    // (25 Aralık 2026) depo cevap vermiyorsa 8. saniye beklenmez; önceki açılıştan kalan gönderilmemiş mesaj da kurtarmayı durdurmaz
    const hz = await page.waitForFunction(() => sessionStorage.getItem("t_yuk") === "2", null, { timeout: 20000, polling: 50 }).then(() => Date.now() - ti).catch(() => 99999);
    kaydet("[takılma] depo cevap vermeyince 8 saniye beklenmiyor (gönderilmemiş mesaj varken de)", hz < 6500, hz + " ms");
    const dolu = await itirafVar(), sn = Math.round((Date.now() - t0) / 1000), yc = await yuk(); kaydet("[takılma] depo donunca gri kutular çıkıyor, bekçi kendiliğinden düzeltiyor", gri && dolu && yc === 2, JSON.stringify({ gri, dolu, sn, yc }));
    kaydet("[takılma] düzelince bildirimin gösterdiği itiraf da açılıyor", await pencere("Yorumlar")); await page.screenshot({ path: `${EKRAN}/bildirim-3-duzeldi.png` });
    kaydet("[takılma] takılma cihaza bir kez yazıldı", await page.evaluate(() => { const d = JSON.parse(localStorage.getItem("kulis_depo3") || "{}"); return d.n === 1 && Date.now() - d.t < 12e4 }), await page.evaluate(() => localStorage.getItem("kulis_depo3")));
    await page.evaluate(() => localStorage.removeItem("kulis_bekleyen"));
    // c2) uygulama kapanıp açılınca depo hâlâ takılı: bu telefon artık onu hiç beklemez
    { await page.evaluate(() => { sessionStorage.clear(); sessionStorage.setItem("t_yuk", "0") }); await page.goto(SITE, { waitUntil: "commit" }); await icerde(page); const t = Date.now(), v = await itirafVar(15000), ms = Date.now() - t;
      kaydet("[takılma] aynı gün tekrar açınca hiç takılmıyor, sayfa yenilenmiyor", v && ms < 3000 && await yuk() === 1, JSON.stringify({ v, ms, y: await yuk() })); }
    // c3) ilk takılmanın 7 günü geçti, depo düzelmiş: normale döner ve depoyu yeniden kullanır
    { await page.evaluate(() => { localStorage.removeItem("t_donuk"); localStorage.setItem("kulis_depo3", JSON.stringify({ t: Date.now() - 8 * 864e5, n: 1 })); sessionStorage.clear(); sessionStorage.setItem("t_yuk", "0") }); await page.goto(SITE, { waitUntil: "commit" }); await icerde(page); const v = await itirafVar(15000);
      await page.waitForTimeout(6000); const db = await page.evaluate(async () => (await indexedDB.databases()).some(d => /^firestore/.test(d.name)));
      kaydet("[takılma] 7 gün sonra depo yeniden kullanılıyor, yenileme yok", v && db && await yuk() === 1, JSON.stringify({ v, db })); }
    // c4) depo sağlam, internet yavaş: depo suçlanmaz, telefon işaretlenmez
    { await page.evaluate(() => { localStorage.removeItem("kulis_depo3"); sessionStorage.clear(); sessionStorage.setItem("t_yuk", "0") }); await page.goto(SITE, { waitUntil: "commit" }); await icerde(page); await itirafVar(15000);
      const n0 = await yuk(); await page.evaluate(() => { window._ph = R.postsHam; window._ur = R.usersRaw; R.postsHam = null; R.usersRaw = []; akBekciBasla() }); await page.waitForTimeout(5500);
      kaydet("[takılma] depo sağlamken 3. saniyede yenilemiyor, telefon işaretlenmiyor", await yuk() === n0 && await page.evaluate(() => AKB.depo === true && !localStorage.getItem("kulis_depo3")), JSON.stringify({ n0, y: await yuk() }));
      await page.evaluate(() => { R.postsHam = R.postsHam || window._ph; R.usersRaw = window._ur }); await page.waitForTimeout(1500); await page.evaluate(() => sessionStorage.setItem("kulis_bellek", "1")); await page.goto(SITE, { waitUntil: "commit" }); await icerde(page); await itirafVar(15000); }
    // sohbet açıkken bekçi sayfayı yenilemez (23 Aralık 2026: dayanıklılık testinde sohbetten atıyordu)
    await page.evaluate(() => closeSheet()); const ys = await yuk(); await page.evaluate(() => { window._ph = R.postsHam; window._oi = openIdx; R.postsHam = null; openIdx = 0; akBekciBasla() }); await page.waitForTimeout(23000);
    kaydet("[takılma] sohbet açıkken sayfa yenilenmiyor", await yuk() === ys); await page.evaluate(() => { R.postsHam = window._ph; openIdx = window._oi });
    // d) hiçbir şekilde gelmezse sonsuza kadar gri kalmasın, sonsuz yenilenmesin
    await page.evaluate(() => { localStorage.removeItem("t_donuk"); sessionStorage.setItem("t_yuk", "0"); sessionStorage.removeItem("kulis_akb"); localStorage.removeItem("kulis_depo3"); sessionStorage.setItem("kulis_bellek", "1") });
    await ctx.route(/127\.0\.0\.1:8080.*(Listen|channel)/, r => { }); await page.goto(SITE, { waitUntil: "commit" });
    const dn = await page.waitForFunction(() => /İtiraflar yüklenemedi/.test((document.querySelector("#view") || {}).textContent || ""), null, { timeout: 60000 }).then(() => true).catch(() => false); await page.screenshot({ path: `${EKRAN}/bildirim-4-tekrar-dene.png` });
    const yd = await yuk(); await page.waitForTimeout(12000); kaydet("[takılma] sunucuya hiç ulaşılamazsa 2 denemeden sonra 'Tekrar dene' çıkıyor, durmadan yenilenmiyor", dn && yd === 3 && await yuk() === 3, JSON.stringify({ dn, yd }));
    await ctx.unroute(/127\.0\.0\.1:8080.*(Listen|channel)/); await page.evaluate(() => { const b = document.querySelector("#view .bos-b"); b && b.click() }); kaydet("[takılma] bağlantı gelince 'Tekrar dene' akışı getiriyor", await itirafVar());
    kaydet("[bildirim] sayfa hatası yok", !page._hata.length, page._hata.join(" | ")); await ctx.close();
  }
  // 13) Yavaş telefon (24 Aralık 2026): "Önbelleği temizle ve aç" oturumu siliyordu, üye her seferinde yeniden kod istiyordu (Galaxy A31)
  {
    await hesaplar(9); const { ctx, page } = await yeniBaglam(devices["Galaxy S9+"]);
    await page.goto(SITE, { waitUntil: "load" }); await page.waitForFunction(() => window.KDB && typeof startOnb === "function", null, { timeout: 20000 }); await page.waitForTimeout(800);
    kaydet("[temizle] kodla giriş", await girisYap(page, A));
    await page.evaluate(() => { sessionStorage.setItem("kulis_bekci", "1"); remoteLoading(true) });
    await page.click("#rlTemiz", { timeout: 20000 }); await page.waitForTimeout(3000);
    kaydet("[temizle] 'Önbelleği temizle ve aç' sonrası üye hâlâ içeride, kod istenmiyor", await icerde(page) && await page.evaluate(u => KDB.uid === u, A.uid));
    await page.goto(SITE, { waitUntil: "load" }); kaydet("[temizle] sonraki açılışta da içeride", await icerde(page));
    kaydet("[temizle] sayfa hatası yok", !page._hata.length, page._hata.join(" | ")); await ctx.close();
  }
} catch (e) { kaydet("test akışı yarıda kaldı", false, String(e && e.stack || e).slice(0, 800)); }
await browser.close();
const bas = sonuc.filter(x => x.ok).length;
console.log(`\n${bas}/${sonuc.length} geçti`);
if (sorun.length) { console.log("SORUNLAR:\n" + sorun.join("\n")); process.exit(1); }
