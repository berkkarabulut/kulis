// Bilgisayarda fare testi (26 Aralık 2026). Berk'in videolarındaki iki hata bir daha olmasın:
//  1) "1 yeni itiraf" butonu basılınca yana zıplıyor, fare boşa düştüğü için tıklama işlemiyordu (transform ezilmesi).
//  2) Yönetim panelindeki filtre şeridi fareyle kaydırılamıyor, sağdaki butonlar görülemiyordu.
// Üye ekranları, üye olmayan ekranı ve üç yönetim paneli gezilir. Her ekranda:
//  - her butona basılı tutulur gibi yapılır: buton farenin altından kaçmamalı,
//  - yana taşan her şerit gerçek fareyle (ok butonu, tutup çekme) sonuna kadar gidebilmeli.
// Sahte veriyle çalışır, sunucuya bağlanmaz. Kurulum akis-sira.mjs ve panel-v2.mjs'teki ile aynı (oradan okunur).
// Elle: HEDEF_URL=http://localhost:8765/ node tests/site/fare.mjs   (BOLUM=site,akis,misafir,eski,v1,v2  EKRAN_DIR=klasör)
import { chromium } from "playwright";
import fs from "node:fs";
const SITE = process.env.HEDEF_URL || "https://kulistr.com/beta/", kaynak = new URL(SITE).origin, EKRAN = process.env.EKRAN_DIR;
const BOL = (process.env.BOLUM || "site,akis,misafir,eski,v1,v2").split(",");
if (EKRAN) fs.mkdirSync(EKRAN, { recursive: true });
// Kaydırma çubukları gerçek bilgisayardaki gibi görünsün (Playwright normalde gizler)
// Eski ekransız Chromium "farem var" demiyor (26 Aralık'ta canlı testi bu yüzden kırmızı yandı): fare burada açıkça tanıtılır.
// FARESIZ=1: tarayıcı fareyi tanıtmasa da (fareli iPad, dokunmatik laptop) şeritler fareyle kaymalı.
const FARESIZ = !!process.env.FARESIZ;
const browser = await chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), ignoreDefaultArgs: ["--hide-scrollbars"],
  args: ["--blink-settings=" + (FARESIZ ? "primaryHoverType=1,availableHoverTypes=1,primaryPointerType=2,availablePointerTypes=2" : "primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4")] });
const oku = f => fs.readFileSync(new URL("./" + f, import.meta.url), "utf8");
const kes = (s, bas, son, f) => { const i = s.indexOf(bas), j = s.indexOf(son, i); if (i < 0 || j < 0) throw new Error(f + " içindeki kurulum bulunamadı: " + bas); return s.slice(i, j) };
const siteAc = new Function("browser", "SITE", kes(oku("akis-sira.mjs"), "async function ac(cihaz)", "for (const [cad, cihaz]", "akis-sira.mjs") + ";return ac")(browser, SITE);
const panelAc = new Function("b", "SITE", "kaynak", kes(oku("panel-v2.mjs"), "async function ac(vp", "const durum=", "panel-v2.mjs") + ";return ac")(browser, SITE, kaynak);

const sonuc = [], serit = new Map(), butonlar = new Set(), kacan = new Map(), kilitli = new Map(); let ekranSay = 0;
const kaydet = (ad, ok, not = "") => { sonuc.push({ ad, ok }); console.log(`${ok ? "✅" : "❌"} ${ad}${not ? " — " + not : ""}`) };
const bek = ms => new Promise(r => setTimeout(r, ms));

// 1) Basınca kaçan buton: tarayıcının geliştirici aracıyla "basılı" görünümü zorlanır (tıklama tetiklenmez, ekran değişmez)
async function basTesti(p, f, ekran) {
  const isler = await f.evaluate(() => { const im = e => { const c = getComputedStyle(e); return [e.tagName, e.id, e.className.baseVal ?? e.className, c.transform, c.translate].join("|") };
    const g = window.__fare = window.__fare || { n: 0, gor: new Set() }, l = [];
    for (const e of document.querySelectorAll('button,a[href],[role="button"],summary,label')) { const r = e.getBoundingClientRect(); if (e.disabled || !r.width || !r.height || r.right < 0 || r.left > innerWidth) continue; const k = im(e); if (g.gor.has(k)) continue; g.gor.add(k); const n = ++g.n; e.setAttribute("data-fare-n", n); l.push([n, (e.id ? "#" + e.id : e.className ? "." + String(e.className).split(" ")[0] : e.tagName) + " «" + (e.innerText || e.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 28) + "»"]) } return l });
  if (!isler.length) return;
  const yer = () => f.evaluate(() => Object.fromEntries([...document.querySelectorAll("[data-fare-n]")].map(e => { const r = e.getBoundingClientRect(); return [e.getAttribute("data-fare-n"), [r.left + r.width / 2, r.top + r.height / 2, r.width, r.height]] })));
  await f.evaluate(() => { const s = document.createElement("style"); s.id = "fareSt"; s.textContent = "*,*::before,*::after{transition:none!important;animation-play-state:paused!important}"; document.head.appendChild(s) });
  const c = await p.context().newCDPSession(p);
  try { await c.send("DOM.enable"); await c.send("CSS.enable"); const { root } = await c.send("DOM.getDocument", { depth: -1, pierce: true });
    const dugum = []; (function gez(n) { const a = n.attributes || [], i = a.indexOf("data-fare-n"); if (i >= 0 && i % 2 === 0) dugum.push([a[i + 1], n.nodeId]); (n.children || []).forEach(gez); if (n.contentDocument) gez(n.contentDocument) })(root);
    const once = await yer(); for (const [, id] of dugum) await c.send("CSS.forcePseudoState", { nodeId: id, forcedPseudoClasses: ["hover", "active"] }).catch(() => {});
    const sonra = await yer(); for (const [, id] of dugum) await c.send("CSS.forcePseudoState", { nodeId: id, forcedPseudoClasses: [] }).catch(() => {});
    for (const [n, ad] of isler) { const a = once[n], b = sonra[n]; if (!a || !b) continue; butonlar.add(ad); const dx = Math.abs(a[0] - b[0]), dy = Math.abs(a[1] - b[1]); if (dx > 7 || dy > 7) kacan.set(ad, `${ekran}: ${Math.round(b[0] - a[0])},${Math.round(b[1] - a[1])} piksel`) }
  } finally { await c.detach().catch(() => {}); await f.evaluate(() => { document.querySelectorAll("[data-fare-n]").forEach(e => e.removeAttribute("data-fare-n")); const s = document.querySelector("#fareSt"); s && s.remove() }) }
}
// 2) Yana taşan şeritler gerçek fareyle: ok butonuna basa basa sona, sonra tutup çekerek geri
async function seritTesti(p, f, ekran) {
  const l = await f.evaluate(() => { const g = window.__fareS = window.__fareS || new Set(), c = [];
    for (const e of document.querySelectorAll("body *")) { if (e.scrollWidth - e.clientWidth < 5 || !e.clientWidth) continue; const s = getComputedStyle(e); if (!/auto|scroll/.test(s.overflowX)) continue;
      const k = (e.id ? "#" + e.id : "") + "." + String(e.className).trim().replace(/\s+/g, "."); if (g.has(k)) continue; const r = e.getBoundingClientRect(); if (r.width < 40 || r.height < 10) continue; g.add(k); const n = "s" + g.size; e.setAttribute("data-fare-s", n); c.push([n, k, e.scrollWidth - e.clientWidth, e.offsetHeight - e.clientHeight - parseFloat(s.borderTopWidth) - parseFloat(s.borderBottomWidth) > 3]) } return c });
  const cer = f === p.mainFrame() ? { x: 0, y: 0 } : await (await f.frameElement()).boundingBox();
  for (const [n, k, fazla, cubuk] of l) { const ad = k.slice(0, 60); let s = "";
    const al = () => f.evaluate(n => { const e = document.querySelector(`[data-fare-s="${n}"]`); if (!e) return null; const r = e.getBoundingClientRect(), x = r.left + Math.min(r.width, innerWidth - r.left) / 2, y = r.top + r.height / 2, u = document.elementFromPoint(x, y); return { sol: e.scrollLeft, max: e.scrollWidth - e.clientWidth, x, y, l: Math.max(0, r.left), sag: Math.min(innerWidth, r.right), ust: !!u && (e === u || e.contains(u) || !!u.closest(".fk-ok,.hs-btn")) } }, n);
    const ok = () => f.evaluate(n => { const e = document.querySelector(`[data-fare-s="${n}"]`), h0 = e.closest(".hs-wrap"), h = h0 && getComputedStyle(h0.querySelector(".hs-r")).display !== "none" ? h0 : null; const b = h ? h.querySelector(".hs-r") : document.querySelector(".fk-ok.fk-r"); if (!b || getComputedStyle(b).opacity < .5 || getComputedStyle(b).visibility === "hidden" || (h && !h.classList.contains("can-r"))) return null; const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, u = document.elementFromPoint(x, y); return { x, y, ust: u === b || b.contains(u), w: r.width } }, n);
    await f.evaluate(n => { const e = document.querySelector(`[data-fare-s="${n}"]`); e.scrollIntoView({ block: "center", behavior: "instant" }); e.scrollLeft = 0 }, n); await bek(120);
    let a = await al(); if (!a) continue; if (!a.ust) { await f.evaluate(k => window.__fareS.delete(k), k); continue }// başka pencerenin altında: görünür olduğunda denenir
    if (cubuk) { serit.set(ad, "çubuğu görünüyor"); continue }
    await p.mouse.move(cer.x + a.x, cer.y + a.y); await p.mouse.move(cer.x + a.x + 2, cer.y + a.y); await bek(260);
    const b0 = await ok(); if (EKRAN) await p.screenshot({ path: `${EKRAN}/serit-${ekran}-${ad.replace(/[^\w-]/g, "_")}.png` });
    if (!b0) s = "ok butonu çıkmıyor"; else if (!b0.ust) s = "ok butonunun üstü kapalı"; else {
      for (let i = 0; i < 40; i++) { const o = await ok(); if (!o) break; await p.mouse.click(cer.x + o.x, cer.y + o.y); await bek(420) }
      a = await al(); if (!a) s = "ok'a basınca şerit kayboldu"; else if (a.sol < a.max - 3) s = `sona gitmiyor (${Math.round(a.sol)}/${a.max})`; }
    if (!s) { await f.evaluate(n => { const e = document.querySelector(`[data-fare-s="${n}"]`); window.__tik = 0; e.addEventListener("click", () => window.__tik++) }, n); await p.mouse.move(cer.x + a.l + 60, cer.y + a.y); await p.mouse.down(); await p.mouse.move(cer.x + a.l + 90, cer.y + a.y, { steps: 3 }); await p.mouse.move(cer.x + Math.min(a.sag - 20, a.l + 60 + Math.min(200, a.max + 20)), cer.y + a.y, { steps: 6 }); const o = await al(); await p.mouse.up(); await bek(500);
      const c = await al(); if (!o || !c) s = "tutup çekince ekran değişti"; else if (o.sol > a.sol - Math.min(10, a.max - 3)) s = "tutup çekince kaymıyor"; else if (await f.evaluate(() => window.__tik)) s = "çekip bırakınca altındaki butona basılmış sayılıyor" }
    if (!s) { const a0 = await f.evaluate(n => { const e = document.querySelector(`[data-fare-s="${n}"]`); e.scrollLeft = 0; return e.clientHeight }, n); await bek(400); await p.mouse.move(cer.x + a.x, cer.y + a.y); await bek(60); await p.mouse.wheel(0, 90); await bek(300); const c = await al(); if (a0 <= 80 && (!c || c.sol < Math.min(20, c.max - 3))) s = `tekerlekle kaymıyor (${c && Math.round(c.sol)}/${c && c.max})`; else if (a0 > 80 && c && c.sol > 20) s = "yüksek şerit sayfanın kaymasını engelliyor" }
    await p.mouse.move(2, 2); await bek(60);
    if (s) kilitli.set(ad, `${ekran}: ${s}`); serit.set(ad, s || "oldu") }
}
async function bak(p, f, ekran) { ekranSay++; if (EKRAN) await p.screenshot({ path: `${EKRAN}/${ekran.replace(/[^\wçğıöşüÇĞİÖŞÜ-]/g, "_")}.png` }).catch(() => {}); await basTesti(p, f, ekran); await seritTesti(p, f, ekran) }

// Şeritlerin hepsi taşsın diye veri bol: 9 kendi itirafı, Instagram kartı, çok hikâye
const doldur = p => p.evaluate(async () => { LSset("kulis_uye_ts_u_ben", Date.now() - 9 * 864e5); for (let i = 0; i < 9; i++) S.itiraf.push({ id: "bn" + i, uid: "u_ben", t: "kendi itirafım " + i, cat: "ask", r: { bende: 2, saril: 1, yok: 0 }, cm: 0, ts: Date.now() - 4e8 - i * 1e7, a: null }); yay("listenPosts"); await uyu(500); vAkis() });
const hikayeCogalt = p => p.evaluate(() => { const h = document.querySelector("#view .hk-sira"); if (h) for (const c of [...h.children, ...h.children]) h.appendChild(c.cloneNode(true)) });

if (BOL.includes("site")) for (const [w, h] of [[1280, 800], [1024, 720], [1920, 1000]]) {
  const { ctx, p } = await siteAc({ viewport: { width: w, height: h } }), f = p.mainFrame(); await doldur(p);
  // Berk'in videosu: aşağıdayken gelen "1 yeni itiraf" butonuna gerçek fareyle, her yerinden basılır
  try { await p.evaluate(() => { try { closeSheet() } catch (e) {} state.tab = "akis"; render() }); let kotu = [];
    for (const [ad, x, y] of [["ortası", .5, .5], ["sol ucu", .06, .5], ["sağ ucu", .94, .5], ["altı", .5, .9], ["üstü", .5, .1]]) {
      await p.evaluate(async i => { scrollTo({ top: 1600, behavior: "instant" }); await uyu(300); S.itiraf.unshift({ id: "fr" + i + innerWidth, uid: "u1", t: "yeni itiraf " + i, cat: "ask", r: { bende: 0, saril: 0, yok: 0 }, cm: 0, ts: Date.now(), a: null }); yay("listenPosts"); await olana(() => document.querySelector("#akYeni")); await uyu(400) }, ad);
      const r = await p.evaluate(() => { const b = document.querySelector("#akYeni"); if (!b) return null; const k = b.getBoundingClientRect(); return [k.left, k.top, k.width, k.height, (k.left + k.width / 2) - document.documentElement.clientWidth / 2] });
      if (!r) { kotu.push(ad + ": buton çıkmadı"); continue }
      await p.mouse.move(r[0] + r[2] * x, r[1] + r[3] * y); await p.mouse.down(); await bek(180); const k = await p.evaluate(() => { const b = document.querySelector("#akYeni").getBoundingClientRect(); return b.left + b.width / 2 }); if (EKRAN && x === .5 && y === .5) await p.screenshot({ path: `${EKRAN}/yeni-basili-${w}.png` }); await p.mouse.up(); await bek(350);
      if (Math.abs(k - r[0] - r[2] / 2) > 2) kotu.push(`${ad}: basınca ${Math.round(k - r[0] - r[2] / 2)} piksel kaydı`); if (await p.evaluate(() => scrollY > 50 || !!document.querySelector("#akYeni"))) kotu.push(ad + ": tıklama işlemedi") }
    kaydet(`${w}: "1 yeni itiraf" butonu yerinde duruyor, neresinden basılsa başa götürüyor`, !kotu.length, kotu.join(" | ")) } catch (e) { kaydet(`${w}: "1 yeni itiraf" butonu`, false, String(e.message).slice(0, 300)) }
  const ek = [["akış", "state.tab='akis';render();scrollTo(0,0)"], ["keşfet", "state.tab='kesfet';render()"], ["keşfet uyumlu", "sw.mode='uyum';render()"], ["mesajlar", "state.tab='mesajlar';render()"], ["profilim", "state.tab='ben';render()"], ["itiraflarım", "document.querySelector('#pfHepsi').click()"],
    ["sohbet", "state.tab='mesajlar';render();openChat(0)"], ["itiraf detayı", "closeChat();state.tab='akis';render();showPost('p000')"], ["itiraf menüsü", "showMore('p000')"], ["profil", "showProfile(allPosts().find(x=>x.u!=='me'&&!x.anon).u)"], ["profil düzenle", "showEditProfile()"], ["itiraf et", "showConfess()"], ["ayarlar", "showSettings()"], ["görünüm", "openGorunum()"], ["premium", "showPremium('test')"], ["bildirimler", "showNotifs()"],
    ["burç", "showBurcSayfa(state.me.s)"], ["gökyüzü", "showGokyuzu()"], ["astroloğa sor", "showAstro()"], ["mektup", "showMektup()"], ["şikâyet", "showReport('p000')"], ["paylaş", "showShare('p000')"], ["davet", "showInviteRemote()"], ["görevler", "showGorevler()"], ["seri", "showSeri()"], ["sorular", "showSorular()"], ["beğenenler", "showBegenenler()"], ["ziyaretçiler", "showZiyaretciler()"], ["kaydedilenler", "showSaved()"], ["engellenenler", "showBlocked()"], ["istekler", "showIstekler()"], ["bize anlat", "showBizeAnlat()"], ["yenilikler", "showYenilikler(true)"], ["yasal", "showLegal('kosullar')"]];
  for (const [ad, kod] of ek) { try { await p.evaluate(() => { try { closeSheet() } catch (e) {} document.querySelectorAll("#dsKarsila,.ynk,.cf-scrim,.gip,.ipb").forEach(x => x.remove()) }); await p.evaluate(k => { const r = (0, eval)(k); return r && r.then ? Promise.race([r, new Promise(c => setTimeout(c, 800))]).then(() => 1) : 1 }, kod); await bek(500); if (ad === "akış") await hikayeCogalt(p); await bak(p, f, `${w} ${ad}`) } catch (e) { kaydet(`${w} ${ad} ekranı gezildi`, false, String(e.message).slice(0, 200)) } }
  kaydet(`${w}: üye ekranlarında sayfa hatası yok`, !p._hata.length, p._hata.slice(0, 3).join(" | ")); await ctx.close() }

// Akışta tekerlekle inerken şeritler (Instagram kartı) sayfayı durdurmasın; telefonda fare okları hiç çıkmasın, panel şeritleri tek satır kalsın
if (BOL.includes("akis")) { const { ctx, p } = await siteAc({ viewport: { width: 1280, height: 800 } }); await doldur(p); await p.mouse.move(450, 420); let son = -1, takildi = 0;
  for (let i = 0; i < 60; i++) { await p.mouse.wheel(0, 100); await bek(45); const y = await p.evaluate(() => scrollY); if (y <= son) takildi++; son = y } const rk = await p.evaluate(() => { const e = document.querySelector(".rk-ray"); return e ? [e.scrollLeft, e.scrollWidth - e.clientWidth] : null });
  kaydet("Akışta tekerlekle inerken sayfa takılmıyor", son > 3000 && takildi < 3 && (!rk || rk[0] < 5), JSON.stringify({ son, takildi, rk })); await ctx.close();
  const t = await siteAc({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await t.p.evaluate(() => { state.tab = "mesajlar"; render(); openChat(0) }); await bek(600); await t.p.touchscreen.tap(200, 600); await bek(200);
  kaydet("Telefonda fare okları yok", await t.p.evaluate(() => !document.querySelector(".fk-ok"))); await t.ctx.close();
  const k = await panelAc({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, "", "2"); await k.p.evaluate(() => YP_KOPRU.eskiGorunum()); await bek(500); await k.p.evaluate(() => document.querySelector('#adm [data-admg="uyeler"]').click()); await bek(400);
  kaydet("Telefonda panel filtreleri eskisi gibi tek satır, parmakla kayıyor", await k.p.evaluate(() => { const e = document.querySelector("#adm .au-chips"), s = getComputedStyle(e); return e.scrollWidth > e.clientWidth && s.flexWrap === "nowrap" && s.overflowX === "auto" && !document.querySelector(".fk-ok") })); await k.ctx.close() }

if (BOL.includes("misafir")) { const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: "tr-TR", serviceWorkers: "block" }), p = await ctx.newPage(), f = p.mainFrame();
  await ctx.route(/misafirAkis/, r => r.fulfill({ contentType: "application/json", body: JSON.stringify({ result: { list: Array.from({ length: 5 }, (_, i) => ({ id: "c" + i, k: "o" + i, anon: false, t: "Deneme itirafı " + i, cat: "ask", cm: 0, r: { bende: i, saril: i, yok: 0 }, ts: Date.now() - i * 36e5, a: { n: "kisi" + i, c: "#7CC4FF", s: "koc", g: "Kadın", age: "25-34", av: null } })) } }) }));
  await p.goto(SITE + "?_=" + Date.now(), { waitUntil: "load" }); await bek(2500); await bak(p, f, "misafir çerez"); await p.click("#ckNo", { timeout: 4000 }).catch(() => {}); await p.evaluate(() => { const d = document.querySelector("#msfDuvar"); d && d.remove() }); await bak(p, f, "misafir akış");
  await p.evaluate(() => misafirDuvar("kaydirma")); await bek(400); await bak(p, f, "misafir pencere"); await p.click('#msfDuvar [data-msf="kayit"]').catch(() => {}); await bek(500); await bak(p, f, "kayıt"); await p.evaluate(() => document.querySelector("#obB").click()).catch(() => {}); await bek(400); await bak(p, f, "kayıt seçim"); await ctx.close() }

if (BOL.includes("eski")) for (const [w, h] of [[1280, 800], [900, 700]]) { const { ctx, p } = await panelAc({ viewport: { width: w, height: h } }, "", "2"), f = p.mainFrame();
  await p.evaluate(() => { YP_KOPRU.eskiGorunum() }); await bek(500); const tara = async g => { const say = await p.evaluate(() => document.querySelectorAll("#adm .adm-tabs[role=tablist] button, #adm .adm-grp + .adm-tabs button").length || 0);
    if (!say) return bak(p, f, `${w} eski ${g}`); for (let i = 0; i < say; i++) { const ad = await p.evaluate(i => { const b = document.querySelectorAll("#adm .adm-tabs[role=tablist] button, #adm .adm-grp + .adm-tabs button")[i]; if (!b) return ""; b.click(); return b.textContent.trim() }, i); await bek(300); await bak(p, f, `${w} eski ${g} ${ad}`) } };
  for (const g of await p.evaluate(() => [...document.querySelectorAll("#adm [data-admg]")].map(x => x.dataset.admg))) { await p.evaluate(g => document.querySelector(`#adm [data-admg="${g}"]`).click(), g); await bek(300); await tara(g) }
  await p.evaluate(() => document.querySelector("#admSistem").click()); await bek(300); await tara("sistem"); kaydet(`${w}: eski panelde sayfa hatası yok`, !p._hata.length, p._hata.slice(0, 3).join(" | ")); await ctx.close() }

for (const v of ["1", "2"]) if (BOL.includes("v" + v)) for (const [w, h] of [[1280, 800], [900, 700]]) { const { ctx, p, f } = await panelAc({ viewport: { width: w, height: h } }, "", v);
  if (v === "2") { await bak(p, f, `${w} V2 ana`); for (const k of await f.evaluate(() => [...new Set([...document.querySelectorAll("#v2bas [data-v2]")].map(x => x.dataset.v2))])) { await f.evaluate(k => [...document.querySelectorAll(`[data-v2="${k}"]`)].find(x => x.getBoundingClientRect().width).click(), k).catch(() => {}); await bek(280); const g = await p.evaluate(() => !!document.querySelector("#adm.open.ypv")); await bak(p, g ? p.mainFrame() : f, `${w} V2 ${k}`);
      await p.evaluate(() => { for (let i = 0; i < 4 && document.querySelector("#adm.open"); i++) ypGomKapat() }); await f.evaluate(() => { while (geriTusu()); }); await bek(60) } }
  else { const say = await f.evaluate(() => document.querySelectorAll("nav button,.nav button,.alt button").length); for (let i = 0; i < Math.max(1, say); i++) { await f.evaluate(i => { const b = document.querySelectorAll("nav button,.nav button,.alt button")[i]; b && b.click() }, i); await bek(350); await bak(p, f, `${w} V1 sekme ${i + 1}`); if (!(await f.evaluate(() => !!document.body).catch(() => false))) break } }
  kaydet(`${w}: V${v} panelinde sayfa hatası yok`, !p._hata.length, p._hata.slice(0, 3).join(" | ")); await ctx.close() }
await browser.close();
console.log(`\n${ekranSay} ekran, ${butonlar.size} çeşit buton, ${serit.size} yana kayan şerit`); for (const [a, s] of serit) console.log(`   ${kilitli.has(a) ? "❌" : "✅"} ${a}: ${s}`);
kaydet("Basınca farenin altından kaçan buton yok", !kacan.size, [...kacan].map(([a, s]) => a + " " + s).join(" | "));
kaydet("Yana kayan her şerit fareyle sonuna kadar gidiyor", !kilitli.size, [...kilitli].map(([a, s]) => a + " " + s).join(" | "));
if (BOL.length === 6) kaydet("Test bütün ekranları gezdi", ekranSay >= 150 && butonlar.size >= 150 && serit.size >= 7, `${ekranSay} ekran, ${butonlar.size} buton, ${serit.size} şerit`);
if (sonuc.some(x => !x.ok)) { console.error("❌ FARE TESTİ BAŞARISIZ"); process.exit(1) } console.log("✅ Fare testi geçti");
