// Akış seni tanısın (24 Aralık 2026): "Senin için" sırası, görülenler, "3 yeni itiraf" butonu, sona gelince eskiler.
// Sunucu gerekmez, kurulum canli-ekran.mjs ile aynı (sahte KDB). Kullanım: (cd dist && python3 -m http.server 8765 &) ; node tests/site/akis-sira.mjs
import pw from "playwright";
import fs from "node:fs";
const { chromium, devices } = pw;
// Sitenin yazı tipi (Figtree, tests/site/yazi/). Testte Google kapalı olduğu için makinenin kendi yazı tipi ölçülüyordu: GitHub'da daha geniş, Reels şeridi orada 262,
// üyenin telefonunda 222 piksel (27 Aralık 2026'nın kırmızısı). Boy ölçen adım önce bunu yükler. ac() içine konmaz: fare.mjs o fonksiyonu buradan okuyor.
const YAZI = [["latin-ext", "U+0100-02BA,U+1E00-1E9F,U+20A0-20C0"], ["latin", "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122"]].map(([a, u]) =>
  `@font-face{font-family:Figtree;font-weight:300 900;unicode-range:${u};src:url(data:font/woff2;base64,${fs.readFileSync(new URL(`./yazi/figtree-${a}.woff2`, import.meta.url)).toString("base64")}) format("woff2")}`).join("");
async function yaziTipi(p) { await p.addStyleTag({ content: YAZI }); return p.evaluate(async () => { await Promise.all([400, 500, 700].map(k => document.fonts.load(k + " 14px Figtree", "aşğıİ"))); return [...document.fonts].filter(f => /Figtree/.test(f.family) && f.status === "loaded").length >= 2 }) }
const SITE = process.env.SITE || "http://localhost:8765/", BOL = (process.env.BOLUM || "").split(",").filter(Boolean);
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const sonuc = [];
const kaydet = (ad, ok, not = "") => { sonuc.push({ ad, ok }); console.log(`${ok ? "✅" : "❌"} ${ad}${not !== "" ? " — " + not : ""}`); };
const CIHAZLAR = [["iphone", devices["iPhone 13"]], ["dar360", { viewport: { width: +(process.env.DAR || 360), height: 640 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }], ["bilgisayar", { viewport: { width: 1280, height: 800 } }]].filter(c => !process.env.CIHAZ || process.env.CIHAZ.split(",").includes(c[0]));
async function ac(cihaz) {
  const ctx = await browser.newContext({ ...cihaz, locale: "tr-TR", serviceWorkers: "block" });
  await ctx.route(/gstatic|googleapis|cloudfunctions|google|facebook|run\.app/, r => r.abort());
  await ctx.route(/assets\/kulis-db|kulis-db\.js/, r => r.fulfill({ status: 200, contentType: "text/javascript", body: "" }));
  await ctx.addInitScript(() => { try { for (const [k, v] of Object.entries({ kulis_cerez: "0", arcana_consent: "no", kulis_push_asked: "true", kulis_ds_karsila: "1", kulis_popup_gun: String(Date.now()) })) localStorage.setItem(k, v) } catch (e) {} });
  const p = await ctx.newPage(); p._hata = []; p.on("pageerror", e => p._hata.push(String(e.stack || e).replace(/\s+/g, " ").slice(0, 300)));
  await p.goto(SITE, { waitUntil: "load" }); await p.waitForFunction(() => typeof remoteEnterApp === "function" && typeof REMOTE !== "undefined" && REMOTE);
  await p.evaluate(() => {
    const S = window.S = { eskiN: 0, eskiSon: false, eski: [],  dinle: {}, cagri: [], tepki: {}, hata: {}, gecikme: 20 };
    const bos = () => { const s = Promise.resolve(null), f = () => {}; f.then = s.then.bind(s); f.catch = s.catch.bind(s); f.finally = s.finally.bind(s); return f };
    const bekle = t => new Promise(r => setTimeout(r, t));
    const g = { uid: "u_ben", owners: [], isTest: true, pushSupported: async () => false, isAdmin: async () => false, isMod: async () => false,
      userPub: async u => S.uye.find(x => x.id === u) || null, getSettings: async () => ({}), kaydirdiklarim: async () => new Set(), anonTanidik: async () => new Set(), getReal: async () => ({}), seriOku: async () => null, eslesYas: async (u, p) => ({ u: Object.fromEntries(u.map(x => [x, true])), p: Object.fromEntries(p.map(x => [x, true])) }),
      benimTepkim: async id => { S.cagri.push("benimTepkim:" + id); await bekle(S.gecikme); if (S.hata.oku > 0) { S.hata.oku--; throw Object.assign(new Error("offline"), { code: "unavailable" }) } return S.tepki[id] || null },
      react: async (id, yeni, eski) => { S.cagri.push(`react:${id}:${eski || "-"}>${yeni || "-"}`); await bekle(S.gecikme); if (S.hata.yaz > 0) { S.hata.yaz--; throw Object.assign(new Error("x"), { code: "unavailable" }) }
        if ((S.tepki[id] || null) !== (eski || null)) throw Object.assign(new Error("kural"), { code: "permission-denied" });
        const p = [...S.itiraf, ...S.eski].find(x => x.id === id); p.r = { ...p.r }; if (eski) p.r[eski]--; if (yeni) p.r[yeni] = (p.r[yeni] || 0) + 1; if (yeni) S.tepki[id] = yeni; else delete S.tepki[id]; yay("listenPosts") },
      benimAlkisim: async id => { S.cagri.push("benimAlkisim:" + id); return (S.alkis || {})[id] || 0 }, senkronYaz: async d => { S.yazilan = S.yazilan || []; S.yazilan.push(d); const s = S.senkron = S.senkron || {}; if (d.zil) s.zil = d.zil; for (const k of ["gizli", "hk"]) if (d[k]) s[k] = [...new Set([...(s[k] || []), ...d[k]])] },
      benimOylarim: async (pid, ids) => { S.cagri.push("benimOylarim:" + ids.length); await bekle(S.gecikme); return Object.fromEntries(ids.map(i => [i, (S.oy || {})[i] || null])) } };
    window.KDB = new Proxy(g, { get: (o, k) => { if (k in o) return o[k]; if (typeof k !== "string" || k === "then") return undefined; if (/^listen/.test(k)) return (...a) => { const cb = a.find(x => typeof x === "function"); S.dinle[k] = cb; setTimeout(() => yay(k), 5); return () => {} }; return (...a) => { S.cagri.push(k); return bos() } }, set: (o, k, v) => (o[k] = v, true) });
    const D = 6e4, t = Date.now();
    S.arsiv = Array.from({ length: 70 }, (_, i) => ({ id: "e" + String(i).padStart(3, "0"), uid: "u" + (i * 2 + 1) % 200, t: `eski itiraf ${i} arşivden`, cat: "ask", r: { bende: 1, saril: 0, yok: 0 }, cm: 0, ts: t - 2e9 - i * 1e6, a: null }));
    g.akisEskiMi = id => S.eski.some(p => p.id === id);
    g.eskiItiraflar = async (n = 30) => { S.eskiN++; await bekle(60); if (S.hata.eski) { S.hata.eski--; throw Object.assign(new Error("yok"), { code: "unavailable" }) } const l = S.arsiv.slice(S.eski.length, S.eski.length + n); S.eski.push(...l); yay("listenPosts"); return { idler: l.map(p => p.id), bitti: S.eski.length >= S.arsiv.length } };
    g.eskiTepki = id => { if (g.akisEskiMi(id)) S.cagri.push("eskiTepki:" + id) };
    g.eskiTazele = async id => { if (g.akisEskiMi(id)) { S.cagri.push("eskiTazele:" + id); yay("listenPosts") } };
    S.uye = Array.from({ length: 200 }, (_, i) => ({ id: "u" + i, n: "uye" + i, c: "#7CC4FF", s: ["koc", "boga", "ikizler", "yengec"][i % 4], g: i % 2 ? "Kadın" : "Erkek", age: "25-29", bio: "merhaba " + i, createdAt: t - i * 1e7, lastSeen: t - i * D }));
    S.itiraf = Array.from({ length: 150 }, (_, i) => ({ id: "p" + String(i).padStart(3, "0"), uid: "u" + (i * 2 + 1) % 200, t: `itiraf ${i} ` + "bugün içimde tuttuğum bir şeyi buraya bırakmak istedim ".repeat(1 + i % 4), cat: ["ask", "aile", "is", "okul"][i % 4], r: { bende: i % 7, saril: i % 5, yok: i % 3 }, cm: i % 6, ts: t - (i + 1) * 40 * D, a: null }));
    S.itiraf.push({ id: "benim1", uid: "u_ben", t: "kendi itirafım, uzun zaman önce yazmıştım", cat: "ask", r: { bende: 1, saril: 0, yok: 0 }, cm: 0, ts: t - 9e8, a: null });
    S.bildirim = Array.from({ length: 60 }, (_, i) => ({ id: "n" + i, type: ["cm", "react", "match"][i % 3], from: "u" + i, text: "itirafına yorum yaptı " + i, go: { post: "p000" }, ts: t - i * 9 * D, read: i > 4 }));
    S.sohbet = Array.from({ length: 40 }, (_, i) => ({ id: "c" + i, members: ["u_ben", "u" + (i * 2 + 1)], reqBy: "u_ben", status: "open", last: "son mesaj " + i, lastBy: i % 2 ? "u_ben" : "u" + (i * 2 + 1), lastAt: t - i * 30 * D, n: 5, seen: {}, ty: {} }));
    S.yorum = Array.from({ length: 40 }, (_, i) => ({ id: "y" + i, uid: "u" + i, t: `yorum ${i} ` + "buna çok katılıyorum gerçekten ".repeat(1 + i % 3), ts: t - (50 - i) * D, up: i % 4, down: 0 }));
    const kaynak = { listenUsers: () => S.uye, listenPosts: () => [...S.itiraf, ...S.eski], listenNotifs: () => S.bildirim, listenChats: () => S.sohbet, listenComments: () => S.yorum, listenSettings: () => ({}), listenMyAnon: () => [], listenBlocks: () => [], listenLikesToMe: () => [], listenPerde: () => [], listenPremium: () => null, listenEkipThread: () => null, listenSenkron: () => S.senkron || {} };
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
  await p.evaluate(() => { window.idler = () => [...document.querySelectorAll("#view article.it")].map(akKimlik); window.yas = (i, saat) => S.itiraf[i].ts = Date.now() - saat * 36e5 });
  // akıştaki tanıtım kartı (h10-akis-reklam.js, 26 Aralık 2026)
  await adim("reklam", async () => {
    kaydet(on + "Reels şeridi: ölçü sitenin kendi yazı tipiyle alınıyor", await yaziTipi(p));
    r = await p.evaluate(async () => { const o = {}, kart = () => document.querySelectorAll("#view .rk"), yer = () => { const l = [...document.querySelectorAll("#view article.it, #view .rk")], i = l.findIndex(e => e.classList.contains("rk")); return i };
      ["kulis_rk_kapat", "kulis_rk_takip", "kulis_rk_gor", "kulis_uye_ts_u_ben"].forEach(k => localStorage.removeItem(k)); RK.kapali = false; RK.soruldu = false; window.SAY = []; const e0 = msfSay; msfSay = x => { if (/^(rk|ig)/.test(x)) SAY.push(x) }; state.sort = "populer"; scrollTo(0, 0);
      const gun = 864e5; LSset("kulis_uye_ts_u_ben", Date.now()); vAkis(); o.ilkGun = kart().length;
      LSset("kulis_uye_ts_u_ben", Date.now() - 3 * gun); vAkis(); o.n = kart().length; o.yer = yer(); const e1 = document.querySelector(".rk");
      for (let i = 0; i < 5; i++) { vAkis(); render() } o.tek = kart().length; o.ayniOge = document.querySelector(".rk") === e1;
      state.sort = "yeni"; vAkis(); o.yeni = yer(); state.sort = "populer"; state.cat = "ask"; vAkis(); o.kategori = kart().length; state.cat = "hepsi"; vAkis(); o.geri = yer();
      state.tab = "mesaj"; render(); state.tab = "akis"; render(); o.sekme = yer(); const R0 = MSF.on; MSF.on = true; o.misafir = rkGoster(); MSF.on = R0;
      const a = document.querySelector(".rk-kart"), x = document.querySelector(".rk-x"), im = document.querySelector(".rk-res img"); o.href = a.href; o.hedef = a.target; o.gorunmeden = SAY.length;
      a.scrollIntoView({ block: "center" }); await olana(() => im.complete && im.naturalWidth > 0); o.resim = im.naturalWidth; await uyu(1700); o.gor = SAY.join();
      const c = document.querySelector(".rk").getBoundingClientRect(), b = a.getBoundingClientRect(), xr = x.getBoundingClientRect(); o.tasma = document.documentElement.scrollWidth <= innerWidth + 1 && c.left >= 0 && c.right <= innerWidth + 1; o.boy = Math.min(b.height, xr.height, xr.width) >= 44; o.boyu = Math.round(c.height); o.sahteKalin = [...document.querySelectorAll(".rk *")].filter(e => { const y = getComputedStyle(e); return /Newsreader/.test(y.fontFamily) && (y.fontStyle === "italic" ? +y.fontWeight > 500 : ![400, 600].includes(+y.fontWeight)) }).length;
      const ray = document.querySelector(".rk-ray"), kl = [...document.querySelectorAll(".rk-kart")], tk = document.querySelector(".rk-takip"); o.takip = tk.href; o.kartlar = kl.map(e => e.dataset.rk).join(); o.uc = kl.length; o.kayar = ray.scrollWidth > ray.clientWidth + 20; o.kesik = kl.filter(e => { const m = e.querySelector(".rk-m span"); return m.scrollHeight > m.clientHeight + 1 }).length;
      ray.scrollTo({ left: 9999, behavior: "instant" }); await uyu(300); const s3 = kl[2].getBoundingClientRect(), rr = ray.getBoundingClientRect(); o.sonGorunur = s3.right <= rr.right + 1; const kx = ray.scrollLeft; render(); vAkis(); await uyu(200); o.yerinde = Math.abs(document.querySelector(".rk-ray").scrollLeft - kx) <= 2 && kx > 0; ray.scrollTo({ left: 0, behavior: "instant" }); await uyu(200);
      o.resimler = (await Promise.all(RK_REELS.map(async x => (await fetch("icons/reklam/" + x[1] + ".webp")).ok))).every(Boolean); o.uzun = RK_REELS.filter(x => x[2].length > 85).length; const tm = ["kulis_rk_bugun", "kulis_rk_son"], sak = tm.map(k => localStorage.getItem(k)), sil = () => tm.forEach(k => localStorage.removeItem(k)), ad = l => l.map(x => x[1]);
      // 30 gün boyunca her gün giren üye: dünkü video bugün gelmez, hepsi sırayla döner, gün içinde değişmez
      sil(); const son = Date.parse("2027-01-02T10:00+03:00"), gs = []; for (let g = 1; g <= 30; g++) { gs.push(ad(rkUclu(g, son))); rkGorduIsle(); if (ad(rkUclu(g, son)).join() !== gs[g - 1].join()) o.gunIcindeOynadi = true }
      o.enYeni = gs[0].join() === ad(RK_REELS.slice(0, 3)).join(); o.tekrar = gs.slice(1).filter((l, i) => l.some(x => gs[i].includes(x))).length; o.farkli = gs.every(l => new Set(l).size === 3); const tur = Math.ceil(RK_REELS.length / 3); o.hepsiDoner = new Set(gs.slice(0, tur).flat()).size === RK_REELS.length;
      // çıkış saati: gelmeden görünmez, gelince gün içinde başa geçer
      const y = [["", "yeniV", "x", "2026-12-29T12:30+03:00"], ...RK_REELS.slice(-6)], asilL = RK_REELS.splice(0), t0 = Date.parse("2026-12-29T12:29+03:00"); RK_REELS.push(...y); sil(); o.once = ad(rkUclu(5, t0)).includes("yeniV"); rkGorduIsle(); const s1 = ad(rkUclu(5, t0 + 6e4)); o.sonra = s1[0] === "yeniV" && new Set(s1).size === 3; RK_REELS.splice(0); RK_REELS.push(...asilL);
      sil(); tm.forEach((k, i) => sak[i] !== null && localStorage.setItem(k, sak[i]));
      // boy o gün hangi üç Reels'in geldiğine bağlı: bütün günler ölçülür ki bir gün yanıp ertesi gün kaybolan kırmızı olmasın
      const g0 = RK.gun, asil = document.querySelector(".rk"); const ts = RK_REELS.map(x => x[3]); RK_REELS.forEach(x => { x[3] = "" }); o.boylar = RK_REELS.map((_, g) => { RK.gun = g + 1; const e = rkKur(); rkGorduIsle(); asil.after(e); const b = Math.round(e.getBoundingClientRect().height); e.remove(); return b }); RK_REELS.forEach((x, i) => { if (ts[i]) x[3] = ts[i]; else x.length = 3 }); sil(); RK.gun = g0; return o });
    await p.screenshot({ path: `/tmp/rk-${cad}.png` });
    kaydet(on + "Tanıtım kartı: üye olduğu gün yok, sonra 3. itirafın altında bir tane", r.ilkGun === 0 && r.n === 1 && r.yer === 3 && r.tek === 1 && r.ayniOge && r.yeni === 3 && r.geri === 3 && r.sekme === 3, JSON.stringify(r));
    kaydet(on + "Tanıtım kartı: kategori ve misafirde yok", r.kategori === 0 && r.misafir === false);
    kaydet(on + "Tanıtım kartı: adres doğru, resim geliyor, taşma yok, butonlar parmağa yetiyor", /^https:\/\/www\.instagram\.com\/(reel\/[\w-]+|kulistrsohbet\/reels)\/$/.test(r.href) && r.takip === "https://www.instagram.com/kulistrsohbet/" && r.hedef === "_blank" && r.resim > 0 && r.tasma && r.boy && r.boyu <= 250, String(r.boyu));
    kaydet(on + "Reels şeridi: 3 video, kaydırınca sonuncu görünüyor, yazı kesilmiyor, çizimde kaydırdığın yerde kalıyor", r.sahteKalin === 0 && r.uc === 3 && r.kayar && r.sonGorunur && r.kesik === 0 && r.yerinde, JSON.stringify(r));
    kaydet(on + "Reels şeridi: hangi gün olursa olsun boyu 250 pikseli geçmiyor", r.boylar.length > 2 && r.boylar.every(b => b > 0 && b <= 250), r.boylar.join(" "));
    kaydet(on + "Reels şeridi: yeni üyeye en yeniler, her gün başka üçlü, dünkü video bugün gelmiyor, hepsi dönüyor", r.enYeni && r.tekrar === 0 && r.farkli && !r.gunIcindeOynadi && r.hepsiDoner, JSON.stringify([r.enYeni, r.tekrar, r.farkli, r.gunIcindeOynadi, r.hepsiDoner]));
    kaydet(on + "Reels şeridi: çıkış saati gelmeyen görünmüyor, gelince başa geçiyor; bütün kapaklar var, özetler kısa", !r.once && r.sonra && r.resimler && r.uzun === 0, JSON.stringify([r.once, r.sonra, r.resimler, r.uzun]));
    // kapak ilk istekte takılırsa boş kalmaz (29 Aralık 2026: bir kere yüklenemeyen kapak sayfa kapanana kadar boş duruyordu)
    { let ilk = 0; const kes = u => /icons\/reklam\//.test(String(u)), keser = ro => { ilk++; return ilk <= 3 ? ro.abort() : ro.continue() }; await p.context().route(kes, keser);
      const k = await p.evaluate(async () => { if (RK.el) RK.el.remove(); RK.el = null; rkYerlestir(); const l = [...document.querySelectorAll(".rk-res img")]; await uyu(300); const o = { once: l.filter(i => i.naturalWidth).length, n: l.length }; o.geldi = await olana(() => l.every(i => i.naturalWidth > 0), 9000); return o });
      await p.context().unroute(kes, keser); kaydet(on + "Reels şeridi: yüklenemeyen kapak kendiliğinden yeniden geliyor", ilk > 3 && k.n === 3 && k.once === 0 && k.geldi, JSON.stringify({ ...k, ilk })) }
    kaydet(on + "Tanıtım kartı: ekranda durunca bir kez sayılıyor", r.gorunmeden === 0 && r.gor === "rkGor", r.gor);
    // kartın altındayken canlı değişiklik gelince okunan itiraf yerinden oynamaz; en üste yeni itiraf da kaydırmaz
    r = await p.evaluate(async () => { const o = {}, l = [...document.querySelectorAll("#view article.it")]; l[9].scrollIntoView({ block: "start" }); scrollBy(0, -100); await uyu(200); const id = akKimlik(l[9]), y = l[9].getBoundingClientRect().top, bul = () => [...document.querySelectorAll("#view article.it")].find(e => akKimlik(e) === id);
      S.itiraf[3].r = { ...S.itiraf[3].r, saril: 40 }; yay("listenPosts"); await uyu(500); o.k1 = Math.round(bul().getBoundingClientRect().top - y); S.itiraf.unshift({ ...S.itiraf[0], id: "yeniX", t: "yepyeni itiraf", ts: Date.now() }); yay("listenPosts"); await uyu(500); o.k2 = Math.round(bul().getBoundingClientRect().top - y); S.itiraf.shift(); yay("listenPosts"); await uyu(300);
      const y3 = bul().getBoundingClientRect().top; RK.el.remove(); o.n = document.querySelectorAll(".rk").length; scrollTo(0, 0); await uyu(300); vAkis();
      document.querySelector(".rk-x").click(); o.kapandi = document.querySelectorAll(".rk").length; vAkis(); o.gelmez = document.querySelectorAll(".rk").length; RK.kapali = false; vAkis(); o.kayitli = document.querySelectorAll(".rk").length; LSset("kulis_rk_kapat", Date.now() - 15 * 864e5); vAkis(); o.on5 = document.querySelectorAll(".rk").length;
      const v1 = document.querySelector(".rk-kart"), a = document.querySelector(".rk-takip"); for (const e of [v1, a]) e.addEventListener("click", x => x.preventDefault(), { once: true }); v1.click(); vAkis(); o.videoSonra = document.querySelectorAll(".rk").length; a.click(); vAkis(); o.tikSonra = document.querySelectorAll(".rk").length; o.ig = !!localStorage.getItem("kulis_ig_tik"); R.admin = true; o.admin = rkGoster(); R.admin = false; o.say = SAY.join(); return o });
    kaydet(on + "Tanıtım kartı: altındaki itirafı okurken sayfa kaymıyor", Math.abs(r.k1) <= 1 && Math.abs(r.k2) <= 1, JSON.stringify(r));
    kaydet(on + "Tanıtım kartı: kapatınca 14 gün yok, takip edince yok, yönetici hep görüyor", r.kapandi === 0 && r.gelmez === 0 && r.kayitli === 0 && r.on5 === 1 && r.tikSonra === 0 && r.ig && r.admin === true && /rkKapat/.test(r.say) && /rkTik/.test(r.say) && /rkTakip/.test(r.say) && r.videoSonra === 1 && /igTik/.test(r.say), JSON.stringify(r));
    await p.evaluate(async () => { ["kulis_rk_kapat", "kulis_rk_takip", "kulis_ig_tik"].forEach(k => localStorage.removeItem(k)); LSset("kulis_uye_ts_u_ben", Date.now()); vAkis(); await uyu(200) });
  });
  await adim("tepkisor", async () => {
    r = await p.evaluate(async () => { const o = {}, sor = (ad = "benimTepkim:") => S.cagri.filter(x => x.startsWith(ad)).map(x => x.slice(ad.length)); o.acilis = new Set(sor()).size; o.toplam = S.itiraf.length; o.hepsi = idler().every(x => sor().includes(x)); o.cizili = idler().length;
      o.alkisAcilis = sor("benimAlkisim:").length; const uzak = S.itiraf.map(x => x.id).find(x => !idler().includes(x)); o.uzak = uzak;
      // çizilmemiş itirafta başka cihazdaki tepki: sayısı değişir ama sorulmaz, kaydırıp gelince dolu görünür
      S.tepki[uzak] = "bende"; const u = S.itiraf.find(x => x.id === uzak); u.r = { ...u.r, bende: (u.r.bende || 0) + 1 }; u.al = 4; S.alkis = { [uzak]: 2 }; yay("listenPosts"); await uyu(2600); o.uzakSoruldu = sor().includes(uzak);
      const n0 = sor().length; for (let i = 0; i < 4; i++) { render(); await uyu(200) } o.tekrar = sor().length - n0;
      for (let i = 0; i < 60 && !idler().includes(uzak); i++) { scrollTo(0, document.documentElement.scrollHeight); await uyu(80) } o.geldi = idler().includes(uzak); o.dolu = await olana(() => { const b = document.querySelector(`#view [data-react="${uzak}:bende"]`); return b && b.getAttribute("aria-pressed") === "true" }, 4000);
      o.alkisDolu = await olana(() => { const b = document.querySelector(`#view [data-alkis="${uzak}"]`); return b && b.getAttribute("aria-pressed") === "true" }, 4000); await uyu(700); o.sonra = idler().every(x => sor().includes(x)); o.kez = Math.max(...Object.values(sor().reduce((a, x) => (a[x] = (a[x] || 0) + 1, a), {}))); scrollTo(0, 0); return o });
    kaydet(on + "Tepki sorma: açılışta sadece çizilen itiraflar soruluyor", r.hepsi && r.acilis > 0 && r.acilis <= 60 && r.acilis < r.toplam / 2, JSON.stringify(r)); kaydet(on + "Tepki sorma: çizilmemiş itiraf sorulmuyor, yeniden çizim tekrar sormuyor", !r.uzakSoruldu && r.tekrar === 0, `${r.uzakSoruldu} / ${r.tekrar}`);
    kaydet(on + "Tepki sorma: kaydırınca başka cihazdaki tepki ve alkış dolu geliyor", r.geldi && r.dolu && r.alkisDolu && r.sonra, JSON.stringify(r));
    r = await p.evaluate(async () => { const o = {}, sor = () => S.cagri.filter(x => x.startsWith("benimTepkim:")).map(x => x.slice(12)); state.sort = "yeni"; scrollTo(0, 0); vAkis(); await uyu(300); TEPKI_SORULDU.clear(); const id = S.itiraf.map(x => x.id).find(x => !idler().includes(x)); S.tepki[id] = "bende"; { const q = S.itiraf.find(x => x.id === id); q.r = { ...q.r, bende: (q.r.bende || 0) + 1 }; yay("listenPosts") } state.react[id] = null; S.cagri = []; await uyu(200); showPost(id); o.dolu = await olana(() => { const b = document.querySelector(`#sheet [data-react="${id}:bende"]`); return b && b.getAttribute("aria-pressed") === "true" }, 5000); o.soruldu = sor().includes(id);
      // açık pencerede yorum yazarken başka cihazdaki tepki gelirse yazı ve klavye durur
      const t = document.querySelector("#cmIn"); t.focus(); t.value = "yarım yor"; t.dispatchEvent(new Event("input", { bubbles: true })); delete S.tepki[id]; const q = S.itiraf.find(x => x.id === id); q.r = { ...q.r, bende: Math.max(0, (q.r.bende || 0) - 1) }; yay("listenPosts"); o.bosaldi = await olana(() => { const b = document.querySelector(`#sheet [data-react="${id}:bende"]`); return b && b.getAttribute("aria-pressed") !== "true" }, 6000); const t2 = document.querySelector("#cmIn"); o.yazi = t2.value; o.odak = document.activeElement === t2; t2.value = "";
      closeSheet(); state.sort = "populer"; vAkis(); return o });
    kaydet(on + "Tepki sorma: açık itirafta tepki değişince yazdığın yorum ve klavye duruyor", r.bosaldi && r.yazi === "yarım yor" && r.odak, JSON.stringify(r)); kaydet(on + "Tepki sorma: listede çizilmemiş itiraf açılınca tepkim görünüyor", r.soruldu && r.dolu, JSON.stringify(r));
  });
  await adim("sira", async () => {
    r = await p.evaluate(async () => { const o = {}; state.tab = "akis"; state.sort = "populer"; GOR.m = {}; state.react = {}; scrollTo(0, 0);
      S.itiraf.forEach((x, i) => { x.r = { bende: 2, saril: 0, yok: 0 }; x.cm = 0; x.ts = Date.now() - (i + 1) * 36e5 });
      const k = (i, saat, tep, cm = 0) => { const x = S.itiraf[i]; x.ts = Date.now() - saat * 36e5; x.r = { bende: tep, saril: 0, yok: 0 }; x.cm = cm; return x.id };
      const eskiCok = k(10, 24 * 9, 80), taze = k(11, .3, 0), konusulan = k(12, 5, 14, 6), gorulen = k(13, 5, 14, 6), tepkili = k(14, 5, 14, 6), tekrar = k(15, 6, 14, 9);
      GOR.m[gorulen] = [1, 6]; GOR.m[tekrar] = [1, 1]; GOR.t = 1; GOR.u = R.uid; S.tepki[tepkili] = state.react[tepkili] = "bende"; yay("listenPosts"); await uyu(150); akSiraSifirla(); AKC.n = 200; render(); await uyu(100);
      const l = idler(), y = x => l.indexOf(x); Object.assign(o, { konusulan: y(konusulan), taze: y(taze), eskiCok: y(eskiCok), gorulen: y(gorulen), tepkili: y(tepkili), tekrar: y(tekrar), ad: document.querySelector("#auSira").textContent.trim() });
      let ust = 0; for (let i = 3; i < 60; i++) { const u = id => { const q = allPosts().find(z => z.id === id); return q && !q.anon ? q.u : null }; if (u(l[i]) && u(l[i]) === u(l[i - 1])) ust++ } o.ust = ust; o.feat = (document.querySelector("#view .feat [data-more]") || { dataset: {} }).dataset.more || null; o.eskiCokId = eskiCok; return o });
    kaydet(on + "Sıra: konuşulan ve taze itiraf en üstlerde", r.konusulan >= 0 && r.konusulan < 3 && r.taze < 6, JSON.stringify(r));
    kaydet(on + "Sıra: 9 günlük çok tepkili itiraf artık üstte durmuyor", r.eskiCok > r.konusulan && r.eskiCok > r.taze && r.eskiCok > 2, String(r.eskiCok));
    kaydet(on + "Sıra: gördüğüm ve tepki verdiğim geride", r.gorulen > r.konusulan + 5 && r.tepkili > r.konusulan + 5, `${r.gorulen} / ${r.tepkili}`);
    kaydet(on + "Sıra: gördüğüm itirafa yeni yorumlar gelince geri yükseliyor", r.tekrar < r.gorulen, `${r.tekrar} < ${r.gorulen}`);
    kaydet(on + "Sıra: aynı kişi üst üste gelmiyor", r.ust === 0, String(r.ust)); kaydet(on + "Sıra: butonda Senin için yazıyor", r.ad === "Senin için", r.ad);
    kaydet(on + "\"Bugün en çok sarılan\" son 24 saatten", r.feat && r.feat !== r.eskiCokId, String(r.feat));
  });
  // 2 Ocak 2027: "Haftanın" listesi kalktı, haftanın en iyileri Senin için'e serpildi
  await adim("hafta", async () => {
    r = await p.evaluate(async () => { const o = {}, asil = JSON.stringify([S.itiraf, S.tepki, state.react, GOR.m]); state.tab = "akis"; state.cat = "hepsi"; state.sort = "populer"; GOR.m = {}; state.react = {}; S.tepki = {}; scrollTo(0, 0);
      S.itiraf.forEach((x, i) => { x.r = { bende: 2, saril: 0, yok: 0 }; x.cm = 0; x.ts = Date.now() - (i + 1) * 6e5 });
      const k = (i, saat, tep) => { const x = S.itiraf[i]; x.ts = Date.now() - saat * 36e5; x.r = { bende: tep, saril: 0, yok: 0 }; return x.id };
      const iyi = [k(110, 120, 30), k(111, 130, 28), k(112, 140, 26)], gorulen = k(113, 125, 40), tepkili = k(114, 125, 40), gecen = k(115, 24 * 8, 90); GOR.m[gorulen] = [1, 0]; GOR.t = 1; GOR.u = R.uid; S.tepki[tepkili] = state.react[tepkili] = "bende";
      yay("listenPosts"); await uyu(150); akSiraSifirla(); AKC.n = 200; render(); await uyu(100); let l = idler().filter(x => x !== SIRA.feat); o.iyi = iyi.map(x => l.indexOf(x)); o.geri = [gorulen, tepkili, gecen].map(x => l.indexOf(x)); o.cift = new Set(l).size === l.length && l.length >= 150;
      GOR.m[iyi[0]] = [1, 0]; akSiraSifirla(); render(); await uyu(100); l = idler().filter(x => x !== SIRA.feat); o.sonra = iyi.map(x => l.indexOf(x));
      document.querySelector("#auSira").click(); o.menu = [...document.querySelectorAll("#auMenu [data-au]")].map(x => x.dataset.au + ":" + x.getAttribute("aria-checked")).join(); document.querySelector('#auMenu [data-au="yeni"]').click(); await uyu(100); o.yeniAd = document.querySelector("#auSira").textContent.trim(); o.yeniIlk = idler()[0] === allPosts().slice().sort((a, b) => b.ts - a.ts)[0].id;
      [S.itiraf, S.tepki, state.react, GOR.m] = JSON.parse(asil); state.sort = "populer"; yay("listenPosts"); await uyu(150); akSiraSifirla(); render(); return o });
    kaydet(on + "Haftanın en iyileri Senin için'de 4., 9. ve 14. sırada", r.iyi.join() === "3,8,13" && r.cift, JSON.stringify(r));
    kaydet(on + "Haftanın en iyileri: gördüğüm, tepki verdiğim ve 7 günü geçen öne çıkmıyor", r.geri.every(x => x > 20) && r.sonra[0] > 20 && r.sonra[1] === 3 && r.sonra[2] === 8, JSON.stringify(r));
    kaydet(on + "Menü: önce Yeni, sonra Senin için; Haftanın yok, açılış Senin için", r.menu === "yeni:false,populer:true" && r.yeniAd === "Yeni" && r.yeniIlk, JSON.stringify(r));
  });
  await adim("sabit", async () => {
    r = await p.evaluate(async () => { const o = {}; scrollTo(0, 0); AKC.n = 20; render(); await uyu(100); SIRA.ilk = 1; const once = idler().slice(0, 12), id = once[1]; document.querySelector(`#view [data-react="${id}:bende"]`).click(); await uyu(900); o.ayni = idler().slice(0, 12).join() === once.join();
      S.itiraf[40].r = { bende: 99, saril: 0, yok: 0 }; yay("listenPosts"); await uyu(150); o.ayni2 = idler().slice(0, 12).join() === once.join();
      S.itiraf.unshift({ ...S.itiraf[5], id: "yy_1", t: "sıra kurulduktan sonra gelen", ts: Date.now() }); yay("listenPosts"); await uyu(150); o.yeniUst = idler().filter(x => x !== SIRA.feat)[0] === "yy_1"; akSiraSifirla(); render(); o.yenilenince = idler().slice(0, 12).join() !== once.join(); return o });
    kaydet(on + "Sıra: beğenince ya da başkası beğenince kartlar yer değiştirmiyor", r.ayni && r.ayni2, JSON.stringify(r)); kaydet(on + "Sıra: yeni gelen en üste giriyor", r.yeniUst); kaydet(on + "Sıra: yenileyince baştan kuruluyor", r.yenilenince);
  });
  await adim("goruldu", async () => {
    r = await p.evaluate(async () => { const o = {}; GOR.m = {}; GOR.once.clear(); akSiraSifirla(); scrollTo(0, 0); render(); scrollTo(0, 900); await uyu(2600); o.n = Object.keys(GOR.m).length; o.kayit = Object.keys(JSON.parse(localStorage.getItem("kulis_gor") || "{}").m || {}).length;
      const e = [...document.querySelectorAll("#view article.it")].filter(x => { const b = x.getBoundingClientRect(); return b.top > 70 && b.bottom < innerHeight - 90 }).map(akKimlik); o.tam = e.every(x => GOR.m[x]); GOR.m = {}; GOR.once.clear();
      for (let y = 900; y < 9000; y += 900) { scrollTo(0, y); await uyu(130) } o.hizli = Object.keys(GOR.m).length; return o });
    kaydet(on + "Görüldü: durup okunan itiraf işaretleniyor, cihaza kaydediliyor", r.n > 0 && r.kayit === r.n && r.tam, JSON.stringify(r)); kaydet(on + "Görüldü: hızlı kaydırıp geçilen işaretlenmiyor", r.hizli === 0, String(r.hizli));
  });
  await adim("yenibuton", async () => {
    r = await p.evaluate(async () => { const o = {}; state.sort = "populer"; render(); scrollTo(0, 3000); await uyu(200); const c = sec("#view article.it blockquote"); for (let i = 0; i < 3; i++) S.itiraf.unshift({ ...S.itiraf[9], id: "yb" + i, uid: "u" + (i * 2 + 1), t: "yeni buton denemesi " + i, ts: Date.now() + i }); yay("listenPosts"); await uyu(200);
      const b = document.querySelector("#akYeni"), k = b && b.getBoundingClientRect(); o.yazi = b && b.textContent; o.kay = kay("#view article.it blockquote", c); o.icinde = k && k.left >= 0 && k.right <= innerWidth && k.top >= 0 && k.height >= 44; o.ustte = k && document.elementFromPoint(k.left + k.width / 2, k.top + k.height / 2) === b; return o });
    if (process.env.EKRAN) await p.screenshot({ path: `${process.env.EKRAN}/${cad}-yeni.png` });
    Object.assign(r, await p.evaluate(async () => { const o = {}; document.querySelector("#akYeni").click(); await uyu(300); o.basta = scrollY < 50; o.var = idler().filter(x => x !== SIRA.feat).slice(0, 3).every(x => /^yb/.test(x)); o.gitti = !document.querySelector("#akYeni"); return o }));
    kaydet(on + "Yeni itiraf butonu: sayı doğru, okunan yer kaymıyor", r.yazi === "3 yeni itiraf" && Math.abs(r.kay) <= 2, JSON.stringify(r)); kaydet(on + "Yeni itiraf butonu: ekrana sığıyor, üstü kapanmıyor", r.icinde && r.ustte);
    kaydet(on + "Yeni itiraf butonu: basınca başa çıkıp yenileri gösteriyor", r.basta && r.var && r.gitti);
  });
  await adim("eski", async () => {
    r = await p.evaluate(async () => { const o = {}; S.eskiN = 0; scrollTo(0, 0); render(); await uyu(300); o.acilista = S.eskiN; for (let i = 0; i < 90 && !(AKESK.bitti && !AKC.kalan.length); i++) { scrollTo(0, document.documentElement.scrollHeight); await uyu(90) } await uyu(200);
      const l = idler(); o.tek = new Set(l).size === l.length; o.hepsi = l.length === akListe().length; o.eski = l.filter(x => /^e\d/.test(x)).length; o.cagri = S.eskiN; o.son = (document.querySelector("#akEski") || {}).textContent; o.deste = !swipePool().some(c => /^e\d/.test(c.id));
      const c = sec("#view article.it blockquote"); yay("listenPosts"); await uyu(200); o.kay = c ? kay("#view article.it blockquote", c) : 0;
      const id = "e069", b = () => document.querySelector(`#view [data-react="${id}:bende"]`); b().click(); await uyu(700); o.tepki = b().getAttribute("aria-pressed") === "true" && /2/.test(b().textContent) && S.cagri.includes("eskiTazele:" + id);
      const e2 = [...document.querySelectorAll('#view [data-more="e066"]')][0]; e2.scrollIntoView({ block: "center" }); await uyu(200); S.eski = S.eski.filter(x => x.id !== "e066"); yay("listenPosts"); await uyu(200); o.silinen = !idler().includes("e066"); o.sy = Math.round(scrollY);
      scrollTo(0, 0); await uyu(400); o.basaDon = idler().length > 0 && !/^e\d/.test(idler()[1]); return o });
    if (process.env.EKRAN) { await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(200); await p.screenshot({ path: `${process.env.EKRAN}/${cad}-bas.png` }) }
    kaydet(on + "Eskiler: açılışta hiç okunmuyor", r.acilista === 0, String(r.acilista)); kaydet(on + "Eskiler: kaydırdıkça en başa kadar geliyor, tekrar yok", r.tek && r.hepsi && r.eski === 70 && r.cagri <= 4, JSON.stringify(r));
    kaydet(on + "Eskiler: bitince yazıyor", /En başa geldin/.test(r.son || ""), r.son); kaydet(on + "Eskiler: Eşleş kartlarına karışmıyor", r.deste); kaydet(on + "Eskiler: canlı veri gelince okunan yer kaymıyor", Math.abs(r.kay) <= 2, r.kay + " px");
    kaydet(on + "Eskiler: tepki verince sayı güncelleniyor", r.tepki); kaydet(on + "Eskiler: silinen okurken de listeden çıkıyor", r.silinen, String(r.sy)); kaydet(on + "Eskiler: başa dönünce sıra bozulmuyor", r.basaDon);
    r = await p.evaluate(async () => { const o = {}; S.eski = []; AKESK.bitti = false; yay("listenPosts"); await uyu(100); S.hata.eski = 1; scrollTo(0, 0); render(); while (AKC.kalan.length) { scrollTo(0, document.documentElement.scrollHeight); await uyu(60) } scrollTo(0, document.documentElement.scrollHeight); await uyu(300); const k = () => document.querySelector("#akEski"); o.hata = /yüklenemedi/.test(k().textContent) && !!k().querySelector("button"); k().querySelector("button").click(); await uyu(400); o.sonra = idler().some(x => /^e\d/.test(x));
      ARA = "arşivden"; S.eski = []; yay("listenPosts"); AKESK.bitti = false; state.tab = "akis"; scrollTo(0, 0); AKC.imza = ""; vAkis(); await uyu(200); o.araBos = idler().length; o.araBtn = k() && k().textContent.trim(); const n0 = S.eskiN; dispatchEvent(new Event("scroll")); await uyu(200); o.kendi = S.eskiN === n0; k().querySelector("button").click(); await uyu(500); o.araSonra = idler().length; ARA = ""; AKC.imza = ""; vAkis(); return o });
    kaydet(on + "Eskiler: yüklenemezse Tekrar dene çıkıyor ve çalışıyor", r.hata && r.sonra, JSON.stringify(r)); kaydet(on + "Arama: eskilerde de ara butonu çalışıyor, kendiliğinden bütün geçmişi okumuyor", r.araBos === 0 && r.araBtn === "Daha eskilerde de ara" && r.kendi && r.araSonra > 10, JSON.stringify(r));
  });
  kaydet(on + "Sayfada hata yok", !p._hata.length, [...new Set(p._hata)].join(" | ").slice(0, 700));
  await ctx.close();
}
await browser.close();
const kotu = sonuc.filter(x => !x.ok);
console.log(`\n${sonuc.length - kotu.length}/${sonuc.length} kontrol geçti`);
if (kotu.length) console.log("TUTMAYANLAR:\n" + kotu.map(x => "- " + x.ad).join("\n"));
process.exit(kotu.length ? 1 : 0);
