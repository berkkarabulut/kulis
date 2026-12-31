// Admin modu (31 Aralık 2026): anahtar sadece yöneticide; açılınca yorum, Kulis FM mesajı ve duyuru "Kulis Admini - Ad" ile gider, şahsi hesaptan itiraf, tepki, mesaj çıkmaz.
// Üyede tek fark duyuru kartı ve altın çerçeveli admin yazısı. Kapatınca her şey eski hâline döner. Kullanım: HEDEF_URL=http://localhost:8765/ node tests/site/admin-modu.mjs
import pw from "playwright";
const { chromium, devices } = pw;
const SITE = process.env.HEDEF_URL || process.env.SITE || "http://localhost:8765/", BOL = (process.env.BOLUM || "").split(",").filter(Boolean);
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const sonuc = [];
const kaydet = (ad, ok, not = "") => { sonuc.push({ ad, ok }); console.log(`${ok ? "✅" : "❌"} ${ad}${not !== "" ? " — " + not : ""}`); };
const CIHAZLAR = [["iphone", devices["iPhone 13"]], ["dar360", { viewport: { width: 360, height: 640 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }], ["bilgisayar", { viewport: { width: 1280, height: 800 } }]].filter(c => !process.env.CIHAZ || process.env.CIHAZ.split(",").includes(c[0]));
async function ac(cihaz) {
  const ctx = await browser.newContext({ ...cihaz, locale: "tr-TR", serviceWorkers: "block" });
  await ctx.route(/gstatic|googleapis|cloudfunctions|google|facebook|run\.app/, r => r.abort());
  await ctx.route(/assets\/kulis-db|kulis-db\.js/, r => r.fulfill({ status: 200, contentType: "text/javascript", body: "" }));
  await ctx.addInitScript(() => { try { for (const [k, v] of Object.entries({ kulis_cerez: "0", arcana_consent: "no", kulis_push_asked: "true", kulis_ds_karsila: "1", kulis_popup_gun: String(Date.now()) })) localStorage.setItem(k, v) } catch (e) {} });
  const p = await ctx.newPage(); p._hata = []; p.on("pageerror", e => p._hata.push(String(e.stack || e).replace(/\s+/g, " ").slice(0, 300)));
  await p.goto(SITE, { waitUntil: "load" }); await p.waitForFunction(() => typeof remoteEnterApp === "function" && typeof REMOTE !== "undefined" && REMOTE);
  await p.evaluate(() => {
    const S = window.S = { dinle: {}, cagri: [], tepki: {}, hata: {}, gecikme: 20 };
    const bos = () => { const s = Promise.resolve(null), f = () => {}; f.then = s.then.bind(s); f.catch = s.catch.bind(s); f.finally = s.finally.bind(s); return f };
    const bekle = t => new Promise(r => setTimeout(r, t));
    const g = { uid: "u_ben", owners: [], isTest: true, pushSupported: async () => false, isAdmin: async () => false, isMod: async () => false,
      userPub: async u => S.uye.find(x => x.id === u) || null, getSettings: async () => ({}), kaydirdiklarim: async () => new Set(), anonTanidik: async () => new Set(), getReal: async () => ({}), seriOku: async () => null, eslesYas: async (u, p) => ({ u: Object.fromEntries(u.map(x => [x, true])), p: Object.fromEntries(p.map(x => [x, true])) }),
      benimTepkim: async id => { S.cagri.push("benimTepkim:" + id); await bekle(S.gecikme); if (S.hata.oku > 0) { S.hata.oku--; throw Object.assign(new Error("offline"), { code: "unavailable" }) } return S.tepki[id] || null },
      react: async (id, yeni, eski) => { S.cagri.push(`react:${id}:${eski || "-"}>${yeni || "-"}`); await bekle(S.gecikme); if (S.hata.yaz > 0) { S.hata.yaz--; throw Object.assign(new Error("x"), { code: "unavailable" }) }
        if ((S.tepki[id] || null) !== (eski || null)) throw Object.assign(new Error("kural"), { code: "permission-denied" });
        const p = S.itiraf.find(x => x.id === id); p.r = { ...p.r }; if (eski) p.r[eski]--; if (yeni) p.r[yeni] = (p.r[yeni] || 0) + 1; if (yeni) S.tepki[id] = yeni; else delete S.tepki[id]; yay("listenPosts") },
      benimAlkisim: async id => { S.cagri.push("benimAlkisim:" + id); return (S.alkis || {})[id] || 0 }, senkronYaz: async d => { S.yazilan = S.yazilan || []; S.yazilan.push(d); const s = S.senkron = S.senkron || {}; if (d.zil) s.zil = d.zil; for (const k of ["gizli", "hk"]) if (d[k]) s[k] = [...new Set([...(s[k] || []), ...d[k]])] },
      benimOylarim: async (pid, ids) => { S.cagri.push("benimOylarim:" + ids.length); await bekle(S.gecikme); return Object.fromEntries(ids.map(i => [i, (S.oy || {})[i] || null])) } };
    window.KDB = new Proxy(g, { get: (o, k) => { if (k in o) return o[k]; if (typeof k !== "string" || k === "then") return undefined; if (/^listen/.test(k)) return (...a) => { const cb = a.find(x => typeof x === "function"); S.dinle[k] = cb; setTimeout(() => yay(k), 5); return () => {} }; return (...a) => { S.cagri.push(k); return bos() } }, set: (o, k, v) => (o[k] = v, true) });
    const D = 6e4, t = Date.now();
    S.uye = Array.from({ length: 200 }, (_, i) => ({ id: "u" + i, n: "uye" + i, c: "#7CC4FF", s: ["koc", "boga", "ikizler", "yengec"][i % 4], g: i % 2 ? "Kadın" : "Erkek", age: "25-29", bio: "merhaba " + i, createdAt: t - i * 1e7, lastSeen: t - i * D }));
    S.itiraf = Array.from({ length: 150 }, (_, i) => ({ id: "p" + String(i).padStart(3, "0"), uid: "u" + (i * 2 + 1) % 200, t: `itiraf ${i} ` + "bugün içimde tuttuğum bir şeyi buraya bırakmak istedim ".repeat(1 + i % 4), cat: ["ask", "aile", "is", "okul"][i % 4], r: { bende: i % 7, saril: i % 5, yok: i % 3 }, cm: i % 6, ts: t - (i + 1) * 40 * D, a: null }));
    S.itiraf.push({ id: "benim1", uid: "u_ben", t: "kendi itirafım, uzun zaman önce yazmıştım", cat: "ask", r: { bende: 1, saril: 0, yok: 0 }, cm: 0, ts: t - 9e8, a: null });
    S.bildirim = Array.from({ length: 60 }, (_, i) => ({ id: "n" + i, type: ["cm", "react", "match"][i % 3], from: "u" + i, text: "itirafına yorum yaptı " + i, go: { post: "p000" }, ts: t - i * 9 * D, read: i > 4 }));
    S.sohbet = Array.from({ length: 40 }, (_, i) => ({ id: "c" + i, members: ["u_ben", "u" + (i * 2 + 1)], reqBy: "u_ben", status: "open", last: "son mesaj " + i, lastBy: i % 2 ? "u_ben" : "u" + (i * 2 + 1), lastAt: t - i * 30 * D, n: 5, seen: {}, ty: {} }));
    S.yorum = Array.from({ length: 40 }, (_, i) => ({ id: "y" + i, uid: "u" + i, t: `yorum ${i} ` + "buna çok katılıyorum gerçekten ".repeat(1 + i % 3), ts: t - (50 - i) * D, up: i % 4, down: 0 }));
    const kaynak = { listenUsers: () => S.uye, listenPosts: () => S.itiraf, listenNotifs: () => S.bildirim, listenChats: () => S.sohbet, listenComments: () => S.yorum, listenSettings: () => ({}), listenMyAnon: () => [], listenBlocks: () => [], listenLikesToMe: () => [], listenPerde: () => [], listenPremium: () => null, listenEkipThread: () => null, listenSenkron: () => S.senkron || {} };
    window.yay = k => { if (S.dinle[k] && kaynak[k]) S.dinle[k](JSON.parse(JSON.stringify(kaynak[k]()))) };
    window.uyu = bekle; window.olana = async (f, ms = 3000) => { const b = performance.now(); while (performance.now() - b < ms) { if (f()) return true; await bekle(20) } return false };
    document.querySelectorAll("#ckb,.ply-bant").forEach(x => x.remove());
    remoteEnterApp({ n: "ben_test", c: "#f80", s: "koc", g: "Erkek", age: "25-34", bio: "", ilgi: [] }, { ad: "T", soyad: "K", email: "t@ornek.com", b: { d: 1, m: 4, y: 1995 }, provider: "google" });
    // ekranda duran öğe ve yeri: kap = kaydırılan kutu (yoksa sayfa)
    window.sec = (s, kap) => { const u = kap ? document.querySelector(kap).getBoundingClientRect().top : 90; const e = [...document.querySelectorAll(s)].find(x => x.getBoundingClientRect().top >= u); return e ? { m: e.textContent.trim().slice(0, 60), y: e.getBoundingClientRect().top } : null };
    window.kay = (s, c) => { const e = [...document.querySelectorAll(s)].find(x => x.textContent.trim().slice(0, 60) === c.m); return e ? Math.round(e.getBoundingClientRect().top - c.y) : 99999 };
  });
  await p.waitForTimeout(1800);
  await p.evaluate(() => { document.querySelectorAll("#dsKarsila,.ynk,.cf-scrim,.gip,.ipb").forEach(x => x.remove()); closeSheet() });
  return { ctx, p };
}

for (const [cad, cihaz] of CIHAZLAR) for (const tema of cad === "iphone" ? ["dark", "light"] : [cad === "dar360" ? "light" : "dark"]) {
  const { ctx, p } = await ac(cihaz), on = `[${cad} ${tema}] `, js = JSON.stringify;
  const bas = s => cihaz.hasTouch ? p.tap(s) : p.click(s), m = (f, a) => p.evaluate(f, a), bek = t => p.waitForTimeout(t);
  const cek = ad => process.env.EKRAN_DIR ? p.screenshot({ path: `${process.env.EKRAN_DIR}/${ad}-${cad}-${tema}.png` }) : null;
  const temiz = () => m(() => { document.querySelectorAll("#dsKarsila,.ynk,.cf-scrim,.gip,.ipb,.toast").forEach(x => x.id === "toast" ? 0 : x.remove()) });
  const tasma = () => m(() => { const w = document.documentElement.clientWidth, k = [...document.querySelectorAll("#view .am-pro *,#view .am-duy *,#view .cover *,#sheet .am-form *,#sheet .am-pen *,#sheet .cm-adm *,#view .am-soz *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > w + 1 || r.left < -1) }); return k.map(e => e.className || e.tagName).join() });
  await m(tm => {
    document.documentElement.dataset.theme = tm; window.itirafKapisiKapali = () => false; const t = Date.now(); state.sort = "yeni";
    S.karne = { id: "kulisadmin0a1b2c3d", n: "Kulis Admini - Deniz", ad: "Deniz", ay: { ban: 3, uyari: 2, silinen: 5, sikayet: 1, seb: { "Hakaret ya da küfür": 2, Reklam: 1 } }, top: { ban: 9, uyari: 4, silinen: 8, sikayet: 6, seb: { "Hakaret ya da küfür": 9 } }, son: [{ k: "ban", n: "uye7", s: "Reklam", x: "3 gün", t }] };
    KDB.adminModu = async (is, d) => { S.cagri.push("am:" + is + ":" + JSON.stringify(d || {})); if (S.amHata) throw Object.assign(new Error(S.amHata), { code: "functions/permission-denied" });
      if (is === "ben") return { ...S.karne, yeni: !!S.yeni }; if (is === "karne") return { ...S.karne, n: "Kulis Admini - Ece" }; if (is === "ad") return { id: S.karne.id, ad: d.ad, n: d.ad ? "Kulis Admini - " + d.ad : "Kulis Admini" };
      if (is === "yorum") { S.yorum.push({ id: "yeniAdm", uid: "anon", anon: true, adm: { id: S.karne.id, n: S.karne.n }, t: d.t, ts: Date.now(), up: 0, down: 0 }); setTimeout(() => yay("listenComments"), 10); return { id: "yeniAdm" } } return { id: "x", ok: true } };
    KDB.akisDuyuru = async d => { S.cagri.push("duyuru:" + JSON.stringify(d)); S.duy({ id: "d2", m: d.m, aid: S.karne.id, n: S.karne.n, ts: Date.now(), bit: Date.now() + 1e6 }); return { id: "d2", gitti: 12 } };
    KDB.addPost = async () => { S.cagri.push("addPost"); return "x" }; KDB._am = false; amSar(); S.duy = d => { R.duyuru = d; amDuyuruCiz() };
    S.yorum = [{ id: "yA", uid: "anon", anon: true, adm: { id: "kulisadminffffffff", n: "Kulis Admini - Ece" }, t: "admin yazısı", ts: t, up: 0, down: 0 }, { id: "yB", uid: "anon", anon: true, t: "anonim yorum", ts: t, up: 0, down: 0 }, { id: "yC", uid: "u3", t: "adıyla yorum", ts: t, up: 0, down: 0 }]; R.myAnonCm = new Set();
    window.am = x => S.cagri.filter(c => c.startsWith("am:" + x)); window.yazi = s => (document.querySelector(s) || {}).innerText || ""; render() }, tema);
  await bek(600); await temiz();
  const nav0 = await m(() => document.querySelector(".nav-in").innerHTML), kart = id => `#view article.it:has([data-more="${id}"])`, kart0 = await m(() => document.querySelector("#view article.it").innerHTML);
  // --- üye ve moderatör ---
  for (const [ad, mod] of [["Üye", false], ["Moderatör", true]]) { await m(x => { R.admin = false; R.isMod = x; state.tab = "ben"; render() }, mod); await bek(300);
    kaydet(on + ad + " anahtarı görmüyor", await m(() => !document.querySelector("#amSw") && !!document.querySelector("#view .cover")));
    await m(() => amAc()); kaydet(on + ad + " modu koddan da açamıyor", await m(() => !AM.on && !am("ben").length)); }
  await m(() => { R.isMod = false; state.tab = "akis"; render(); S.duy({ id: "d1", m: "Bu gece canlı yayındayız.\nBekleriz <b>x</b>", aid: "kulisadminffffffff", n: "Kulis Admini - Ece", ts: Date.now() - 12e5, bit: Date.now() + 1e6 }) }); await bek(200);
  let d = await m(() => ({ t: yazi("#amDuy"), ust: document.querySelector("#amDuy").getBoundingClientRect().top < document.querySelector("#view article.it").getBoundingClientRect().top, kal: !!document.querySelector("#amKal"), b: !!document.querySelector("#amDuy p b") }));
  kaydet(on + "Üye duyuruyu itirafların üstünde görüyor, kaldıramıyor", /Kulis Admini - Ece/.test(d.t) && d.ust && !d.kal && !d.b, js(d)); await cek("uye-duyuru");
  await m(() => { render(); render(); vAkis() }); kaydet(on + "Yeniden çizilince duyuru tek", await m(() => document.querySelectorAll(".am-duy").length === 1)); kaydet(on + "Üyenin itiraf kartı değişmedi", await m(() => document.querySelector("#view article.it").innerHTML) === kart0);
  await bas("#amDuy [data-admk]"); await bek(400); d = await m(() => ({ t: yazi("#sheet .am-pen"), k: am("karne").length })); kaydet(on + "Üye admin adına dokununca sadece adı görüyor", d.t.trim() === "Kulis Admini - Ece" && !d.k, js(d)); await cek("uye-pencere"); kaydet(on + "Pencerede tek kapatma var", await m(() => [...document.querySelectorAll("#sheet button")].filter(b => b.offsetWidth && /Kapat/.test(b.getAttribute("aria-label") || "")).length <= 1)); await m(() => closeSheet()); await bek(400);
  await bas("#amKapa"); await m(() => render()); kaydet(on + "Çarpıya basınca o duyuru bir daha çıkmıyor", await m(() => !document.querySelector("#amDuy")));
  await m(() => S.duy({ id: "d3", m: "yeni duyuru", aid: "kulisadminffffffff", n: "Kulis Admini", ts: Date.now(), bit: Date.now() + 1e6 })); kaydet(on + "Yeni duyuru çıkıyor", await m(() => /yeni duyuru/.test(yazi("#amDuy"))));
  await m(() => S.duy({ id: "d4", m: "süresi dolmuş", ts: 1, n: "x", bit: Date.now() - 1 })); kaydet(on + "Süresi dolan duyuru çıkmıyor", await m(() => !document.querySelector("#amDuy")));
  await m(() => S.duy({ id: "", m: "", bit: 0 })); await m(() => { showPost("p000") }); await bek(700);
  d = await m(() => { const a = document.querySelector('[data-cid="yA"]'), b = document.querySelector('[data-cid="yB"]'); return { a: a.className, t: a.innerText, b: b.className, bt: b.innerText, sil: !!a.querySelector("[data-cmsil]"), kim: !!document.querySelector(".cm-kim") } });
  kaydet(on + "Üye admin yorumunu altın çerçevede, adıyla görüyor", /cm-adm/.test(d.a) && /Kulis Admini - Ece/.test(d.t) && !/Anonim/.test(d.t) && !d.sil, js(d)); kaydet(on + "Anonim yorum ve yorum kutusu eskisi gibi", /cm-anon/.test(d.b) && /Anonim/.test(d.bt) && d.kim, js(d)); await cek("uye-yorum");
  await bas('[data-cid="yA"] [data-yan]'); kaydet(on + "Admine cevap yazılabiliyor", await m(() => /Kulis Admini/.test(yazi("#cmReBox")) && CM_DUR.re.n.length <= 20)); await m(() => closeSheet()); await bek(400);
  // --- yönetici, mod kapalı ---
  await m(() => { R.admin = true; R.isMod = true; state.tab = "ben"; render() }); await bek(400); await temiz();
  d = await m(() => { const b = document.querySelector("#amSw"), r = b.getBoundingClientRect(), o = [...document.querySelectorAll("#view .cover .cover-edit,#view .cover .pro-ust-d")].filter(e => e.offsetWidth).map(e => e.getBoundingClientRect()); return { a: b.getAttribute("aria-checked"), h: r.height, ust: o.some(q => q.left < r.right && q.right > r.left && q.top < r.bottom && q.bottom > r.top), yer: r.left } });
  kaydet(on + "Yönetici anahtarı görüyor, kapaktaki butonlarla çakışmıyor", d.a === "false" && d.h >= 44 && !d.ust, js(d)); const yer = d.yer; await cek("ben-kapali");
  await m(() => { state.tab = "akis"; render() }); kaydet(on + "Mod kapalıyken yöneticinin akışı eskisi gibi", await m(() => document.querySelector("#view article.it").innerHTML) === kart0 && await m(() => !document.querySelector(".am-yon")));
  // --- açılış: ad sorulur, vazgeçilebilir ---
  await m(() => { state.tab = "ben"; render(); S.yeni = true }); await temiz(); await bas("#amSw"); await bek(400); kaydet(on + "İlk açılışta ad soruluyor", await m(() => !!document.querySelector("#amAdI"))); await m(() => closeSheet()); await bek(500); kaydet(on + "Vazgeçince mod açılmıyor", await m(() => !AM.on && !AM.bekle));
  await bas("#amSw"); await bek(400); await p.fill("#amAdI", "Deniz"); kaydet(on + "Nasıl görüneceği yazıyor", await m(() => /Kulis Admini - Deniz/.test(yazi("#amOn")))); await cek("ad"); await bas("#amAdK"); await bek(700); await m(() => { S.yeni = false });
  d = await m(() => ({ on: AM.on, h: yazi("#view h2"), k: yazi("#amKarne"), s: document.querySelector("#amSw").getAttribute("aria-checked"), yer: document.querySelector("#amSw").getBoundingClientRect().left, nav: yazi(".nav-in"), nick: yazi("#view").includes("ben_test") }));
  kaydet(on + "Admin profili, sayılar ve alt menü geldi", d.on && d.h === "Kulis Admini - Deniz" && /3\s*ban/.test(d.k) && /Reklam/.test(d.k) && d.s === "true" && /Duyuru/.test(d.nav) && /Destek/.test(d.nav) && !/İtiraf et|Mesajlar|Profilim/.test(d.nav) && !d.nick, js(d)); kaydet(on + "Anahtar aynı yerde", Math.abs(d.yer - yer) < 2, js([yer, d.yer]));
  await bek(2300); await cek("ben-acik"); await bas('[data-amsure="top"]'); kaydet(on + "Toplam sayılar", await m(() => /9\s*ban/.test(yazi("#amKarne")))); kaydet(on + "Admin profili taşmıyor", !(await tasma()), await tasma());
  // --- akış ---
  await bas('.nav-in [data-tab="akis"]'); await bek(500); await temiz(); d = await m(() => { const a = document.querySelector("#view article.it"); return { y: !!a.querySelector(".am-yon"), dm: !!a.querySelector("[data-dm]"), foot: getComputedStyle(a.querySelector(".it-foot")).display } }); kaydet(on + "Kartta Yorum yaz ve Yönet var", d.y && !d.dm && d.foot === "none", js(d)); await cek("akis-acik");
  await bas(kart("p000") + " .am-yon"); await bek(400); kaydet(on + "Yönet penceresi", await m(() => /İtirafı sil/.test(yazi("#sheet")) && /ban/.test(yazi("#sheet")))); await cek("yonet"); await m(() => closeSheet()); await bek(400);
  // --- yorum ---
  await bas(kart("p000") + " .am-y"); await bek(700); d = await m(() => ({ y: yazi(".am-yaz"), kim: !!document.querySelector(".cm-kim") })); kaydet(on + "Yorum kutusu admin adıyla", /Kulis Admini - Deniz olarak/.test(d.y) && !d.kim, js(d));
  await p.fill("#cmIn", "Kurallara uyalım"); await cek("yorum-acik"); await bas("#cmGo"); await bek(700); d = await m(() => ({ c: am("yorum")[0], n: S.cagri.filter(x => /^(anonYorum|addComment|notify)/.test(x)).length, g: /Kurallara uyalım/.test(yazi('[data-cid="yeniAdm"].cm-adm')), v: document.querySelector("#cmIn").value }));
  kaydet(on + "Yorum admin olarak gitti, şahsi yoldan gitmedi", /"pid":"p000"/.test(d.c) && !d.n && d.g && !d.v, js(d));
  await m(() => { S.amHata = "kelime" }); await p.fill("#cmIn", "ikinci"); await bas("#cmGo"); await bek(300); kaydet(on + "Hata olunca yazı kaybolmuyor, buton açılıyor", await m(() => document.querySelector("#cmIn").value === "ikinci" && !document.querySelector("#cmGo").disabled && /izin verilmeyen/.test(yazi("#toast")))); await m(() => { S.amHata = null; CM_DUR.v = ""; });
  await bas('[data-cid="yA"] [data-admk]'); await bek(500); kaydet(on + "Yönetici arkadaşının sayılarını görüyor", await m(() => am("karne").length === 1 && /Ban sebepleri/.test(yazi("#amPenK")))); kaydet(on + "Pencere taşmıyor", !(await tasma())); await cek("ekip-pencere"); await m(() => closeSheet()); await bek(400);
  // --- Kulis FM ---
  await m(() => { KDB.isTest = false; KDB.fmSohbetDinle = cb => { S.fm = cb; cb([{ id: "m1aaaaaaaaaa", u: "u3", n: "uye3", c: "#7CC4FF", t: "selam", ts: Date.now(), r: {} }, { id: "m2aaaaaaaaaa", u: "kulisadminffffffff", n: "Kulis Admini - Ece", c: "", t: "hoş geldiniz", ts: Date.now(), r: {} }]); return () => {} }; KDB.fmSohbetYaz = async () => { S.cagri.push("fmSahsi"); return {} }; KDB._am = false; amSar(); R.fm = "kendi"; fmCanliPencere() }); await bek(700);
  d = await m(() => ({ a: document.querySelector('[data-id="m2aaaaaaaaaa"]').className, u: document.querySelector('[data-id="m1aaaaaaaaaa"]').className, y: yazi(".fm-sohbet .am-yaz") })); kaydet(on + "FM'de admin mesajı ayrı, üyeninki aynı", /am-fm/.test(d.a) && !/am-fm/.test(d.u) && /Deniz/.test(d.y), js(d));
  await p.fill("#fmsGir", "merhaba"); await p.press("#fmsGir", "Enter"); await bek(400); kaydet(on + "FM mesajı admin adıyla gitti", await m(() => am("fm").length === 1 && !S.cagri.includes("fmSahsi"))); await m(() => { const e = document.querySelector("#fmsListe"); e && e.scrollIntoView({ block: "center" }) }); await cek("fm-acik");
  await m(() => document.querySelector('[data-fmsy="m2aaaaaaaaaa"]').click()); kaydet(on + "Admin mesajında sadece sil var", await m(() => [...document.querySelectorAll(".fm-s-menu [data-fmsi]")].map(b => b.dataset.fmsi).join() === "sil")); await m(() => { closeSheet(); R.fm = "" }); await bek(400);
  // --- şahsi hesaptan iş çıkmaz ---
  await m(() => { showConfess(); }); await bek(400); kaydet(on + "İtiraf yerine duyuru açılıyor", await m(() => !!document.querySelector("#amDI") && !document.querySelector("#cfIn,#cText"))); await m(() => closeSheet()); await bek(400);
  d = await m(async () => { let r = "geçti"; try { await KDB.addPost({ t: "x" }) } catch (e) { r = e.code } const n = state.chats.length; startDM("u3", "p000"); return { r, add: S.cagri.includes("addPost"), dm: state.chats.length === n } }); kaydet(on + "İtiraf ve özel mesaj şahsi hesaptan gitmiyor", d.r === "admin-modu" && !d.add && d.dm, js(d));
  await m(() => { S.cagri = S.cagri.filter(x => !/^ziyaret/.test(x)); showProfile("u9") }); await bek(500); kaydet(on + "Profile bakınca iz düşmüyor", await m(() => !S.cagri.some(x => /^ziyaret/.test(x)))); await m(() => closeSheet()); await bek(400);
  // --- duyuru ---
  await bas("#confessBtn"); await bek(500); kaydet(on + "Boşken yayınlanmıyor", await m(() => document.querySelector("#amDY").disabled)); await p.fill("#amDI", "Yarın saat 21.00'de buluşuyoruz"); await bas('[data-amgun="3"]'); await cek("duyuru-yaz"); kaydet(on + "Duyuru formu taşmıyor", !(await tasma()), await tasma());
  await bas("#amTel"); kaydet(on + "Bildirim açılınca buton söylüyor", await m(() => /bildirim gönder/.test(yazi("#amDY")))); await bas("#amTel"); await bas("#amDY"); await bek(700);
  d = await m(() => ({ c: S.cagri.filter(x => /^duyuru:/.test(x)), t: yazi("#amDuy"), tab: state.tab })); kaydet(on + "Duyuru bir kez yayınlandı, telefona gitmedi", d.c.length === 1 && /"gun":3,"tel":false/.test(d.c[0]) && /21.00/.test(d.t) && d.tab === "akis", js(d));
  await temiz(); await bas("#amKal"); await bek(400); await bas("#amKE"); await bek(400); kaydet(on + "Duyuru kaldırılıyor", await m(() => am("duyuruKaldir").length === 1 && am("duyuruKaldir")[0].includes("d2")));
  // --- destek, yenileme, kapatma ---
  await m(() => { window.openAdminRemote = () => S.cagri.push("panel:" + sessionStorage.getItem("kulis_adm_ac")) }); await bas('.nav-in [data-tab="mesajlar"]'); await bek(200); kaydet(on + "Destek, canlı destek ekranını açıyor", await m(() => S.cagri.includes("panel:destek") && state.tab !== "mesajlar"));
  kaydet(on + "Mod bu cihazda hatırlanıyor", await m(() => { const k = JSON.parse(localStorage.getItem("kulis_admin_modu")); return k.uid === R.uid && k.n === "Kulis Admini - Deniz" }));
  await bas('.nav-in [data-tab="ben"]'); await bek(300); await temiz(); await bas("#amSw"); await bek(600); kaydet(on + "Kapatınca kendi profili ve menü aynen geri geldi", await m(() => !AM.on && !document.documentElement.classList.contains("adm-mod") && /ben_test/.test(yazi("#view")) && !localStorage.getItem("kulis_admin_modu")));
  await m(() => { state.tab = "akis"; render() }); await bek(300); const sade = h => h.replace(/ aria-current="page"/g, "").replace(/<span class="pip".*?<\/span>/g, ""); kaydet(on + "Alt menü ilk hâliyle aynı", sade(await m(() => document.querySelector(".nav-in").innerHTML)) === sade(nav0)); kaydet(on + "Akış kartı ilk hâliyle aynı", await m(() => document.querySelector("#view article.it").innerHTML) === kart0);
  await m(() => showConfess()); await bek(400); kaydet(on + "Kendi hesabında itiraf penceresi açılıyor", await m(() => !document.querySelector("#amDI") && document.querySelector("#scrim").classList.contains("open"))); await m(() => closeSheet());
  // yetkisi alınan admin
  await m(() => { AM.on = true; AM.n = "Kulis Admini"; amUygula(); R.admin = false }); await bek(1300); kaydet(on + "Yetkisi alınınca mod kendiliğinden kapanıyor", await m(() => !amMi() && !document.documentElement.classList.contains("adm-mod")));
  kaydet(on + "Sayfa hatası yok", !p._hata.length, p._hata.join(" | ")); await ctx.close();
}
await browser.close(); const kotu = sonuc.filter(x => !x.ok); console.log(`\n${sonuc.length - kotu.length}/${sonuc.length}`); process.exit(kotu.length ? 1 : 0);
