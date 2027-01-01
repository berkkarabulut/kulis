// Sohbetteki bilgi yazılarında çarpı (1 Ocak 2027): "Perde açık…" ve "… gündür her gün konuşuyorsunuz" üyenin kendi ekranından kalkar.
// Sunucu gerekmez (sahte KDB). Kullanım: HEDEF_URL=http://localhost:8765/ node --import ./perde-yok.mjs sohbet-yazi-kapat.mjs (GORUNTU=klasör)
import pw from "playwright";
const { chromium, devices } = pw, SITE = process.env.HEDEF_URL || "http://localhost:8765/";
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
let hata = 0; const say = (ad, ok, not = "") => { if (!ok) hata++; console.log(`${ok ? "✅" : "❌"} ${ad}${ok || not === "" ? "" : " · " + not}`) };
for (const [cad, cihaz, tema] of [["iPhone13", devices["iPhone 13"], "dark"], ["320", { viewport: { width: 320, height: 568 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, "light"], ["bilgisayar", { viewport: { width: 1280, height: 800 } }, "dark"]]) {
  const on = `[${cad}] `, ctx = await browser.newContext({ ...cihaz, colorScheme: tema, locale: "tr-TR", serviceWorkers: "block" });
  await ctx.route(/gstatic|googleapis|cloudfunctions|google|facebook|run\.app|giphy/, r => r.abort());
  await ctx.route(/assets\/kulis-db|kulis-db\.js/, r => r.fulfill({ status: 200, contentType: "text/javascript", body: "" }));
  await ctx.addInitScript(() => { try { localStorage.setItem("kulis_cerez", "0"); localStorage.setItem("arcana_consent", "no"); localStorage.setItem("kulis_push_asked", "true"); localStorage.setItem("kulis_ds_karsila", "1") } catch (e) {} });
  const p = await ctx.newPage(), h = []; p.on("pageerror", e => h.push(String(e).slice(0, 300)));
  const kur = async () => { await p.goto(SITE, { waitUntil: "load" }); await p.waitForFunction(() => typeof openChat === "function" && typeof REMOTE !== "undefined" && REMOTE); await p.waitForTimeout(600);
    await p.evaluate(() => {
      const bos = () => { const s = Promise.resolve(null), f = () => {}; f.then = s.then.bind(s); f.catch = s.catch.bind(s); f.finally = s.finally.bind(s); return f };
      const M = {}, cb = {}; window.T = { M, yay: id => cb[id] && cb[id]([...M[id]], { hepsi: true, n: 50 }) };
      for (const [id, o] of [["c1", "u_o"], ["c2", "u_z"]]) M[id] = Array.from({ length: 30 }, (_, i) => ({ id: id + "m" + i, uid: i % 2 ? o : "u_ben", t: "eski mesaj " + i, ts: Date.now() - (60 - i) * 6e4 }));
      const g = { uid: "u_ben", listenMsgs: (id, f) => { cb[id] = f; setTimeout(() => T.yay(id), 20); return () => {} } };
      window.KDB = new Proxy(g, { get: (o, k) => k in o ? o[k] : typeof k === "string" && k !== "then" ? bos : undefined, set: (o, k, v) => (o[k] = v, true) });
      const ob = document.querySelector("#onb"); if (ob) ob.hidden = true; document.querySelectorAll("#ckb,.ply-bant").forEach(x => x.remove());
      state.me = { n: "ben", s: "koc", g: "Erkek", c: "#ff8800", b: { d: 1, m: 7, y: 1990 }, age: "25-34", bio: "" }; state.premium = true; R.uid = "u_ben"; R.acilis = R.acilis || true;
      for (const [u, n] of [["u_o", "karsi"], ["u_z", "zeynep"]]) U[u] = { n, s: "akrep", c: "#7CC4FF", g: "Kadın", age: "25-29", bio: "", stat: [0, 0, 0], since: "" };
      const ts = window.PTS = +(localStorage.getItem("t_pts") || Date.now() - 36e5); localStorage.setItem("t_pts", ts);
      R.perde = { u_o: { status: "acik", ts, members: ["u_ben", "u_o"] }, u_z: { status: "acik", ts, members: ["u_ben", "u_z"] } };
      const c = (id, u) => ({ id, u, status: "open", msgs: [], lastAt: Date.now(), srvN: 30, seri: { n: 3, gun: trGun(), en: 3 } });
      state.chats = [c("c1", "u_o"), c("c2", "u_z")];
      window.D = () => { const t = document.querySelector("#msgs").innerText; return { p: /Perde açık\./.test(t), s: /\d+ gündür her gün/.test(t), x: document.querySelectorAll("#msgs .sys-x").length, m: document.querySelectorAll("#msgs .m").length } };
      openChat(0);
    }); await p.waitForTimeout(700); };
  const D = () => p.evaluate(() => D()), ayni = (d, x, y) => d.p === x && d.s === y, R = a => process.env.GORUNTU && p.screenshot({ path: `${process.env.GORUNTU}/syk-${cad}-${a}.png` });
  try {
    await kur(); let d = await D(); say(on + "İki yazı da çarpısıyla duruyor", ayni(d, true, true) && d.x === 2, JSON.stringify(d)); await R("once");
    const o = await p.evaluate(() => { const m = document.querySelector("#msgs"), k = m.getBoundingClientRect(); return { tas: m.scrollWidth - m.clientWidth, l: [...m.querySelectorAll(".sys-x")].map(b => { const r = b.getBoundingClientRect(), e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return r.left >= k.left && r.right <= k.right && b.contains(e) }), alt: m.scrollHeight - m.scrollTop - m.clientHeight } });
    say(on + "Çarpılar ekranda, basılabiliyor, taşma yok, sohbet en altta", o.tas <= 1 && o.l.every(Boolean) && o.alt < 3, JSON.stringify(o));
    await p.click("#mIn"); await p.keyboard.type("yarım yazı");
    await p.click('#msgs [data-sysx="perde"]'); await p.waitForTimeout(200); d = await D(); say(on + "Perde yazısı kalktı, seri yazısı ve mesajlar duruyor", ayni(d, false, true) && d.m === 30, JSON.stringify(d));
    const k = await p.evaluate(() => [document.activeElement.id, document.querySelector("#mIn").value, !!document.querySelector("#pdB.acik"), openIdx]); say(on + "Yazı ve odak korunuyor, perde açık kalıyor", k.join() === "mIn,yarım yazı,true,0", k.join());
    await p.click('#msgs [data-sysx="seri"]'); await p.waitForTimeout(200); d = await D(); say(on + "Seri yazısı da kalktı", ayni(d, false, false) && d.m === 30, JSON.stringify(d)); await R("sonra");
    say(on + "Başlıktaki seri işareti duruyor", await p.evaluate(() => !!document.querySelector("#chatIn .chat-h .sseri")));
    await p.evaluate(() => { T.M.c1.push({ id: "yeni", uid: "u_o", t: "yeni mesaj", ts: Date.now() }); T.yay("c1") }); await p.waitForTimeout(300); d = await D(); say(on + "Yeni mesaj gelince geri çıkmıyor", ayni(d, false, false) && d.m === 31, JSON.stringify(d));
    await p.evaluate(() => { closeChat(); openChat(1) }); await p.waitForTimeout(500); d = await D(); say(on + "Başka sohbetteki yazılar etkilenmiyor", ayni(d, true, true), JSON.stringify(d));
    await kur(); d = await D(); say(on + "Sayfa yenilenince geri çıkmıyor", ayni(d, false, false), JSON.stringify(d));
    await p.evaluate(() => { R.perde.u_o.ts += 3e5; drawChat() }); d = await D(); say(on + "Sunucu saati birkaç dakika farklı gelse de kapalı kalıyor", !d.p, JSON.stringify(d));
    await p.evaluate(() => { R.perde.u_o.ts = Date.now() + 36e5; state.chats[0].seri = { n: 7, gun: trGun(), en: 7 }; drawChat() }); d = await D(); say(on + "Perde yeniden açılınca ve serinin sonraki hedefinde yazı yine çıkıyor", ayni(d, true, true), JSON.stringify(d));
    say(on + "Sayfada hata yok", !h.length, h.join(" | "));
  } catch (e) { say(on + "test yarıda kaldı", false, String(e).slice(0, 500)) } finally { await ctx.close() }
}
await browser.close(); console.log(hata ? `❌ ${hata} sorun` : "✅ hepsi temiz"); process.exit(hata ? 1 : 0);
