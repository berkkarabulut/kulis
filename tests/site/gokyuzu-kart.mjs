// Gökyüzü butonu, 3 saniyelik kart çevirme ve kart paylaşma (23 Aralık 2026).
// Gerçek güvenlik kuralları ve sunucu işlevleriyle emülatörde; canlı veriye dokunmaz.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,database,functions --project kulis-1647d "node tests/site/gokyuzu-kart.mjs"
import pw from "playwright";
import fs from "node:fs";
const { chromium } = pw, SITE = process.env.SITE || "http://localhost:8765/", EKRAN = process.env.EKRAN_DIR || "gk-ekran"; fs.mkdirSync(EKRAN, { recursive: true });
const P = "kulis-1647d", AUTH = "http://127.0.0.1:9099", FS = "http://127.0.0.1:8080", OWNER = { Authorization: "Bearer owner", "Content-Type": "application/json" };
const val = v => v === null ? { nullValue: null } : v instanceof Date ? { timestampValue: v.toISOString() } : typeof v === "boolean" ? { booleanValue: v } : typeof v === "number" ? (Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v }) : typeof v === "string" ? { stringValue: v } : Array.isArray(v) ? { arrayValue: { values: v.map(val) } } : { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, val(x)])) } };
const yol = y => `${FS}/v1/projects/${P}/databases/(default)/documents/${y}`;
const yaz = async (y, d) => { const r = await fetch(yol(y), { method: "PATCH", headers: OWNER, body: JSON.stringify({ fields: val(d).mapValue.fields }) }); if (!r.ok) throw new Error(y + " " + await r.text()) };
const oku = async y => { const r = await fetch(yol(y), { headers: OWNER }); return r.ok ? (await r.json()).fields || {} : null };
const sil = y => fetch(yol(y), { method: "DELETE", headers: OWNER });
const b64 = o => Buffer.from(JSON.stringify(o)).toString("base64url");
const anahtar = uid => { const t = Math.floor(Date.now() / 1000); return b64({ alg: "none", typ: "JWT" }) + "." + b64({ iss: "bot@kulis.test", sub: "bot@kulis.test", aud: "https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit", iat: t, exp: t + 3600, uid }) + "." };
const A = { uid: "gkAyse00000000000000000000001", n: "gk_ayse", g: "Kadın", s: "yengec", c: "#FF8A65" }, B = { uid: "gkMert00000000000000000000002", n: "gk_mert", g: "Erkek", s: "akrep", c: "#7CC4FF" };
const once = dk => new Date(Date.now() - dk * 60e3), YASAL = JSON.parse(fs.readFileSync(new URL("../../build/yasal-metinler.json", import.meta.url), "utf8")).surum;
await yaz("config/genel", { acilis: true });
for (const b of [A, B]) {
  const r = await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${P}/accounts`, { method: "POST", headers: OWNER, body: JSON.stringify({ localId: b.uid, email: b.n + "@bot.kulis.test", emailVerified: true, displayName: b.n }) }); if (!r.ok) throw new Error(await r.text());
  await yaz("users/" + b.uid, { n: b.n, c: b.c, s: b.s, g: b.g, age: "25-29", bio: "test", createdAt: once(60 * 24 * 9), lastSeen: new Date() });
  await yaz(`users/${b.uid}/private/info`, { ad: "Bot", soyad: b.n, email: b.n + "@bot.kulis.test", b: { d: 1, m: 7, y: 1998 }, provider: "google" });
  await yaz(`users/${b.uid}/private/onay_${YASAL}`, { surum: YASAL, ts: new Date(), yol: "kayit" }); await yaz("nicks/" + b.n, { uid: b.uid });
  await yaz(`users/${b.uid}/anon/onceki`, { ts: once(9999) });// itirafı var: yoksa Mesajlar kilitli (h14-mesaj-kilidi.js)
}
for (const [i, b, t] of [[0, B, "Eski sevgilimin çalma listesini hâlâ takip ediyorum."], [1, A, "Annemlere iş gezisi dedim, tek başıma Mardin'e gittim."]]) await yaz("posts/gkp" + i, { uid: b.uid, t, cat: "kimse", r: { bende: 1, saril: 0, yok: 0 }, cm: 0, ts: once(60 + i * 9), a: { n: b.n, c: b.c, s: b.s, g: b.g, age: "25-29", av: null } });
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), sonuc = [];
const kaydet = (ad, ok, not = "") => { sonuc.push(!!ok); console.log(`${ok ? "✅" : "❌"} ${ad}${not !== "" && !ok ? " — " + String(not).slice(0, 900) : ""}`) };
const bekle = async (p, f, ms = 10000, a) => { try { await p.waitForFunction(f, a, { timeout: ms, polling: 100 }); return true } catch (e) { return false } };
const tel = (w, h = 780) => ({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36" }), pc = { viewport: { width: 1440, height: 900 } };
async function ac(b, cihaz, tema = "koyu", ek = {}) {
  const ctx = await browser.newContext({ ...cihaz, ...ek, locale: "tr-TR", serviceWorkers: "block" });
  await ctx.addInitScript(t => { try { localStorage.setItem("kulis_cerez", "0"); localStorage.setItem("arcana_consent", "no"); localStorage.setItem("kulis_tema", t) } catch (e) {} }, tema);
  const p = await ctx.newPage(); p._hata = []; p.on("pageerror", e => p._hata.push(String(e.stack || e).slice(0, 300)));
  await p.goto(SITE + "?emu=1"); await p.waitForFunction(() => window.KDB && window.__emuGiris, null, { timeout: 20000 });
  await p.evaluate(async t => { const c = await window.__emuGiris(t); await remoteAfterAuth(c.user, "google") }, anahtar(b.uid));
  await p.waitForFunction(() => state.me && allPosts().length > 0, null, { timeout: 25000 }); await p.waitForTimeout(1500); await temiz(p); return { ctx, p };
}
const temiz = p => p.evaluate(() => { try { closeSheet() } catch (e) {} document.querySelectorAll("#ckb,.cf-scrim,.ynk,#dsKarsila,.gip,.ipb,.uyg-ac").forEach(x => x.remove()) });
const foto = (p, ad) => p.screenshot({ path: `${EKRAN}/${ad}.png` }).catch(() => {});
const akis = p => p.evaluate(() => { closeSheet(); state.tab = "akis"; state.cat = "hepsi"; state.sort = "yeni"; render(); scrollTo(0, 0) });
// butonun üstünü kapatan ne var: yoksa "", varsa kim olduğu ve ilk yazısı
const ustunde = (p, sel) => p.evaluate(q => { const b = document.querySelector(q); if (!b) return "buton yok"; const r = b.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (e && b.contains(e)) return ""; let k = e; while (k && k.parentElement && k.parentElement !== document.body) k = k.parentElement;
  const o = document.querySelector("#sheet"); return JSON.stringify({ eleman: e && (e.id || e.className || e.tagName), kok: k && (k.id || k.className), scrim: document.querySelector("#scrim").className, yazi: (o ? o.innerText : "").replace(/\s+/g, " ").slice(0, 160), y: Math.round(r.top) }) }, sel);
const adim = async (ad, f) => { try { await f() } catch (e) { kaydet(ad + ": yarıda kaldı", false, String(e.message).replace(/\s+/g, " ").slice(0, 900)) } };

await adim("Buton", async () => {
  for (const [ad, c, tema] of [["320", tel(320), "koyu"], ["344", tel(344), "koyu"], ["360", tel(360), "acik"], ["375", tel(375), "koyu"], ["390", tel(390), "acik"], ["430", tel(430), "koyu"], ["tablet", tel(820, 1180), "koyu"], ["pc", pc, "koyu"], ["pc-dar", { viewport: { width: 1000, height: 760 } }, "acik"]]) {
    const { ctx, p } = await ac(A, c, tema); await akis(p); await p.waitForTimeout(400);
    const d = await p.evaluate(() => { const o = [], b = document.querySelector("#akGok"), u = document.querySelector("#auBurc"); if (!b || !u) return "buton yok";
      const S = Object.keys(Z), s0 = state.me.s; for (const s of S) for (const a of [0, gkGun()]) { state.me.s = s; LSset("kulis_gk_acik", a); akisUstKur(); document.querySelectorAll("#akGok b,#akGok small,#auBurc b,#auBurc small").forEach(e => { if (e.offsetParent !== null && e.scrollWidth > e.clientWidth) o.push(e.textContent) }) }
      state.me.s = s0; LSset("kulis_gk_acik", 0); akisUstKur(); const r = b.getBoundingClientRect(), q = u.getBoundingClientRect(); const ust = r.left < q.right - 1 && r.right > q.left + 1 && r.top < q.bottom - 1 && r.bottom > q.top + 1;
      return JSON.stringify({ kesik: [...new Set(o)], tasma: document.documentElement.scrollWidth - innerWidth, ust, dar: r.width < 60 || r.right > innerWidth || r.height < 40 }) });
    kaydet(`${ad}: buton burcun yanında, yazı kesilmiyor, taşma yok`, d === JSON.stringify({ kesik: [], tasma: 0, ust: false, dar: false }), d);
    const g = await p.evaluate(() => { const o = [], v = document.createElement("div"); document.querySelector("#view").append(v); for (let kk = 0; kk < DESTE_N * SOZ_N; kk++) { const i = kk % DESTE_N + 100 * Math.floor(kk / DESTE_N); v.innerHTML = kartGorsel(i); const kg = v.firstChild.getBoundingClientRect(); v.querySelectorAll(".kg-m *,.kt-on *").forEach(e => { const r = e.getBoundingClientRect(); if (r.right > kg.right || r.left < kg.left || r.bottom > kg.bottom) o.push(kartAl(i)[0] + i) }) } v.remove(); return [...new Set(o)].join() });
    kaydet(`${ad}: 78 kartın dört sözüyle görseli kutuya sığıyor`, g === "", g);
    const u = await p.evaluate(async () => { const o = [], es = LS("kulis_gk_uc", { g: 0, n: 0 }); LSset("kulis_gk_uc", { g: gkGun(), n: 3 }); showGokyuzu(); await new Promise(r => setTimeout(r, 700)); const S = document.querySelector("#sheet"), K = document.querySelector("#gkUc").getBoundingClientRect(), x = document.createElement("canvas").getContext("2d"), B = [...document.querySelectorAll("#gkUc .gk-uc-k")];
      Array.from({ length: DESTE_N * SOZ_N }, (_, x) => kartAl(x % DESTE_N + 100 * Math.floor(x / DESTE_N))).forEach(k => { B.forEach((b, i) => { b.querySelector(".gk-uc-s").textContent = gkUcSoz(k, i) }); const Q = B.map(b => b.querySelector(".gk-uc-s").getBoundingClientRect()), N = document.querySelector("#gkUc .gk-not").getBoundingClientRect(), U = document.querySelector("#gkUc").getBoundingClientRect();
        B.forEach((b, i) => { const e = b.querySelector(".gk-uc-s"), q = Q[i]; x.font = getComputedStyle(e).font; const uzun = Math.max(...e.textContent.split(" ").map(w => x.measureText(w).width));
          if (uzun > q.width + .5 || q.left < K.left || q.right > K.right || q.bottom > N.top + 1 || N.bottom > U.bottom || (i && q.left < Q[i - 1].right - .5) || (i !== 1 && /ugün/.test(e.textContent))) o.push(k[0] + k.kod + "/" + i) }) });
      if (S.scrollWidth > S.clientWidth) o.push("pencere"); closeSheet(); LSset("kulis_gk_uc", es); return o.join() });
    kaydet(`${ad}: üç kartın açıklaması sığıyor, taşmıyor (78 kart, 312 söz)`, u === "", u); await p.waitForTimeout(300); await foto(p, "akis-" + ad); kaydet(`${ad}: sayfa hatası yok`, !p._hata.length, p._hata.join(" | ")); await ctx.close();
  } });

await adim("Çevirme", async () => {
  const { ctx, p } = await ac(A, tel(390, 844)); await akis(p); await p.click("#akGok"); await p.waitForSelector("#gkKart");
  kaydet("Gökyüzü butonu paneli açıyor, kart kapalı", await p.evaluate(() => !document.querySelector("#gkKart .kt").classList.contains("don") && !document.querySelector(".gk-acik")));
  const t0 = Date.now(); await p.click("#gkKart"); await p.waitForTimeout(1500); await foto(p, "kart-donerken");
  kaydet("1,5 saniyede hâlâ dönüyor, yorum açılmadı", await p.evaluate(() => document.querySelector("#gkKart .kt").classList.contains("acil") && !document.querySelector(".gk-acik")));
  await p.click("#gkKart"); await p.waitForSelector(".gk-acik", { timeout: 6000 }); const sure = Date.now() - t0;
  kaydet("Yorum yaklaşık 3 saniyede açılıyor", sure > 2800 && sure < 4600, sure); await p.waitForTimeout(600); await foto(p, "kart-acik");
  kaydet("Açık yüz görünüyor, ad ve söz yazıyor", await p.evaluate(() => { const k = gkKart(0), b = document.querySelector("#gkKart"); return b.textContent.includes(k[0]) && b.textContent.includes(k[2]) && getComputedStyle(b.querySelector(".kt-ic")).transform.startsWith("matrix3d(-1") }));
  kaydet("Yorum geldi: gönül, iş, soru dolu", await bekle(p, () => { const l = [...document.querySelectorAll("#gkYorum li")]; return l.length === 3 && l.every(x => x.textContent.split("·")[1].trim().length > 4) }, 8000));
  await p.click('[data-uc="2"]'); kaydet("Sırası gelmeyen kart açılmıyor", await p.evaluate(() => !document.querySelector('[data-uc="2"] .kt').classList.contains("don")));
  const t1 = Date.now(); for (const i of [0, 1, 2]) { await p.click(`[data-uc="${i}"]`); await p.waitForTimeout(120) } await p.waitForTimeout(700); await foto(p, "uc-kart-donerken");
  kaydet("Dün, Bugün, Yarın art arda basılınca üçü de açılıyor", await bekle(p, () => /Üç kartın da açık/.test(document.querySelector("#gkUc").textContent), 6000)); const s1 = Date.now() - t1; kaydet("Üye 9 saniye beklemiyor", s1 < 6500, s1); kaydet("Üç kartın da altında açıklaması var", await p.evaluate(() => [...document.querySelectorAll("#gkUc .gk-uc-k")].every((b, i) => { const e = b.querySelector(".gk-uc-s"); return e && e.textContent === gkUcSoz(gkKart(i + 1), i) && e.scrollWidth <= e.clientWidth + 1 }))); await foto(p, "uc-kart-acik");
  await p.evaluate(() => { closeSheet() }); await p.waitForTimeout(400); kaydet("Akış'taki butonun yazısı değişti", await p.evaluate(() => /Kart ve ay/.test(document.querySelector("#akGok").textContent)));
  const engel = await ustunde(p, "#akGok"); if (engel) { console.log("ENGEL:", engel); await foto(p, "engel"); await temiz(p); await p.waitForTimeout(600); kaydet("Butonun üstü kapanınca pencere kapatılıp devam edilebiliyor", (await ustunde(p, "#akGok")) === "", await ustunde(p, "#akGok")) }
  await p.click("#akGok"); await p.waitForTimeout(500); kaydet("Tekrar girince kartlar açık duruyor", await p.evaluate(() => document.querySelectorAll(".kt.don").length === 4 && !!document.querySelector(".gk-acik")));
  await p.evaluate(() => { LSset("kulis_gk_acik", 0); LSset("kulis_gk_uc", { g: 0, n: 0 }); closeSheet(); showGokyuzu() }); await p.waitForTimeout(500); await p.click("#gkKart"); await p.waitForTimeout(500); await p.evaluate(() => { closeSheet() }); await p.evaluate(() => { closeSheet(); showConfess() }); await p.waitForTimeout(3300);
  kaydet("Dönerken pencere kapanıp başkası açılınca bozulmuyor", !p._hata.length && await p.evaluate(() => !document.querySelector(".gk-acik")), p._hata.join(" | ")); await ctx.close();
  const h = await ac(A, tel(390, 844), "koyu", { reducedMotion: "reduce" }); await h.p.evaluate(() => showGokyuzu()); await h.p.waitForTimeout(400); await h.p.click("#gkKart"); kaydet("Hareketi azaltan telefonda beklemeden açılıyor", await bekle(h.p, () => !!document.querySelector(".gk-acik"), 900)); await h.ctx.close();
});

let pid;
await adim("Paylaşma", async () => {
  const a = await ac(A, tel(390, 844)), b = await ac(B, pc), p = a.p; const ac2 = async i => { await temiz(p); await p.evaluate(n => kartPaylas(n), i); await p.waitForSelector("#kgGo", { timeout: 4000 }); await p.waitForTimeout(500) };
  await ac2(18); await foto(p, "paylas"); await p.fill("#kgIn", "Numaram 0532 111 22 33 beni ara"); await p.click("#kgGo"); kaydet("Telefon numarası paylaşılmıyor", /paylaşılamaz/.test(await p.textContent("#kgWarn")));
  await p.fill("#kgIn", ""); await p.click("#kgGo"); kaydet("Yazısız kart paylaşıldı", await bekle(p, () => /Kartın akışta/.test(document.querySelector("#toast").textContent)), await p.evaluate(() => (document.querySelector("#kgWarn") || {}).textContent));
  await bekle(p, () => (state.myPosts || []).some(x => x.kart === 18)); pid = await p.evaluate(() => state.myPosts.find(x => x.kart === 18).id); const d = await oku("posts/" + pid);
  kaydet("Sunucuda kart numarası ve yedek metin var", d && d.kart.integerValue === "18" && /^Bugünkü kartım: Ay\. /.test(d.t.stringValue) && d.uid.stringValue === A.uid, JSON.stringify(d));
  await temiz(p); await akis(p); await p.waitForTimeout(500); await foto(p, "akista-kart"); kaydet("Akışta görsel var, yedek metin tekrar yazmıyor", await p.evaluate(() => !!document.querySelector("#view .kg") && !document.querySelector("#view .kg-yazi") && !/(Günün|Bugünkü) kartım: Ay/.test(document.querySelector("#view").textContent)));
  await temiz(p); await p.evaluate(() => kartPaylas(3)); await p.waitForTimeout(300); kaydet("15 dakika kuralı kartta da işliyor", /15 dakikada bir/.test(await p.textContent("#toast")));
  kaydet("Karşı taraf bilgisayarda kartı görüyor", await bekle(b.p, id => { state.tab = "akis"; state.sort = "yeni"; if (!document.querySelector(`.kg-sar[data-open="${id}"]`)) render(); return !!document.querySelector(`.kg-sar[data-open="${id}"]`) }, 12000, pid)); await foto(b.p, "akista-kart-pc");
  await temiz(b.p); await b.p.click(`.kg-sar[data-open="${pid}"]`); await b.p.waitForSelector("#cmIn"); await b.p.waitForTimeout(600); kaydet("Karta basınca itiraf açılıyor, görsel içeride de var", await b.p.evaluate(() => !!document.querySelector("#sheet .kg"))); await foto(b.p, "detay-pc");
  await temiz(p); await p.evaluate(id => itirafDuzenle(id), pid); await p.waitForSelector("#edIn"); kaydet("Düzenlemede yedek metin görünmüyor", (await p.inputValue("#edIn")) === ""); await p.fill("#edIn", "İyi ki."); await p.click("#edGo"); await bekle(p, () => /düzenlendi/.test(document.querySelector("#toast").textContent));
  kaydet("Karta sonradan kısa yazı eklenebiliyor", (await oku("posts/" + pid)).t.stringValue === "İyi ki."); await akis(p); await p.waitForTimeout(400); kaydet("Yazı görselin üstünde", await p.evaluate(() => { const y = document.querySelector("#view .kg-yazi"); return y && y.textContent === "İyi ki." && y.getBoundingClientRect().bottom <= document.querySelector("#view .kg").getBoundingClientRect().top + 1 }));
  await p.evaluate(id => itirafDuzenle(id), pid); await p.waitForSelector("#edIn"); await p.fill("#edIn", ""); await p.click("#edGo"); await p.waitForTimeout(1200); kaydet("Yazı silinince kart yazısız kalıyor", /^Bugünkü kartım: Ay\./.test((await oku("posts/" + pid)).t.stringValue));
  // 24 Aralık: kart hiçbir ekranda "… kartım: Ay." diye düz yazı çıkmıyor
  const duz = (q, ad) => q.evaluate(() => /kartım:/.test(document.body.innerText)).then(v => kaydet(ad + ": kart düz yazı çıkmıyor", !v));
  await temiz(p); await p.evaluate(() => pfHepsi()); await p.waitForTimeout(600); kaydet("İtiraflarım'da küçük kart var", await p.evaluate(() => !!document.querySelector("#sheet .kg-kucuk"))); await duz(p, "İtiraflarım"); await foto(p, "itiraflarim");
  await temiz(b.p); await b.p.evaluate(u => showProfile(u), A.uid); await b.p.waitForTimeout(1800); await duz(b.p, "Başkasının profili"); kaydet("Başkasının profilinde küçük kart var", await b.p.evaluate(() => !!document.querySelector(".kg-kucuk"))); await foto(b.p, "baskasinin-profili");
  await temiz(b.p); await b.p.evaluate(() => { state.tab = "kesfet"; sw.mode = "eslesme"; render() }); const havuz = await bekle(b.p, id => swipePool().some(x => x.id === id), 15000, pid);
  const ek = await b.p.evaluate(id => { const c = swipePool().find(x => x.id === id); if (!c) return "havuzda yok: " + JSON.stringify(swipePool().map(x => [x.id, x.u])) + " mapped:" + (R.mapped || []).some(x => x.id === id) + " hedef:" + swTarget() + " yas:" + (window.yasUygunMu ? yasUygunMu(R.mapped.find(x => x.id === id).uid) : "-"); const d = document.createElement("div"); d.innerHTML = swCard(c); return d.querySelector(".kg") && !/kartım:/.test(d.textContent) ? "" : "kartta görsel yok: " + JSON.stringify(c) }, pid);
  kaydet("Eşleş'te kart görsel", havuz && ek === "", ek); await duz(b.p, "Eşleş"); await foto(b.p, "esles");
  // yeni deste: takım kartı ve ikinci söz de gerçek kurallardan geçiyor
  await sil(`users/${A.uid}/meta/rl`); await p.evaluate(() => { state.myPosts.forEach(x => x.ts = Date.now() - 36e5) }); await ac2(361); await foto(p, "paylas-takim"); await p.click("#kgGo");
  const yeni = await bekle(p, () => (state.myPosts || []).some(x => x.kart === 361), 12000); kaydet("Yeni destedeki kart (söz 4) paylaşılıyor", yeni, await p.evaluate(() => (document.querySelector("#kgWarn") || {}).textContent));
  if (yeni) { const yid = await p.evaluate(() => state.myPosts.find(x => x.kart === 361).id), m = await (async () => { for (let i = 0; i < 30; i++) { const d = await oku("posts/" + yid); if (d) return d.t.stringValue; await p.waitForTimeout(200) } return "sunucuya yazılmadı" })(); /* kart önce telefonda, az sonra sunucuda görünür */ kaydet("Paylaşılan söz, üyenin gördüğü söz", m === await p.evaluate(() => kartMetin(361)), m); await sil("posts/" + yid); await p.waitForTimeout(800) }
  kaydet("78 kartın hikâye görseli çiziliyor", await p.evaluate(async i => { const x = state.myPosts.find(y => y.id === i); for (let kk = 0; kk < DESTE_N; kk++) { const k = kk + 100 * (kk % SOZ_N); const c = await storyCanvas({ ...x, kart: k, t: k % 2 ? "Bir iki satırlık yazım var burada" : kartMetin(k) }); if (c.width !== 1080) return false } return true }, pid));
  kaydet("Eski 'Günün kartım' metni de tanınıyor", await p.evaluate(() => kartOtoMu(18, "Günün kartım: Ay. Eski") && kartOtoMu(18, kartMetin(18)) && !kartOtoMu(18, "Ay çok güzel")));
  { await sil("onbellek/vitrin"); const r = await (await fetch(`http://127.0.0.1:5001/${P}/europe-west1/misafirAkis`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ data: { test: true } }) })).json().catch(e => ({ hata: e.message })); const x = r.result && r.result.list.find(y => y.id === pid); kaydet("Üye olmayana giden listede kart var, hesap kimliği yok", x && x.kart === 18 && !JSON.stringify(r).includes(A.uid), JSON.stringify(r)) }
  await p.evaluate(() => { closeSheet(); state.tab = "ben"; render() }); await p.waitForTimeout(700); await foto(p, "profil");
  await sil(`users/${A.uid}/meta/rl`); await p.evaluate(() => { state.myPosts.forEach(x => x.ts = Date.now() - 36e5) }); await ac2(17); await p.fill("#kgIn", "Kimse bilmesin"); await p.check("#kgAnon"); await p.click("#kgGo");
  kaydet("Anonim kart paylaşıldı", await bekle(p, () => /anonim olarak akışta/.test(document.querySelector("#toast").textContent), 15000), await p.evaluate(() => (document.querySelector("#kgWarn") || {}).textContent));
  kaydet("Anonim kart karşıda görselle ve kimliksiz görünüyor", await bekle(b.p, u => { const x = (R.mapped || []).find(y => y.kart === 17); return x && x.anon && !JSON.stringify(x).includes(u) }, 12000, A.uid));
  const an = async (kart, t = "Uzunca bir deneme metni burada") => b.p.evaluate(async ([k, m]) => { try { await KDB.anonPost(m, "kimse"); return "gitti" } catch (e) { return e.message } }, [kart, t]);
  kaydet("Kartsız kısa anonim itiraf hâlâ gitmiyor", /uzunluk/.test(await an(null, "kısa")));
  kaydet("Sayfa hatası yok", !p._hata.length && !b.p._hata.length, [...p._hata, ...b.p._hata].join(" | ")); await a.ctx.close(); await b.ctx.close();
});
await browser.close(); const g = sonuc.filter(Boolean).length; console.log(`\n${g}/${sonuc.length} geçti`); process.exit(g === sonuc.length ? 0 : 1);
