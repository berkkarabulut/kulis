// Canlı desteğin üye tarafı (28 Aralık 2026): kiminle yazıştığı belli mi, mesaj hiç kaybolmuyor mu, ekran görüntüsü alınıp karalanıp gidiyor mu,
// asistanla yazışma duruyor mu, talep kapanınca ekran değişiyor mu, giriş yapamayan yol buluyor mu.
// Sahte veriyle çalışır, sunucuya bağlanmaz. Elle: HEDEF_URL=http://localhost:8765/ CHROME=/usr/bin/google-chrome node tests/site/destek-uye.mjs
// MOTOR=webkit: Safari'nin motoru (destek-test.yml). CIHAZ=iphone,dar320,android,bilgisayar
import pw from "playwright";
const { devices } = pw, MOTOR = process.env.MOTOR || "chromium", SITE = process.env.HEDEF_URL || process.env.SITE || "http://localhost:8765/", EKRAN = process.env.EKRAN_DIR;
const browser = await pw[MOTOR].launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const sonuc = [], kaydet = (ad, ok, not = "") => { sonuc.push({ ad, ok: !!ok }); console.log(`${ok ? "✅" : "❌"} ${ad}${ok || not === "" ? "" : " — " + (typeof not === "string" ? not : JSON.stringify(not))}`) };
const T = MOTOR === "chromium" ? { isMobile: true, hasTouch: true } : { hasTouch: true };
const CIHAZLAR = [["iphone", { ...devices["iPhone 13"], defaultBrowserType: undefined }, "dark"], ["dar320", { viewport: { width: 320, height: 568 }, deviceScaleFactor: 2, ...T }, "light"], ["android", { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.6, ...T }, "light"], ["bilgisayar", { viewport: { width: 1280, height: 800 } }, "dark"]].filter(c => !process.env.CIHAZ || process.env.CIHAZ.split(",").includes(c[0]));
async function ac(cihaz, tema) {
  const ctx = await browser.newContext({ ...cihaz, locale: "tr-TR", serviceWorkers: "block" });
  await ctx.route(/gstatic|googleapis|cloudfunctions|google|facebook|run\.app/, r => r.abort());
  await ctx.route(/assets\/kulis-db|kulis-db\.js/, r => r.fulfill({ status: 200, contentType: "text/javascript", body: "" }));
  await ctx.addInitScript(() => { try { for (const [k, v] of Object.entries({ kulis_cerez: "0", arcana_consent: "no", kulis_push_asked: "true", kulis_ds_karsila: "1", kulis_popup_gun: String(Date.now()) })) localStorage.setItem(k, v) } catch (e) {} });
  const p = await ctx.newPage(); p._hata = []; p.on("pageerror", e => p._hata.push(String(e.stack || e).replace(/\s+/g, " ").slice(0, 300)));
  await p.goto(SITE, { waitUntil: "load" }); await p.waitForFunction(() => typeof remoteEnterApp === "function" && typeof REMOTE !== "undefined" && REMOTE);
  await p.evaluate(tema => {
    if (tema) document.documentElement.setAttribute('data-theme', tema);
    const S = window.S = { dinle: {}, cagri: [], tepki: {}, hata: {}, gecikme: 20 };
    const bos = () => { const s = Promise.resolve(null), f = () => {}; f.then = s.then.bind(s); f.catch = s.catch.bind(s); f.finally = s.finally.bind(s); return f };
    const bekle = t => new Promise(r => setTimeout(r, t));
    const g = { uid: "u_ben", owners: [], isTest: false, pushSupported: async () => false, isAdmin: async () => false, isMod: async () => false,
      userPub: async u => S.uye.find(x => x.id === u) || null, getSettings: async () => ({}), kaydirdiklarim: async () => new Set(), anonTanidik: async () => new Set(), upload: async (d, b) => { S.yuk = S.yuk || []; S.yuk.push([d, b.type, b.size, b._w, b._h]); if (S.yukHata) throw Object.assign(new Error('ag'), { code: 'storage/retry-limit-exceeded' }); return 'icons/icon-512.png?_' + b._w + 'x' + b._h + '.jpg' }, getReal: async () => ({}), seriOku: async () => null, eslesYas: async (u, p) => ({ u: Object.fromEntries(u.map(x => [x, true])), p: Object.fromEntries(p.map(x => [x, true])) }),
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
  }, tema);
  await p.addStyleTag({ content: "#yoAsk,#bldAdim{display:none!important}" });
  await p.evaluate(() => {
    const n = Date.now(), D = 6e4;
    window.M = [{ id: "1", from: "u_ben", staff: false, t: "olmadı yine aynı", ts: n - 60 * D, aktar: true },
      { id: "2", from: "adm1", staff: true, role: "Yönetici", ad: "Deneme", t: "Merhaba, ben Deneme. Size nasıl yardımcı olabilirim?", ts: n - 30 * D },
      { id: "3", from: "u_ben", staff: false, t: "fotoğrafımı yükleyemiyorum", ts: n - 28 * D },
      { id: "4", from: "adm2", staff: true, role: "Moderatör", ad: "Örnek", t: "Hangi telefonu kullanıyorsunuz?", ts: n - 20 * D }];
    window.TH = { durum: "cevap", last: "Hangi telefonu kullanıyorsunuz?", lastStaff: true, userUnread: true, lastAt: n - 20 * D,
      ozet: [{ k: "u", t: "ekran beyaz kalıyor" }, { k: "a", t: "Uygulamayı kapatıp aç." }, { k: "u", t: "olmadı yine aynı" }] };
    window.OKU = 0; window.GIT = []; let say = 0;
    KDB.listenEkipMsgs = (u, cb) => { window.mcb = cb; setTimeout(() => window.mcb === cb && cb([...M]), 20) }; KDB.stopEkipMsgs = () => { window.mcb = null };
    KDB.ekipRead = async () => { OKU++; TH = { ...TH, userUnread: false }; R.ekip = { ...R.ekip, userUnread: false } }; KDB.yeniEkipId = () => "yeni" + ++say;
    KDB.ekipSend = async (u, t, r, o) => { GIT.push([t, o]); await uyu(30); if (window.HATA) throw Object.assign(new Error("x"), { code: HATA }); M.push({ id: o.id, from: "u_ben", staff: false, t, img: o.img, c: o.c, ts: Date.now() }); if (window.mcb) mcb([...M]) };
    KDB.destekCevrimici = async () => true; KDB.destekBilgi = async () => ({ l: DESTEK_VITRIN.map(x => ({ ...x, vitrin: true })) });
    window.TOAST = []; const t0 = toast; toast = function (x) { TOAST.push(x); return t0.apply(this, arguments) }; window.th = o => { TH = { ...TH, ...o }; onEkipThread({ ...TH }) };
    onEkipThread({ ...TH });
  });
  p.v = f => p.evaluate(f); p.bek = t => p.waitForTimeout(t); p.foto = async a => { if (EKRAN) await p.screenshot({ path: `${EKRAN}/${a}.png` }) };
  p.tas = () => p.evaluate(() => { const k = [...document.querySelectorAll("#dsIc *,#dsOnizle *,#dsYakala *")].filter(e => { if (e.closest("svg") || !e.offsetParent) return false; const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1) }); return k.slice(0, 3).map(e => e.className || e.tagName) });
  return p;
}
for (const [cad, cihaz, tema] of CIHAZLAR) {
  const p = await ac(cihaz, tema), k = (ad, ok, not) => kaydet(`${cad}: ${ad}`, ok, not); let r;
  try {
    await p.v(() => { TOAST.length = 0; dsAc("talep") }); await p.bek(700); await p.foto(cad + "-1-yazisma");
    r = await p.v(() => { const y = s => { const e = document.querySelector(s).getBoundingClientRect(), k = document.querySelector("#dsAkis").getBoundingClientRect(); return [e.left - k.left, k.right - e.right] }; return { ben: y("#dsTalepL>.ds-ben"), o: y("#dsTalepL>.ds-asistan .ds-o"), bas: document.querySelector("#dsTalepU .ds-ust-t").innerText, ad: [...document.querySelectorAll("#dsTalepL>.ds-asistan small")].map(x => x.innerText), kat: [...document.querySelectorAll(".ds-katildi")].map(x => x.innerText), hep: document.querySelector("#dsIc").innerText, oku: OKU, oz: [...document.querySelectorAll(".ds-ozet .ds-m")].map(x => x.innerText), son: (() => { const a = document.querySelector("#dsAkis"); return a.scrollHeight - a.scrollTop - a.clientHeight })() } });
    k("üyenin balonu sağda, ekibinki solda", r.ben[0] > r.ben[1] && r.o[0] < r.o[1], r); k("başlıkta son yazan ekip kişisi", /^Örnek\n/.test(r.bas) && /Kulis Destek Ekibi, çevrimiçi/.test(r.bas), r.bas);
    k("her mesajda destek adı, yetki yazmıyor", r.ad.join() === "Deneme,Örnek" && !/Yönetici|Moderatör/.test(r.hep), r.ad); k("devralınca katıldı satırı", r.kat.join() === "Deneme görüşmeye katıldı,Örnek görüşmeye katıldı", r.kat);
    k("asistanla yazışma duruyor, son mesaj iki kez yazmıyor", r.oz.length === 2 && /ekran beyaz/.test(r.oz[0]), r.oz); k("okundu işaretlendi, en alttan açıldı", r.oku > 0 && r.son < 4, r); r = await p.tas(); k("yazışma taşmıyor", !r.length, r);
    r = await p.v(async () => { const a = document.querySelector("#dsAkis"), eski = M; M = [...Array.from({ length: 14 }, (_, i) => ({ id: "e" + i, staff: true, ad: "Deneme", t: "eski mesaj " + i, ts: Date.now() - 9e6 })), ...M]; mcb([...M]); await uyu(700); const alt = a.scrollHeight - a.scrollTop - a.clientHeight; a.dispatchEvent(new WheelEvent("wheel")); a.scrollTop = 40; await uyu(200); M.push({ id: "yk", staff: true, ad: "Örnek", t: "okurken gelen", ts: Date.now() }); mcb([...M]); await uyu(700); const s = [alt < 4, a.scrollTop]; M = eski; mcb([...M]); dsAltaKay(); await uyu(600); return s }); k("uzun yazışma en altta duruyor, yukarıda okuyan üye aşağı atılmıyor", r[0] && r[1] === 40, r);
    // yazışma açıkken cevap gelince uyarı çıkmaz, hangi sırayla gelirse gelsin okunmuş sayılır
    r = await p.v(async () => { TOAST.length = 0; OKU = 0; M.push({ id: "5", staff: true, ad: "Örnek", t: "Bir dakika bakıyorum.", ts: Date.now() }); mcb([...M]); await uyu(30); th({ userUnread: true, lastAt: Date.now() }); await uyu(60); return { t: [...TOAST], o: OKU, g: document.querySelector("#dsTalepL").innerText.includes("Bir dakika") } });
    k("yazışma açıkken uyarı çıkmıyor, mesaj okundu", !r.t.length && r.o > 0 && r.g, r);
    // gitmeyen mesaj
    await p.v(() => { window.HATA = "unavailable" }); await p.fill("#dsEkip", "bana orospu yazdı, ekran beyaz"); await p.click("#dsEkipGo"); await p.bek(200); await p.foto(cad + "-2-gitmedi");
    r = await p.v(() => ({ y: document.querySelector("#dsTalepL").innerText, k: document.querySelector("#dsEkip").value, s: localStorage.getItem("kulis_ds_giden_u_ben") }));
    k("gitmeyen mesaj ekranda ve cihazda duruyor, neden yazıyor", /bana orospu yazdı/.test(r.y) && /İnternet koptu/.test(r.y) && r.k === "" && /ekran beyaz/.test(r.s), r);
    r = await p.v(async () => { DS.gidenUid = null; closeSheet(); await uyu(100); dsAc("talep"); await uyu(200); return document.querySelector("#dsTalepL").innerText }); k("uygulama yeniden açılınca gitmeyen mesaj geri geliyor", /ekran beyaz\n?/.test(r) && /Şimdi tekrar dene/.test(r), r.slice(-200));
    await p.v(() => { window.HATA = null }); await p.click("[data-dstekrar]"); await p.bek(200);
    r = await p.v(() => ({ n: document.querySelector("#dsTalepL").innerText.split("ekran beyaz").length - 1, b: !!document.querySelector("[data-dstekrar]"), s: localStorage.getItem("kulis_ds_giden_u_ben"), id: GIT.filter(x => /orospu/.test(x[0])).map(x => x[1].id) }));
    k("tekrar deneyince bir kez gidiyor, aynı kimlikle", !r.b && r.s === "[]" && new Set(r.id).size === 1, r);
    r = await p.v(async () => { const n = GIT.length; window.HATA = "permission-denied"; setTimeout(() => window.HATA = null, 300); dsEkipYaz("peş peşe yazdım"); await uyu(1500); return { d: GIT.length - n, k: DS.giden.length } }); k("hız sınırına takılan mesaj kendiliğinden yeniden gidiyor", r.d === 2 && r.k === 0, r);
    r = await p.v(async () => { window.HATA = "unavailable"; dsEkipYaz("bağlantı yokken"); await uyu(100); window.HATA = null; dispatchEvent(new Event("online")); await uyu(150); return DS.giden.length }); k("bağlantı gelince kendiliğinden gidiyor", r === 0, r);
    // taslak
    await p.fill("#dsEkip", "yarım kalan"); r = await p.v(async () => { document.querySelector("#dsEkip").focus(); M.push({ id: "6", staff: true, ad: "Örnek", t: "Buradayım.", ts: Date.now() }); mcb([...M]); th({ lastAt: Date.now() + 5 }); await uyu(60); return [document.querySelector("#dsEkip").value, document.activeElement.id] }); k("yazarken cevap gelince yazı ve imleç yerinde", r.join() === "yarım kalan,dsEkip", r);
    // kapatma ve açma, pencere açıkken
    r = await p.v(async () => { th({ durum: "kapali", kapAt: Date.now() }); await uyu(60); const a = ["#dsEkip", "#dsTalepKapat", "#dsYenidenAc"].map(s => !!document.querySelector(s)); return { a, m: document.querySelector("#dsTalepD").innerText } }); await p.foto(cad + "-3-kapandi");
    k("ekip kapatınca yazı kutusu gidiyor, yeniden aç geliyor", r.a.join() === "false,false,true" && /Talep kapandı · \d\d:\d\d/.test(r.m), r); r = await p.tas(); k("kapalı talep taşmıyor", !r.length, r);
    r = await p.v(async () => { th({ durum: "cevap", kapAt: null }); await uyu(60); return [!!document.querySelector("#dsEkip"), document.querySelector("#dsEkip")?.value, !!document.querySelector("#dsYenidenAc")] }); k("ekip yeniden yazınca kutu ve yarım yazı geri geliyor", r.join() === "true,yarım kalan,false", r);
    // ekran görüntüsü: ekranda göster
    await p.click("#dsGorEkle"); await p.bek(150); await p.foto(cad + "-4-ekle"); r = await p.tas(); k("görüntü ekleme penceresi taşmıyor", !r.length, r);
    await p.click("#dsGorCek"); await p.bek(500); r = await p.v(() => ({ a: document.querySelector("#scrim").classList.contains("open"), k: !!document.querySelector("#dsYakala"), n: (() => { const y = document.querySelector("#dsYakala").getBoundingClientRect(), m = document.querySelector(".nav .nav-in")?.getBoundingClientRect(); return !m || !m.width || innerWidth > 900 || y.bottom <= m.top + 1 })() }));
    k("pencere kapandı, kart alt menünün üstünde", !r.a && r.k && r.n, r);
    await p.v(async () => { state.tab = "akis"; render(); await uyu(200); scrollTo(0, 260); // başkasının fotoğrafı (kırmızı) görüntüye girmemeli
      const c = document.createElement("canvas"); c.width = c.height = 40; const x = c.getContext("2d"); x.fillStyle = "#ff0000"; x.fillRect(0, 0, 40, 40); const u = c.toDataURL("image/png"), g = document.createElement("div"); g.id = "sahteFoto"; g.style.cssText = "position:fixed;left:20px;top:120px;z-index:15;display:flex"; g.innerHTML = `<img src="${u}" width="90" height="90"><i style="width:90px;height:90px;background-image:url(${u})"></i><b style="width:60px;height:90px;background:#00ff00"></b>`; document.body.appendChild(g) });
    await p.v(() => document.body.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }))); await p.bek(200); await p.foto(cad + "-5-kart"); await p.click("#dsYakAl"); await p.waitForSelector("#dsOnizle", { timeout: 20000 }); await p.bek(200); await p.foto(cad + "-6-onizle");
    r = await p.v(() => { const c = document.querySelector("#dsOnizle canvas"); if (!c) return null; const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let k = 0, y = 0; const rk = new Set(); for (let i = 0; i < d.length; i += 4) { if (d[i] > 230 && d[i + 1] < 30 && d[i + 2] < 30) k++; if (d[i] < 30 && d[i + 1] > 230 && d[i + 2] < 30) y++; if (i % 404 === 0) rk.add((d[i] >> 4) + "," + (d[i + 1] >> 4) + "," + (d[i + 2] >> 4)) } const b = c.getBoundingClientRect(); return { k, y, rk: rk.size, w: c.width, h: c.height, oran: (c.width / c.height) / (innerWidth / innerHeight), kutu: [b.top, b.bottom, innerHeight] } });
    k("ekran çizildi, doğru oranda", r && r.rk > 8 && r.y > 1000 && Math.abs(r.oran - 1) < .02, r); k("başkasının fotoğrafı görüntüye girmedi", r && r.k < 60 /* fotoğraf binlerce nokta, akıştaki kırmızı simge birkaç */, r); r = await p.tas(); k("önizleme taşmıyor", !r.length, r);
    const kt = await p.v(() => { const b = document.querySelector("#dsOnizle canvas").getBoundingClientRect(); return [b.left, b.top, b.width, b.height] }), siyah = () => p.v(() => { const c = document.querySelector("#dsOnizle canvas"), d = c.getContext("2d").getImageData(Math.round(c.width / 2), Math.round(c.height / 2), 1, 1).data; return d[0] + d[1] + d[2] });
    const ciz = async () => { await p.mouse.move(kt[0] + kt[2] * .2, kt[1] + kt[3] / 2); await p.mouse.down(); for (let i = 3; i < 9; i++) await p.mouse.move(kt[0] + kt[2] * i / 10, kt[1] + kt[3] / 2); await p.mouse.up() };
    const once = await siyah(); await ciz(); const s1 = await siyah(); await p.foto(cad + "-7-karala"); await p.click("#dsOnG"); const s2 = await siyah(); k("karalama işliyor, geri alınıyor", s1 === 0 && s2 === once, [once, s1, s2]);
    await ciz(); await p.v(() => { document.querySelector("#sahteFoto").remove(); S.yuk = [] }); await p.click("#dsOnY"); await p.bek(900); await p.foto(cad + "-8-gonderildi");
    r = await p.v(() => ({ y: S.yuk, g: GIT[GIT.length - 1], i: !!document.querySelector(".ds-ben.gorsel img"), t: document.querySelector("#dsEkip")?.value, m: document.querySelectorAll(".ds-ben.gorsel").length }));
    k("görüntü destek klasörüne küçük boyda gitti", r.y.length === 1 && r.y[0][0] === "d" && r.y[0][1] === "image/jpeg" && r.y[0][2] < 1.5e6 && Math.max(r.y[0][3], r.y[0][4]) <= 1600, r.y); k("yazışmada bir kez duruyor, telefon türü ekleniyor, yarım yazı kaybolmadı", r.i && r.m === 1 && r.g[0] === "Ekran görüntüsü" && !!r.g[1].c && r.t === "yarım kalan", r);
    await p.click("[data-dsfoto]"); await p.bek(100); r = await p.v(() => { const g = document.querySelector(".cf-scrim img"); const v = !!g; if (g) g.closest(".cf-scrim").click(); return v }); k("görüntü büyüyor", r);
    // galeriden, yükleme hatası, vazgeçme, geri tuşu
    await p.click("#dsGorEkle"); await p.setInputFiles("#dsGorF", { name: "a.png", mimeType: "image/png", buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAFklEQVR42mP8z8DAwMDAxMDAwMDAAAANHQEDasKb6QAAAABJRU5ErkJggg==", "base64") }); await p.bek(600);
    r = await p.v(async () => { const v = !!document.querySelector("#dsOnizle"); if (v) { S.yukHata = 1; document.querySelector("#dsOnY").click(); await uyu(500) } const h = document.querySelector("#dsTalepL").innerText; S.yukHata = 0; const b = document.querySelector("[data-dstekrar]"); if (b) b.click(); await uyu(300); return { v, h: /İnternet koptu/.test(h), k: DS.giden.length, n: document.querySelectorAll(".ds-ben.gorsel").length } }); k("galeriden seçilen görüntü: yüklenmezse duruyor, tekrar gidiyor", r.v && r.h && r.k === 0 && r.n === 2, r);
    r = await p.v(async () => { const c = document.createElement("canvas"); c.width = 90; c.height = 160; c.getContext("2d").fillRect(0, 0, 90, 160); gorOnizle(c, true); const n = GIT.length; ustKapat("geri"); await uyu(100); return [!!document.querySelector("#dsOnizle"), GIT.length - n, !!document.querySelector("#dsTalepL")] }); k("geri tuşu önizlemeyi kapatıyor, bir şey gitmiyor", r.join() === "false,0,true", r);
    r = await p.v(async () => { const h = window.html2canvas; window.html2canvas = async () => { throw new Error("olmadı") }; TOAST.length = 0; dsKapat(); await uyu(50); gorKart(); document.querySelector("#dsYakAl").click(); await uyu(500); window.html2canvas = h; return [!!document.querySelector("#dsYakala"), !!document.querySelector("#dsTalepL"), TOAST.join()] }); k("ekran çizilemezse öbür yolu söylüyor", !r[0] && r[1] && /Fotoğraflardan seç/.test(r[2]), r);
    // asistan çökerse
    r = await p.v(async () => { let o = null; KDB.destekSor = async () => { throw new Error("internal") }; KDB.destekAktar = async x => { o = x }; DS.ekran = "sohbet"; DS.gecmis = []; dsCiz(); dsSor("mesajlarım gitmiyor"); await uyu(100); const b = document.querySelector("[data-dsaktar]"), y = !!b; if (b) b.click(); await uyu(150); return { y, h: o && o.hata, e: DS.ekran } }); k("asistan çökünce ekibe bağlanma butonu var ve çalışıyor", r.y && r.h === true && r.e === "talep", r);
    // ilk aktarmada "aldık" kutusu; eski, adsız mesaj
    r = await p.v(async () => { M = [{ id: "a1", from: "u_ben", staff: false, aktar: true, t: "olmadı yine aynı", ts: Date.now() }]; mcb([...M]); th({ durum: "bekl" }); await uyu(60); const a = document.querySelector("#dsTalepD").innerText; M.push({ id: "a2", staff: true, role: "Yönetici", t: "Eski mesaj", ts: Date.now() }); mcb([...M]); await uyu(60); return { a, b: document.querySelector("#dsTalepD").innerText, ad: document.querySelector("#dsTalepL>.ds-asistan small").innerText, bas: document.querySelector("#dsTalepU b").innerText } });
    k("yeni talepte 'Talebinizi aldık', cevap gelince kalkıyor", /Talebinizi aldık/.test(r.a) && !/Talebinizi aldık/.test(r.b), r); k("adı olmayan eski mesaj Kulis Destek Ekibi görünüyor", r.ad === "Kulis Destek Ekibi" && r.bas === "Kulis Destek Ekibi", r);
    r = await p.v(async () => { M[1].t = "<img src=x onerror=window.KOTU=1>"; M[1].ad = "<b>x"; mcb([...M]); await uyu(150); return !!window.KOTU }); k("mesajdaki yazı kod gibi çalışmıyor", !r);
    // üye olmayan
    r = await p.v(async () => { document.body.classList.add("misafir"); dsAc("ana"); await uyu(100); document.querySelector("#dsYaz").click(); await uyu(100); const y = document.querySelector("#dsIc").innerText, m = document.querySelector("#dsIc a[href^=mailto]").href; return { y, m } }); await p.foto(cad + "-9-misafir");
    k("giriş yapamayan: ne deneyeceği, giriş butonu ve hazır mail", /Giriş yapamıyor musunuz/.test(r.y) && /Giriş ekranına git/.test(r.y) && /info@kulistr\.com/.test(r.m) && /Telefon/.test(decodeURIComponent(r.m)), r); r = await p.tas(); k("üye olmayan ekranı taşmıyor", !r.length, r);
    r = await p.v(async () => { let y = null; const m0 = misafirKayit; misafirKayit = x => { y = x }; const o = MSF.on; MSF.on = true; document.querySelector("#dsMsfGir").click(); await uyu(400); misafirKayit = m0; MSF.on = o; document.body.classList.remove("misafir"); return y }).catch(e => String(e)); k("giriş butonu giriş ekranına götürüyor", r === "giris", r);
    k("sayfa hatası yok", !p._hata.length, p._hata.join(" | "));
  } catch (e) { k("senaryo yarıda kaldı", false, String(e).slice(0, 400)); await p.foto(cad + "-hata") }
  await p.context().close();
}
await browser.close(); const kotu = sonuc.filter(x => !x.ok); console.log(`\n${sonuc.length - kotu.length}/${sonuc.length}`); process.exit(kotu.length ? 1 : 0);
