// Kişiye özel uyum (24 Aralık 2026): aynı burçtaki kişiler farklı yüzde almalı, yüzde her ekranda aynı olmalı, neden yazmalı, taşma olmamalı.
// Sunucu gerekmez (KDB sahtesi canli-ekran.mjs ile aynı). Kullanım: node tests/site/uyum-kisi.mjs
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
const EKRAN = process.env.EKRAN_DIR || "";
for (const [cad, cihaz] of CIHAZLAR) for (const koyu of [true, false]) {
  const { ctx, p } = await ac(cihaz), on = `[${cad} ${koyu ? "gece" : "gündüz"}] `;
  await p.evaluate(k => { const e = document.documentElement; if (!k) e.setAttribute("data-theme", "light"); else e.setAttribute("data-theme", "dark") }, koyu);
  let r = await p.evaluate(async () => {
    state.me.s = "oglak"; state.me.ilgi = ["muzik", "kahve", "film"]; state.me.niyet = ["sirdas"]; S.sor = [];
    S.uye = Array.from({ length: 30 }, (_, i) => ({ id: "u" + i, n: ["denizce", "esmoss", "merkür", "beyza", "ruhneşesi"][i % 5] + i, c: "#7CC4FF", s: i < 20 ? "boga" : "koc", g: "Kadın", age: "", bio: i % 3 ? "" : "Ruhumun bildiği yoldayım, uzunca bir tanıtım yazısı bu", createdAt: Date.now(), lastSeen: Date.now() - i * 6e4,
      ...(i % 4 ? {} : { ilgi: ["muzik", "kahve"] }), ...(i % 5 ? {} : { niyet: ["kulak"] }) }));
    for (const k of Object.keys(U)) if (k !== "me") delete U[k];
    const puan = k => { const n = +k.slice(1); return n === 7 ? null : [36 + (n * 4) % 56, ["", "duygu", "cekim"][n % 3]] };
    KDB.eslesYas = async (u, q) => { S.sor.push(u.length); await uyu(60); return { u: Object.fromEntries(u.map(x => [x, x !== "u9"])), p: Object.fromEntries((q || []).map(x => [x, true])), g: Object.fromEntries(u.map(x => [x, puan(x)])) } };
    yay("listenUsers"); await uyu(200); state.tab = "kesfet"; sw.mode = "uyum"; render(); await uyu(700);
    const l = [...document.querySelectorAll("#ksBody .uy-satir")].map(e => ({ k: e.dataset.prof, p: +e.querySelector(".meta b").textContent.replace("%", ""), n: e.querySelector(".uy-neden").textContent, tas: e.scrollWidth - e.clientWidth, ara: e.querySelector(".meta span").getBoundingClientRect().top - e.querySelector(".meta b").getBoundingClientRect().bottom }));
    return { l, sayfa: document.documentElement.scrollWidth - innerWidth, sor: S.sor.length } });
  const boga = r.l.filter(x => +x.k.slice(1) < 20), fark = new Set(boga.map(x => x.p)).size;
  kaydet(on + "Aynı burçtakiler farklı yüzde alıyor", fark >= 10, `${boga.length} Boğa, ${fark} farklı yüzde (${Math.min(...boga.map(x => x.p))}-${Math.max(...boga.map(x => x.p))})`);
  kaydet(on + "Liste yüksekten düşüğe sıralı, yaşı uymayan yok", r.l.length === 29 && r.l.every((x, i) => !i || r.l[i - 1].p >= x.p) && !r.l.some(x => x.k === "u9"), r.l.length);
  kaydet(on + "Her satırda neden yazıyor, tek tip değil", r.l.every(x => x.n.length > 5) && new Set(r.l.map(x => x.n)).size >= 4, new Set(r.l.map(x => x.n)).size + " çeşit");
  kaydet(on + "Satır taşmıyor, yüzde ile yazısı bitişik", r.l.every(x => x.tas <= 0 && x.ara < 8) && r.sayfa <= 0, JSON.stringify([r.sayfa, r.l[0].ara]));
  if (EKRAN) await p.screenshot({ path: `${EKRAN}/uyum-liste-${cad}-${koyu ? "gece" : "gunduz"}.png` });
  r = await p.evaluate(async () => { const o = {}; for (const k of ["u0", "u7", "u20"]) { const liste = +document.querySelector(`#ksBody [data-prof="${k}"] .meta b`).textContent.replace("%", ""); showProfile(k); await uyu(350); const c = document.querySelector("#uyumKart"); o[k] = { liste, profil: +c.querySelector(".hat em").textContent.replace("%", ""), cubuk: [...c.querySelectorAll(".uyk span")].map(x => x.textContent), t: c.textContent.replace(/\s+/g, " "), tas: c.scrollWidth - c.clientWidth }; if (k !== "u20") { closeSheet(); await uyu(250) } } return o });
  kaydet(on + "Profildeki yüzde listedekiyle aynı", Object.values(r).every(x => x.liste === x.profil && x.tas <= 0), JSON.stringify(Object.values(r).map(x => [x.liste, x.profil])));
  kaydet(on + "Bilgisi eksik kişide sadece olanlar sayılıyor", r.u0.cubuk.length === 4 && r.u7.cubuk.join() === "Burçlar" && r.u7.profil < 85 && !/undefined|NaN|null/.test(JSON.stringify(r)), r.u7.t.slice(0, 160));
  await p.evaluate(async () => { closeSheet(); await uyu(250); showProfile("u0"); await uyu(400); document.querySelector("#uyumKart").scrollIntoView({ block: "center" }); await uyu(300) });
  if (EKRAN) await p.screenshot({ path: `${EKRAN}/uyum-profil-${cad}-${koyu ? "gece" : "gunduz"}.png` });
  r = await p.evaluate(async () => { closeSheet(); await uyu(250); UYK_G.delete("u3"); const once = uyumKisi("u3"), n = S.sor.length; showProfile("u3"); await uyu(500); const c = document.querySelector("#uyumKart"), o = { sordu: S.sor.length - n, once, sonra: uyumKisi("u3"), ekran: +c.querySelector(".hat em").textContent.replace("%", ""), cubuk: c.querySelectorAll(".uyk>div").length };
    // karşı tarafın gözünden: aynı yüzde
    const me = { ...state.me }, u = { ...U.u0 }, a = uyumKisi("u0"); state.me.s = u.s; state.me.ilgi = u.ilgi; state.me.niyet = u.niyet; U.u0.s = me.s; U.u0.ilgi = me.ilgi; U.u0.niyet = me.niyet; const b = uyumKisi("u0"); Object.assign(state.me, me); Object.assign(U.u0, u); o.iki = [a, b];
    UYK_G.set("u5", [100, "yok<b>"]); uyumGokYaz({ u6: "bozuk", u8: [999, "duygu"] }); o.bozuk = [UYK_G.get("u6"), UYK_G.get("u8")]; closeSheet(); await uyu(250);
    const kart = POSTS_KART(); o.kart = kart; showMatch({ u: "u0", t: "deneme" }); await uyu(200); const m = document.querySelector(".match-scrim"); o.mac = m.textContent.includes(`Uyumunuz %${uyumKisi("u0")}`); m.remove(); return o;
    function POSTS_KART() { const h = swCard({ id: "x1", u: "u0", t: "bir itiraf", cat: "" }, false), hA = swCard({ id: "x2", u: "u0", t: "bir itiraf", cat: "", anon: true }, false); return { ad: h.includes(">%" + uyumKisi("u0") + "<") && h.includes("Uyumunuz"), anon: !/Uyumunuz|%\d/.test(hA.replace(/style="[^"]*"/g, "")) } } });
  kaydet(on + "Listede olmayan profilde gökyüzü sonradan geliyor", r.sordu === 1 && r.ekran === r.sonra && r.cubuk >= 2, JSON.stringify(r.once + "→" + r.sonra));
  kaydet(on + "İki taraf da aynı yüzdeyi görüyor", r.iki[0] === r.iki[1], r.iki.join("="));
  kaydet(on + "Sunucudan bozuk veri gelirse yok sayılıyor", r.bozuk.every(x => x === null)); kaydet(on + "Eşleş kartı ve eşleşme ekranı aynı yüzdeyi yazıyor, anonimde yazmıyor", r.kart.ad && r.kart.anon && r.mac, JSON.stringify([r.kart, r.mac]));
  r = await p.evaluate(async () => { state.tab = "kesfet"; sw.mode = "uyum"; render(); await uyu(300); scrollTo(0, 900); await uyu(150); const c = sec("#ksBody .row b"); yay("listenUsers"); yay("listenChats"); await uyu(300); return kay("#ksBody .row b", c) });
  kaydet(on + "Liste okunurken yeni veri gelince ekran kaymıyor", Math.abs(r) <= 2, r + " px"); 
  // 1 Ocak 2027: sunucu etkileşim puanı gönderince yeni hesap ve kart
  r = await p.evaluate(async () => { const ham = { u0: { s: 90, z: 80, i: 80, k: 1 }, u1: { s: 30, z: 45, i: null, k: 0 }, u2: { s: null, z: null, i: null, k: 0 }, u3: "bozuk", u4: { s: 900, z: "a", i: -1, k: "1" } }; UYK_G.set("u2", [96, "duygu"]); uyumIzYaz(ham);
    const o = { p: Object.fromEntries(Object.keys(ham).map(k => [k, uyumKisi(k)])), eski: uyumDetay("u3").yeni === undefined, temiz: JSON.stringify(UYK_E.get("u4")), kart: {} };
    for (const k of ["u0", "u1", "u2"]) { closeSheet(); await uyu(250); showProfile(k); await uyu(400); const c = document.querySelector("#uyumKart"); o.kart[k] = { t: c.textContent.replace(/\s+/g, " "), tas: c.scrollWidth - c.clientWidth, kes: [...c.querySelectorAll(".uyk span,.uyk b,li")].filter(e => e.scrollWidth > e.clientWidth + 1).length, ust: c.textContent.includes("%" + uyumKisi(k)), satir: [...c.querySelectorAll(".uyk span")].map(x => x.textContent) } }
    const me = { ...state.me }, u = { ...U.u0 }, a = uyumKisi("u0"); state.me.s = u.s; state.me.ilgi = u.ilgi; state.me.niyet = u.niyet; U.u0.s = me.s; U.u0.ilgi = me.ilgi; U.u0.niyet = me.niyet; o.iki = [a, uyumKisi("u0")]; Object.assign(state.me, me); Object.assign(U.u0, u); return o });
  kaydet(on + "Etkileşim: yakın çift yüksek, uzak çift düşük", r.p.u0 >= 80 && r.p.u0 <= 97 && r.p.u0 - r.p.u1 > 25, JSON.stringify(r.p));
  kaydet(on + "Etkileşim: bilgisi olmayan kişi %70'i geçmiyor", r.p.u2 <= 70); kaydet(on + "Etkileşim: bozuk puan yok sayılıyor", r.eski && r.temiz === '{"s":null,"z":null,"i":null,"k":false}', r.temiz);
  kaydet(on + "Etkileşim: iki taraf da aynı yüzdeyi görüyor", r.iki[0] === r.iki[1], r.iki.join("="));
  kaydet(on + "Etkileşim kartı: taşma yok, burç satırı ilk sırada, yüzde aynı", Object.values(r.kart).every(c => c.tas <= 0 && !c.kes && c.ust && c.satir[0] === "Burç ve gökyüzü" && !/undefined|NaN|null/.test(c.t)) && !r.kart.u2.satir.includes("Saatleriniz"), JSON.stringify(r.kart));
  kaydet(on + "Sayfa hatası yok", !p._hata.length, p._hata.join(" | ").slice(0, 400));
  await ctx.close();
}
await browser.close(); const h = sonuc.filter(x => !x.ok).length; console.log(h ? `\n${h} sorun` : `\n${sonuc.length} kontrol, hepsi geçti`); process.exit(h ? 1 : 0);
