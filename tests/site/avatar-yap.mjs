// Kendin yap avatar (1 Ocak 2027): kısa kod, çizim, seçim ekranı, kadın/erkek ayrımı, kaydetme, geri tuşu, bozuk kod.
// Kullanım: HEDEF_URL=http://localhost:8765/ CHROME=/usr/bin/google-chrome node --import ./perde-yok.mjs avatar-yap.mjs
import pw from "playwright";
import { mkdirSync } from "fs";
const URL = process.env.HEDEF_URL || "https://kulistr.com/beta/", CEKIM = process.env.CEKIM || "", MOTOR = process.env.MOTOR || "chromium";
if (CEKIM) mkdirSync(CEKIM, { recursive: true });
const b = await pw[MOTOR].launch(MOTOR === "chromium" && process.env.CHROME ? { executablePath: process.env.CHROME } : {});
let hata = 0; const de = (ad, ok, n = "") => { console.log((ok ? "✅ " : "❌ ") + ad + (n ? " · " + n : "")); if (!ok) hata++; };
const yerel = r => r.request().url().startsWith("data:") || new globalThis.URL(r.request().url()).origin === new globalThis.URL(URL).origin ? r.continue() : r.abort();
const uye = (p, g, photo) => p.evaluate(([g, photo]) => { state.me = { n: "testci", c: COLORS[1], s: signOf(5, 12), g, age: "25-34", bio: "", b: { d: 12, m: 5, y: 1996 }, ad: "T", soyad: "K", email: "t@o.com", provider: "email", ...(photo ? { photo } : {}) }; save(); const o = document.querySelector("#onb"); if (o) o.hidden = true; render(); showEditProfile() }, [g, photo]);
const ac = async p => { await p.click("#avYapAc"); await p.waitForSelector("#avYap .ay-buyuk svg") };
for (const [w, h, tema] of [[320, 568, "dark"], [393, 852, "light"], [844, 390, "dark"], [820, 1180, "light"], [1280, 860, "dark"]]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, colorScheme: tema, serviceWorkers: "block" }); await c.route("**/*", yerel);
  await c.addInitScript(t => { try { localStorage.setItem("kulis_remote", "0"); localStorage.setItem("kulis_tema", t === "light" ? "acik" : "koyu") } catch (e) {} }, tema);
  const p = await c.newPage(), er = []; p.on("pageerror", e => er.push(String(e))); p.on("console", m => { if (m.type() === "error" && /attribute|svg/i.test(m.text())) er.push(m.text()) }); await p.goto(URL); await p.waitForTimeout(1200);
  if (w === 320) {
    const r = await p.evaluate(async () => {
      const A = AVY, L = { ten: A.TEN, yuz: [0, 1, 2, 3, 4], aci: A.ACI, goz: A.GOZ, bakis: A.BAKIS, kirpik: A.KIRPIK, kas: A.KAS, burun: A.BURUN, agiz: A.AGIZ, dudak: A.DUDAK, sakal: A.SAKAL, biyik: A.BIYIK, kiy: A.KIYAFET, sapka: A.SAPKA, gozluk: A.GOZLUK, kupe: A.KUPE, kolye: A.KOLYE, sahne: A.SAHNE, poz: A.POZ, sac: A.SAC, gozr: A.GOZR, far: A.FARR, dudakr: A.DUDAKR, sacr: A.SACR, ortur: A.KUMAS, kiyr: A.KUMAS, kiyr2: A.KUMAS, sapkar: A.KUMAS, gozlukr: A.METAL, metal: A.METAL, zeminr: A.ZEMINR };
      const kotu = [], uz = []; let n = 0; const ayni = (x, y) => Object.keys(A.TABAN).every(k => JSON.stringify(x[k]) === JSON.stringify(y[k]));
      const dene = async (s, ad, ciz) => { n++; const k = A.kodla(s), g = A.coz(k); if (!g || !ayni(s, g) || !/^y[a-z0-9]{40,90}$/.test(k)) kotu.push("kod " + ad);
        const u = presetURI("preset:" + k); uz.push(u.length); if (/undefined|NaN/.test(u)) kotu.push("bozuk " + ad);
        if (new DOMParser().parseFromString(decodeURIComponent(u.slice(u.indexOf(",") + 1)), "image/svg+xml").querySelector("parsererror")) kotu.push("xml " + ad);
        if (ciz) { const i = new Image(); if (!await new Promise(y => { i.onload = () => y(1); i.onerror = () => y(0); i.src = u })) kotu.push("resim " + ad) } };
      for (const f of [0, 1]) for (const [k, l] of Object.entries(L)) for (let i = 0; i < l.length; i++) await dene({ ...A.TABAN, f, [k]: i }, k + i, true);
      for (const d of Object.keys(A.DETAY)) await dene({ ...A.TABAN, det: [d] }, d, true);
      const rs = x => Math.floor(Math.random() * x), ren = ["ten", "sacr", "gozr", "ortur", "kiyr", "kiyr2", "sapkar", "gozlukr", "metal", "zeminr"];
      for (let i = 0; i < 1500; i++) { const s = { ...A.TABAN, f: i % 2 }; for (const k in L) s[k] = rs(L[k].length); s.det = Object.keys(A.DETAY).filter(() => Math.random() < .3);
        for (const k of ren.slice(1)) if (Math.random() < .2) s[k] = A.yuvar("#" + rs(16777216).toString(16).padStart(6, "0")); await dene(s, "rastgele", i < 60) }
      const k0 = A.kodla(A.TABAN), red = ["", "y1", k0 + "0", k0.slice(0, -1), "y2" + k0.slice(2), k0.slice(0, 3) + "z" + k0.slice(4), k0.slice(0, -3) + "zzz", k0.toUpperCase(), "y1" + "z".repeat(65), null];
      return { n, kotu: [...new Set(kotu)].slice(0, 12), enUzun: Math.max(...uz), ort: Math.round(uz.reduce((a, b) => a + b) / uz.length), redKacan: red.filter(x => A.coz(x)) } });
    de("her parça ve 1500 karışık avatar: kod geri okunuyor, çizim sağlam", !r.kotu.length, JSON.stringify(r));
    // sakal dokusu (karo + maske), takı ve el, resim olarak çizilince de görünüyor mu: iPhone motorunda da koşar (MOTOR=webkit). Küpe kulağa değmeli, kolye boyunda başlamalı.
    const ciz = await p.evaluate(async () => { const A = AVY, E = { ...A.TABAN, f: 0, kirpik: 0, kas: 2, sac: 19, sacr: 0, kiyr: 1, ten: 2 };
      const px = async s => { const i = new Image(); i.src = presetURI("preset:" + A.kodla(s)); await i.decode(); const k = document.createElement("canvas"); k.width = k.height = 400; const x = k.getContext("2d"); x.drawImage(i, 0, 0, 400, 400); return (X, Y, w = 8) => { const d = x.getImageData(X - w / 2, Y - w / 2, w, w).data; let t = 0; for (let j = 0; j < d.length; j += 4) t += d[j] + d[j + 1] + d[j + 2]; return t / (d.length / 4) } };
      const yer = (x, y) => [Math.round(200 + (x - 200) * .95), Math.round(210 + (y - 200) * .95)], bos = await px(E), r = {};
      for (const [ad, s, x, y] of [["dolgun", { sakal: 4 }, 200, 266], ["uzun", { sakal: 5 }, 200, 300], ["keci", { sakal: 6 }, 200, 272], ["top", { sakal: 7 }, 170, 258], ["pala", { biyik: 2 }, 180, 232]]) { const a = await px({ ...E, ...s }); r[ad] = Math.round(bos(...yer(x, y)) - a(...yer(x, y))) }
      const kirli = await px({ ...E, sakal: 2 }); r.kirli = Math.round(bos(...yer(200, 262), 30) - kirli(...yer(200, 262), 30));
      const kp = await px({ ...E, kupe: 1, ten: 9 }), kb = await px({ ...E, ten: 9 }); r.kupe = Math.round(kp(...yer(130, 204), 6) - kb(...yer(130, 204), 6));
      const el = await px({ ...E, poz: 1 }); r.el = Math.round(Math.abs(el(...yer(330, 290), 10) - bos(...yer(330, 290), 10))); return r });
    de("sakal, bıyık, küpe ve el resim olarak da çiziliyor", ["dolgun", "uzun", "keci", "top", "pala"].every(k => ciz[k] > 150) && ciz.kirli > 25 && ciz.kupe > 150 && ciz.el > 60, JSON.stringify(ciz));
    // kıkırdak üyenin solunda (resimde sağ), tragus sağında (resimde sol); eski küpelerin sırası değişmez (kayıtlı kodlar numara tutar). Berk, 2 Ocak 2027
    const pr = await p.evaluate(async () => { const A = AVY, E = { ...A.TABAN, f: 0, kirpik: 0, sac: 19, sacr: 0, ten: 9, metal: 1 };
      const px = async s => { const i = new Image(); i.src = presetURI("preset:" + A.kodla(s)); await i.decode(); const k = document.createElement("canvas"); k.width = k.height = 400; const x = k.getContext("2d"); x.drawImage(i, 0, 0, 400, 400); return (X, Y) => { const d = x.getImageData(Math.round(200 + (X - 200) * .95) - 2, Math.round(210 + (Y - 200) * .95) - 2, 4, 4).data; let t = 0; for (let j = 0; j < d.length; j += 4) t += d[j] + d[j + 1] + d[j + 2]; return t / 16 } };
      const bos = await px(E), r = { sira: A.KUPE.slice(0, 24).map(x => x[0]).join() };
      for (const ad of ["Kıkırdak", "Tragus", "Kıkırdak ve tragus"]) { const a = await px({ ...E, kupe: A.KUPE.findIndex(x => x[0] === ad) }); r[ad] = [[279.3, 186.5], [131.2, 191.5]].map(([x, y]) => a(x, y) - bos(x, y) > 120 ? 1 : 0).join("") } return r });
    de("kıkırdak solda, tragus sağda, eski küpelerin sırası aynı", pr["Kıkırdak"] === "10" && pr["Tragus"] === "01" && pr["Kıkırdak ve tragus"] === "11" && pr.sira === "Yok,İnci,Küçük halka,Büyük halka,Tek taş,Sallantılı,Püskül,Tek kulakta halka,Üçlü piercing,Siyah taş,Kalın halka,Tünel,Zincirli,Çubuk,Çivi,Çiçek,Yıldız,Kelebek,Sallantılı inci,Taşlı halka,Uzun zincir,Kıkırdak,Tragus,Kıkırdak ve tragus", JSON.stringify(pr));
    de("bozuk kodlar okunmuyor", !r.redKacan.length, r.redKacan.join());
    de("adres boyu makul", r.ort < 20000 && r.enUzun < 45000, `ortalama ${r.ort}, en uzun ${r.enUzun}`);
    const g = await p.evaluate(() => { const kod = "preset:" + AVY.kodla({ ...AVY.TABAN, poz: 2 }), boz = "preset:y1" + "z".repeat(65), bas = { n: "yapan", c: COLORS[1], s: signOf(5, 12), g: "Kadın", age: "25-34", bio: "" };
      putUser("yapan1", { ...bas, av: kod }); putUser("yapan2", { ...bas, av: boz });
      const img = t => { const d = document.createElement("div"); d.innerHTML = t; return !!d.querySelector('img[src^="data:image/svg"]') };
      const me = meFrom({ ...bas, av: kod }, null), eski = state.me; state.me = me; const sn = authorSnap().av; state.me = eski;
      return { iyi: img(av("yapan1", 36)), bozuk: !/<img/.test(av("yapan2", 36)) && /harfli/.test(av("yapan2", 36)), me: me.photo === kod, sn: sn === kod, alkis: img(sahneSiraAv({ n: "x", c: bas.c, s: bas.s, av: kod })) } });
    de("akış, kendi kaydı, itiraf özeti ve alkış sırası yeni avatarı gösteriyor, bozuk kod baş harfe düşüyor", Object.values(g).every(Boolean), JSON.stringify(g));
  }
  for (const [g, f] of [["Kadın", 1], ["Erkek", 0]]) {
    await uye(p, g); await p.waitForTimeout(350);
    const kart = await p.evaluate(() => { const e = document.querySelector("#avYapAc"), r = e.getBoundingClientRect(), s = document.querySelector("#secPhoto").getBoundingClientRect(); return { boy: r.height, tas: r.left < s.left - 1 || r.right > s.right + 1, img: e.querySelector("img").complete } });
    de(`${w} ${g}: Kendin yap kartı`, kart.boy >= 60 && !kart.tas, JSON.stringify(kart));
    if (CEKIM && w < 1000) { await p.evaluate(() => document.querySelector("#secPhoto").scrollIntoView()); await p.screenshot({ path: `${CEKIM}/kart-${w}-${f}.png` }) }
    await ac(p);
    const sek = await p.$$eval("#avYap .ay-sekme button", l => l.map(x => x.textContent));
    de(`${w} ${g}: sekmeler`, sek.includes("Sakal") === !f && sek.includes("Poz") && sek.length === (f ? 9 : 10), sek.join());
    for (const ad of sek) {
      await p.click(`#avYap [data-s="${ad}"]`); await p.waitForTimeout(60);
      const o = await p.evaluate(() => { const ic = document.querySelector("#avYap .ay-ic"), R = ic.getBoundingClientRect(), b = [...ic.querySelectorAll("button,label")], alt = document.querySelector("#avYap .ay-alt").getBoundingClientRect();
        return { n: b.length, tas: b.filter(e => { const r = e.getBoundingClientRect(); return r.left < R.left - 1 || r.right > R.right + 1 }).length, kucuk: b.filter(e => { const r = e.getBoundingClientRect(); return r.width < 43 || r.height < 43 }).length, yan: ic.scrollWidth - ic.clientWidth, yer: ic.clientHeight, alt: alt.bottom <= innerHeight + 1, bas: [...ic.querySelectorAll("h3")].map(x => x.textContent), ad: b.map(x => x.textContent) } });
      const yan = { "Göz": !o.bas.includes("Kirpik") === !f && !o.bas.includes("Göz farı") === !f, "Ağız": !o.bas.includes("Ruj") === !f, "Saç": o.ad.includes("Topuz") === !!f && o.ad.includes("Üç numara") === !f && o.ad.includes("Başörtüsü") === !!f, "Kıyafet": o.ad.includes("Askılı") === !!f, "Aksesuar": o.ad.includes("Büyük halka") && o.ad.includes("Fiyonk") === !!f }[ad];
      if (!(o.n && !o.tas && !o.kucuk && o.yan <= 0 && o.yer > 120 && o.alt && yan !== false)) de(`${w} ${g} ${ad}`, false, JSON.stringify({ ...o, ad: undefined, yan2: yan }));
      if (CEKIM && ((w === 393 && f) || (w === 320 && !f) || ["Saç", "Poz"].includes(ad))) await p.screenshot({ path: `${CEKIM}/${w}-${f}-${sek.indexOf(ad)}.png` });
      if (w === 393) { // her seçeneğe bas: çizim her seferinde değişsin ya da seçili kalsın
        const n = await p.locator("#avYap .ay-ic button").count(); for (let i = 0; i < n; i++) { const x = p.locator("#avYap .ay-ic button").nth(i); if (await x.count()) await x.evaluate(e => e.click()); if (i % 6 === 0) await p.waitForTimeout(100) } await p.waitForTimeout(120);
        // son basılan Şal'dır: aksesuarları kapatır (doğru davranış), sonraki sekmeler için açık saça dönülür
        if (ad === "Saç" && f) { const k = await p.evaluate(() => AVY.SAC.findIndex(x => x[0] === "Topuz")); await p.click(`#avYap [data-k="sac"][data-i="${k}"]`); await p.waitForTimeout(150) }
        const ok = await p.evaluate(() => !/undefined|NaN/.test(document.querySelector("#avYap .ay-buyuk").innerHTML)); if (!ok) de(`${g} ${ad}: çizim bozuldu`, false) } }
    de(`${w} ${tema} ${g}: bütün sekmeler gezildi`, true);
    for (let i = 0; i < 25; i++) await p.evaluate(() => document.querySelector('#avYap [data-ay="karistir"]').click());
    // vazgeç sorar; Esc soruyu kapatır; yeniden vazgeç ve çık: taslak değişmez
    await p.click('#avYap [data-ay="vazgec"]'); const s1 = await p.isVisible("#avYap .ay-sor"); await p.keyboard.press("Escape"); const s2 = await p.isVisible("#avYap .ay-sor"), dur = await p.isVisible("#avYap");
    await p.evaluate(() => ustKapat("geri")); const s3 = await p.isVisible("#avYap .ay-sor"); await p.click('#avYap [data-ay="cik"]');
    const s4 = await p.evaluate(() => ({ kapandi: !document.querySelector("#avYap"), pencere: !!document.querySelector("#scrim.open #secPhoto"), kaydet: document.querySelector("#sv").disabled }));
    de(`${w} ${g}: Vazgeç sorar, Esc ve geri tuşu alttaki pencereyi kapatmaz`, s1 && !s2 && dur && s3 && s4.kapandi && s4.pencere && s4.kaydet, JSON.stringify({ s1, s2, dur, s3, ...s4 }));
    await ac(p); await p.evaluate(() => ustKapat("geri")); de(`${w} ${g}: dokunmadan geri hemen kapanır`, await p.evaluate(() => !document.querySelector("#avYap") && !!document.querySelector("#scrim.open")));
    // seç, kullan, kaydet, yeniden aç
    await ac(p); await p.click('#avYap [data-s="Poz"]'); await p.click('#avYap [data-k="poz"][data-i="2"]'); await p.click('#avYap [data-s="Arka plan"]');
    await p.evaluate(() => { const i = document.querySelector('#avYap input[data-k="zeminr"]'); i.value = "#123456"; i.dispatchEvent(new Event("input", { bubbles: true })); i.dispatchEvent(new Event("change", { bubbles: true })) });
    const ekran = await p.evaluate(() => document.querySelector("#avYap .ay-buyuk svg").innerHTML.replace(/a[a-z0-9]+_/g, "")); await p.click('#avYap [data-ay="tamam"]'); await p.waitForTimeout(200);
    const d1 = await p.evaluate(() => ({ kaydet: !document.querySelector("#sv").disabled, kart: document.querySelector("#avYapAc b").textContent, on: document.querySelector(".ed-av img").src.length })); await p.click("#sv"); await p.waitForTimeout(300);
    const d2 = await p.evaluate(ekran => { const f = state.me.photo, k = AVY.coz((f || "").slice(7)), y = JSON.parse(localStorage.getItem("itiraf_me") || "{}").photo; const d = document.createElement("div"); d.innerHTML = `<svg>${k ? AVY.ciz(k) : ""}</svg>`; return { poz: k && k.poz, renk: k && typeof k.zeminr === "string", f: k && k.f, ayni: y === f, cizim: d.firstChild.innerHTML === ekran } }, ekran);
    de(`${w} ${g}: kullan, kaydet, kayıt ekrandakiyle aynı`, d1.kaydet && d1.kart === "Avatarını değiştir" && d1.on > 500 && d2.poz === 2 && d2.renk && d2.f === f && d2.ayni && d2.cizim, JSON.stringify({ ...d1, ...d2 }));
    await p.evaluate(() => showEditProfile("photo")); await p.waitForTimeout(250); await ac(p); await p.click('#avYap [data-s="Poz"]');
    de(`${w} ${g}: yeniden açınca kaldığı yerden`, await p.getAttribute('#avYap [data-k="poz"][data-i="2"]', "aria-pressed") === "true"); await p.evaluate(() => ustKapat("geri"));
    // hazır avatara geri dönebiliyor
    await p.click(`#secPhoto [data-av="preset:${f ? "k" : "e"}3"]`); await p.click("#sv"); await p.waitForTimeout(200); de(`${w} ${g}: hazır avatara dönülüyor`, await p.evaluate(k => state.me.photo === "preset:" + k + "3", f ? "k" : "e"));
  }
  if (w === 393) { await uye(p, "Belirtmeyen"); await p.waitForTimeout(300); await ac(p); const v = await p.$$eval("#avYap [data-tip]", l => l.length); await p.click('#avYap [data-tip="0"]'); de("cinsiyetini belirtmeyen ikisini de seçebiliyor", v === 2 && await p.locator('#avYap [data-s="Sakal"]').count() === 1); await p.click('#avYap [data-ay="tamam"]') }
  de(`${w}px: sayfa hatası yok`, !er.length, er.slice(0, 3).join(" | ")); await c.close();
}
await b.close(); console.log(hata ? `${hata} sorun` : "Temiz"); process.exit(hata ? 1 : 0);
