// Yasal metinler (28 Aralık 2026): uygulama içindeki pencere ve site sayfaları, listeli ve tablolu bölümler.
import fs from "node:fs";
import pw from "playwright";
const { devices } = pw, MOTOR = process.env.MOTOR || "chromium";
const SITE = process.env.HEDEF_URL || process.env.SITE || "http://localhost:8765/", BOL = (process.env.BOLUM || "").split(",").filter(Boolean);
const browser = await pw[MOTOR].launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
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

// ölçü sitenin kendi yazı tipiyle alınır, makineninki daha geniş (akis-sira.mjs'teki gibi)
const YAZI = [["latin-ext", "U+0100-02BA,U+1E00-1E9F,U+20A0-20C0"], ["latin", "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122"]].map(([a, u]) =>
  `@font-face{font-family:Figtree;font-weight:300 900;unicode-range:${u};src:url(data:font/woff2;base64,${fs.readFileSync(new URL(`./yazi/figtree-${a}.woff2`, import.meta.url)).toString("base64")}) format("woff2")}`).join("");
async function yaziTipi(p) { await p.addStyleTag({ content: YAZI }); return p.evaluate(async () => { await Promise.all([400, 500, 700].map(k => document.fonts.load(k + " 14px Figtree", "aşğıİ"))); return [...document.fonts].filter(f => /Figtree/.test(f.family) && f.status === "loaded").length >= 2 }) }

// Yasal metin penceresi ve sayfaları: her belge açılır, listeli ve tablolu bölüm çizilir, taşmaz
for (const [cad, cihaz] of CIHAZLAR) for (const tema of ["dark", "light"]) {
  if (tema === "light" && cad !== "iphone") continue;
  const { ctx, p } = await ac(cihaz), on = `[${cad}${tema === "light" ? " açık" : ""}] `; await p.evaluate(t => document.documentElement.dataset.theme = t, tema); await yaziTipi(p);
  for (const id of ["kosullar", "kvkk", "kurallar", "riza", "cerez", "basvuru"]) {
    const d = await p.evaluate(async id => { await showLegal(id); await uyu(250); const e = document.querySelector("#legal"); return { acik: e.classList.contains("open"), tas: e.scrollWidth - e.clientWidth, bos: /undefined|\[object/.test(e.innerText), li: e.querySelectorAll(".lg-liste li").length, tab: e.querySelectorAll(".lg-tab").length, h: [...e.querySelectorAll("h2")].map(x => x.textContent), m: e.querySelector(".lg-meta").textContent } }, id);
    kaydet(on + id + " açılıyor, taşmıyor, bozuk yazı yok", d.acik && d.tas <= 0 && !d.bos, JSON.stringify([d.tas, d.li, d.tab, d.m]));
    if (id === "kurallar") { kaydet(on + "İtiraf alanının kullanımı bölümü ve 4 maddesi var", d.h[1] === "İtiraf alanının kullanımı" && d.li === 4); await p.screenshot({ path: `${process.env.EKRAN_DIR || "/tmp"}/ys-${cad}-${tema}.png` }) }
    if (id === "kvkk") kaydet(on + "Tablolar duruyor", d.tab >= 1);
  }
  kaydet(on + "Onay ekranı çıkmıyor (sürüm aynı)", await p.evaluate(() => !document.querySelector("#yoAsk"))); kaydet(on + "Sayfa hatası yok", !p._hata.length, p._hata.join(" | "));
  for (const f of ["kurallar", "gizlilik", "kosullar"]) { await p.goto(SITE + f + ".html"); const d = await p.evaluate(() => ({ tas: document.documentElement.scrollWidth - innerWidth, h: (document.querySelector("h1") || {}).textContent, li: document.querySelectorAll("li").length, bos: /undefined|\[object/.test(document.body.innerText) })); kaydet(on + f + ".html düzgün", d.tas <= 0 && !d.bos && /Kuralları|KVKK|Gizlilik|Koşulları/i.test(d.h) && (f === "kurallar" ? d.li === 4 : true), JSON.stringify(d)); if (f === "kurallar") await p.screenshot({ path: `${process.env.EKRAN_DIR || "/tmp"}/yp-${cad}-${tema}.png` }) }
  await ctx.close();
}
await browser.close(); const kotu = sonuc.filter(x => !x.ok); console.log(kotu.length ? `${kotu.length} SORUN` : `HEPSİ TEMİZ (${sonuc.length})`); process.exit(kotu.length ? 1 : 0);
