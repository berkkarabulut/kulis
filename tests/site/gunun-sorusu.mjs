// Günün sorusu (29 Aralık 2026): liste tarihe bağlı, 21:00'de değişir, 60 gün dolmadan tekrar yok; aylar önceki cevap yeni cevabı engellemez; liste bitince kart boş kalmaz.
// Sunucu gerekmez (itiraf-uyari.mjs'teki sahte KDB). Kullanım: HEDEF_URL=http://localhost:8765/ node tests/site/gunun-sorusu.mjs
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

for (const [cad, cihaz] of CIHAZLAR) {
  const { ctx, p } = await ac(cihaz), on = `[${cad}] `;
  const T = s => Date.parse(s + "+03:00");
  let d = await p.evaluate(ts => ts.map(t => todayQ(t).t), ["2026-12-29T19:30:00", "2026-12-29T20:59:59", "2026-12-29T21:00:00", "2026-12-30T20:59:59", "2026-12-30T21:00:00", "2026-12-31T22:00:00", "2027-01-01T21:00:00", "2027-02-13T21:00:00", "2027-02-28T21:00:00"].map(T));
  kaydet(on + "Bugün ve yarın 21:00'e kadar aynı soru", d.slice(0, 4).every(x => x === "Bir ilişkide asla affetmeyeceğin şey ne?"));
  kaydet(on + "Günler listeyle tutuyor", d[4] === "En son kime uzun uzun mesaj yazdın?" && /^2026'da/.test(d[5]) && /^2027'de/.test(d[6]) && /Sevgililer Günü/.test(d[7]) && /Bu kıştan/.test(d[8]), JSON.stringify(d.slice(4)));
  d = await p.evaluate(b => { const g = [], son = {}; let ay = 999; for (let i = 0; i < 400; i++) { const q = todayQ(b + i * 864e5); g.push(q.t); if (i < QUESTIONS.length && son[q.t] != null) ay = Math.min(ay, i - son[q.t]); son[q.t] = i } return { dolu: g.every(x => typeof x === "string" && x.length > 4), tek: new Set(QUESTIONS).size === QUESTIONS.length || ay >= 59, ust: g.some((x, i) => i && x === g[i - 1]), ozel: g.slice(QUESTIONS.length).some(x => SORU_GUNLUK.has(x)), oz: [...SORU_GUNLUK].every(x => QUESTIONS.includes(x)), uzun: QUESTIONS.filter(x => x.length > 200 || /anne|baban|aile/i.test(x)) } }, T("2026-12-29T21:30:00"));
  kaydet(on + "400 gün boyunca soru var, 2 ay dolmadan tekrar yok, aile sorusu yok", d.dolu && d.tek && !d.ust && !d.ozel && d.oz && !d.uzun.length, JSON.stringify(d));
  // en uzun soru dahil hepsi karta sığıyor, kart ve pencere doğru soruyu gösteriyor
  d = await p.evaluate(async () => { state.myPosts.length = 0; state.tab = "akis"; render(); await uyu(400); const k = document.querySelector(".qc"), b = k.querySelector("b"), bt = document.querySelector("#qcGo"), once = b.textContent; const tas = []; for (const q of QUESTIONS) { b.textContent = q; const r = k.getBoundingClientRect(), c = bt.getBoundingClientRect(), y = b.getBoundingClientRect(); if (b.scrollWidth > b.clientWidth + 1 || c.right > r.right || y.right > c.left + 1 && y.bottom > c.top && y.top < c.bottom || y.bottom > r.bottom) tas.push(q) } b.textContent = once; bt.click(); await uyu(500); const s = document.querySelector("#sheet").textContent; closeSheet(); await uyu(300); return { ayni: once === todayQ().t && s.includes(once), tas } });
  await p.screenshot({ path: `${process.env.EKRAN_DIR || "/tmp"}/gs-${cad}.png` });
  kaydet(on + "Kart ve cevap penceresi bugünün sorusunu gösteriyor", d.ayni); kaydet(on + "Bütün sorular karta sığıyor", !d.tas.length, d.tas.join(" | "));
  d = await p.evaluate(async () => { const q = todayQ().t, dene = async ts => { state.myPosts.length = 0; state.myPosts.push({ id: "x", cat: "soru", q, t: "cevap", ts, cm: [], r: {} }); closeSheet(); await uyu(350); showConfess({ q }); await uyu(400); const a = document.querySelector("#scrim").classList.contains("open") && !!document.querySelector("#cfIn"); closeSheet(); await uyu(300); return a }; const r = { eski: await dene(Date.now() - 60 * 864e5), yeni: await dene(Date.now() - 3 * 36e5) }; state.myPosts.length = 0; return r });
  kaydet(on + "2 ay önce cevaplayan yine cevaplıyor, bugün cevaplayan ikinci kez yazamıyor", d.eski && !d.yeni, JSON.stringify(d));
  kaydet(on + "Sayfa hatası yok", !p._hata.length, p._hata.join(" | ")); await ctx.close();
}
await browser.close(); const kotu = sonuc.filter(x => !x.ok); console.log(kotu.length ? `${kotu.length} SORUN` : `HEPSİ TEMİZ (${sonuc.length})`); process.exit(kotu.length ? 1 : 0);
