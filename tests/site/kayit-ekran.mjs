// Kayıt ekranı baştan sona, 6 ekran boyutunda (22 Aralık 2026, "siteye kayıt itibariyle başla her şeyi test ederek git").
// Sunucu yerine sahte cevaplar kullanır, hesap açmaz, mail göndermez. Her adımda: ana buton ekranda ve üstü açık mı, sayfa yana kayıyor mu, kapatma işareti görünüyor mu.
// Kullanım: HEDEF_URL=http://127.0.0.1:8765/ node tests/site/kayit-ekran.mjs
import pw from "playwright";
const { chromium, devices } = pw;
const U = process.env.HEDEF_URL || "http://127.0.0.1:8765/";
const br = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
let gecen = 0, kalan = 0; const kaydet = (ad, ok, not = "") => { ok ? gecen++ : kalan++; if (!ok) console.log("❌ " + ad + (not ? " — " + not : "")) };
const list = Array.from({ length: 5 }, (_, i) => ({ id: "p" + i, k: "m" + i, anon: i==2, t: ["Üç yıldır aynı otobüste gördüğüm birine hâlâ selam veremedim.","Annem iyi olduğumu sanıyor, bozmadım.","İşten ayrıldığımı evde kimse bilmiyor","Eski sevgilimin yazdığı mesajı hâlâ silemedim","Kırk yaşındayım ve ilk kez tek başıma sinemaya gittim"][i], cat: "ask", cm: i, r: { bende: 1, saril: 4, yok: 0 }, ts: Date.now() - i * 36e5, a: { n: "kisi" + i, c: "#7CC4FF", s: "koc", g: "Kadın", age: "25-34", av: null } }));
const tel = (w, h) => ({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const S = [["320x568", tel(320, 568), "dark"], ["360x640", tel(360, 640), "light"], ["iPhone 13", devices["iPhone 13"], "light"], ["412x915", tel(412, 915), "dark"], ["tablet", tel(820, 1180), "light"], ["bilgisayar", { viewport: { width: 1280, height: 720 } }, "dark"]];
for (const [ad, o, tema] of S) {
  const ctx = await br.newContext({ ...o, colorScheme: tema, locale: "tr-TR", serviceWorkers: "block" });
  await ctx.route(/misafirAkis/, r => r.fulfill({ contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify({ result: { list } }) }));
  await ctx.route(/gstatic|googleapis|google|facebook|run\.app|misafirOlay/, r => r.abort());
  await ctx.route(/assets\/kulis-db|kulis-db\.js/, r => r.fulfill({ status: 200, contentType: "text/javascript", body: "" }));
  const p = await ctx.newPage(), he = []; p.on("pageerror", e => he.push(String(e.stack || e).replace(/\s+/g, " ").slice(0, 260)));
  const bak = async (adim, basilir) => { await p.waitForTimeout(350);
    const s = await p.evaluate(() => { const ust = e => { if (!e) return null; const r = e.getBoundingClientRect(), u = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return r.top >= 0 && r.bottom <= innerHeight + 1 && r.right <= innerWidth + 1 && (u === e || e.contains(u)) };
      return { kay: Math.max(document.documentElement.scrollWidth, document.querySelector("#onb").scrollWidth) - innerWidth, b: ust(document.querySelector("#obN:not([hidden])")), dis: (document.querySelector("#obN") || {}).disabled, x: document.querySelector("#msfGeri") && document.querySelector("#msfGeri").offsetWidth ? ust(document.querySelector("#msfGeri")) : "yok" } });
    kaydet(`[${ad}] ${adim}: ana buton ekranda, üstü açık`, s.b === true, JSON.stringify(s)); kaydet(`[${ad}] ${adim}: yana kayma yok`, s.kay <= 0, String(s.kay));
    kaydet(`[${ad}] ${adim}: kapatma işareti görünür`, s.x === true || s.x === "yok"); if (basilir !== undefined) kaydet(`[${ad}] ${adim}: buton ${basilir ? "açık" : "kapalı"}`, !s.dis === basilir);
    if (process.env.EKRAN_DIR) await p.screenshot({ path: `${process.env.EKRAN_DIR}/kayit-${ad}-${adim}.png`.replace(/ /g, "_") }) };
  try {
    await p.goto(U, { waitUntil: "load" }); await p.waitForFunction(() => typeof misafirKayit === "function" && [...document.querySelectorAll("button")].some(b => /Ücretsiz katıl/.test(b.innerText)), null, { timeout: 20000 }); await p.waitForTimeout(900);
    await p.evaluate(() => { const bos = () => { const s = Promise.resolve(null), f = () => {}; f.then = s.then.bind(s); f.catch = s.catch.bind(s); f.finally = s.finally.bind(s); return f };
      window.C = []; const g = { uid: null, owners: [], kodGonder: async k => { C.push(["gonder", k]); await new Promise(r => setTimeout(r, 500)); return { ref: "a".repeat(40), hedef: k, sure: 600 } },
        kodIleGir: async (r, k) => { if (k !== "123456") { const e = new Error("yanlis"); e.details = { kalan: 4 }; throw e } g.uid = "u_yeni"; return { yeni: true, user: { uid: "u_yeni", emailVerified: true, email: "ayse@gmail.com", providerData: [] } } },
        girisKoduIleGir: async () => { const e = new Error("gecersiz"); e.code = "functions/not-found"; throw e }, getProfile: async () => null, nickFree: async x => x !== "alinmis", kelimeListe: async () => ({ words: ["kahpe", "porno"], re: "(^|[^a-zçğıöşü0-9])(kahpe|porno|karpuz)" }), logError: (m, w) => { C.push(["hata", String(m), w]) }, createProfile: async (a, b) => { C.push(["profil", a, b]) }, getPrivate: async () => null, myBan: async () => null };
      window.KDB = new Proxy(g, { get: (o, k) => k in o ? o[k] : typeof k === "string" && k !== "then" ? bos : undefined, set: (o, k, v) => (o[k] = v, true) }) });
    await p.locator("button", { hasText: "Ücretsiz katıl" }).first().click(); await p.waitForTimeout(350); if (process.env.EKRAN_DIR) await p.screenshot({ path: `${process.env.EKRAN_DIR}/kayit-${ad}-kapi.png`.replace(/ /g, "_") }); await p.click('#onb [data-prov="eposta"]'); await bak("e-posta", false);
    await p.fill("#kim", "ayse@gmail.con"); await bak("adres önerisi", true); await p.click("#kimOneri"); kaydet(`[${ad}] öneri adresi düzeltiyor`, await p.inputValue("#kim") === "ayse@gmail.com");
    await p.click("#obN"); await p.waitForSelector("#epIn"); await bak("mail kodu", false);
    await p.type("#epIn", "111111", { delay: 5 }); await p.waitForTimeout(300); kaydet(`[${ad}] yanlış kodda kutu boşalıyor`, await p.inputValue("#epIn") === "");
    await p.click("#chg"); await p.waitForTimeout(400); kaydet(`[${ad}] giriş seçenekleri açılıyor`, await p.locator('#onb [data-prov="google"]').isVisible());
    await p.click('#onb [data-kapi="giris"]'); await p.click('#onb [data-prov="kod"]'); await bak("giriş kodu", false); await p.click("#gkMail"); await p.waitForSelector("#epIn"); await bak("mail koduna dönüş", false);
    await p.evaluate(() => { const i = document.querySelector("#epIn"); i.focus(); document.execCommand("insertText", false, "Kulis giriş kodun: 123 456") }); await p.waitForSelector("#soyad", { timeout: 8000 }); await bak("bilgiler", false);
    await p.fill("#ad", "Ayşe"); await p.fill("#soyad", "Yılmaz"); await p.click("#obN"); await p.waitForSelector("#nk"); await bak("takma ad", false);
    await p.fill("#nk", "alinmis"); await p.click("#obN"); await p.waitForTimeout(400); kaydet(`[${ad}] alınmış ad o adımda söyleniyor`, /alınmış/.test(await p.innerText("#nkBilgi")));
    for (const y of ["31", "ali31", "a31b", "69", "ali69", "a69b"]) { await p.fill("#nk", y); kaydet(`[${ad}] adda 31 ve 69 yazılamıyor: ${y}`, await p.evaluate(() => $("#obN").disabled && /31 ya da 69 olamaz/.test($("#nkBilgi").textContent))); }
    await bak("takma ad 31", false);
    // yasaklı kelimeli ad (31 Aralık 2026): sunucu son adımda reddediyordu, kişiye "internetini kontrol et" yazıyordu
    for (const y of ["kahpefelek", "porno.kral", "karpuzcu"]) { await p.fill("#nk", y); kaydet(`[${ad}] yasaklı kelimeli ad yazarken söyleniyor: ${y}`, await p.evaluate(() => $("#obN").disabled && /Bu takma ad kullanılamaz/.test($("#nkBilgi").textContent))); }
    await bak("takma ad yasaklı", false); for (const y of ["sıkılmış", "deniz", "sessizgece"]) { await p.fill("#nk", y); kaydet(`[${ad}] normal ad takılmıyor: ${y}`, await p.evaluate(() => !$("#obN").disabled && !$("#nkBilgi").classList.contains("nk-dolu"))); }
    for (const [y, re] of [["ali1245", "en fazla 3 rakam olabilir"], ["1a2b4c5", "en fazla 3 rakam olabilir"], ["123", "sadece rakamdan"], ["1000", "sadece rakamdan"], ["1.2", "sadece rakamdan"]]) { await p.fill("#nk", y); kaydet(`[${ad}] ${y} alınamıyor, sebebi yazıyor`, await p.evaluate(re => $("#obN").disabled && new RegExp(re).test($("#nkBilgi").textContent), re)); }
    await bak("takma ad rakam", false);
    for (const y of ["ali136", "007bond", "a.1.2"]) { await p.fill("#nk", y); kaydet(`[${ad}] ${y} serbest, uyarı kalkıyor`, await p.evaluate(() => !$("#obN").disabled && !$("#nkBilgi").classList.contains("nk-dolu") && /Herkes seni/.test($("#nkBilgi").textContent))); }
    await p.fill("#nk", "yeniayse"); await p.click("#obN"); await p.waitForSelector("#gun"); await bak("doğum tarihi boş", false);
    // doğum tarihi boş gelir (31 Aralık 2026): hazır tarihe dokunmadan geçenler yanlış burçla üye oluyordu
    const cark = (i, v) => p.evaluate(([i, v]) => { const w = document.getElementById(i); w.scrollTop = [...w.querySelectorAll("button")].findIndex(b => +b.dataset.v === v) * 40 }, [i, v]).then(() => p.waitForTimeout(300));
    const du = () => p.evaluate(() => ({ d: ob.d, m: ob.m, y: ob.y, dis: $("#obN").disabled, ek: $("#obN").textContent === "Devam" ? "" : $("#obN").textContent, yas: !$("#ageWarn").hidden, burc: $("#sb b").textContent, gun: document.querySelectorAll("#gun button").length - 1 })), de = async (ne, f) => { const x = await du(); kaydet(`[${ad}] tarih: ${ne}`, f(x), JSON.stringify(x)) };
    await de("üçü de boş, ne eksik yazıyor", x => !x.d && !x.m && !x.y && x.dis && x.ek === "Günü, ayı ve yılı seç" && !x.yas && x.burc === "Burcun");
    await cark("gun", 31); await de("sadece gün yetmiyor", x => x.d === 31 && x.dis && x.ek === "Ayı ve yılı seç" && x.burc === "Burcun");
    await cark("ay", 4); await de("30 çeken ayda 31 kalmıyor, gün yeniden isteniyor", x => x.m === 4 && !x.d && x.gun === 30 && x.dis && x.ek === "Günü ve yılı seç");
    await cark("gun", 12); await de("gün ve ay seçilince burç çıkıyor, yıl bekleniyor", x => x.dis && x.ek === "Yılı seç" && x.burc === "Koç");
    const bu = await p.evaluate(() => new Date().getFullYear() - 18); await cark("ay", 12); await cark("gun", 31); await cark("yil", bu); const genc = await p.evaluate(() => ageOf(ob.y, ob.m, ob.d) < 18); await de("18 yaş sınırı tarihe göre", x => x.y === bu && x.dis === genc && x.yas === genc && !x.ek);
    await cark("ay", 2); await cark("gun", 29); await cark("yil", 2000); await de("29 Şubat 2000 seçilebiliyor", x => x.d === 29 && x.m === 2 && !x.dis); await cark("yil", 1999); await de("1999'da 29 Şubat yok, gün yeniden isteniyor", x => !x.d && x.gun === 28 && x.dis && x.ek === "Günü seç");
    await cark("gun", 14); await cark("ay", 3); await cark("yil", 1998); await de("tarih tam, Devam açık", x => x.d === 14 && x.m === 3 && x.y === 1998 && !x.dis && !x.ek && x.burc === "Balık"); await cark("yil", 0); await de("yıl geri boşa alınınca Devam kapanıyor", x => !x.y && x.dis && x.ek === "Yılı seç"); await cark("yil", 1998);
    kaydet(`[${ad}] tarih: yıllar yeniden eskiye, ilk yıl 18 yaş`, await p.evaluate(b => { const y = [...document.querySelectorAll("#yil button")].map(x => +x.dataset.v); return y[0] === 0 && y[1] === b && y[y.length - 1] === 1950 }, bu));
    await p.click("#gun button[data-v='15']", { force: true }).catch(() => {}); await p.waitForTimeout(900); await de("güne dokununca seçiliyor", x => x.d === 15 && !x.dis);
    await bak("doğum tarihi", true); await p.click("#obN"); await p.waitForTimeout(200); await p.click("#obB"); await p.waitForTimeout(300); await de("geri dönünce seçilen tarih duruyor", x => x.d === 15 && x.m === 3 && x.y === 1998 && !x.dis); await p.click("#obN"); await bak("cinsiyet", false);
    await p.click('#onb [data-g="Kadın"]'); await p.click("#obN"); await bak("kurallar", false); await p.click("#ck .bx"); await bak("kurallar onaylı", true);
    // son adımda sunucu reddederse (31 Aralık 2026): internet bahanesi yok, ad adımına döner, panele sebebi Türkçe ve adsız düşer. İnternet koparsa kişi yerinde kalır.
    const red = await p.evaluate(async () => { const e0 = KDB.createProfile, f0 = KDB.nickFree, o = {}, bas = async (kod, bos) => { C.splice(0, C.length, ...C.filter(x => x[0] !== "hata")); ERR_SEEN.clear(); errLast = 0; $("#toast").textContent = ""; let n = 0; KDB.nickFree = async () => n++ ? bos : true;
        KDB.createProfile = async () => { throw Object.assign(new Error("ret"), { code: kod }) }; ob.step = 4; drawOnb(); await obKayitYap(); return { adim: ob.step, not: ($("#nkBilgi") || {}).textContent || "", t: $("#toast").textContent, k: C.filter(x => x[0] === "hata"), ad: ob.n, tarih: ob.y } };
      o.belirsiz = await bas("permission-denied", true); o.alinmis = await bas("permission-denied", false); o.ag = await bas("unavailable", true); KDB.createProfile = e0; KDB.nickFree = f0; ob.step = 4; drawOnb(); return o });
    kaydet(`[${ad}] sunucu adı reddedince ad adımına dönüyor, internet demiyor`, red.belirsiz.adim === 1 && /Başka bir ad dene/.test(red.belirsiz.not) && !/nternet/.test(red.belirsiz.t + red.belirsiz.not) && red.belirsiz.tarih === 1998, JSON.stringify(red.belirsiz));
    kaydet(`[${ad}] ad o sırada kapıldıysa öyle söylüyor`, red.alinmis.adim === 1 && /alınmış/.test(red.alinmis.not) && /alınmış/.test((red.alinmis.k[0] || [])[1]), JSON.stringify(red.alinmis));
    kaydet(`[${ad}] internet koparsa kişi son adımda kalıyor, internet yazıyor`, red.ag.adim === 4 && /nternet/.test(red.ag.t), JSON.stringify(red.ag));
    kaydet(`[${ad}] panele sebebi Türkçe ve adsız düşüyor`, [red.belirsiz, red.alinmis, red.ag].every(x => x.k.length === 1 && x.k[0][2] === "kayit" && /^Bir kişi üye olamadı\. Sebep: \S/.test(x.k[0][1]) && !/permission|denied/.test(x.k[0][1]) && !x.k[0][1].includes(x.ad)), JSON.stringify([red.belirsiz.k, red.alinmis.k, red.ag.k]));
    await p.click("#obN");
    await p.waitForSelector("#cfY"); kaydet(`[${ad}] bilgi onay penceresi ekrana sığıyor ya da kayıyor`, await p.evaluate(() => { const b = document.querySelector("#cfY"); b.scrollIntoView({ block: "center" }); const r = b.getBoundingClientRect(); return r.bottom <= innerHeight && r.top >= 0 })); await p.click("#cfY");
    await p.waitForFunction(() => document.querySelector("#onb").hidden && state.me, null, { timeout: 8000 }); kaydet(`[${ad}] kayıt bitti, tek profil açıldı`, await p.evaluate(() => state.me.n === "yeniayse" && C.filter(x => x[0] === "profil").length === 1));
    // profil düzenleme: yeni adda 31 yok, eskiden 31'li adı olan profilini kaydedebilir
    const pd = await p.evaluate(async () => { const bek = ms => new Promise(r => setTimeout(r, ms)), yaz = (s, v) => { const e = $(s); e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })) }, dur = () => ({ kapali: $("#sv").disabled, not: $("#nkErr").style.display !== "none" ? $("#nkErr").textContent : "" });
      const eski = state.me.n, o = {}; closeSheet(); await bek(400); showEditProfile(); await bek(300); yaz("#nkIn", "yeni31"); o.yasak = dur(); yaz("#nkIn", "yeni2024"); o.dort = dur(); yaz("#nkIn", "1234"); o.rakam = dur(); yaz("#nkIn", "ab"); o.kisa = dur(); yaz("#nkIn", "yeniad"); o.serbest = dur(); yaz("#nkIn", eski); sheetGuard = null; closeSheet(); await bek(400);
      state.me.n = "eski31"; showEditProfile(); await bek(300); o.eskiAcilis = dur(); yaz("#bioIn", "merhaba"); o.eski = dur(); yaz("#bioIn", ""); sheetGuard = null; closeSheet(); await bek(400);
      state.me.n = "20042004"; bildirimeGit({ id: "x", type: "duyuru", go: { ad: 1 }, read: true }); await bek(1100); const k = $("#nkIn"), r = k && k.getBoundingClientRect(); o.git = !!k && r.top >= 0 && r.bottom <= innerHeight && state.tab === "ben"; o.rakamAcilis = dur(); yaz("#bioIn", "merhaba"); o.rakamEski = dur(); yaz("#bioIn", ""); sheetGuard = null; closeSheet(); state.me.n = eski; state.tab = "akis"; render(); await bek(400); return o });
    kaydet(`[${ad}] profilde 31'li ada geçilemez, uyarı yazar`, pd.yasak.kapali && /31 ya da 69 olamaz/.test(pd.yasak.not), JSON.stringify(pd));
    kaydet(`[${ad}] profilde kısa ad uyarısı ve normal ad eskisi gibi`, pd.kisa.kapali && /en az 3/.test(pd.kisa.not) && !pd.serbest.kapali && !pd.serbest.not, JSON.stringify(pd));
    kaydet(`[${ad}] eskiden 31'li adı olan profilini kaydeder`, !pd.eskiAcilis.not && !pd.eski.kapali && !pd.eski.not, JSON.stringify(pd));
    kaydet(`[${ad}] profilde 4 rakamlı ve sadece rakam ada geçilemez`, pd.dort.kapali && /en fazla 3 rakam/.test(pd.dort.not) && pd.rakam.kapali && /sadece rakamdan/.test(pd.rakam.not), JSON.stringify(pd));
    kaydet(`[${ad}] ad bildirimine dokununca takma ad kutusu ekranda`, pd.git, JSON.stringify(pd));
    kaydet(`[${ad}] eskiden sadece rakam adı olan profilini kaydeder`, !pd.rakamAcilis.not && !pd.rakamEski.kapali && !pd.rakamEski.not, JSON.stringify(pd));
    // ipucu baloncuğu açıkken pencere gelirse baloncuk çekilmeli
    kaydet(`[${ad}] pencere açılınca ipucu baloncuğu kalkıyor`, await p.evaluate(async () => { closeSheet(); await new Promise(r => setTimeout(r, 400)); const h = document.querySelector("#auBurc") || document.querySelector("#auSira"); if (!IPB_ACIK) ipbGoster({ k: "deneme", t: "a", d: "b" }, h); await new Promise(r => setTimeout(r, 200)); const v = !!document.querySelector(".ipb"); openSheet("<p>x</p>"); await new Promise(r => setTimeout(r, 500)); return v && !document.querySelector(".ipb.acik") }));
  } catch (e) { kaydet(`[${ad}] yarıda kaldı`, false, String(e.message || e).replace(/\s+/g, " ").slice(0, 260)); if (process.env.EKRAN_DIR) await p.screenshot({ path: `${process.env.EKRAN_DIR}/kayit-${ad}-HATA.png`.replace(/ /g, "_") }) }
  kaydet(`[${ad}] sayfa hatası yok`, !he.length, he.slice(0, 2).join(" | ")); await ctx.close();
}
await br.close(); console.log(`${gecen}/${gecen + kalan} kontrol geçti`); process.exit(kalan ? 1 : 0);
