// Sohbette ekran görüntüsü (25 Aralık 2026, h9-ekran-goruntusu.js): iPhone uygulamasından gelen haber sohbete satır olarak düşüyor mu, Android
// uygulamasında koruma tam doğru ekranlarda mı açık. Sahte sunucuyla, 5 ekran boyunda. Gerçek telefon tarafı: .github/workflows/ekran-goruntusu-test.yml
// Kullanım: (cd dist && python3 -m http.server 8765 &) ; node tests/site/ekran-goruntusu.mjs
import pw from "playwright";
const { chromium } = pw, SITE = process.env.HEDEF_URL || "http://127.0.0.1:8765/", EKRAN = process.env.EKRAN_DIR;
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}); let g = 0, k = 0;
const kaydet = (ad, ok, not = "") => { ok ? g++ : k++; console.log(`${ok ? "✅" : "❌"} ${ad}${ok || !not ? "" : " — " + (typeof not === "string" ? not : JSON.stringify(not))}`) };
const tel = (w, h) => ({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
for (const [cad, cihaz, tema] of [["iphone", tel(390, 763), "dark"], ["dar", tel(320, 568), "light"], ["android", tel(412, 800), "dark"], ["tablet", tel(820, 1130), "light"], ["bilgisayar", { viewport: { width: 1280, height: 800 } }, "dark"]]) {
  const ctx = await b.newContext({ ...cihaz, colorScheme: tema, locale: "tr-TR", timezoneId: "Europe/Istanbul", serviceWorkers: "block" }), kok = new URL(SITE).origin, on = `[${cad}] `;
  await ctx.route("**/*", r => { const u = r.request().url(); if (/kulis-db/.test(u)) return r.fulfill({ status: 200, contentType: "text/javascript", body: "" }); return u.startsWith(kok) || /^(data|blob):/.test(u) ? r.continue() : r.abort() });
  await ctx.addInitScript(a => { try { localStorage.setItem("kulis_cerez", "0"); localStorage.setItem("arcana_consent", "no") } catch (e) {} if (a) { window.KE = []; window.KulisEkran = { koru: x => KE.push(x) } } }, cad === "android");
  const p = await ctx.newPage(), he = []; p.on("pageerror", e => he.push(String(e.stack || e).slice(0, 300)));
  await p.goto(SITE, { waitUntil: "load" }); await p.waitForFunction(() => typeof kulisEkranAlindi === "function" && typeof openChat === "function" && REMOTE); await p.waitForTimeout(400);
  const m = (f, a) => p.evaluate(f, a), bek = t => p.waitForTimeout(t);
  await m(() => {
    const Y = window.Y = { giden: [] }, n = Date.now(), bos = () => { const s = Promise.resolve(null), f = () => {}; f.then = s.then.bind(s); f.catch = s.catch.bind(s); f.finally = s.finally.bind(s); return f };
    Y.liste = [{ id: "a1", uid: "u_o", t: "selam nasılsın", ts: n - 9e5 }, { id: "a2", uid: "u_ben", t: "iyiyim sen", ts: n - 8e5 }, { id: "s1", uid: "u_o", t: "📸 Ekran görüntüsü aldı", ss: true, ts: n - 7e5 }, { id: "a3", uid: "u_o", t: "ben de iyi", ts: n - 6e5 }];
    const d = { uid: "u_ben", listenMsgs: (c, cb) => { Y.cb = cb; setTimeout(() => cb([...Y.liste], { hepsi: true, n: 50 }), 10) }, stopMsgs() {}, mesajYukleniyor: () => false,
      sendMsg: async (cid, t, re, gf, ss) => { Y.giden.push({ cid, t, re, g: gf, ss }); if (Y.hata) throw Object.assign(new Error("yok"), { code: "permission-denied" }); Y.liste.push({ id: "y" + Y.giden.length, uid: "u_ben", t, ...(ss ? { ss: true } : {}), ts: Date.now() }); Y.cb([...Y.liste], { hepsi: true, n: 50 }) } };
    window.KDB = new Proxy(d, { get: (o, k) => k in o ? o[k] : typeof k === "string" && k !== "then" ? bos : undefined, set: (o, k, v) => (o[k] = v, true) });
    document.querySelector("#onb").hidden = true; document.querySelectorAll("#ckb,.ply-bant").forEach(x => x.remove());
    state.me = { n: "ben", s: "koc", g: "Erkek", c: "#ff8800", b: { d: 1, m: 1, y: 1990 }, age: "25-34", bio: "" }; state.premium = true; R.uid = "u_ben";
    U.u_o = { n: "cokuzunbirtakmaad20", s: "akrep", c: "#7CC4FF", g: "Kadın", age: "25-29", bio: "", stat: [0, 0, 0], since: "" }; U.u_b = { ...U.u_o, n: "bekleyen" };
    state.chats = [{ id: "c1", u: "u_o", status: "open", msgs: [], lastAt: n, srvN: 4 }, { id: "c2", u: "u_b", status: "wait", msgs: [], lastAt: n, srvN: 1 }]; state.tab = "akis"; render();
  });
  if (cad === "android") {
    const son = () => m(() => KE[KE.length - 1]);
    kaydet(on + "Akışta koruma kapalı", (await son()) === false, await m(() => KE));
    await m(() => { KE.length = 0; openChat(0); window.ANINDA = KE[KE.length - 1] }); kaydet(on + "Sohbet açılır açılmaz (aynı anda) koruma açılıyor", await m(() => ANINDA === true));
    await m(() => openSheet("<h2>Deneme</h2>")); await bek(150); await m(() => closeSheet()); await bek(400); kaydet(on + "Sohbette pencere açılıp kapanınca koruma sürüyor", (await son()) === true && (await m(() => KE.length)) === 1, await m(() => KE));
    await m(() => closeChat()); await bek(100); kaydet(on + "Sohbetten çıkınca koruma kalkıyor", (await son()) === false);
    await m(() => showProfile("u_o")); await bek(400); kaydet(on + "Perdesi kapalı profilde koruma yok", (await son()) === false);
    await m(() => { closeSheet(); U.u_o.realAv = "icons/icon-192.png"; showProfile("u_o") }); await bek(500); kaydet(on + "Perdesi açık profilde koruma var", (await son()) === true, await m(() => [KE, !!document.querySelector("#sheet #rpPhoto")]));
    await m(() => closeSheet()); await bek(500); kaydet(on + "Profil kapanınca koruma kalkıyor", (await son()) === false); await m(() => { delete U.u_o.realAv });
    await m(() => { callScr().classList.add("open") }); await bek(100); const a = await son(); await m(() => document.querySelector("#callscr").classList.remove("open")); await bek(100); const a1 = await son(); await m(() => document.querySelector("#callscr").classList.add("open")); await bek(100); kaydet(on + "Aramada koruma var, bitince kalkıyor, ikinci aramada yine var", a === true && a1 === false && (await son()) === true, [a, a1]); await m(() => document.querySelector("#callscr").remove()); await bek(100);
    await m(() => { state.tab = "mesajlar"; render() }); await bek(100); kaydet(on + "Mesajlar listesinde koruma kapalı", (await son()) === false);
    await m(() => { window.KulisEkran.koru = () => { throw new Error("köprü yok") }; openChat(0) }); await bek(200); kaydet(on + "Kabuk cevap vermezse sohbet yine açılıyor", await m(() => openIdx === 0 && !!document.querySelector("#mIn"))); await m(() => closeChat());
  }
  // haber hangi durumda gider
  kaydet(on + "Sohbet kapalıyken haber gitmiyor", (await m(() => kulisEkranAlindi())) === false && !(await m(() => Y.giden.length)));
  await m(() => openChat(1)); await bek(150); kaydet(on + "Kabul edilmemiş istekte haber gitmiyor", (await m(() => kulisEkranAlindi())) === false && !(await m(() => Y.giden.length))); await m(() => closeChat());
  await m(() => openChat(0)); await bek(400);
  const oku = () => m(() => [...document.querySelectorAll("#msgs .callmsg")].map(e => { const r = e.getBoundingClientRect(), q = document.querySelector("#msgs").getBoundingClientRect(); return { t: e.innerText.replace(/\s+/g, " ").trim(), sig: r.left >= q.left - 1 && r.right <= q.right + 1, orta: Math.abs((r.left + r.right) / 2 - (q.left + q.right) / 2) < 6, mid: e.dataset.mid || "" } }));
  let l = await oku(); kaydet(on + "Karşı taraf alınca adıyla yazıyor, saati var, ortada ve taşmıyor", l.length === 1 && /^cokuzunbirtakmaad20 ekran görüntüsü aldı · \d\d:\d\d$/.test(l[0].t) && l[0].sig && l[0].orta && !l[0].mid, l);
  await m(() => { const t = document.querySelector("#mIn"); t.focus(); t.value = "yarım yazı"; t.dispatchEvent(new Event("input", { bubbles: true })) }); await bek(400);
  const d1 = await m(() => kulisEkranAlindi()), d2 = await m(() => kulisEkranAlindi()); await bek(700); l = await oku();
  kaydet(on + "Ben alınca bir kez gidiyor, peş peşe ikincisi gitmiyor", d1 === true && d2 === false && JSON.stringify(await m(() => Y.giden)) === JSON.stringify([{ cid: "c1", t: "📸 Ekran görüntüsü aldı", re: null, g: null, ss: true }]), await m(() => Y.giden));
  kaydet(on + "Bende 'Ekran görüntüsü aldın' yazıyor", l.length === 2 && /^Ekran görüntüsü aldın · \d\d:\d\d$/.test(l[1].t) && l[1].sig && l[1].orta, l);
  kaydet(on + "Yazdığım yarım mesaj ve odak yerinde kalıyor", await m(() => document.querySelector("#mIn").value === "yarım yazı" && document.activeElement.id === "mIn"));
  if (EKRAN) await p.screenshot({ path: `${EKRAN}/ss-${cad}.png` });
  await m(() => { Y.liste.push({ id: "p1", uid: "u_ben", t: "📸 Ekran görüntüsü aldı", ss: true, bekl: true, ts: Date.now() }); Y.cb([...Y.liste], { hepsi: true, n: 50 }) }); await bek(600);
  l = await oku(); kaydet(on + "Gönderilirken de aynı satır, 'Gönderilemedi' yok", l.length === 3 && /^Ekran görüntüsü aldın/.test(l[2].t) && !(await m(() => document.querySelector("#msgs .m-hata-sat"))), l);
  kaydet(on + "Sayfa yana taşmıyor", await m(() => document.documentElement.scrollWidth <= innerWidth));
  await m(() => { const a = document.createElement("div"); a.id = "adm"; const e = document.querySelector("#adm"); (e || document.body.appendChild(a)).classList.add("open") }); kaydet(on + "Yönetim paneli üstteyken haber gitmiyor", (await m(() => kulisEkranAlindi())) === false); await m(() => document.querySelector("#adm").classList.remove("open"));
  await m(() => { const t = document.querySelector("#mIn"); t.value = ""; t.dispatchEvent(new Event("input", { bubbles: true })); closeChat(); state.tab = "mesajlar"; render() }); await bek(400);
  const st = await m(() => document.querySelector('.row[data-chat="0"] .t>div').innerText); kaydet(on + "Mesajlar listesinde 'Sesli arama' değil ekran görüntüsü yazıyor", /ekran görüntüsü ald/i.test(st) && !/arama/.test(st), st);
  // 25 Aralık 2026: reddedilen son istek, liste sunucudan geç gelirse pencerede yeniden görünüyordu (mesaj-istekleri.mjs bunu ara sıra yakalıyordu)
  await m(() => { KDB.declineChat = async () => {}; state.requests = [{ u: "u_b", cid: "c9", first: "selam", ts: Date.now() }]; showIstekler("u_b") }); await bek(200); await p.click("#istekRed"); await bek(500);
  kaydet(on + "Son istek reddedilince pencere kapanıyor (liste geç gelse de)", await m(() => !document.querySelector("#scrim").classList.contains("open") && !state.requests.length));
  kaydet(on + "Sayfada hata yok", !he.length, he.slice(0, 2).join(" | ")); await ctx.close();
}
await b.close(); console.log(`${g}/${g + k} kontrol geçti`); process.exit(k ? 1 : 0);
