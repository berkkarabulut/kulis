// E-posta kodu ile giriş / üyelik ve "Giriş kodum var" testi. Firebase emülatörlerinde (auth, firestore, functions) ve
// sitenin derlenmiş kopyasında gerçek tarayıcıyla çalışır; canlı veriye dokunmaz, mail göndermez (emülatörde kod _test/sonKod'a yazılır).
// Kullanım (CI): firebase emulators:exec --only auth,firestore,functions --project kulis-1647d "node tests/site/kod-giris.mjs"
import pw from "playwright";
import fs from "fs";
const { chromium, devices } = pw;
const SITE = (process.env.SITE || "http://localhost:8765/") + "?emu";
const P = "kulis-1647d", AUTH = "http://127.0.0.1:9099", FS = "http://127.0.0.1:8080";
const OWNER = { Authorization: "Bearer owner", "Content-Type": "application/json" };
const EKRAN = process.env.EKRAN_DIR || "kod-ekran";
fs.mkdirSync(EKRAN, { recursive: true });

const sonuc = [], sorun = [];
const kaydet = (ad, ok, not = "") => { sonuc.push({ ad, ok }); console.log((ok ? "✅ " : "❌ ") + ad + (not ? " — " + not : "")); if (!ok) sorun.push(ad + ": " + not); };
const val = v => v === null ? { nullValue: null } : v instanceof Date ? { timestampValue: v.toISOString() } : typeof v === "boolean" ? { booleanValue: v }
  : typeof v === "number" ? (Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v }) : typeof v === "string" ? { stringValue: v }
  : { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, val(x)])) } };
async function yaz(yol, veri) {
  const r = await fetch(`${FS}/v1/projects/${P}/databases/(default)/documents/${yol}`, { method: "PATCH", headers: OWNER, body: JSON.stringify({ fields: val(veri).mapValue.fields }) });
  if (!r.ok) throw new Error(yol + " yazılamadı: " + r.status + " " + await r.text());
}
async function sonKod() {
  for (let i = 0; i < 20; i++) {
    const r = await fetch(`${FS}/v1/projects/${P}/databases/(default)/documents/_test/sonKod`, { headers: OWNER });
    if (r.ok) { const f = (await r.json()).fields; return { email: f.email.stringValue, kod: f.kod.stringValue, nick: f.nick && f.nick.stringValue }; }
    await new Promise(r => setTimeout(r, 300));
  }
  throw new Error("kod bulunamadı");
}
const kodSil = () => fetch(`${FS}/v1/projects/${P}/databases/(default)/documents/_test/sonKod`, { method: "DELETE", headers: OWNER });
async function authKullanici(email) {
  const r = await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${P}/accounts:lookup`, { method: "POST", headers: OWNER, body: JSON.stringify({ email: [email] }) });
  const j = await r.json(); return (j.users || [])[0] || null;
}

// Google ile önceden üye olmuş biri (aynı Gmail ile kodla girebilmeli, aynı hesaba)
const GUID = "googleUye00000000000000000001";
{
  const r = await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${P}/accounts`, { method: "POST", headers: OWNER, body: JSON.stringify({ localId: GUID, email: "eskiuye@gmail.com", emailVerified: true, displayName: "Eski Üye" }) });
  if (!r.ok) throw new Error("hesap açılamadı: " + await r.text());
  await yaz("users/" + GUID, { n: "eskiuye", c: "#FF8A65", s: "yengec", g: "Kadın", age: "25-29", bio: "", createdAt: new Date(), lastSeen: new Date() });
  await yaz(`users/${GUID}/private/info`, { ad: "Eski", soyad: "Üye", email: "eskiuye@gmail.com", b: { d: 1, m: 7, y: 1998 }, provider: "google" });
  // eski üye güncel yasal metinleri onaylamış sayılır (yoksa "Sözleşmelerimizi güncelledik" ekranı çıkar)
  const YASAL = JSON.parse(fs.readFileSync(new URL("../../build/yasal-metinler.json", import.meta.url), "utf8")).surum;
  await yaz(`users/${GUID}/private/onay_${YASAL}`, { surum: YASAL, ts: new Date(), yol: "kayit" });
  await yaz("nicks/eskiuye", { uid: GUID });
}

const browser = await chromium.launch();
async function sayfa(ayar) {
  const ctx = await browser.newContext({ ...(ayar || devices["iPhone 13"]), locale: "tr-TR", serviceWorkers: "block" });
  await ctx.addInitScript(() => { try { localStorage.setItem("arcana_consent", "no"); } catch (e) {} });
  const page = await ctx.newPage();
  page._hata = [];
  page.on("pageerror", e => page._hata.push(String(e).slice(0, 300)));
  await page.goto(SITE, { waitUntil: "load" });
  await page.waitForFunction(() => window.KDB && typeof startOnb === "function", null, { timeout: 20000 });
  await page.waitForTimeout(1500);
  return { ctx, page };
}
const toast = page => page.evaluate(() => document.querySelector("#toast").textContent);
const tasma = page => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
const girisAc = (page, kapi = "kaydol") => page.evaluate(k => { document.querySelectorAll("#msfDuvar,.cf-scrim").forEach(x => x.remove()); ob.kapi = k; ob.provider = null; ob.kodRef = null; ob.step = 0; startOnb(); }, kapi);
async function kodIste(page, kim) {
  if (!kim.includes("@") && await page.evaluate(() => ob.kapi !== "giris")) await page.click('#onb [data-kapi="giris"]'); // takma ad sadece giriş kapısında
  await page.click('#onb [data-prov="eposta"]');
  await page.fill("#kim", kim);
  await page.click("#obN");
  await page.waitForSelector("#epIn", { timeout: 15000 });
}
const yazKod = async (page, kod) => { await page.fill("#epIn", ""); await page.type("#epIn", kod, { delay: 30 }); };
const icerde = page => page.waitForFunction(() => window.KDB && KDB.uid && state.me && $("#onb").hidden, null, { timeout: 25000 }).then(() => true).catch(() => false);

try {
  // 1) Giriş ekranı: 3 seçenek + kodun nereden alınacağı bilgisi, her ekran boyutunda taşma yok
  const BOY = [["kucuk-320", { viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true }], ["iphone", devices["iPhone 13"]], ["android", devices["Pixel 7"]], ["tablet", { viewport: { width: 820, height: 1180 } }], ["bilgisayar", { viewport: { width: 1366, height: 800 } }]];
  for (const [ad, ayar] of BOY) {
    const { ctx, page } = await sayfa(ayar);
    await girisAc(page);
    await page.waitForTimeout(400);
    const k = await page.evaluate(() => {
      const t = [...document.querySelectorAll("#onb button")].filter(b => b.offsetParent).map(b => b.innerText.trim());
      return { eposta: t.includes("E-posta ile kaydol"), google: t.includes("Google ile kaydol"), giris: t.includes("Giriş yap"), kod: t.some(x => /kodla gir/.test(x)), apple: t.some(x => /Apple/.test(x)) };
    });
    kaydet(`[${ad}] kaydol ekranında Google, E-posta, Giriş yap var; kod linki ve Apple yok`, k.eposta && k.google && k.giris && !k.kod && !k.apple, JSON.stringify(k));
    await page.click('#onb [data-kapi="giris"]');
    const g = await page.evaluate(() => [...document.querySelectorAll("#onb button")].filter(b => b.offsetParent).map(b => b.innerText.trim()));
    kaydet(`[${ad}] giriş ekranında Google, E-posta, kodla gir ve Kaydol var`, ["Google ile giriş yap", "E-posta ile giriş yap", "Başka telefonumdan aldığım kodla gir", "Kaydol"].every(x => g.includes(x)), JSON.stringify(g));
    await page.screenshot({ path: `${EKRAN}/1b-giris-kapisi-${ad}.png`, fullPage: true });
    await page.click('#onb [data-kapi="kaydol"]');
    const genis = await page.evaluate(() => [...document.querySelectorAll("#onb *")].filter(e => e.getBoundingClientRect().right > innerWidth + 1 && e.offsetParent && !e.closest(".wq-row"))
      .slice(0, 4).map(e => `${e.tagName.toLowerCase()}.${String(e.className).slice(0, 30)}#${e.id} sağ=${Math.round(e.getBoundingClientRect().right)} gen=${Math.round(e.getBoundingClientRect().width)} "${(e.innerText || "").slice(0, 30)}"`).join(" ; "));
    kaydet(`[${ad}] giriş ekranında yatay taşma yok`, !genis, String(await tasma(page)) + " " + genis);
    await page.screenshot({ path: `${EKRAN}/1-giris-${ad}.png`, fullPage: true });
    await page.click('#onb [data-prov="eposta"]');
    kaydet(`[${ad}] e-posta ekranı açılıyor, Kod gönder başta kapalı`, await page.evaluate(() => !!$("#kim") && $("#obN").disabled));
    await page.fill("#kim", "a b");
    kaydet(`[${ad}] geçersiz yazıda Kod gönder kapalı`, await page.evaluate(() => $("#obN").disabled));
    const ek = await page.evaluate(() => ({ etiket: document.querySelector('#onb label[for="kim"]').innerText.trim(), tur: $("#kim").type, }));
    kaydet(`[${ad}] kaydolurken ekran sadece e-posta soruyor`, ek.etiket === "E-posta adresin" && ek.tur === "email", JSON.stringify(ek));
    await page.fill("#kim", "gecekusu");
    const uy = await page.evaluate(() => ({ dis: $("#obN").disabled, gor: !$("#kimUyari").hidden, m: $("#kimUyari").textContent }));
    kaydet(`[${ad}] e-posta yerine takma ad yazınca Kod gönder kapalı ve uyarı çıkıyor`, uy.dis && uy.gor && /E-posta adresini tam yaz/.test(uy.m) && /Giriş yap/.test(uy.m), JSON.stringify(uy));
    await page.screenshot({ path: `${EKRAN}/2b-takma-uyari-${ad}.png`, fullPage: true });
    await page.fill("#kim", "deneme@gmail.com");
    kaydet(`[${ad}] geçerli e-postada uyarı kayboluyor, Kod gönder açılıyor`, await page.evaluate(() => !$("#obN").disabled && $("#kimUyari").hidden));
    await page.fill("#kim", "gecekusu"); await page.click("#kimGir");
    const tm = await page.evaluate(() => ({ etiket: document.querySelector('#onb label[for="kim"]').innerText.trim(), ad: $("#kim").value === "gecekusu", dis: $("#obN").disabled }));
    kaydet(`[${ad}] uyarıdaki Giriş yap'a basınca giriş ekranı açılıyor, yazdığı ad duruyor`, tm.etiket === "E-postan ya da takma adın" && tm.ad && !tm.dis, JSON.stringify(tm));
    await page.fill("#kim", "gecekusu");
    kaydet(`[${ad}] takma ad ekranında takma adla Kod gönder açılıyor`, await page.evaluate(() => !$("#obN").disabled));
    await page.screenshot({ path: `${EKRAN}/2c-takma-ekran-${ad}.png`, fullPage: true });
    const genis2 = await page.evaluate(() => [...document.querySelectorAll("#onb *")].filter(e => e.getBoundingClientRect().right > innerWidth + 1 && e.offsetParent).length);
    kaydet(`[${ad}] takma ad ekranında yatay taşma yok`, !genis2, String(genis2));
    await page.click("#obB"); await page.click('#onb [data-kapi="kaydol"]'); await page.click('#onb [data-prov="eposta"]');
    kaydet(`[${ad}] kaydol ekranına dönülebiliyor`, await page.evaluate(() => document.querySelector('#onb label[for="kim"]').innerText.trim() === "E-posta adresin"));
    await page.screenshot({ path: `${EKRAN}/2-eposta-${ad}.png`, fullPage: true });
    kaydet(`[${ad}] sayfa hatası yok`, !page._hata.length, page._hata.join(" | "));
    await ctx.close();
  }

  // 2) Yeni üye: e-posta yaz → kod → yanlış kod → doğru kod → bilgiler → takma ad → içeride
  {
    const { ctx, page } = await sayfa();
    await girisAc(page);
    await kodSil();
    await kodIste(page, "Yeni.Uye@Test.kulis");
    const k = await sonKod();
    kaydet("Kod maili doğru adrese (küçük harfle) üretildi", k.email === "yeni.uye@test.kulis", k.email);
    kaydet("Kod ekranında hedef adres tam yazıyor", await page.evaluate(() => /yeni\.uye@test\.kulis/.test($("#onb").innerText)));
    kaydet("Kod ekranında süre sayacı (10 dk) var", await page.evaluate(() => /Kod (9|10):\d\d dakika daha geçerli/.test($("#kodSure").textContent)), await page.evaluate(() => $("#kodSure").textContent));
    kaydet("Tekrar gönder başta kapalı (60 sn)", await page.evaluate(() => $("#kodYeni").disabled && /Tekrar gönder \(\d+\)/.test($("#kodYeni").textContent)));
    kaydet("Spam/Gereksiz klasörü uyarısı var", await page.evaluate(() => /Spam|Gereksiz/.test($("#onb").innerText)));
    await page.screenshot({ path: `${EKRAN}/3-kod-ekrani.png`, fullPage: true });
    const yanlis = k.kod === "111111" ? "222222" : "111111";
    await yazKod(page, yanlis);
    await page.waitForFunction(() => /yanlış/.test(document.querySelector("#toast").textContent), null, { timeout: 15000 }).catch(() => {});
    kaydet("Yanlış kodda '4 deneme hakkın kaldı' yazıyor", /4 deneme hakkın kaldı/.test(await toast(page)), await toast(page));
    kaydet("Yanlış koddan sonra kutu boşalıyor, ekranda kalıyor", await page.evaluate(() => !!$("#epIn") && $("#epIn").value === ""));
    await yazKod(page, k.kod);
    await page.waitForSelector("#ad", { timeout: 25000 });
    const b = await page.evaluate(() => ({ ro: $("#email").readOnly, mail: $("#email").value, dogru: /E-postan doğrulandı/.test($("#onb").innerText), zaten: !!$("#girisGec"), cta: $("#obN").textContent, kapali: $("#obN").disabled }));
    kaydet("Yeni üye bilgi ekranına geçti: e-posta dolu ve kilitli, 'doğrulandı' yazıyor, ad soyad boşken Devam kapalı", b.ro && b.mail === "yeni.uye@test.kulis" && b.dogru && !b.zaten && b.cta === "Devam" && b.kapali, JSON.stringify(b));
    const au = await authKullanici("yeni.uye@test.kulis");
    kaydet("Firebase'de e-postası doğrulanmış hesap açıldı", !!au && au.emailVerified === true, JSON.stringify(au && { e: au.email, v: au.emailVerified }));
    await page.screenshot({ path: `${EKRAN}/4-bilgiler.png`, fullPage: true });
    const ad = async (ad, fn) => { try { await fn(); await page.waitForTimeout(300); } catch (e) {
      const d = await page.evaluate(() => ({ adim: ob.step, prov: ob.provider, metin: $("#onb").innerText.slice(0, 200), dugme: $("#obN") && { dis: $("#obN").disabled, t: $("#obN").textContent }, ust: (() => { const b = $("#obN"); if (!b) return ""; const r = b.getBoundingClientRect(); const e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return e ? e.tagName + "." + e.className + "#" + e.id : "yok" })() }));
      throw new Error(`${ad} adımında takıldı: ${JSON.stringify(d)} ${String(e.message).slice(0, 200)}`) } };
    await ad("bilgiler", async () => { await page.fill("#ad", "Yeni"); await page.fill("#soyad", "Üye"); await page.click("#obN"); });
    await ad("takma ad", async () => { 
      await page.fill("#nk", "eskiuye"); await page.click("#obN"); await page.waitForTimeout(2500);
      kaydet("Alınmış takma ad hemen o adımda söyleniyor, kayıt ilerlemiyor", await page.evaluate(() => ob.step === 1 && /alınmış/.test($("#nkBilgi").textContent)));
      await page.fill("#nk", "yeni/ uy@e");
      kaydet("Takma ada boşluk, / ve @ yazılamıyor, uyarı kayboluyor", await page.evaluate(() => $("#nk").value === "yeniuye" && !/alınmış/.test($("#nkBilgi").textContent)));
      await page.click("#obN"); await page.waitForFunction(() => ob.step === 2, null, { timeout: 8000 }); });
    await ad("doğum tarihi", async () => {
      kaydet("Doğum tarihi boş geliyor, seçilmeden Devam kapalı", await page.evaluate(() => !ob.d && !ob.m && !ob.y && $("#obN").disabled));
      await (async (p, g = 14, a = 3, y = 1998) => { for (const [i, v] of [["ay", a], ["yil", y], ["gun", g]]) { await p.evaluate(([i, v]) => { const w = document.getElementById(i), n = [...w.querySelectorAll("button")].findIndex(b => +b.dataset.v === v); w.scrollTop = n * 40 }, [i, v]); await p.waitForTimeout(260) } })(page);
      kaydet("Doğum adımında saat ve il sorulmuyor, sadece tarihle ilerlenebiliyor", await page.evaluate(() => !$("#dgIl") && !$("#dgSaat") && !$("#obN").disabled));
      await page.click("#obN"); });
    await ad("cinsiyet", async () => { await page.click('[data-g="Erkek"]'); await page.selectOption("#shIl", "Ankara"); await page.click("#obN"); });
    await ad("kurallar", async () => { await page.click("#ck .bx"); await page.click("#obN"); });
    await ad("onay", () => page.click("#cfY"));
    kaydet("Yeni üye kaydı tamamlayıp içeri girdi", await icerde(page));
    { const dg = await page.evaluate(() => KDB.dogumOku().catch(e => ({ hata: String(e && e.code) })));
      kaydet("Doğum saati/ili girilmedi, hesapta boş (Astroloğa sorarken istenecek)", !dg || !dg.il, JSON.stringify(dg));
      const pv = await page.evaluate(() => KDB.getPrivate().catch(e => ({ hata: String(e && e.code) })));
      kaydet("Kayıt tamamlandı, gizli bilgide ad, soyad ve e-posta var", !!pv && pv.email === "yeni.uye@test.kulis" && pv.ad === "Yeni" && pv.soyad === "Üye", JSON.stringify(pv && { e: pv.email, ad: pv.ad, s: pv.soyad })); }
    kaydet("Yeni üye akışında sayfa hatası yok", !page._hata.length, page._hata.join(" | "));
    await page.evaluate(() => KDB.signOut());
    await ctx.close();
  }

  // 3) Takma adla giriş: kod hesabın mailine gider, ekranda mail yarım görünür, mailde takma ad yazar
  {
    const { ctx, page } = await sayfa(devices["Pixel 7"]);
    await girisAc(page);
    await kodSil();
    await kodIste(page, "YeniUye");
    const k = await sonKod();
    kaydet("Takma adla istenince kod hesabın kendi mailine gitti", k.email === "yeni.uye@test.kulis", k.email);
    kaydet("Kod mailinde takma ad yazıyor", k.nick === "yeniuye", k.nick);
    const metin = await page.evaluate(() => $("#onb").innerText);
    kaydet("Ekranda mail yarım gösteriliyor (y•••@t•••.kulis), tam mail görünmüyor", /y•••@t•••\.kulis/.test(metin) && !/yeni\.uye@/.test(metin), metin.slice(0, 160));
    await page.screenshot({ path: `${EKRAN}/5-takma-ad.png`, fullPage: true });
    await yazKod(page, k.kod);
    kaydet("Takma adla kayıtlı hesaba direkt girdi (kayıt ekranı yok)", await icerde(page));
    kaydet("Aynı hesap (takma ad yeniuye)", await page.evaluate(() => state.me && state.me.n === "yeniuye"));
    await page.evaluate(() => KDB.signOut());
    await ctx.close();
  }

  // 4) Google ile üye olmuş kişi aynı Gmail'i yazınca kodla aynı hesaba girer
  {
    const { ctx, page } = await sayfa();
    await girisAc(page);
    await kodSil();
    await kodIste(page, "eskiuye@gmail.com");
    const k = await sonKod();
    await yazKod(page, k.kod);
    kaydet("Google üyesi aynı Gmail'le kodla girdi", await icerde(page));
    kaydet("Google üyesinin aynı hesabı açıldı (uid aynı)", await page.evaluate(u => KDB.uid === u, GUID));
    // 5) Giriş kodum var: bu cihazdan 1 dakikalık kod al
    await page.evaluate(() => girisKoduGoster());
    await page.waitForSelector(".gk-kod", { timeout: 15000 });
    const cihazKod = (await page.evaluate(() => document.querySelector(".gk-kod").textContent)).replace(/\D/g, "");
    const sure = await page.evaluate(() => $("#gkSure").textContent);
    const icerik = await page.evaluate(() => document.querySelector("#scrim").innerText);
    kaydet("Ayarlar'daki giriş kodu 1 dakika geçerli gösteriliyor", /^(1:00|0:5\d) sonra geçersiz olur$/.test(sure) && /1 dakika içinde/.test(icerik) && /asla istemez/.test(icerik), sure);
    await page.screenshot({ path: `${EKRAN}/6-ayarlar-giris-kodu.png`, fullPage: true });
    const ikinci = await sayfa(devices["iPhone 13"]);
    await girisAc(ikinci.page, "giris");
    await ikinci.page.click('#onb [data-prov="kod"]');
    kaydet("Giriş kodum var ekranında Profilim → Ayarlar bilgisi var", await ikinci.page.evaluate(() => /Profilim → Ayarlar → Başka cihazda giriş kodu/.test($("#onb").innerText) && /1 dakika/.test($("#onb").innerText)));
    await ikinci.page.screenshot({ path: `${EKRAN}/7-giris-kodum-var.png`, fullPage: true });
    // ekranda "123 456" diye duran kod kopyalanıp yapıştırılırsa son rakam düşmemeli (22 Aralık 2026)
    await ikinci.page.evaluate(k => { const i = $("#gkIn"); i.focus(); document.execCommand("insertText", false, k.slice(0, 3) + " " + k.slice(3)) }, cihazKod);
    kaydet("İkinci cihaz giriş koduyla aynı hesaba girdi", await icerde(ikinci.page) && await ikinci.page.evaluate(u => KDB.uid === u, GUID));
    await ikinci.ctx.close();
    // süresi dolan cihaz kodu
    await page.evaluate(() => closeSheet());
    await page.evaluate(() => girisKoduGoster());
    await page.waitForSelector(".gk-kod");
    const eskiKod = (await page.evaluate(() => document.querySelector(".gk-kod").textContent)).replace(/\D/g, "");
    await page.waitForTimeout(62000);
    kaydet("1 dakika sonra 'süresi doldu' ve 'Yeni kod al' görünüyor", await page.evaluate(() => /süresi doldu/.test($("#gkSure").textContent) && !$("#gkYeni").hidden));
    const ucuncu = await sayfa();
    await girisAc(ucuncu.page, "giris");
    await ucuncu.page.click('#onb [data-prov="kod"]');
    await ucuncu.page.type("#gkIn", eskiKod, { delay: 30 });
    await ucuncu.page.waitForTimeout(3000);
    kaydet("Süresi dolan giriş koduyla girilemiyor", await ucuncu.page.evaluate(() => !KDB.uid && /süresi dolmuş/.test(document.querySelector("#toast").textContent)), await toast(ucuncu.page));
    kaydet("Yanlış koddan sonra kutu boşalıyor, kişi yeniden yazabiliyor", await ucuncu.page.evaluate(() => $("#gkIn").value === "" && $("#obN").disabled));
    await ucuncu.ctx.close();
    await ctx.close();
  }

  // 5b) Maile gelen kodu "Giriş kodum var" kutusuna yazan da içeri girer (22 Aralık 2026: uygulamada sık yapılan yanlış)
  {
    const { ctx, page } = await sayfa(devices["Pixel 5"]);
    await girisAc(page); await kodSil();
    await page.click('#onb [data-prov="eposta"]');
    await page.fill("#kim", "karistiran@test.con");
    await page.fill("#kim", "karistiran@gmial.com");
    kaydet("Yazım hatasında doğru adres öneriliyor", await page.evaluate(() => !$("#kimUyari").hidden && /karistiran@gmail\.com/.test($("#kimUyari").textContent) && !$("#obN").disabled));
    await page.screenshot({ path: `${EKRAN}/7b-adres-onerisi.png`, fullPage: true });
    await page.click("#kimOneri");
    kaydet("Öneriye dokununca adres düzeliyor, uyarı gidiyor", await page.evaluate(() => $("#kim").value === "karistiran@gmail.com" && $("#kimUyari").hidden && !$("#obN").disabled));
    await page.click("#obN"); await page.waitForSelector("#epIn", { timeout: 15000 });
    const k = await sonKod();
    kaydet("Kod düzeltilen adrese gitti", k && k.email === "karistiran@gmail.com", JSON.stringify(k));
    await page.click("#chg"); await page.click('#onb [data-kapi="giris"]'); await page.click('#onb [data-prov="kod"]');
    await page.type("#gkIn", k.kod === "111111" ? "222222" : "111111", { delay: 20 }); await page.waitForTimeout(3500);
    kaydet("Yanlış kod yazınca girmiyor", await page.evaluate(() => !KDB.uid && !!$("#gkIn")), await toast(page));
    await page.type("#gkIn", k.kod, { delay: 20 });
    await page.waitForSelector("#kpKay", { timeout: 15000 }).catch(() => {});
    kaydet("Giriş kapısından gelen ama üyeliği olmayana 'üyelik yok' deniyor", await page.evaluate(() => /üyelik yok/.test($("#onb").innerText)));
    await page.screenshot({ path: `${EKRAN}/7c-uyelik-yok.png`, fullPage: true }); await page.click("#kpKay").catch(() => {});
    kaydet("Mail kodunu 'kodla gir' kutusuna yazan kayda geçiyor", await page.waitForFunction(() => KDB.uid && $("#soyad"), null, { timeout: 15000 }).then(() => true).catch(() => false), await toast(page));
    await ctx.close();
  }

  // 6) 5 yanlış denemede kod yanar, olmayan takma ad, geri tuşu
  {
    const { ctx, page } = await sayfa();
    await girisAc(page, "giris");
    await page.click('#onb [data-prov="eposta"]');
    await page.fill("#kim", "boylebiriyok");
    await page.click("#obN");
    await page.waitForFunction(() => /bulamadık/.test(document.querySelector("#toast").textContent), null, { timeout: 15000 }).catch(() => {});
    const bh = await page.evaluate(() => ({ t: document.querySelector("#toast").textContent, etiket: document.querySelector('#onb label[for="kim"]').innerText.trim(), kalan: $("#kim").value, kapi: ob.kapi }));
    kaydet("Olmayan takma adda 'bulamadık' çıkıyor, yazdığı duruyor, giriş ekranında kalıyor", /bulamadık/.test(bh.t) && /e-postanı yaz/.test(bh.t) && bh.etiket === "E-postan ya da takma adın" && bh.kalan === "boylebiriyok" && bh.kapi === "giris", JSON.stringify(bh));
    await page.screenshot({ path: `${EKRAN}/9-takma-bulunamadi.png`, fullPage: true });
    await page.fill("#kim", "deneme5@test.kulis");
    kaydet("Ardından e-posta yazınca Kod gönder açılıyor", await page.evaluate(() => !$("#obN").disabled));
    await page.fill("#kim", "");
    await page.click("#obB");
    await kodSil();
    await kodIste(page, "deneme5@test.kulis");
    const k = await sonKod();
    const yanlis = k.kod === "333333" ? "444444" : "333333";
    for (let i = 0; i < 5; i++) { await yazKod(page, yanlis); await page.waitForTimeout(1800); }
    kaydet("5 yanlışta kod iptal, yeni kod istemek için e-posta ekranına dönüldü", /iptal edildi/.test(await toast(page)) && await page.evaluate(() => !!$("#kim") && $("#kim").value === "deneme5@test.kulis"), await toast(page));
    await page.click("#obN");
    await page.waitForSelector("#epIn");
    await yazKod(page, k.kod);
    await page.waitForTimeout(2500);
    kaydet("Yanan eski kod artık işe yaramıyor", await page.evaluate(() => !KDB.uid));
    await page.click("#obB");
    kaydet("Kod ekranında Geri, e-posta ekranına dönüyor", await page.evaluate(() => !!$("#kim")));
    await page.click("#obB");
    kaydet("E-posta ekranında Geri, giriş seçeneklerine dönüyor", await page.evaluate(() => !!document.querySelector('#onb [data-prov="google"]')));
    kaydet("Hata senaryolarında sayfa hatası yok", !page._hata.length, page._hata.join(" | "));
    await ctx.close();
  }

  // 7) Misafir penceresinden e-posta koduna geçiş
  {
    const { ctx, page } = await sayfa();
    await page.evaluate(() => { if (typeof misafirDuvar === "function") { MSF.on = true; misafirDuvar("tepki"); } });
    await page.waitForTimeout(400);
    const var1 = await page.evaluate(() => !!document.querySelector('#msfDuvar [data-msf="kayit"]') && !document.querySelector("#msfDuvar .msf-giris"));
    kaydet("Misafir penceresinde 'E-posta ile devam et' var", var1);
    await page.screenshot({ path: `${EKRAN}/8-misafir-pencere.png`, fullPage: true });
    if (var1) { await page.click('#msfDuvar [data-msf="kayit"]'); kaydet("Misafir penceresinden e-posta kod ekranı açılıyor", await page.evaluate(() => ob.provider === "eposta" && !!$("#kim"))); }
    await ctx.close();
  }

  // 8) Banlı kişi (27 Aralık 2026): süreli banda kod gider, doğru kodu yazınca tarih ve sebep çıkar; kodu bilmeyen hiçbir şey öğrenemez
  {
    const BU = "banliUye000000000000000000001", mail = "banliuye@test.kulis", bitis = new Date(Date.now() + 3 * 864e5);
    const r = await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${P}/accounts`, { method: "POST", headers: OWNER, body: JSON.stringify({ localId: BU, email: mail, emailVerified: true }) });
    if (!r.ok) throw new Error("banlı hesap açılamadı: " + await r.text());
    await yaz("users/" + BU, { n: "banliuye", c: "#FF8A65", s: "yengec", g: "Erkek", age: "25-29", bio: "", createdAt: new Date(), lastSeen: new Date() });
    await yaz("bans/" + BU, { by: "gizliBanlayan", reason: "Spam / reklam", aciklama: "Sürekli link atıyor", sure: "3g", until: bitis, ts: new Date() });
    const { ctx, page } = await sayfa();
    await page.evaluate(() => { document.querySelectorAll("#msfDuvar,.cf-scrim").forEach(x => x.remove()); ob.provider = null; ob.kodRef = null; ob.step = 0; startOnb(); });
    await kodSil();
    await page.click('#onb [data-prov="eposta"]'); await page.fill("#kim", mail); await page.click("#obN");
    kaydet("Süreli banlıya kod gidiyor", await page.waitForSelector("#epIn", { timeout: 15000 }).then(() => true).catch(() => false), await toast(page));
    const k = await sonKod();
    await yazKod(page, k.kod === "111111" ? "222222" : "111111"); await page.waitForTimeout(1800);
    kaydet("Yanlış kodda ban bilgisi görünmüyor", await page.evaluate(() => !document.querySelector("#banOk")));
    await yazKod(page, k.kod);
    await page.waitForSelector("#banOk", { timeout: 15000 }).catch(() => {});
    const t = await page.evaluate(() => { const e = document.querySelector("#banOk"); return e ? e.closest(".cf").innerText : ""; });
    const gun = bitis.toLocaleString("tr-TR", { day: "numeric", month: "long", timeZone: await page.evaluate(() => Intl.DateTimeFormat().resolvedOptions().timeZone) });
    kaydet("Doğru kodda bitiş tarihi ve sebep çıkıyor, içeri girmiyor", /Hesabınız kapatıldı/.test(t) && t.includes(gun) && t.includes("Spam / reklam") && t.includes("Sürekli link atıyor") && await page.evaluate(() => !KDB.uid), t);
    await page.screenshot({ path: `${EKRAN}/10-banli-kod.png` });
    const cevap = await fetch("http://127.0.0.1:5001/kulis-1647d/europe-west1/epostaKoduGonder", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ data: { kim: mail } }) }).then(x => x.text());
    kaydet("Kod isterken ban sebebi sızmıyor", !/Spam|link at|gizliBanlayan/.test(cevap), cevap.slice(0, 200));
    await yaz("bans/" + BU, { by: "gizliBanlayan", reason: "Spam / reklam", aciklama: "Sürekli link atıyor", sure: "sinirsiz", until: null, ts: new Date() });
    const kalici = await fetch("http://127.0.0.1:5001/kulis-1647d/europe-west1/epostaKoduGonder", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ data: { kim: mail } }) }).then(x => x.text());
    kaydet("Süresiz banlıya kod gitmiyor", /PERMISSION_DENIED/.test(kalici) && !/Spam/.test(kalici), kalici.slice(0, 200));
    await ctx.close();
  }

  // 9) Banlanan başka maille dönemez (27 Aralık 2026): aynı cihazdan yeni kayıt durur, pencere çıkar; başka cihaz etkilenmez; sunucu cevap vermezse kayıt sürer
  {
    const { createHash } = await import("node:crypto");
    const basla = async (page, mail) => {
      await page.evaluate(() => { document.querySelectorAll("#msfDuvar,.cf-scrim").forEach(x => x.remove()); ob.provider = null; ob.kodRef = null; ob.step = 0; ob.kapi = "kaydol"; startOnb(); ob.kapi = "kaydol"; });
      await kodSil(); await page.click('#onb [data-prov="eposta"]'); await page.fill("#kim", mail); await page.click("#obN");
      await page.waitForSelector("#epIn", { timeout: 15000 }); await yazKod(page, (await sonKod()).kod);
    };
    const { ctx, page } = await sayfa();
    await page.evaluate(() => localStorage.setItem("kulis_no", "ab".repeat(16)));
    await yaz("banIz/banliBaskasi0000000001", { eposta: "x", kisi: null, cihaz: {}, until: null, sil: new Date(Date.now() + 864e5) });
    await fetch(`${FS}/v1/projects/${P}/databases/(default)/documents/banIz/banliBaskasi0000000001?updateMask.fieldPaths=cihaz`, { method: "PATCH", headers: OWNER, body: JSON.stringify({ fields: { cihaz: { arrayValue: { values: [{ stringValue: createHash("sha256").update("kulis-iz:c:" + "ab".repeat(16)).digest("hex") }] } } } }) });
    await basla(page, "yenimaille@test.kulis");
    await page.waitForSelector("#banOk", { timeout: 15000 }).catch(() => {});
    const t = await page.evaluate(() => { const e = document.querySelector("#banOk"); return e ? e.closest(".cf").innerText : ""; });
    kaydet("Banlı cihazdan yeni kayıt duruyor, sebebi yazıyor", /Yeni hesap açamazsın/.test(t) && /cihazda/.test(t) && await page.evaluate(() => !KDB.uid), t);
    await page.screenshot({ path: `${EKRAN}/11-yeni-hesap-yok.png` });
    kaydet("Duran kaydın giriş hesabı da silindi", !(await authKullanici("yenimaille@test.kulis")));
    await page.click("#banOk"); await page.waitForTimeout(1500);
    kaydet("Tamam deyince site açılıyor, sayfa hatası yok", await page.evaluate(() => !document.querySelector("#banOk")) && !page._hata.length, page._hata.join(" | "));
    await ctx.close();
    const b = await sayfa();
    await basla(b.page, "masumkisi@test.kulis"); await b.page.waitForTimeout(4000);
    kaydet("Başka cihazdaki yeni kişi kayda devam ediyor", await b.page.evaluate(() => !document.querySelector("#banOk") && !!KDB.uid && !$("#onb").hidden));
    await b.page.route("**/kayitKontrol", r => r.abort());
    kaydet("Sunucu cevap vermezse kayıt durmuyor", await b.page.evaluate(() => yeniHesapKontrol()) === true && await b.page.evaluate(() => !document.querySelector("#banOk") && !!KDB.uid));
    await b.ctx.close();
  }
} catch (e) {
  kaydet("Test beklenmedik şekilde durdu", false, String(e && e.stack || e).slice(0, 800));
}
await browser.close();
console.log(`\n${sonuc.filter(x => x.ok).length}/${sonuc.length} kontrol geçti`);
if (sorun.length) { console.log("SORUNLAR:\n" + sorun.join("\n")); process.exit(1); }
