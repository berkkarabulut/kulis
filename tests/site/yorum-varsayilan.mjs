// Yorum kutusunda hazır gelen seçim (27 Aralık 2026, Berk): anonim itirafta "Anonim", takma adla yazılmışta "Takma adımla" seçili açılır.
// Kişi değiştirince gönderene, canlı güncelleme gelene ve yorum gidene kadar seçimi yerinde kalır; başka itiraf açılınca o itirafa göre gelir.
// Sunucu gerekmez (canli-ekran.mjs'teki sahte KDB). Kullanım: (cd dist && python3 -m http.server 8765 &) ; node tests/site/yorum-varsayilan.mjs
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
  const { ctx, p } = await ac(cihaz), on = `[${cad}] `, EK = process.env.EKRAN_DIR || "/tmp";
  await p.evaluate(() => {
    const t = Date.now(), a = { g: "Kadın" }, r = { bende: 1, saril: 0, yok: 0 };
    S.yorum = S.yorum.slice(0, 2);
    S.itiraf.unshift({ id: "anonbir", anon: true, uid: "anon", t: "anonim yazılmış itiraf", cat: "ask", r, cm: 2, ts: t - 1e5, a }, { id: "anonben", anon: true, uid: "anon", t: "kendi anonim itirafım", cat: "ask", r, cm: 0, ts: t - 2e5, a });
    KDB.anonYorum = async (id, v) => { S.cagri.push(`ANON:${id}:${v}`); return {} }; KDB.addComment = async (id, v) => { S.cagri.push(`AD:${id}:${v}`); return {} };
    R.myAnon = new Set(["anonben"]); window.itirafKapisiKapali = () => false; yay("listenPosts");
    window.durum = () => { const b = k => document.querySelector(`#sheet [data-cmkim="${k}"]`).getAttribute("aria-pressed") === "true";
      return { sec: b("anon") && !b("ad") ? "anon" : b("ad") && !b("anon") ? "ad" : "karisik", not: !document.querySelector("#cmKimNot").hidden, maske: !!document.querySelector("#cmAv .anon-cm-av"), yer: document.querySelector("#cmIn").placeholder } };
    window.git = async v => { const t = document.querySelector("#cmIn"); t.value = v; t.dispatchEvent(new Event("input", { bubbles: true })); document.querySelector("#cmGo").click(); await uyu(300); return S.cagri.filter(x => /^(ANON|AD):/.test(x)).pop() };
    window.ackapa = async id => { closeSheet(); await uyu(350); showPost(id); await uyu(250); return durum() };
  });
  const anonMu = d => d.sec === "anon" && d.not && d.maske && d.yer === "Anonim yorum yaz", adMi = d => d.sec === "ad" && !d.not && !d.maske && d.yer === "Yorum yaz", js = JSON.stringify;
  let d = await p.evaluate(() => ackapa("anonbir")); kaydet(on + "Anonim itirafta Anonim seçili geliyor", anonMu(d), js(d)); await p.screenshot({ path: `${EK}/yv-${cad}-anonim.png` });
  let g = await p.evaluate(() => git("dokunmadan yazdım")); kaydet(on + "Hiçbir şeye dokunmadan gönderince anonim gidiyor", g === "ANON:anonbir:dokunmadan yazdım", g);
  d = await p.evaluate(() => ackapa("p005")); kaydet(on + "Takma adla yazılmış itirafta Takma adımla seçili geliyor", adMi(d), js(d)); await p.screenshot({ path: `${EK}/yv-${cad}-adla.png` });
  g = await p.evaluate(() => git("adımla yazdım")); kaydet(on + "Hiçbir şeye dokunmadan gönderince takma adla gidiyor", g === "AD:p005:adımla yazdım", g);
  d = await p.evaluate(() => ackapa("anonben")); kaydet(on + "Kendi anonim itirafında da Anonim seçili", anonMu(d), js(d));
  // değiştirme: seçim yerinde kalır
  d = await p.evaluate(async () => { await ackapa("anonbir"); document.querySelector('[data-cmkim="ad"]').click(); return durum() }); kaydet(on + "Anonimden takma ada geçilebiliyor", adMi(d), js(d));
  d = await p.evaluate(async () => { yay("listenComments"); await uyu(150); showPost("anonbir"); await uyu(200); return durum() }); kaydet(on + "Canlı yorum ve yeniden çizim seçimi geri almıyor", adMi(d), js(d));
  g = await p.evaluate(() => git("değiştirip yazdım")); d = await p.evaluate(() => durum()); kaydet(on + "Değiştirilen seçimle gidiyor, gönderince de korunuyor", g === "AD:anonbir:değiştirip yazdım" && adMi(d), g + " " + js(d));
  d = await p.evaluate(async () => { await ackapa("p005"); document.querySelector('[data-cmkim="anon"]').click(); return durum() }); kaydet(on + "Takma addan anonime geçilebiliyor", anonMu(d), js(d));
  g = await p.evaluate(() => git("gizli yazdım")); d = await p.evaluate(() => durum()); kaydet(on + "Anonime geçip yazınca anonim gidiyor", g === "ANON:p005:gizli yazdım" && anonMu(d), g + " " + js(d));
  d = await p.evaluate(() => ackapa("p006")); kaydet(on + "Sonraki itirafta seçim yine itirafa göre", adMi(d), js(d));
  d = await p.evaluate(async () => { S.yorum = []; yay("listenComments"); await uyu(100); const m = () => document.querySelector("#cmListe").textContent; const a = m(); await ackapa("anonbir"); await uyu(100); return [a, m()] });
  kaydet(on + "Boş yorum yazısı seçimle çelişmiyor", /takma adınla/.test(d[0]) && /İlk yorumu sen yaz/.test(d[1]) && !/takma adınla/.test(d[1]), js(d));
  kaydet(on + "Sayfada hata yok", !p._hata.length, p._hata.join(" | ")); await ctx.close();
}
await browser.close();
const kotu = sonuc.filter(x => !x.ok).length; console.log(`\n${sonuc.length - kotu}/${sonuc.length} geçti`); process.exit(kotu ? 1 : 0);
