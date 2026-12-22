// Sohbette eski mesajları yükleme testi (22 Aralık 2026): "yukarı çıkınca eski mesajların devamı gelmiyor" ve "yüklenirken ekran kayıyor".
// Sunucu gerekmez: src/kulis-db.js'teki gerçek listenMsgs / mesajDahaYukle, bellekte duran sahte bir Firestore'la çalışır.
// Böylece emülatörde ancak ara sıra denk gelen anlar (yükleme biter bitmez başa varmak, sunucu geç cevap verirken kaydırmaya
// devam etmek, yüklenirken mesaj gelmesi, bağlantının düşmesi) her seferinde aynen denenir. Sonda rastgele kullanım var (TOHUM=… ile tekrar edilir).
// Kullanım: (cd dist && python3 -m http.server 8765 &) ; node tests/site/sohbet-eski.mjs
import pw from "playwright";
import fs from "node:fs";
const { chromium, devices } = pw;
const SITE = process.env.SITE || "http://localhost:8765/";
const kaynak = fs.readFileSync(process.env.KDB_KAYNAK || new URL("../../src/kulis-db.js", import.meta.url), "utf8");
const pd = kaynak.indexOf("function pencereDusen("), yardimci = kaynak.slice(pd, kaynak.indexOf("\n}\n", pd) + 2);// listenMsgs'in kullandığı işlev
const bas = kaynak.indexOf("  listenMsgs(cid, cb,"), sonIm = kaynak.indexOf("  // Uygulamaya geri dönüş (17 Aralık 2026)");
if (bas < 0 || sonIm < bas) throw new Error("listenMsgs bölümü kulis-db.js'te bulunamadı");
const PARCA = [yardimci, kaynak.slice(bas, sonIm)];
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const sonuc = [];
const kaydet = (ad, ok, not = "") => { sonuc.push({ ad, ok }); console.log(`${ok ? "✅" : "❌"} ${ad}${not !== "" ? " — " + not : ""}`); };
const HEPSI = [
  ["iphone", devices["iPhone 13"], "koyu"],
  ["dar360", { viewport: { width: 360, height: 640 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, "acik"],
  ["bilgisayar", { viewport: { width: 1280, height: 800 } }, "koyu"],
];
const CIHAZLAR = HEPSI.filter(c => !process.env.CIHAZ || process.env.CIHAZ.split(",").includes(c[0]));

async function ac(cihaz, tema) {
  const ctx = await browser.newContext({ ...cihaz, locale: "tr-TR", serviceWorkers: "block", colorScheme: tema === "acik" ? "light" : "dark" });
  await ctx.route(/gstatic|googleapis|cloudfunctions|google|facebook|run\.app/, r => r.abort());
  await ctx.route(/assets\/kulis-db|kulis-db\.js/, r => r.fulfill({ status: 200, contentType: "text/javascript", body: "" }));
  await ctx.addInitScript(t => { try { localStorage.setItem("kulis_cerez", "0"); localStorage.setItem("arcana_consent", "no"); localStorage.setItem("kulis_push_asked", "true"); localStorage.setItem("kulis_tema", t === "acik" ? "acik" : "koyu") } catch (e) {} }, tema);
  const p = await ctx.newPage(); p._hata = [];
  p.on("pageerror", e => p._hata.push(String(e.stack || e).replace(/\s+/g, " ").slice(0, 300)));
  await p.goto(SITE, { waitUntil: "load" });
  await p.waitForFunction(() => typeof drawChat === "function" && typeof REMOTE !== "undefined" && REMOTE, null, { timeout: 20000 });
  await p.waitForTimeout(500);
  await p.evaluate(([yardimci, parca]) => {
    // ---- sahte Firestore: tek sohbet, sıralı mesajlar ----
    const F = window.F = { sunucu: [], cihaz: null, gecikme: 60, kopuk: false, hataVer: 0, dinleyici: new Set(), istek: 0 };
    const belge = (x, bek) => ({ id: x.id, data: () => ({ uid: x.uid, t: x.t, ts: x.ts }), metadata: { hasPendingWrites: !!bek } });
    const goruntu = (l, liste, cache) => { const d = liste.slice(-l.n).map(x => belge(x)); l.cb({ docs: d, size: d.length, metadata: { fromCache: cache } }) };
    const cevapla = l => { l.t = setTimeout(() => { if (l.bitti) return; if (F.kopuk) { l.bekler = true; return }
      if (F.hataVer > 0) { F.hataVer--; l.bitti = true; F.dinleyici.delete(l); l.err(Object.assign(new Error("unavailable"), { code: "unavailable" })); return }
      l.esit = true; goruntu(l, F.sunucu, false) }, F.gecikme) };
    const onSnapshot = (q, o, cb, err) => { const l = { n: q.n, cb, err }; F.dinleyici.add(l); F.istek++;
      if (F.cihaz) setTimeout(() => { if (!l.bitti && !l.esit) goruntu(l, F.cihaz, true) }, 5); cevapla(l);
      return () => { l.bitti = true; clearTimeout(l.t); F.dinleyici.delete(l) } };
    F.bagla = () => { F.kopuk = false; F.dinleyici.forEach(l => { if (l.bekler) { l.bekler = false; cevapla(l) } }) };
    F.gelen = (t, uid = "u_o") => { F.sunucu.push({ id: "y" + (F.no = (F.no || 0) + 1), uid, t, ts: Date.now() }); [...F.dinleyici].forEach(l => { if (l.esit && !F.kopuk) goruntu(l, F.sunucu, false) }) };
    const MK = { bek: [], onay: new Set() }, unsubs = {}; F.MK = MK;
    const stop = k => { if (unsubs[k]) { unsubs[k](); delete unsubs[k] } };
    const ms = v => v, collection = () => 0, orderBy = () => 0, limitToLast = n => n, query = (a, b, n) => ({ n }), db = 0, mkEkle = (cid, l) => l;
    const gercek = { uid: "u_ben", baglantiTazele() { F.tazele = (F.tazele || 0) + 1 } };
    const KDB = window.KDB = new Proxy(gercek, { get: (o, k) => k in o ? o[k] : typeof k === "string" && k !== "then" ? () => { const s = Promise.resolve(null), f = () => {}; f.then = s.then.bind(s); f.catch = s.catch.bind(s); f.finally = s.finally.bind(s); return f } : undefined });
    Object.assign(gercek, eval(yardimci + "; ({" + parca + "})"));
    const ob = document.querySelector("#onb"); if (ob) ob.hidden = true;
    document.querySelectorAll("#ckb,.ply-bant,#dsKarsila").forEach(x => x.remove());
    state.me = { n: "ben", s: "koc", g: "Erkek", c: "#f80", b: { d: 1, m: 1, y: 1990 }, age: "25-34", bio: "" }; state.premium = true; R.uid = "u_ben";
    U.u_o = { n: "karsi", s: "akrep", c: "#7CC4FF", g: "Kadın", age: "25-29", bio: "", stat: [0, 0, 0], since: "" };
    // sohbeti kur ve aç
    window.kur = (n, o = {}) => { try { closeChat() } catch (e) {} F.dinleyici.forEach(l => { l.bitti = true; clearTimeout(l.t) }); F.dinleyici.clear();
      Object.assign(F, { gecikme: 60, kopuk: false, hataVer: 0, istek: 0, cihaz: null }, o.F || {}); const t0 = Date.now() - n * 6e4 - 36e5;
      F.sunucu = Array.from({ length: n }, (_, i) => ({ id: "h" + String(i).padStart(4, "0"), uid: i % 3 ? "u_o" : "u_ben", t: `mesaj ${i} ` + (o.kisa ? "ok" : "biraz uzunca bir yazı ki ekran dolsun ".repeat(1 + i % 3)), ts: t0 + i * 6e4 }));
      if (o.cihaz) F.cihaz = F.sunucu.slice(-o.cihaz);
      state.chats = [{ id: "c1", u: "u_o", status: "open", msgs: [], lastAt: n ? F.sunucu[n - 1].ts : 0, srvN: n }]; openChat(0) };
    window.M = () => document.querySelector("#msgs");
    window.durum = () => { const m = M(), c = state.chats[0]; return { n: c.msgs.length, hepsi: c.hepsi, st: Math.round(m.scrollTop), sh: m.scrollHeight, ch: m.clientHeight, dinleyici: F.dinleyici.size, istek: F.istek } };
    // ekranda duran ilk mesaj ve yeri
    window.capa = () => { const m = M(), bt = m.getBoundingClientRect().top; const e = [...m.querySelectorAll(".m[data-mid]")].find(x => x.getBoundingClientRect().top >= bt - 1); return e ? { id: e.dataset.mid, y: e.getBoundingClientRect().top - bt } : null };
    window.kay = c => { const e = M().querySelector(`.m[data-mid="${c.id}"]`); return e ? Math.round(e.getBoundingClientRect().top - M().getBoundingClientRect().top - c.y) : 99999 };
    window.uyu = t => new Promise(r => setTimeout(r, t));
    window.olana = async (f, t = 4000) => { const b = performance.now(); while (performance.now() - b < t) { if (f()) return true; await uyu(20) } return false };
  }, PARCA);
  return { ctx, p };
}

for (const [cad, cihaz, tema] of CIHAZLAR) {
  const { ctx, p } = await ac(cihaz, tema), on = `[${cad}] `; let r;
  const adim = async (ad, fn) => { try { await fn() } catch (e) { kaydet(on + ad + ": yarıda kesildi", false, String(e.message || e).replace(/\s+/g, " ").slice(0, 300)) } };
  await adim("1", async () => {
    // yükleme bittikten 0-600 ms sonra başa varıp parmağını çeken kişi: bir daha dokunmadan devamı gelmeli
    for (const ara of [0, 120, 300, 450, 600]) {
      r = await p.evaluate(async ara => { kur(600); await olana(() => state.chats[0].hepsi === false); await uyu(300); M().scrollTop = 0; const a = await olana(() => state.chats[0].msgs.length > 50);
        await uyu(ara); const n = state.chats[0].msgs.length; M().scrollTop = 0; const b = await olana(() => state.chats[0].msgs.length > n, 3000); return { a, b, ...durum() } }, ara);
      kaydet(on + `Yükleme bitince ${ara} ms sonra başa çıkan kişiye devamı geliyor`, r.a && r.b, `${r.n} mesaj, yer ${r.st}`);
    }
  });
  await adim("2", async () => {
    r = await p.evaluate(async () => { kur(600); await olana(() => state.chats[0].hepsi === false); await uyu(300); let tur = 0;
      while (tur++ < 30 && !(state.chats[0].hepsi === true)) { const n = state.chats[0].msgs.length; M().scrollTop = 0; if (!await olana(() => state.chats[0].msgs.length > n || state.chats[0].hepsi === true, 3000)) break; await uyu(60) }
      M().scrollTop = 0; await uyu(300); const ids = state.chats[0].msgs.map(m => m.id); return { ...durum(), tekil: new Set(ids).size, ilk: M().textContent.includes("mesaj 0 ") } });
    kaydet(on + "Hızlı hızlı yukarı çıkınca ilk mesaja kadar iniliyor", r.n === 600 && r.tekil === 600 && r.ilk, `${r.n} mesaj`);
    kaydet(on + "Hepsi gelince tek dinleyici kalıyor", r.dinleyici === 1, String(r.dinleyici));
    const i = await p.evaluate(async () => { const i = F.istek; for (let k = 0; k < 6; k++) { M().scrollTop = k % 2 ? 0 : 400; await uyu(150) } return F.istek - i });
    kaydet(on + "Başa varınca boşuna istek gitmiyor", i === 0, String(i));
  });
  await adim("3", async () => {
    // sunucu cevap verene kadar kaydırmaya devam: kişi geri atılmaz
    r = await p.evaluate(async () => { kur(600, { F: { gecikme: 60 } }); await olana(() => state.chats[0].hepsi === false); await uyu(300); F.gecikme = 700;
      M().scrollTop = 1150; await uyu(80); let k = 0; for (let y = 1100; y >= 500; y -= 60) { M().scrollTop = y; await uyu(16) }
      await uyu(60); const c = capa(); const geldi = await olana(() => state.chats[0].msgs.length > 50); await uyu(400); return { geldi, kay: kay(c) } });
    kaydet(on + "Yüklenirken kaydırmaya devam eden kişi geri atılmıyor", r.geldi && Math.abs(r.kay) <= 2, r.kay + " px");
    r = await p.evaluate(async () => { kur(600); await olana(() => state.chats[0].hepsi === false); await uyu(300); let enc = 0;
      for (let t = 0; t < 4; t++) { const n = state.chats[0].msgs.length; M().scrollTop = 0; await uyu(30); const c = capa(); if (!await olana(() => state.chats[0].msgs.length > n, 3000)) return { enc: -1 }; await uyu(700); enc = Math.max(enc, Math.abs(kay(c))) } return { enc } });
    kaydet(on + "En başta dururken eski mesajlar gelince okunan yer kaymıyor", r.enc >= 0 && r.enc <= 2, r.enc + " px");
  });
  await adim("4", async () => {
    // sohbet cihazdaki kopyayla açıldı, sunucu geç cevap veriyor, kişi o arada başa çıktı
    r = await p.evaluate(async () => { kur(600, { cihaz: 50, F: { gecikme: 1500 } }); await olana(() => state.chats[0].msgs.length >= 50); await uyu(200); M().scrollTop = 0; await uyu(100); F.gecikme = 60;
      const b = await olana(() => state.chats[0].msgs.length > 50, 5000); return { b, ...durum() } });
    kaydet(on + "Sunucu cevap vermeden başa çıkılırsa, cevap gelince devamı kendiliğinden geliyor", r.b, `${r.n} mesaj`);
  });
  await adim("5", async () => {
    // eski mesajlar 9 sn'de geliyor, arada karşıdan mesaj düşüyor
    r = await p.evaluate(async () => { kur(600); await olana(() => state.chats[0].hepsi === false); await uyu(300); F.gecikme = 9000; M().scrollTop = 0; await uyu(100); const i0 = F.istek;
      await uyu(3000); F.gelen("yüklenirken geldi 1"); await uyu(5400); F.gelen("yüklenirken geldi 2"); await uyu(200); const c = { ...capa() }; M().scrollTop = 40; await uyu(100); const c2 = capa();
      const geldi = await olana(() => state.chats[0].msgs.length > 60, 14000); await uyu(500); return { geldi, kay: kay(c2), istek: F.istek - i0, var2: M().textContent.includes("yüklenirken geldi 2") } });
    kaydet(on + "Bağlantı çok yavaşken eski mesajlar geliyor, okunan yer kaymıyor", r.geldi && Math.abs(r.kay) <= 2 && r.var2, r.kay + " px");
    kaydet(on + "Yavaş bağlantıda aynı istek üst üste gönderilmiyor", r.istek === 0, r.istek + " fazla istek");
  });
  await adim("6", async () => {
    r = await p.evaluate(async () => { kur(600); await olana(() => state.chats[0].hepsi === false); await uyu(300); F.kopuk = true; M().scrollTop = 0; await uyu(9500); F.bagla(); const b = await olana(() => state.chats[0].msgs.length > 50, 5000); return { b, ...durum() } });
    kaydet(on + "Bağlantı kopup gelince eski mesajlar kendiliğinden geliyor", r.b, `${r.n} mesaj`);
    r = await p.evaluate(async () => { kur(600); await olana(() => state.chats[0].hepsi === false); await uyu(300); F.hataVer = 1; M().scrollTop = 0; const b = await olana(() => state.chats[0].msgs.length > 50, 8000); F.gelen("hatadan sonra"); await uyu(200); return { b, yeni: M().textContent.includes("hatadan sonra"), ...durum() } });
    kaydet(on + "Yükleme bir kez hata verirse yeniden deneniyor, yeni mesajlar da gelmeye devam ediyor", r.b && r.yeni && r.dinleyici === 1, `${r.n} mesaj, ${r.dinleyici} dinleyici`);
  });
  await adim("7", async () => {
    // yukarıda okurken, sohbetin daha eskisi varken yeni mesajlar geliyor (en eski mesaj listeden düşer)
    r = await p.evaluate(async () => { kur(600); await olana(() => state.chats[0].hepsi === false); await uyu(300); M().scrollTop = 1600; await uyu(200); const c = capa(); for (let i = 0; i < 6; i++) { F.gelen("okurken geldi " + i); await uyu(120) } await uyu(300); return { kay: kay(c), var: M().textContent.includes("okurken geldi 5") } });
    kaydet(on + "Yukarıda okurken gelen 6 mesaj okunan yeri kaydırmıyor", r.var && Math.abs(r.kay) <= 2, r.kay + " px");
  });
  await adim("7c", async () => {
    // yeni mesaj gelir gelmez tek hamlede en başa çıkan kişi en alta atılmaz (kaydırma kilidi açılmıyordu)
    r = await p.evaluate(async () => { const s = []; for (const d of [0, 8, 16, 30, 60, 120]) { kur(600); await olana(() => state.chats[0].hepsi === false); await uyu(250); F.gecikme = 150; F.gelen("yeni mesaj"); await uyu(d); M().scrollTop = 0; await uyu(40); const c = capa(), n = state.chats[0].limN; await olana(() => state.chats[0].limN > n, 3000); await uyu(500); s.push(kay(c)) } return s });
    kaydet(on + "Yeni mesaj gelir gelmez en başa çıkan kişi en alta atılmıyor", r.every(x => Math.abs(x) <= 2), r.join(" / ") + " px");
    // en baştayken yeni mesaj gelince en eski mesaj listeden düşmez
    r = await p.evaluate(async () => { kur(600); await olana(() => state.chats[0].hepsi === false); await uyu(300); F.gecikme = 2500; M().scrollTop = 0; await uyu(60); const c = capa(), ilk = state.chats[0].msgs[0].id; for (let i = 0; i < 4; i++) { F.gelen("baştayken " + i); await uyu(150) } await uyu(200); const k1 = kay(c), dur = state.chats[0].msgs[0].id === ilk; await olana(() => state.chats[0].limN > 50, 4000); await uyu(400); const l = state.chats[0].msgs.map(m => m.id); return { k1, dur, k2: kay(c), tek: new Set(l).size === l.length, sira: state.chats[0].msgs.every((m, i, a) => !i || m.ts >= a[i - 1].ts) } });
    kaydet(on + "En baştayken 4 mesaj gelince ekran oynamıyor, okunan mesaj listeden düşmüyor", r.dur && r.tek && r.sira && Math.abs(r.k1) <= 2 && Math.abs(r.k2) <= 2, JSON.stringify(r));
  });
  await adim("7b", async () => {
    // son mesaj benimken: eski mesajlar gelince ya da tik değişince yukarıda okuyan kişi en alta atılmaz
    r = await p.evaluate(async () => { kur(600); F.sunucu[599].uid = "u_ben"; await olana(() => state.chats[0].hepsi === false && state.chats[0].msgs[49].me); await uyu(300);
      M().scrollTop = 0; await uyu(30); const c = capa(); await olana(() => state.chats[0].msgs.length > 50); await uyu(400); const k1 = kay(c), n = state.chats[0].msgs.length;
      M().scrollTop = 1500; await uyu(200); const c2 = capa(); state.chats[0].seenO = Date.now() + 1e6; drawChat(); await uyu(300); return { k1, k2: kay(c2), n } });
    kaydet(on + "Son mesaj benimken eski mesajlar gelince en alta atılmıyor", r.n > 50 && Math.abs(r.k1) <= 2, r.k1 + " px");
    kaydet(on + "Yukarıda okurken karşı taraf mesajımı görünce ekran oynamıyor", Math.abs(r.k2) <= 2, r.k2 + " px");
    r = await p.evaluate(async () => { const alt = () => { const m = M(); return Math.round(m.scrollHeight - m.scrollTop - m.clientHeight) }, c = state.chats[0];
      M().scrollTop = 1500; await uyu(200); const once = alt(); c.msgs.push({ me: true, t: "bekleyen mesajım", ts: Date.now(), bekl: true }); drawChat(); await uyu(300); const a = alt();
      M().scrollTop = 1500; await uyu(200); const c3 = capa(); c.msgs[c.msgs.length - 1] = { ...c.msgs[c.msgs.length - 1], id: "onaylandi", bekl: false }; drawChat(); await uyu(300); const k = kay(c3);
      c.msgs.push({ me: true, t: "diğer cihazımdan", ts: Date.now(), id: "yeniBenim" }); drawChat(); await uyu(300); return { once, a, k, b: alt() } });
    kaydet(on + "Mesaj gönderince en alta iniliyor", r.once > 300 && r.a <= 2 && r.b <= 2, `${r.a} / ${r.b} px`);
    kaydet(on + "Gönderdiğim mesaj sunucuya ulaşınca yukarıda okurken ekran oynamıyor", Math.abs(r.k) <= 2, r.k + " px");
  });
  await adim("8", async () => {
    for (const [n, kisa] of [[0, 0], [3, 1], [50, 0], [51, 0], [50, 1]]) {
      r = await p.evaluate(async ([n, kisa]) => { kur(n, { kisa }); await uyu(500); if (n) { M().scrollTop = 0; await uyu(1500) } return durum() }, [n, kisa]);
      kaydet(on + `${n} mesajlık sohbet (${kisa ? "kısa yazılar" : "uzun yazılar"}): hepsi ekranda, boşuna istek yok`, r.n === n && r.istek <= 2 + (n === 50 ? 0 : 0), `${r.n} mesaj, ${r.istek} istek`);
    }
    r = await p.evaluate(async () => { kur(600); await olana(() => state.chats[0].hepsi === false); await uyu(400); const d = durum(); F.gecikme = 500; M().scrollTop = 0; await uyu(50); closeChat(); await uyu(900); const kapali = F.dinleyici.size; F.gecikme = 60; openChat(0); await olana(() => state.chats[0].hepsi === false); await uyu(500); const n1 = durum(); M().scrollTop = 0; const b = await olana(() => state.chats[0].msgs.length > 50, 3000); return { alt: d.sh - d.st - d.ch, kapali, alt2: n1.sh - n1.st - n1.ch, n1: n1.n, b } });
    kaydet(on + "Yüklenirken sohbeti kapatıp açınca en altta 50 mesajla açılıyor, yukarı çıkınca yine yükleniyor", r.alt <= 2 && r.alt2 <= 2 && r.n1 === 50 && r.b && r.kapali === 0, JSON.stringify(r));
  });
  await adim("9", async () => {
    const TOHUM = +process.env.TOHUM || Math.floor(Math.random() * 1e9), TUR = +process.env.TUR || 6; let kotu = "", enc = 0;
    for (let t = 0; t < TUR && !kotu; t++) {
      r = await p.evaluate(async tohum => { let s = tohum >>> 0; const rast = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 };
        kur(400); await olana(() => state.chats[0].hepsi === false); await uyu(200); let enc = 0; const iz = [];
        for (let i = 0; i < 25; i++) { const z = rast(); F.gecikme = 20 + Math.floor(rast() * 900);
          if (z < .55) { const h = Math.max(0, M().scrollTop - Math.floor(rast() * 1800)); iz.push("yukarı " + h); M().scrollTop = h }
          else if (z < .7) { const h = M().scrollTop + Math.floor(rast() * 700); iz.push("aşağı"); M().scrollTop = h }
          else if (z < .85) { iz.push("gelen"); F.gelen("rastgele " + i) }
          else { iz.push("yazı"); const k = document.querySelector("#mIn"); if (k) { k.value += "a"; k.dispatchEvent(new Event("input", { bubbles: true })) } }
          await uyu(30); const m = M(), alta = m.scrollHeight - m.scrollTop - m.clientHeight, c = capa(); await uyu(Math.floor(rast() * 700));
          if (alta > 200 && c) { const k = Math.abs(kay(c)); if (k > enc && k < 90000) { enc = k; iz.push(`KAYDI ${k} (${JSON.stringify(c)} alta ${alta} → ${m.scrollHeight - m.scrollTop - m.clientHeight}, n ${state.chats[0].msgs.length})`); if (k > 2 && !window.ilkKayma) window.ilkKayma = iz.slice(-4).join(" · ") } } }
        F.gecikme = 60; let bos = 0; for (let i = 0; i < 30 && state.chats[0].hepsi !== true; i++) { const n = state.chats[0].msgs.length; let g = false; for (let d = 0; d < 2 && !g; d++) { M().scrollTop = 0; g = await olana(() => state.chats[0].msgs.length > n || state.chats[0].hepsi === true, 2000) } if (!g) { bos = 1; break } }
        await uyu(300); return { enc, bos, n: state.chats[0].msgs.length, sunucu: F.sunucu.length, dinleyici: F.dinleyici.size, iz: window.ilkKayma || iz.slice(-8).join(", ") } }, TOHUM + t);
      enc = Math.max(enc, r.enc); if (r.bos || r.enc > 2 || r.n !== r.sunucu || r.dinleyici !== 1) kotu = `tohum ${TOHUM + t}: ${JSON.stringify(r)}`;
    }
    kaydet(on + `Rastgele kullanım (${TUR} tur): takılma yok, kayma yok, eksik mesaj yok`, !kotu, kotu || `en çok ${enc} px, tohum ${TOHUM}`);
  });
  kaydet(on + "Sayfada hata yok", !p._hata.length, [...new Set(p._hata)].join(" | ").slice(0, 600));
  await ctx.close();
}
await browser.close();
const kotu = sonuc.filter(x => !x.ok);
console.log(`\n${sonuc.length - kotu.length}/${sonuc.length} kontrol geçti`);
if (kotu.length) console.log("TUTMAYANLAR:\n" + kotu.map(x => "- " + x.ad).join("\n"));
process.exit(kotu.length ? 1 : 0);
