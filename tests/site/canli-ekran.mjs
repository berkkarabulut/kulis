// Canlı veri gelirken ekranlar (22 Aralık 2026): "yorum okurken sayfa başa atıyor", "bir cihazda beğendim öbüründe yok", "site yavaş".
// Sunucu gerekmez: KDB yerine dinleyicileri elde tutan bir sahtesi konur, üye girişi yapılmış gibi açılır, sonra veriler
// (yeni itiraf, beğeni, yorum, bildirim, mesaj) istenen anda gönderilir. Kalabalık hesap: 150 itiraf, 60 bildirim, 40 sohbet.
// Kullanım: (cd dist && python3 -m http.server 8765 &) ; node tests/site/canli-ekran.mjs
import pw from "playwright";
const { chromium, devices } = pw;
const SITE = process.env.SITE || "http://localhost:8765/", BOL = (process.env.BOLUM || "").split(",").filter(Boolean);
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
for (const [cad, cihaz] of CIHAZLAR) {
  const { ctx, p } = await ac(cihaz), on = `[${cad}] `; let r;
  const adim = async (ad, fn) => { if (BOL.length && !BOL.includes(ad)) return; try { await fn() } catch (e) { kaydet(on + ad + ": yarıda kesildi", false, String(e.message || e).replace(/\s+/g, " ").slice(0, 400)) } };
  await adim("akis", async () => {
    r = await p.evaluate(async () => { state.tab = "akis"; render(); await uyu(200); const B = "#view article.it blockquote"; const n = document.querySelectorAll(B).length; scrollTo(0, 3000); await uyu(300);
      const c = sec(B); S.itiraf.unshift({ ...S.itiraf[5], id: "yeni1", t: "yeni gelen itiraf birinci, az önce yazıldı", ts: Date.now() }); yay("listenPosts"); await uyu(250); const k1 = kay(B, c);
      const c2 = sec(B); S.itiraf[60].r = { ...S.itiraf[60].r, bende: 60 }; yay("listenPosts"); await uyu(250); const k2 = kay(B, c2);
      const c3 = sec(B); yay("listenChats"); yay("listenNotifs"); await uyu(250); return { n, k1, k2, k3: kay(B, c3) } });
    kaydet(on + "Akış: okurken yeni itiraf gelince okunan yer kaymıyor", Math.abs(r.k1) <= 2, r.k1 + " px");
    kaydet(on + "Akış: okurken başka bir itiraf beğeni toplayınca okunan yer kaymıyor", Math.abs(r.k2) <= 2, r.k2 + " px");
    kaydet(on + "Akış: mesaj ya da bildirim gelince okunan yer kaymıyor", Math.abs(r.k3) <= 2, r.k3 + " px");
  });
  await adim("devam", async () => {
    r = await p.evaluate(async () => { state.tab = "akis"; state.sort = "yeni"; render(); scrollTo(0, 0); await uyu(200); const say = () => document.querySelectorAll("#view article.it").length, o = { ilk: say() };
      for (let i = 0; i < 60 && AKC.kalan.length; i++) { scrollTo(0, document.documentElement.scrollHeight); await uyu(60) } o.son = say(); o.tek = new Set([...document.querySelectorAll("#view article.it [data-more]")].map(b => b.dataset.more)).size; o.hepsi = allPosts().length;
      S.itiraf.unshift({ ...S.itiraf[7], id: "yeni2", t: "başa dönünce görünmesi gereken itiraf", ts: Date.now() + 5000 }); yay("listenPosts"); await uyu(200); o.once = document.querySelector("#view").textContent.includes("başa dönünce görünmesi"); scrollTo(0, 0); await uyu(400); o.sonra = document.querySelector("#view").textContent.includes("başa dönünce görünmesi");
      scrollTo(0, 2500); await uyu(200); const id = document.querySelectorAll("#view article.it [data-more]")[14].dataset.more; S.itiraf = S.itiraf.filter(x => x.id !== id); yay("listenPosts"); await uyu(200); o.silindi = !document.querySelector(`#view [data-more="${id}"]`);
      document.querySelector("#view") && (state.sort = "populer", vAkis()); await uyu(200); o.sira = say(); state.sort = "yeni"; render(); render(); akYereGit(9000); await uyu(200); o.yer = Math.round(scrollY); scrollTo(0, 0); return o });
    kaydet(on + "Akış: ilk açılışta en fazla 40 itiraf çiziliyor", r.ilk > 5 && r.ilk <= 40, String(r.ilk)); kaydet(on + "Akış: kaydırınca hepsi geliyor, tekrar yok", r.son === r.hepsi && r.tek === r.son, `${r.son}/${r.hepsi}`);
    kaydet(on + "Akış: okurken gelen yeni itiraf başa dönünce görünüyor", !r.once && r.sonra); kaydet(on + "Akış: silinen itiraf okurken de listeden çıkıyor", r.silindi); kaydet(on + "Akış: yenilemeden sonra kaldığı yere dönebiliyor", Math.abs(r.yer - 9000) <= 5, String(r.yer));
  });
  await adim("yorum", async () => {
    r = await p.evaluate(async () => { state.tab = "akis"; render(); showPost("p005"); await uyu(400); const kap = "#sheet", B = "#sheet .cm p", s = document.querySelector(kap); s.scrollTop = 900; await uyu(250); const c = sec(B, kap);
      S.yorum[3] = { ...S.yorum[3], up: 9 }; yay("listenComments"); await uyu(250); const k1 = kay(B, c), c2 = sec(B, kap); S.yorum.push({ id: "yy1", uid: "u7", t: "canlı gelen yorum", ts: Date.now() }); yay("listenComments"); await uyu(250); return { st: s.scrollTop, k1, k2: c2 ? kay(B, c2) : 99999, var: s.textContent.includes("canlı gelen yorum") } });
    kaydet(on + "Yorumlar: biri oy verince okunan yer kaymıyor", Math.abs(r.k1) <= 2, r.k1 + " px");
    kaydet(on + "Yorumlar: yeni yorum gelince okunan yer kaymıyor", Math.abs(r.k2) <= 2 && r.var, r.k2 + " px");
    r = await p.evaluate(async () => { const b = document.querySelector("#sheet [data-yan]"); b.click(); await uyu(50); const kime = (document.querySelector("#cmReBox") || {}).textContent; yay("listenComments"); await uyu(250); const kime2 = (document.querySelector("#cmReBox") || {}).textContent;
      const t = document.querySelector("#cmIn"); t.focus(); t.value = "yarım kalan yor"; t.dispatchEvent(new Event("input", { bubbles: true })); S.yorum.push({ id: "yy2", uid: "u9", t: "yazarken gelen yorum", ts: Date.now() }); yay("listenComments"); await uyu(300);
      const t2 = document.querySelector("#cmIn"); return { kime, kime2, yazi: t2.value, odak: document.activeElement === t2, var: document.querySelector("#sheet").textContent.includes("yazarken gelen yorum") } });
    kaydet(on + "Yorumlar: \"Yanıtla\"ya basınca seçilen kişi canlı yorum gelince kaybolmuyor", !!r.kime && r.kime === r.kime2, `${(r.kime || "").trim()} → ${(r.kime2 || "").trim()}`);
    kaydet(on + "Yorumlar: yazarken gelen yorum görünüyor, yazdığın ve klavye duruyor", r.yazi === "yarım kalan yor" && r.odak && r.var, JSON.stringify(r));
    r = await p.evaluate(async () => { document.querySelector("#cmIn").value = ""; showReport("c:p005:0"); await uyu(100); const a = document.querySelector("#sheet h2").textContent; yay("listenComments"); await uyu(250); return { a, b: document.querySelector("#sheet h2").textContent } });
    kaydet(on + "Yorumlar: şikâyet penceresi açıkken yorum gelince pencere değişmiyor", r.a === r.b, `${r.a} → ${r.b}`);
    await p.evaluate(() => closeSheet());
  });
  await adim("bildirim", async () => {
    r = await p.evaluate(async () => { document.querySelector("#topBell").click(); await uyu(300); const s = document.querySelector("#sheet"), B = "#sheet .nf-t"; s.scrollTop = 700; await uyu(200); const c = sec(B, "#sheet"); S.bildirim.unshift({ id: "nyeni", type: "cm", from: "u3", text: "az önce yorum yaptı", go: { post: "p001" }, ts: Date.now(), read: false }); S.bildirim.pop(); yay("listenNotifs"); await uyu(400); return { k: kay(B, c), var: s.textContent.includes("az önce yorum yaptı") } });
    kaydet(on + "Bildirimler açıkken yeni bildirim listeye düşüyor", r.var); kaydet(on + "Bildirimler: okunan yer kaymıyor", Math.abs(r.k) <= 2, r.k + " px");
    await p.evaluate(() => closeSheet());
  });
  await adim("liste", async () => {
    r = await p.evaluate(async () => { state.tab = "mesajlar"; render(); await uyu(300); scrollTo(0, 900); await uyu(200); const B = "#view .row[data-chat] b", c = sec(B); S.sohbet[30].lastAt = Date.now(); S.sohbet[30].last = "yukarı çıkan sohbet"; yay("listenChats"); await uyu(300); const k = kay(B, c), c2 = sec(B); S.sohbet[4].ty = { u9: Date.now() }; yay("listenChats"); await uyu(300); return { k, k2: kay(B, c2), y: scrollY } });
    kaydet(on + "Mesaj listesi: aşağıdayken yeni mesaj gelince liste kaymıyor", Math.abs(r.k) <= 2 && Math.abs(r.k2) <= 2, `${r.k} / ${r.k2} px`);
    r = await p.evaluate(async () => { state.tab = "ben"; render(); await uyu(1700); scrollTo(0, 500); await uyu(200); const y = scrollY, h = document.documentElement.scrollHeight; yay("listenNotifs"); yay("listenChats"); await uyu(1800); return { y, y2: scrollY, h, h2: document.documentElement.scrollHeight } });
    kaydet(on + "Profil: canlı veri gelince sayfa zıplamıyor", Math.abs(r.y - r.y2) <= 2 && Math.abs(r.h - r.h2) <= 4, JSON.stringify(r));
  });
  await adim("kesfet", async () => {
    r = await p.evaluate(async () => { closeSheet(); state.tab = "kesfet"; sw.mode = "eslesme"; render(); await uyu(1400); const top = () => document.querySelector("#swTop"), e = top(); if (!e) return { yok: 1 }; const o = {}, b = e.getBoundingClientRect(), ol = (ad, x) => e.dispatchEvent(new PointerEvent(ad, { bubbles: true, pointerId: 1, clientX: x, clientY: b.top + 60, isPrimary: true })); e.setPointerCapture = () => {};
      ol("pointerdown", b.left + 100); ol("pointermove", b.left + 160); const d1 = e.style.transform; yay("listenUsers"); S.itiraf[80].r = { ...S.itiraf[80].r, bende: 9 }; yay("listenPosts"); yay("listenLikesToMe"); await uyu(200); o.tutarken = top() === e && e.style.transform === d1; ol("pointermove", b.left + 100); ol("pointerup", b.left + 100); await uyu(500); o.sonra = top() === e;
      yay("listenUsers"); yay("listenPosts"); await uyu(300); o.dururken = top() === e; const id = swipePool()[0].id; document.querySelector("#swNo").click(); await olana(() => swipePool()[0].id !== id && top() && top() !== e, 3000); o.gecti = top() !== e && top().textContent.includes(swipePool()[0].t.slice(0, 20));
      document.querySelector('[data-ks="uyum"]').click(); await uyu(300); o.uyum = document.querySelectorAll("#ksBody .row").length > 5; scrollTo(0, 900); await uyu(100); const c = sec("#ksBody .row b"); S.uye.push({ ...S.uye[1], id: "uy1", n: "yepyeni" }); yay("listenUsers"); await uyu(300); o.k = kay("#ksBody .row b", c); document.querySelector('[data-ks="eslesme"]').click(); await uyu(200); o.geri = !!top(); return o });
    kaydet(on + "Keşfet: kartı tutarken canlı veri gelince kart elden kaçmıyor", r.tutarken && r.sonra, JSON.stringify(r)); kaydet(on + "Keşfet: kart değişmediyse baştan kurulmuyor, geçince sıradaki geliyor", r.dururken && r.gecti); kaydet(on + "Keşfet: uyumlu kişiler listesi açılıyor, okunan yer kaymıyor", r.uyum && r.geri && Math.abs(r.k) <= 2, r.k + " px");
  });
  await adim("tepki", async () => {
    r = await p.evaluate(async () => { state.tab = "akis"; state.sort = "yeni"; render(); await uyu(300); const id = S.itiraf[1].id, bas = k => document.querySelector(`#view [data-react="${id}:${k}"]`), sec = k => (bas(k) || {}).getAttribute && bas(k).getAttribute("aria-pressed") === "true"; const K = bas("begen") ? "begen" : "bende"; const o = { K };
      // başka cihazda beğenildi
      S.tepki[id] = K; S.itiraf[1].r = { ...S.itiraf[1].r, [K]: (S.itiraf[1].r[K] || 0) + 1 }; yay("listenPosts"); o.baska = await olana(() => sec(K), 9000);
      // başka cihazda geri alındı
      delete S.tepki[id]; S.itiraf[1].r = { ...S.itiraf[1].r, [K]: S.itiraf[1].r[K] - 1 }; yay("listenPosts"); o.geri = await olana(() => !sec(K), 9000);
      // bu cihaz eski bilgiyle basıyor: sunucuda zaten var (öbür cihazda beğenilmiş ama buraya gelmemiş)
      S.tepki[id] = K; S.itiraf[1].r = { ...S.itiraf[1].r, [K]: S.itiraf[1].r[K] + 1 }; bas(K).click(); await uyu(900); o.cakisma = (S.tepki[id] === K) === sec(K); o.c1 = S.tepki[id] + "/" + sec(K);
      // kayıt hiç başarılı olmazsa ekranda basılı kalmamalı
      const id2 = S.itiraf[2].id, b2 = () => document.querySelector(`#view [data-react="${id2}:${K}"]`); S.hata.yaz = 20; b2().click(); await uyu(200); await olana(() => b2().getAttribute("aria-pressed") !== "true", 9000); o.basarisiz = b2().getAttribute("aria-pressed") !== "true" && !state.react[id2]; S.hata.yaz = 0;
      // art arda hızlı basma: son hâl sunucuyla aynı
      for (let i = 0; i < 5; i++) { b2().click(); await uyu(8) } await uyu(1200); o.hizli = (S.tepki[id2] === K) === (b2().getAttribute("aria-pressed") === "true"); o.h1 = S.tepki[id2] + "/" + b2().getAttribute("aria-pressed"); return o });
    kaydet(on + "Tepki: başka cihazda beğendiğim burada da görünüyor", r.baska); kaydet(on + "Tepki: başka cihazda geri aldığım burada da kalkıyor", r.geri);
    kaydet(on + "Tepki: iki cihaz çakışınca ekran sunucuyla aynı", r.cakisma, r.c1); kaydet(on + "Tepki: kaydedilemeyen beğeni basılı kalmıyor", r.basarisiz); kaydet(on + "Tepki: hızlı hızlı basınca son hâl sunucuyla aynı", r.hizli, r.h1);
    r = await p.evaluate(async () => { const id = S.itiraf[3].id, b = () => document.querySelector(`#view [data-react="${id}:bende"]`), v = () => b().getAttribute("aria-pressed") === "true"; if (v()) { b().click(); await uyu(300) } b().click(); await uyu(400); const o = { a: v() }; delete S.tepki[id]; const p = S.itiraf.find(x => x.id === id); p.r = { ...p.r, bende: p.r.bende - 1 }; yay("listenPosts"); o.b = await olana(() => !v(), 9000); return o });
    kaydet(on + "Tepki: beğendikten 1 sn sonra öbür cihazda geri alınınca burada da kalkıyor", r.a && r.b, JSON.stringify(r));
    r = await p.evaluate(async () => { const id = S.itiraf[9].id; S.tepki[id] = "bende"; TEPKI_SORULDU.clear(); state.react = {}; S.hata.oku = 200; yay("listenPosts"); await uyu(600); S.hata.oku = 0; dispatchEvent(new Event("online")); return { ok: await olana(() => state.react[id] === "bende", 20000) } });
    kaydet(on + "Tepki: açılışta internet teklerse sonra tamamlanıyor", r.ok);
  });
  await adim("senkron", async () => {
    r = await p.evaluate(async () => { const o = {}; closeSheet(); state.tab = "akis"; state.sort = "yeni"; scrollTo(0, 0); render(); const id = S.itiraf[3].id;
      S.alkis = { [id]: 2 }; S.itiraf[3].al = 6; yay("listenPosts"); o.alkis = await olana(() => { const b = document.querySelector(`#view [data-alkis="${id}"]`); return b && b.getAttribute("aria-pressed") === "true" }, 5000);
      const g = S.itiraf[4].id; S.senkron = { gizli: ["p:" + g], zil: 0, hk: ["nasil_profil2"] }; yay("listenSenkron"); await uyu(200); o.gizli = !document.querySelector(`#view [data-more="${g}"]`); o.hk = hkGorOku().has("nasil_profil2");
      showPost("p005"); await uyu(300); S.yorum = S.yorum.slice(); const c = R.cm.p005[2]; icerikGizle("c:p005:2"); cmYenile("p005"); S.yorum.shift(); yay("listenComments"); await uyu(200); o.yorumGizli = ![...document.querySelectorAll("#cmListe .cm")].some(e => e.dataset.cid === c.id) && document.querySelectorAll("#cmListe .cm").length === S.yorum.length - 1; closeSheet(); await uyu(900); o.gizliYazildi = (S.yazilan || []).some(d => (d.gizli || []).includes("ci:" + c.id));
      const dm = { id: "dm_c3", type: "dm", from: "u7", text: "sana mesaj gönderdi", go: { chat: "u7" }, ts: Date.now(), read: false, n: 1 }; S.bildirim = S.bildirim.map(n => ({ ...n, read: true })); S.bildirim.unshift(dm); yay("listenNotifs"); await uyu(200); const z = () => !document.querySelector("#bellPip").hidden; o.zil1 = z(); S.senkron = { ...S.senkron, zil: dm.ts }; yay("listenSenkron"); await uyu(200); o.zil2 = z();
      S.uye.push({ id: "u_ben", n: "yeni_adim", c: "#7CC4FF", s: "koc", g: "Erkek", age: "25-34", bio: "başka cihazdan", ilgi: ["muzik"], createdAt: 1, lastSeen: Date.now() }); yay("listenUsers"); await uyu(200); o.profil = state.me.n === "yeni_adim" && state.me.bio === "başka cihazdan"; o.geriYazma = S.cagri.includes("updateProfile"); return o });
    kaydet(on + "Senkron: başka cihazda alkışladığım işaretli", r.alkis); kaydet(on + "Senkron: başka cihazda gizlediğim itiraf burada da gizli", r.gizli); kaydet(on + "Senkron: başka cihazda izlediğim hikâye burada da izlenmiş", r.hk);
    kaydet(on + "Şikâyet ettiğim yorum gizli kalıyor, araya yorum silinince başkası gizlenmiyor", r.yorumGizli && r.gizliYazildi, JSON.stringify([r.yorumGizli, r.gizliYazildi]));
    kaydet(on + "Senkron: zili başka cihazda açınca buradaki sayı da sönüyor", r.zil1 && !r.zil2, `${r.zil1} → ${r.zil2}`); kaydet(on + "Senkron: başka cihazda değişen profil burada da değişiyor", r.profil && !r.geriYazma, JSON.stringify([r.profil, r.geriYazma]));
  });
  await adim("hiz", async () => {
    const cdp = await ctx.newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    r = await p.evaluate(async () => { const o = {}; for (const t of ["akis", "mesajlar", "ben", "kesfet"]) { state.tab = t; const l = []; for (let i = 0; i < 4; i++) { const b = performance.now(); render(); document.body.offsetHeight; l.push(performance.now() - b); await uyu(150) } o[t] = Math.round(l.sort((a, b) => a - b)[1]) }
      state.tab = "akis"; render(); const b = performance.now(); document.querySelector("#topBell").click(); document.body.offsetHeight; o.zil = Math.round(performance.now() - b); closeSheet();
      let say = 0; const r0 = vAkis; vAkis = function () { say++; return r0.apply(this, arguments) }; yay("listenChats"); yay("listenNotifs"); yay("listenUsers"); yay("listenPosts"); await uyu(1500); o.cizim = say; vAkis = r0; return o });
    console.log(on + "süreler (4 kat yavaş işlemci, ms): " + JSON.stringify(r)); p._hiz = r;
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  });
  kaydet(on + "Sayfada hata yok", !p._hata.length, [...new Set(p._hata)].join(" | ").slice(0, 700));
  await ctx.close();
}
await browser.close();
const kotu = sonuc.filter(x => !x.ok);
console.log(`\n${sonuc.length - kotu.length}/${sonuc.length} kontrol geçti`);
if (kotu.length) console.log("TUTMAYANLAR:\n" + kotu.map(x => "- " + x.ad).join("\n"));
process.exit(kotu.length ? 1 : 0);
