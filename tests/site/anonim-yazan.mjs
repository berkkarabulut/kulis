// Anonim itirafın "?" simgesi (28 Aralık 2026, Berk): yönetici dokununca yazanın profili açılır; üye ve moderatörde hiçbir şey olmaz, sunucuya soru bile gitmez.
// Bakış "Profiline bakanlar"a düşmez, kartın görünüşü aynı kalır, simge dışındaki dokunuşlar eskisi gibi. Kullanım: SITE=http://localhost:8765/ node tests/site/anonim-yazan.mjs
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
for (const [cad, cihaz] of CIHAZLAR) {
  const { ctx, p } = await ac(cihaz), on = `[${cad}] `, js = JSON.stringify;
  const bas = sec => cihaz.hasTouch ? p.tap(sec) : p.click(sec), kart = id => `#view article.it:has([data-more="${id}"])`;
  await p.evaluate(() => {
    const t = Date.now(), a = { g: "Kadın" }, r = { bende: 1, saril: 0, yok: 0 };
    S.itiraf.unshift({ id: "anonbir", anon: true, uid: "anon", t: "anonim yazılmış itiraf", cat: "ask", r, cm: 2, ts: t - 1e5, a }, { id: "anonben", anon: true, uid: "anon", t: "kendi anonim itirafım", cat: "ask", r, cm: 0, ts: t - 2e5, a }, { id: "anonuzak", anon: true, uid: "anon", t: "listede olmayan üyenin itirafı", cat: "ask", r, cm: 0, ts: t - 3e5, a });
    R.myAnon = new Set(["anonben"]); window.itirafKapisiKapali = () => false; state.sort = "yeni"; yay("listenPosts");
    const uzak = { ...S.uye[0], id: "uUzak", n: "uzaktaki" }; const eskiPub = KDB.userPub; KDB.userPub = async u => u === "uUzak" ? uzak : eskiPub(u);
    KDB.anonYazan = async (id, cid) => { S.cagri.push("anonYazan:" + id + (cid ? "/" + cid : "")); if (cid) return cid === "yA" ? "u7" : null; await uyu(30); if (S.yazanHata) throw Object.assign(new Error("x"), { code: "functions/unavailable" }); return { anonbir: "u5", anonuzak: "uUzak" }[id] || null };
    KDB.ziyaret = async u => { S.cagri.push("ziyaret:" + u) };
    S.yorum = [{ id: "yA", uid: "anon", anon: true, t: "anonim yorum", ts: t, up: 0, down: 0 }, { id: "yB", uid: "anon", anon: true, t: "kendi anonim yorumum", ts: t, up: 0, down: 0 }, { id: "yC", uid: "u3", t: "adıyla yorum", ts: t, up: 0, down: 0 }]; R.myAnonCm = new Set(["yB"]);
    window.bak = () => ({ ad: (document.querySelector("#scrim.open #sheet .kpr h2") || {}).textContent || "", acik: document.querySelector("#scrim").classList.contains("open"), soru: S.cagri.filter(x => /^anonYazan/.test(x)).length, iz: S.cagri.filter(x => /^ziyaret/.test(x)).join() });
    render();
  });
  await p.waitForTimeout(700);
  const temiz = () => p.evaluate(() => { document.querySelectorAll("#dsKarsila,.ynk,.cf-scrim,.gip,.ipb").forEach(x => x.remove()); closeSheet(); return uyu(450) });
  await temiz();
  const simge = id => kart(id) + " .anon-av", cizim = () => p.evaluate(() => { const e = document.querySelector('#view article.it:has([data-more="anonbir"]) .it-top'), r = e.getBoundingClientRect(); return [e.innerHTML, Math.round(r.width), Math.round(r.height)].join() });
  await p.waitForSelector(simge("anonbir"));
  const c0 = await cizim(); let d;
  for (const [ad, mod] of [["Üye", false], ["Moderatör", true]]) { await p.evaluate(m => { R.isMod = m; R.admin = false }, mod); await bas(simge("anonbir")); await p.waitForTimeout(400); d = await p.evaluate(() => bak());
    kaydet(on + ad + " dokununca profil açılmıyor, sunucuya sorulmuyor", !d.ad && !d.soru, js(d)); await temiz(); }
  await p.evaluate(() => { R.isMod = true; R.admin = true }); await p.waitForTimeout(1300);
  kaydet(on + "Yöneticide kartın görünüşü aynı", await cizim() === c0); kaydet(on + "Simge iPhone'da dokunulabilir", await p.evaluate(s => getComputedStyle(document.querySelector(s)).cursor, simge("anonbir")) === "pointer");
  await bas(simge("anonbir")); await p.waitForTimeout(700); d = await p.evaluate(() => bak());
  kaydet(on + "Yönetici dokununca yazanın profili açılıyor", d.ad.includes("uye5") && d.soru === 1, js(d)); kaydet(on + "Yazana iz düşmüyor", !d.iz, js(d));
  if (process.env.EKRAN_DIR) await p.screenshot({ path: `${process.env.EKRAN_DIR}/anonim-yazan-${cad}.png` }); await temiz();
  await bas(simge("anonuzak")); await p.waitForTimeout(700); d = await p.evaluate(() => bak()); kaydet(on + "Listede olmayan üye de açılıyor", d.ad.includes("uzaktaki") && !d.iz, js(d)); await temiz();
  await p.evaluate(() => { S.yazanHata = true }); await bas(simge("anonbir")); await p.waitForTimeout(400); d = await p.evaluate(() => bak()); kaydet(on + "Sunucu cevap vermezse sayfa bozulmuyor", !d.ad && !d.acik, js(d)); await p.evaluate(() => { S.yazanHata = false });
  await bas(kart("anonbir") + " blockquote"); await p.waitForTimeout(500); kaydet(on + "Yazıya dokununca eskisi gibi itiraf açılıyor", await p.evaluate(() => !!document.querySelector("#sheet #cmIn")));
  await bas("#sheet .it-top .anon-av"); await p.waitForTimeout(700); d = await p.evaluate(() => bak()); kaydet(on + "İtirafın içindeki simge de açıyor", d.ad.includes("uye5"), js(d)); await temiz();
  const adli = await p.evaluate(() => { const b = [...document.querySelectorAll("#view article.it .who[data-prof]")].find(x => x.dataset.prof !== "me"); b.id = "adliT"; return U[b.dataset.prof].n });
  await bas("#adliT"); await p.waitForTimeout(500); d = await p.evaluate(() => bak()); kaydet(on + "Takma adlı itirafta profil eskisi gibi, iz düşüyor", d.ad.includes(adli) && !!d.iz, js(d)); await temiz();
  const yAc = () => p.evaluate(() => { showPost("anonbir"); return uyu(500) }), yS = i => `#cmListe .cm[data-cid="${i}"] .anon-cm-av`; let n = d.soru;
  await p.evaluate(() => { R.admin = false; R.isMod = true }); await yAc(); await bas(yS("yA")); await p.waitForTimeout(400); d = await p.evaluate(() => bak()); kaydet(on + "Moderatör anonim yorumda bir şey açamıyor", !d.ad && d.soru === n, js(d));
  kaydet(on + "Yorum kutusundaki söz doğru: diğer üyelere gösterilmez", await p.evaluate(() => /diğer üyelere gösterilmez/.test(document.querySelector("#cmKimNot").textContent)));
  await p.evaluate(() => { R.admin = true }); const iz0 = d.iz; await bas(yS("yA")); await p.waitForTimeout(700); d = await p.evaluate(() => bak()); kaydet(on + "Yönetici anonim yorumun yazanına gidiyor, iz düşmüyor", d.ad.includes("uye7") && d.soru === n + 1 && d.iz === iz0, js(d)); await temiz();
  await yAc(); await bas("#cmAv"); await p.waitForTimeout(300); d = await p.evaluate(() => bak()); kaydet(on + "Yazma kutusundaki maske hiçbir şey açmıyor", !d.ad && d.soru === n + 1, js(d));
  await bas('#cmListe .cm[data-cid="yA"] [data-yan]'); kaydet(on + "Anonim yoruma cevap eskisi gibi", await p.evaluate(() => /Anonim/.test(document.querySelector("#cmReBox").textContent)));
  await bas(yS("yB")); await p.waitForTimeout(500); d = await p.evaluate(() => ({ ...bak(), tab: state.tab })); kaydet(on + "Kendi anonim yorumunda kendi profili", d.tab === "ben" && d.soru === n + 1, js(d)); await p.evaluate(() => { state.tab = "akis"; render() }); await temiz();
  n = d.soru; await bas(simge("anonben")); await p.waitForTimeout(500); d = await p.evaluate(() => ({ ...bak(), tab: state.tab })); kaydet(on + "Kendi anonim itirafında kendi profili açılıyor", d.tab === "ben" && d.soru === n, js(d));
  kaydet(on + "Sayfada hata yok", !p._hata.length, p._hata.join(" | ")); await ctx.close();
}
await browser.close();
const kotu = sonuc.filter(x => !x.ok).length; console.log(`\n${sonuc.length - kotu}/${sonuc.length} geçti`); process.exit(kotu ? 1 : 0);
