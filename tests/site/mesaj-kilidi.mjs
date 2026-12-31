// Mesajlar kilidi (27 Aralık 2026, Berk): itirafını silmiş ya da hiç yazmamış üye sohbetlerini açamaz, itiraf yazınca geri açılır; itirafı olan ve ekip etkilenmez.
// Sunucu gerekmez (yorum-varsayilan.mjs'teki sahte KDB). Kullanım: (cd dist && python3 -m http.server 8765 &) ; node tests/site/mesaj-kilidi.mjs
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
    const g = { uid: "u_ben", owners: [], isTest: false, pushSupported: async () => false, isAdmin: async () => false, isMod: async () => false,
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

for (const [cad, cihaz] of CIHAZLAR) for (const tema of ["dark", "light"]) {
  if (tema === "light" && cad !== "iphone") continue;
  const { ctx, p } = await ac(cihaz), on = `[${cad}${tema === "light" ? " açık" : ""}] `, EK = process.env.EKRAN_DIR || "/tmp", foto = ad => p.screenshot({ path: `${EK}/mk-${cad}-${tema}-${ad}.png` });
  await p.evaluate(tema => { document.documentElement.dataset.theme = tema; window.sek = async t => { closeSheet(); state.tab = t; render(); await uyu(350) };
    window.gor = () => ({ kilit: !!document.querySelector("#mkKilit"), sohbet: document.querySelectorAll("#view .row[data-cid]").length, istek: !!document.querySelector("#istekRow"), h: (document.querySelector("#mkKilit h2") || {}).textContent, yazi: (document.querySelector("#mkKilit p") || {}).textContent || "", acik: document.querySelector("#chat").classList.contains("open") && openIdx >= 0,
      pencere: document.querySelector("#scrim").classList.contains("open") ? (document.querySelector("#sheet h2") || {}).textContent : "", tasma: document.documentElement.scrollWidth - innerWidth });
    window.durumYaz = async v => { S.dinle.listenItirafDurum(v); await uyu(300) } }, tema);
  const js = JSON.stringify; let d;
  // 1) itirafı olan üye: hiçbir şey değişmedi
  d = await p.evaluate(async () => { await sek("mesajlar"); return gor() }); kaydet(on + "İtirafı olan üyede sohbetler ve istekler yerinde", !d.kilit && d.sohbet > 5 && d.istek, js(d)); await foto("acik");
  d = await p.evaluate(async () => { openChat(0); await uyu(300); return gor() }); kaydet(on + "İtirafı olan sohbeti açıyor", d.acik && !d.pencere, js(d));
  // 2) sohbet açıkken itirafı silinir
  d = await p.evaluate(async () => { S.itiraf = S.itiraf.filter(x => x.id !== "benim1"); yay("listenPosts"); await uyu(150); await durumYaz(true); return gor() });
  kaydet(on + "Kilit gelince açık sohbet kapanıyor, kilit ekranı çıkıyor", d.kilit && !d.acik && d.sohbet === 0 && !d.istek && d.h === "Yayında itirafın kalmadı" && /Sohbetlerin duruyor/.test(d.yazi) && d.tasma <= 0, js(d)); await foto("kilit");
  d = await p.evaluate(async () => { openChat(0); await uyu(300); return gor() }); kaydet(on + "Kilitliyken sohbet hiçbir yoldan açılmıyor", !d.acik && d.pencere === "Yayında itirafın kalmadı", js(d)); await foto("pencere");
  d = await p.evaluate(async () => { closeSheet(); await uyu(300); bildirimeGit({ id: "x", type: "dm", u: state.chats[1].u, read: true, go: { chat: state.chats[1].u } }); await uyu(400); return gor() }); kaydet(on + "Bildirimden gelince de sohbet açılmıyor", !d.acik && !!d.pencere, js(d));
  d = await p.evaluate(async () => { closeSheet(); await uyu(300); showIstekler(); await uyu(300); return gor() }); kaydet(on + "İstek listesi açılmıyor", d.pencere === "Yayında itirafın kalmadı", js(d));
  d = await p.evaluate(async () => { closeSheet(); await uyu(300); showProfile("u3"); await uyu(300); const b = document.querySelector('#sheet [data-dm],#sheet [data-chat]'); b.click(); await uyu(350); return { ...gor(), dm: !!document.querySelector("#dmIn") } }); kaydet(on + "Profilden özelden yazılamıyor", !d.dm && !d.acik && d.pencere === "Yayında itirafın kalmadı", js(d));
  d = await p.evaluate(async () => { closeSheet(); await uyu(300); document.querySelector("#view") ; await sek("kesfet"); sw.mode = "eslesme"; render(); await uyu(500); return { kapali: itirafKapisiKapali(), deste: !!document.querySelector("#deck #swTop"), not: !!document.querySelector(".itk-ort") } }); kaydet(on + "Keşfet'te kaydırma kapalı", d.kapali && (!d.deste || d.not), js(d));
  d = await p.evaluate(async () => { R.ekip = { last: "merhaba", lastStaff: true }; state.me.g = "Kadın"; await sek("mesajlar"); const e = !!document.querySelector("#ekipRow"), k = document.querySelector("#kdRow"); if (k) k.click(); await uyu(300); return { e, k: !!k, p: gor().pencere } }); kaydet(on + "Destek Ekibi ve Bize anlat kilitliyken de açık", d.e && d.k && d.p === "Bize anlat", js(d)); await foto("kadin");
  d = await p.evaluate(async () => { closeSheet(); await uyu(300); document.querySelector("#mkYaz").click(); await uyu(400); return !!document.querySelector("#cfIn") }); kaydet(on + "'İtirafımı yaz' itiraf ekranını açıyor", d);
  // 3) yeni itiraf: kendiliğinden açılır
  d = await p.evaluate(async () => { closeSheet(); await uyu(300); S.itiraf.push({ id: "benim2", uid: "u_ben", t: "yeni itirafım burada duruyor", cat: "ask", r: { bende: 0, saril: 0, yok: 0 }, cm: 0, ts: Date.now(), a: null }); yay("listenPosts"); await durumYaz(false); return gor() }); kaydet(on + "Yeni itiraf yazınca sohbetler kendiliğinden geri geliyor", !d.kilit && d.sohbet > 5, js(d));
  d = await p.evaluate(async () => { openChat(0); await uyu(300); const a = gor().acik; closeChat(); await uyu(200); return a }); kaydet(on + "Kilit kalkınca sohbet açılıyor", d);
  // 4) silmeden önce uyarı
  const sil = id => p.evaluate(async id => { closeSheet(); await uyu(300); state.lastMore = id; const m = document.createElement("button"); m.dataset.more = id; m.hidden = true; document.querySelector("#view").append(m); m.click(); await uyu(300); const b = document.querySelector("#mD"); if (!b) return "menü yok"; b.click(); await uyu(300); return !!document.querySelector("#mDson") }, id);
  d = await sil("benim2"); kaydet(on + "Tek itirafını silerken uyarı var", d === true, js(d)); await foto("sil");
  await p.evaluate(async () => { S.itiraf.push({ id: "benim3", uid: "u_ben", t: "ikinci itirafım burada", cat: "ask", r: { bende: 0, saril: 0, yok: 0 }, cm: 0, ts: Date.now() - 5e6, a: null }); yay("listenPosts"); await uyu(200) });
  d = await sil("benim2"); kaydet(on + "Başka itirafı varsa uyarı yok", d === false, js(d));
  // 5) hiç yazmamış üye
  d = await p.evaluate(async () => { closeSheet(); S.itiraf = S.itiraf.filter(x => x.uid !== "u_ben"); KDB.itirafVarMi = async () => false; localStorage.removeItem(itkAnahtar()); ITK.durum = null; ITK.sor = false; yay("listenPosts"); await uyu(200); await sek("mesajlar"); await uyu(300); return gor() }); kaydet(on + "Hiç yazmamış üyede Mesajlar kapalı", d.kilit && d.h === "Önce bir itiraf yaz", js(d));
  d = await p.evaluate(async () => { state.requests = [{ u: "u5", cid: "x", first: "selam", ts: Date.now() }]; render(); await uyu(200); return gor() }); kaydet(on + "Bekleyen istek varsa sayısı yazıyor", /1 kişi sana yazmak istiyor/.test(d.yazi), js(d)); await foto("yazmamis");
  // hesabını silip dönen: cihazda "yazmış" izi var, sunucu eski itirafın saatini görüyor; hic kaydı yine de kilitler (31 Aralık 2026)
  d = await p.evaluate(async () => { state.requests = []; KDB.itirafVarMi = async () => true; localStorage.setItem(itkAnahtar(), "1"); ITK.durum = null; ITK.sor = false; await durumYaz("hic"); await sek("mesajlar"); const g = gor(); openChat(0); await uyu(300); return { ...g, acik2: gor().acik, pencere2: gor().pencere } }); kaydet(on + "Hesabını silip dönen, eski izi dursa da kilitli", d.kilit && d.h === "Önce bir itiraf yaz" && !d.acik2 && d.pencere2 === "Önce bir itiraf yaz", js(d));
  d = await p.evaluate(async () => { closeSheet(); await uyu(300); itkAcildi(); await sek("mesajlar"); const a = gor(); await durumYaz(false); return { a: a.kilit, b: gor().kilit } }); kaydet(on + "İtiraf yazar yazmaz ekran açılıyor, sunucu haberiyle de açık kalıyor", !d.a && !d.b, js(d));
  await p.evaluate(() => { localStorage.removeItem(itkAnahtar()) });
  // 6) emin olunamazsa ve ekipte kilit yok
  d = await p.evaluate(async () => { KDB.itirafVarMi = async () => null; ITK.durum = null; ITK.sor = false; render(); await uyu(300); return gor() }); kaydet(on + "Sunucudan cevap gelmezse kimse kilitlenmiyor", !d.kilit && d.sohbet > 5, js(d));
  d = await p.evaluate(async () => { R.isMod = true; await durumYaz(true); render(); await uyu(200); return gor() }); kaydet(on + "Ekip kilitlenmiyor", !d.kilit && d.sohbet > 5, js(d));
  kaydet(on + "Sayfa hatası yok", !p._hata.length, p._hata.join(" | ")); await ctx.close();
}
await browser.close(); const kotu = sonuc.filter(x => !x.ok); console.log(kotu.length ? `${kotu.length} SORUN` : `HEPSİ TEMİZ (${sonuc.length})`); process.exit(kotu.length ? 1 : 0);
