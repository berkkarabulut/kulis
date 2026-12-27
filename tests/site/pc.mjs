// PC düzeni uçtan uca testi (23 Aralık 2026): menü solda, akış ortada, kutular sağda, Mesajlar'da liste ile sohbet yan yana.
// Düzen SADECE bilgisayar tarayıcısında açılır; telefon, tablet ve uygulamalarda eski görünümün değişmediğine de bakar.
// Firebase emülatörlerinde (gerçek güvenlik kuralları), gerçek tarayıcıyla; canlı veriye dokunmaz.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,database --project kulis-1647d "node tests/site/pc.mjs"
import pw from "playwright";
import fs from "node:fs";
const { chromium, devices } = pw;
const SITE = process.env.SITE || "http://localhost:8765/";
const EKRAN = process.env.EKRAN_DIR || "pc-ekran";
fs.mkdirSync(EKRAN, { recursive: true });
const P = "kulis-1647d", AUTH = "http://127.0.0.1:9099", FS = "http://127.0.0.1:8080";
const OWNER = { Authorization: "Bearer owner", "Content-Type": "application/json" };
const val = v => v === null ? { nullValue: null } : v instanceof Date ? { timestampValue: v.toISOString() } : typeof v === "boolean" ? { booleanValue: v }
  : typeof v === "number" ? (Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v }) : typeof v === "string" ? { stringValue: v }
  : Array.isArray(v) ? { arrayValue: { values: v.map(val) } } : { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, val(x)])) } };
async function yaz(yol, veri) {
  const r = await fetch(`${FS}/v1/projects/${P}/databases/(default)/documents/${yol}`, { method: "PATCH", headers: OWNER, body: JSON.stringify({ fields: val(veri).mapValue.fields }) });
  if (!r.ok) throw new Error(yol + " yazılamadı: " + r.status + " " + await r.text());
}
async function oku(yol) { const r = await fetch(`${FS}/v1/projects/${P}/databases/(default)/documents/${yol}`, { headers: OWNER }); return r.ok ? (await r.json()).fields || {} : null; }
const b64 = o => Buffer.from(JSON.stringify(o)).toString("base64url");
const anahtar = uid => { const t = Math.floor(Date.now() / 1000);
  return b64({ alg: "none", typ: "JWT" }) + "." + b64({ iss: "bot@kulis.test", sub: "bot@kulis.test", aud: "https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit", iat: t, exp: t + 3600, uid }) + "."; };


const A = { uid: "pcAyse00000000000000000000001", n: "pc_ayse", g: "Kadın", s: "yengec", c: "#FF8A65" };
const B = { uid: "pcMert00000000000000000000002", n: "pc_mert", g: "Erkek", s: "akrep", c: "#7CC4FF" };
const C = { uid: "pcCan000000000000000000000003", n: "pc_can", g: "Erkek", s: "koc", c: "#9CCC65" };
const once = dk => new Date(Date.now() - dk * 60e3), simdi = () => new Date();
const YASAL = JSON.parse(fs.readFileSync(new URL("../../build/yasal-metinler.json", import.meta.url), "utf8")).surum;
for (const b of [A, B, C]) {
  const r = await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${P}/accounts`, { method: "POST", headers: OWNER, body: JSON.stringify({ localId: b.uid, email: b.n + "@bot.kulis.test", emailVerified: true, displayName: b.n }) });
  if (!r.ok) throw new Error("hesap açılamadı: " + await r.text());
  await yaz("users/" + b.uid, { n: b.n, c: b.c, s: b.s, g: b.g, age: "25-29", bio: "Ben bir test botuyum, biraz da uzun bir tanıtım cümlem var.", createdAt: once(60 * 24 * 9), lastSeen: simdi() });
  await yaz(`users/${b.uid}/private/info`, { ad: "Bot", soyad: b.n, email: b.n + "@bot.kulis.test", b: { d: 1, m: 7, y: 1998 }, provider: "google" });
  await yaz(`users/${b.uid}/private/onay_${YASAL}`, { surum: YASAL, ts: simdi(), yol: "kayit" });
  await yaz(`users/${b.uid}/anon/onceki`, { ts: once(9999) });// itirafı var: yoksa Mesajlar kilitli (h14-mesaj-kilidi.js)
  await yaz(`users/${b.uid}/private/premium`, { active: true, until: Date.now() + 864e5 * 30, tier: "tam" });
  await yaz("nicks/" + b.n, { uid: b.uid });
}
const kisi = b => ({ n: b.n, c: b.c, s: b.s, g: b.g, age: "25-29", av: null });
const UZUN = "Yıllardır kimseye anlatamadığım bir şey var. ".repeat(20).trim();// ~900 harf
const ITIRAF = [[B, "Eski sevgilimin çalma listesini hâlâ takip ediyorum.", 14], [C, "İşyerinde herkes beni çok çalışkan sanıyor ama iki aydır her öğle arası arabada uyuyorum. Kimseye söylemedim, söylersem de kimse inanmaz zaten, o yüzden burada kalsın.", 9], [B, UZUN, 3], [C, "Kısa.  Çok kısa bir itiraf.", 1],
  [A, "Annemlere iş gezisi dedim, tek başıma Mardin'e gittim.", 6], [A, "İkinci itirafım biraz daha uzun olsun ki profildeki kare nasıl duruyor görelim, taşmasın.", 2], [A, "Üçüncü itirafım da burada dursun.", 0], [B, "Kırılmayanuzunbirkelimeolsunbakalımtaşacakmıyoksataşmayacakmıgörelimhepberaberburadabeklemedenyazdım", 2]];
let k = 0;
for (const [b, t, n] of ITIRAF) { const id = "pcp" + k; await yaz("posts/" + id, { uid: b.uid, t, cat: "kimse", r: { bende: n, saril: n, yok: 0 }, cm: id === "pcp0" ? 14 : 0, ts: once(20 + k * 7), a: kisi(b) }); k++; }
for (let i = 0; i < 14; i++) await yaz(`posts/pcp0/comments/c${String(i).padStart(2, "0")}`, { uid: i % 2 ? C.uid : B.uid, t: `yorum ${i}: burada biraz uzunca bir yorum var ki liste kaysın`, ts: once(60 - i), a: kisi(i % 2 ? C : B) });
const CB = [A.uid, B.uid].sort().join("_"), CC = [A.uid, C.uid].sort().join("_");
async function sohbet(cid, o, say, son) {
  await yaz("chats/" + cid, { members: [A.uid, o.uid].sort(), reqBy: o.uid, status: "open", match: false, from: null, last: son, lastBy: o.uid, lastAt: once(3), n: say, seen: { [A.uid]: Date.now(), [o.uid]: Date.now() } });
  for (let i = 0; i < say; i++) await yaz(`chats/${cid}/messages/m${String(i).padStart(2, "0")}`, { uid: i % 2 ? A.uid : o.uid, t: i === say - 1 ? son : `${o.n} mesaj ${i}, ekran dolsun diye biraz uzun`, ts: once(200 - i * 4) });
}
await sohbet(CB, B, 31, "Mert son mesaj"); await sohbet(CC, C, 5, "Can son mesaj");
console.log("Hazırlık tamam");

const browser = await chromium.launch();
const sonuc = [];
const kaydet = (ad, ok, not = "") => { sonuc.push({ ad, ok }); console.log(`${ok ? "✅" : "❌"} ${ad}${not ? " — " + not : ""}`); };
async function ac(b, cihaz, tema) {
  const ctx = await browser.newContext({ ...cihaz, locale: "tr-TR", serviceWorkers: "block", colorScheme: tema === "acik" ? "light" : "dark" });
  await ctx.addInitScript(t => { try { localStorage.setItem("kulis_cerez", "0"); localStorage.setItem("arcana_consent", "no"); localStorage.setItem("kulis_tema", t === "acik" ? "acik" : "koyu") } catch (e) {} }, tema);
  const p = await ctx.newPage(); p._hata = [];
  p.on("pageerror", e => p._hata.push(String(e).slice(0, 240)));
  await p.goto(SITE + "?emu=1");
  await p.waitForFunction(() => window.KDB && window.__emuGiris, null, { timeout: 20000 });
  await p.evaluate(async t => { const c = await window.__emuGiris(t); await remoteAfterAuth(c.user, "google"); }, anahtar(b.uid));
  await p.waitForFunction(() => typeof state !== "undefined" && state.me && state.chats && state.chats.length > 0 && allPosts().length > 2, null, { timeout: 25000 });
  await p.evaluate(() => { const c = document.querySelector("#ckb"); c && c.remove() });
  await p.waitForSelector("#ckNo", { timeout: 3000 }).then(() => p.click("#ckNo")).catch(() => {});
  await p.waitForTimeout(1200);
  return { ctx, p };
}
const bekle = async (p, fn, ms = 8000, arg) => { try { await p.waitForFunction(fn, arg, { timeout: ms, polling: 120 }); return true } catch (e) { return false } };
const tasma = p => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
const liste = p => p.evaluate(() => { closeChat(); closeSheet(); state.tab = "mesajlar"; render(); window.scrollTo(0, 0) });
const sohbetAc = (p, uid) => p.evaluate(u => { closeSheet(); state.tab = "mesajlar"; render(); const i = state.chats.findIndex(c => c.u === u); openChat(i) }, uid);
const satir = (p, uid) => p.evaluate(u => { const i = state.chats.findIndex(c => c.u === u); const r = document.querySelector(`.row[data-chat="${i}"]`);
  if (!r) return null; const d = r.querySelector(".t>div");
  return { on: d.textContent, html: d.innerHTML, saat: (r.querySelector(".sl-saat") || {}).textContent || "", saatYeni: !!r.querySelector(".sl-saat.yeni"), say: (r.querySelector(".sl-say") || {}).textContent || "",
    kalin: r.classList.contains("sl-okunmamis"), tik: !!d.querySelector(".tik"), okundu: !!d.querySelector(".tik.okundu"), dot: !!r.querySelector(".dot:not([hidden])"),
    tasma: (() => { const rr = r.getBoundingClientRect(); return [...r.querySelectorAll("*")].some(x => { const b = x.getBoundingClientRect(); return b.width && b.right > rr.right + 1 }) })() } }, uid);
const foto = async (p, ad) => { await p.waitForTimeout(350); await p.screenshot({ path: `${EKRAN}/${ad}.png` });
  if (process.env.EKRAN_LOG) { const b = await p.screenshot({ type: "jpeg", quality: 50, scale: "css" }); EKRANLAR.push(`EKRAN ${ad} ${b.toString("base64")}`); } };
const EKRANLAR = [];

const PC = (w, h) => ({ viewport: { width: w, height: h } });
const pcMi = p => p.evaluate(() => document.documentElement.classList.contains("pc"));
const sekme = async (p, t) => { await p.click(`.nav .nb[data-tab="${t}"]`); await p.waitForTimeout(700); };
const adaBas = (p, uid) => p.click(`#view .row[data-chat][data-cid="${[A.uid, uid].sort().join("_")}"]`);
const baslik = p => p.evaluate(() => { const e = document.querySelector("#chat.open .chat-h .who-ch b, #chat.open .chat-h b"); return e ? e.textContent.trim() : "" });
// üst üste binen ya da ekrandan taşan parça var mı
const yerlesim = p => p.evaluate(() => {
  const g = s => [...document.querySelectorAll(s)].filter(e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width && r.height && c.visibility !== "hidden" }).map(e => ({ ad: (e.id && "#" + e.id) || "." + e.className.split(" ")[0], r: e.getBoundingClientRect() }));
  const h = [], sag = document.documentElement.classList.contains("pc-sagli");
  const sw = document.documentElement.scrollWidth - innerWidth; if (sw > 2) h.push("yana taşma " + sw);
  const menu = g(".nav .nb,.nav .pc-link,.nav .confess,.nav .brand"); for (let i = 0; i < menu.length; i++) for (let j = i + 1; j < menu.length; j++) { const a = menu[i].r, b = menu[j].r; if (a.bottom > b.top + 1 && b.bottom > a.top + 1 && a.right > b.left + 1 && b.right > a.left + 1) h.push("menü üst üste " + menu[i].ad + menu[j].ad) }
  const nav = document.querySelector(".nav").getBoundingClientRect(), orta = document.querySelector(".shell").getBoundingClientRect(); if (orta.left < nav.right - 1) h.push("orta sütun menünün altında"); if (orta.right > innerWidth + 1) h.push("orta sütun ekrandan taşıyor");
  if (sag) { const k = g("#pcBen,#view .qc,#view #auBurc,#view #akGok,#view #likers,#view #gkBant,#view #fmSerit,.pc-as,.pc-son"); if (k.length < 3) h.push("sağ sütun boş: " + k.length);
    for (const x of k) { if (x.r.left < orta.right) h.push("sağdaki " + x.ad + " akışın üstünde"); if (x.r.right > innerWidth + 1) h.push(x.ad + " sağdan taşıyor"); if (x.r.bottom > innerHeight + 1) h.push(x.ad + " alttan taşıyor") }
    for (let i = 0; i < k.length; i++) for (let j = i + 1; j < k.length; j++) if (k[i].r.bottom > k[j].r.top + 1 && k[j].r.bottom > k[i].r.top + 1) h.push("sağda üst üste " + k[i].ad + k[j].ad) }
  document.querySelectorAll("#view article.it blockquote,#view .pf-it").forEach((e, i) => { const r = e.getBoundingClientRect(); if (r.right > orta.right + 22 || e.scrollWidth > e.clientWidth + 1) h.push("itiraf karosu taşıyor " + i) });
  return h });

try {
// ================= 1) Hangi cihazda açılıyor =================
const MAC = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15";
for (const [ad, c, olmali] of [["iPhone", devices["iPhone 13"], false], ["iPad yatay", { ...devices["iPad Pro 11 landscape"] }, false], ["iPad 'masaüstü sitesi'", { viewport: { width: 1194, height: 834 }, userAgent: MAC, hasTouch: true, isMobile: true }, false],
  ["Android tablet yatay", { ...devices["Galaxy Tab S4 landscape"] }, false], ["Android tablet 'masaüstü sitesi'", { viewport: { width: 1280, height: 800 }, userAgent: "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36", hasTouch: true, isMobile: true }, false],
  ["iPhone uygulaması iPad'de", { viewport: { width: 1194, height: 834 }, userAgent: MAC + " KulisIOS/11", hasTouch: true, isMobile: true }, false],
  ["PC dar pencere", PC(800, 700), false], ["PC", PC(1280, 800), true]]) {
  const ctx = await browser.newContext({ ...c, serviceWorkers: "block" }), p = await ctx.newPage(); const kart = []; p.on("request", r => /icons\/kart\//.test(r.url()) && kart.push(r.url()));
  if (/masaüstü sitesi|uygulaması/.test(ad)) await ctx.addInitScript(() => { try { Object.defineProperty(navigator, "maxTouchPoints", { get: () => 5 }) } catch (e) {} });
  await p.goto(SITE + "?emu=1", { waitUntil: "domcontentloaded" }); await p.waitForTimeout(500);
  if (!olmali) { await p.evaluate(() => { document.querySelector("#view").innerHTML = '<article class="it"><blockquote class="karo0">a</blockquote></article><article class="it"><blockquote class="karo5 burc-koc">b</blockquote></article>' }).catch(() => {}); await p.waitForTimeout(250); kaydet(`Cihaz: ${ad} → kart görselleri yok, hiç indirilmiyor`, !kart.length, kart.join(" ")); }
  const v = await pcMi(p); kaydet(`Cihaz: ${ad} → PC düzeni ${olmali ? "açık" : "kapalı"}`, v === olmali, String(v)); await ctx.close();
}

// ================= 2) Üye olmayan ziyaretçi =================
{ const ctx = await browser.newContext({ ...PC(1366, 800), locale: "tr-TR", serviceWorkers: "block", colorScheme: "dark" }), p = await ctx.newPage(); p._hata = []; p.on("pageerror", e => p._hata.push(String(e).slice(0, 200)));
  await ctx.route(/misafirAkis/, rt => rt.fulfill({ contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify({ result: { list: Array.from({ length: 5 }, (_, i) => ({ id: "g" + i, k: "m" + i, anon: i === 2, t: "Yerel test itirafı numara " + i + ", sadece deneme amaçlı yazıldı.", cat: "ask", cm: i, r: { bende: i, saril: 2 * i, yok: 0 }, ts: Date.now() - i * 36e5, a: i === 2 ? { g: null } : { n: "kisi" + i, c: "#7CC4FF", s: "koc", g: "Kadın", age: "25-34", av: null } })) } }) }));
  await p.goto(SITE + "?emu=1"); await p.waitForSelector("#msfSon", { timeout: 20000 }).catch(() => {}); await p.waitForTimeout(800); await p.click("#ckNo", { timeout: 4000 }).catch(() => {});
  kaydet("Misafir: itiraflar geldi, yerleşim düzgün", !(await yerlesim(p)).length && await p.evaluate(() => document.querySelectorAll("#view article.it").length === 5), JSON.stringify(await yerlesim(p)));
  kaydet("Misafir: menüde Giriş yap var, Bildirimler ve Ayarlar yok", await p.evaluate(() => { const g = s => { const e = document.querySelector(s); return !!e && e.offsetWidth > 0 }; return g("#pcGir") && !g("#pcZil") && !g("#pcAyar") && !g("#pcPrem") }));
  await foto(p, "misafir"); await p.click("#pcGir"); await p.waitForTimeout(500);
  kaydet("Misafir: Giriş yap kayıt ekranını açıyor", await p.evaluate(() => !document.querySelector("#onb").hidden)); await foto(p, "misafir-giris");
  kaydet("Misafir: sayfa hatası yok", !p._hata.length, p._hata.join(" | ")); await ctx.close(); }

// ================= 3) Üye: bütün sekmeler, bütün ekran boyları =================
const { ctx, p } = await ac(A, PC(1440, 900), "koyu");
kaydet("PC düzeni açık", await pcMi(p));
for (const [w, h] of [[900, 700], [1024, 768], [1120, 700], [1160, 720], [1280, 720], [1366, 640], [1440, 900], [1680, 1050], [1920, 950], [2560, 1300]]) {
  await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(450);
  for (const t of ["akis", "kesfet", "mesajlar", "ben"]) { await sekme(p, t); if (t === "kesfet") await p.waitForTimeout(900); const y = await yerlesim(p); kaydet(`[${w}×${h}] ${t}: taşma ve üst üste binme yok`, !y.length, y.join(" | ")); if ([1024, 1366, 1440, 1920].includes(w)) await foto(p, `${w}-${t}`); }
  await sekme(p, "kesfet"); const kes = await p.evaluate(() => { const y = document.querySelector("#swYes"); if (!y) return "kart yok"; for (const i of ["swNo", "swYes", "swProf"]) { const b = document.getElementById(i); if (!b) continue; const r = b.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (e !== b && !b.contains(e)) return i + " basılamıyor" } return "" });
  kaydet(`[${w}×${h}] Keşfet tuşlarına basılabiliyor`, !kes || kes === "kart yok", kes);
}
await p.setViewportSize({ width: 1440, height: 900 }); await sekme(p, "akis");
kaydet("Akış aşağı kayarken menü ve sağ sütun yerinde", await p.evaluate(async () => { const a = document.querySelector(".nav").getBoundingClientRect().top, b = document.querySelector("#view .qc").getBoundingClientRect().top; scrollTo(0, 900); await new Promise(r => setTimeout(r, 400)); const s = document.querySelector(".nav").getBoundingClientRect().top === a && Math.abs(document.querySelector("#view .qc").getBoundingClientRect().top - b) < 1; scrollTo(0, 0); return s }));
// itirafın altı: dört tepki eşit genişlikte, yazılar görünür (reklam engelleyici listesindeki adlar derlemede yasak), baloncuk ekranın içinde
kaydet("Tepkiler eşit genişlikte ve yazılı", await p.evaluate(() => [...document.querySelectorAll("#view article.it")].every(a => { const r = [...a.querySelector(".reacts").children].map(e => e.getBoundingClientRect().width); return r.length >= 3 && Math.max(...r) - Math.min(...r) < 1.5 && [...a.querySelectorAll(".r-yz")].every(e => e.offsetWidth > 20) })));
await p.evaluate(() => { const b = [...document.querySelectorAll("#view article.it .r-daha")].pop(); b.scrollIntoView({ block: "center" }) }); await p.waitForTimeout(400);// kayma bitsin: kaydırınca baloncuk bilerek kapanıyor
await p.evaluate(() => [...document.querySelectorAll("#view article.it .r-daha")].pop().click()); await p.waitForTimeout(350);
kaydet("Tepki baloncuğu ekranın içinde", await p.evaluate(() => { const b = document.querySelector(".r-balon"); if (!b) return false; const r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.top >= 0 })); await foto(p, "tepki-baloncuk"); await p.keyboard.press("Escape"); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(200);
// sıralama yazısı altındaki kutunun üstüne binmiyor (sabit duyuru, FM kutusu, düz itiraf)
kaydet("Sıralama yazısı duyurunun üstüne binmiyor", await p.evaluate(() => { const f = document.querySelector("#view .feed-head"); f.insertAdjacentHTML("afterend", '<div class="krl" id="dny" style="height:120px">x</div>'); const o = document.querySelector("#auSira").getBoundingClientRect().bottom <= document.querySelector("#dny").getBoundingClientRect().top; document.querySelector("#dny").remove(); return o }));
// itiraf kartının görselleri: rastgele ama alt alta aynısı yok, dosyalar geliyor, takımyıldız yazanın burcu, anonimde hiç yok
{ const g = await p.evaluate(async () => { const q = [...document.querySelectorAll("#view article.it blockquote")], no = q.map(e => +(e.className.match(/karo(\d)/) || [])[1]);
    const urls = new Set(); for (const s of [...document.styleSheets]) for (const m of [...(s.ownerNode?.textContent || "").matchAll(/icons\/kart\/[\w-]+\.(webp|svg)/g)]) urls.add(m[0]);
    const kotu = []; for (const u of urls) { const r = await fetch(u); if (!r.ok) kotu.push(u) }
    const say = {}; for (let i = 0; i < 800; i++) { const n = karoNo("deneme-" + i); say[n] = (say[n] || 0) + 1 }
    const d = document.createElement("div"), b = p => { KARO.set("brc", 5); d.innerHTML = postHTML(p); return d.querySelector("blockquote").className }, o = allPosts().find(p => p.u !== "me" && !p.anon), burc = U[o.u].s;
    return { ardisik: no.some((n, i) => i && n === no[i - 1]), gecersiz: no.some(n => !(n >= 0 && n < 8)), adet: urls.size, kotu, say, resim: /icons\/kart\//.test(getComputedStyle(q[0]).backgroundImage), dogru: b({ ...o, id: "brc" }).includes("burc-" + burc), anon: /burc-/.test(b({ ...o, id: "brc", anon: true, u: "anon" })) || /burc-/.test(b({ ...allPosts()[0], id: "brc", anon: true, u: "me" })) } });
  kaydet("Kart görselleri: alt alta aynı görsel yok, 20 dosyanın hepsi geliyor", !g.ardisik && !g.gecersiz && g.adet === 20 && !g.kotu.length && g.resim, JSON.stringify({ ...g, say: 0 }));
  kaydet("Kart görselleri: sekizi de dengeli dağılıyor", Object.keys(g.say).length === 8 && Object.values(g.say).every(n => n > 60 && n < 145), JSON.stringify(g.say));
  kaydet("Kart görselleri: takımyıldız yazanın burcu, anonim itirafta ÇIKMIYOR", g.dogru && !g.anon, JSON.stringify([g.dogru, g.anon])); }
await p.click("#pcZil"); await p.waitForTimeout(500); kaydet("Menü: Bildirimler açılıyor", await p.evaluate(() => /Bildirim/.test(document.querySelector("#scrim.open #sheet")?.innerText || ""))); await foto(p, "bildirimler"); await p.evaluate(() => closeSheet()); await p.waitForTimeout(300);
await p.click("#pcAyar"); await p.waitForTimeout(500); kaydet("Menü: Ayarlar açılıyor", await p.evaluate(() => /Ayarlar/.test(document.querySelector("#scrim.open #sheet")?.innerText || ""))); await foto(p, "ayarlar"); await p.evaluate(() => closeSheet()); await p.waitForTimeout(300);
await p.click(".nav .confess"); await p.waitForTimeout(500); kaydet("Menü: İtiraf et açılıyor", await p.evaluate(() => !!document.querySelector("#scrim.open #cfIn"))); await foto(p, "itiraf-yaz"); await p.evaluate(() => closeSheet()); await p.waitForTimeout(300);
await p.click("#pcBen"); await p.waitForTimeout(500); kaydet("Sağdaki kart Profilim'i açıyor", await p.evaluate(() => state.tab === "ben")); await sekme(p, "akis");
await p.click("#auSira"); await p.waitForTimeout(250); await p.click('[data-au="yeni"]'); await p.waitForTimeout(500); kaydet("Sıralama değişince sağ sütun bozulmuyor", !(await yerlesim(p)).length, JSON.stringify(await yerlesim(p)));

// ================= 4) Yorumlar iki sütun =================
await p.evaluate(() => showPost("pcp0")); await bekle(p, () => document.querySelectorAll("#cmListe .cm").length >= 14);
await p.waitForTimeout(400);
const ym = await p.evaluate(() => { const g = s => document.querySelector(s).getBoundingClientRect(), a = g("#sheet>article.it"), l = g("#cmListe"), y = g("#sheet .composer2"), s = g("#sheet"); return { yan: a.right <= l.left + 1, altta: y.top >= l.bottom - 60 && y.bottom <= s.bottom + 1, kayar: document.querySelector("#cmListe").scrollHeight > document.querySelector("#cmListe").clientHeight + 20, icinde: s.bottom <= innerHeight && s.top >= 0 } });
kaydet("Yorumlar: itiraf solda, yorumlar sağda, yazı kutusu altta", ym.yan && ym.altta && ym.kayar && ym.icinde, JSON.stringify(ym)); await foto(p, "yorumlar");
await p.evaluate(() => { document.querySelector("#cmListe").scrollTop = 220 }); await p.fill("#cmIn", "yarım kalan yorum");
await yaz("posts/pcp0/comments/c99", { uid: B.uid, t: "canlı gelen yorum", ts: simdi(), a: kisi(B) });
await bekle(p, () => /canlı gelen yorum/.test(document.querySelector("#cmListe").textContent)); await p.waitForTimeout(300);
kaydet("Yorumlar: yeni yorum gelince okunan yer ve yazılan yazı duruyor", await p.evaluate(() => Math.abs(document.querySelector("#cmListe").scrollTop - 220) < 90 && document.querySelector("#cmIn").value === "yarım kalan yorum"), await p.evaluate(() => String(document.querySelector("#cmListe").scrollTop)));
await p.fill("#cmIn", "PC'den yazdığım yorum"); await p.click("#cmGo"); kaydet("Yorumlar: PC'den yorum gönderildi", await bekle(p, () => /PC'den yazdığım yorum/.test(document.querySelector("#cmListe")?.textContent || "")));
await p.evaluate(() => showPost("pcp2")); await p.waitForTimeout(500); kaydet("Yorumlar: çok uzun itiraf kutunun içinde kayıyor", await p.evaluate(() => { const b = document.querySelector("#sheet>article.it blockquote"), f = document.querySelector("#sheet>article.it .it-foot").getBoundingClientRect(), s = document.querySelector("#sheet").getBoundingClientRect(); return f.bottom <= s.bottom + 1 && b.getBoundingClientRect().height > 100 })); await foto(p, "yorumlar-uzun");
await p.keyboard.press("Escape"); await p.waitForTimeout(400); kaydet("Yorumlar: Esc kapatıyor", await p.evaluate(() => !document.querySelector("#scrim").classList.contains("open")));

// ================= 5) Mesajlar yan yana =================
const mert = await ac(B, devices["iPhone 13"], "koyu");
const mertYaz = (cid, uid, t) => mert.p.evaluate(([c, x]) => { const i = state.chats.findIndex(y => y.id === c); return KDB.sendMsg ? KDB.sendMsg(c, x) : null }, [cid, t]).catch(() => null);
await sekme(p, "mesajlar"); kaydet("Mesajlar: sohbet seçilmemişken sağda 'Bir sohbet seç'", await p.evaluate(() => document.querySelector(".pc-bos").offsetWidth > 300)); await foto(p, "mesaj-bos");
await adaBas(p, B.uid); await p.waitForSelector("#chat.open #mIn"); await bekle(p, () => document.querySelectorAll("#msgs .m[data-mid]").length >= 25);
const yan = await p.evaluate(() => { const l = document.querySelector("#view").getBoundingClientRect(), c = document.querySelector("#chat").getBoundingClientRect(), m = document.querySelector("#msgs"); return { yan: l.right <= c.left + 1 && c.right <= innerWidth + 1 && c.bottom <= innerHeight + 1 && c.height > 700, altta: m.scrollHeight - m.scrollTop - m.clientHeight < 4, odak: document.activeElement?.id, sec: document.querySelectorAll(".row.pc-secili").length } });
kaydet("Mesajlar: liste solda, sohbet sağda, en son mesajda", yan.yan && yan.altta, JSON.stringify(yan)); kaydet("Mesajlar: açık sohbet listede işaretli, yazı kutusu hazır", yan.sec === 1 && yan.odak === "mIn", JSON.stringify(yan)); await foto(p, "mesaj-acik");
kaydet("Mesajlar: açık sohbetin adı doğru", (await baslik(p)).startsWith("pc_mert"), await baslik(p));
await p.fill("#mIn", "yarım kalan mesaj"); await adaBas(p, B.uid); await p.waitForTimeout(250); kaydet("Aynı satıra tekrar basınca sohbet kapanmıyor, yazı duruyor", await p.evaluate(() => document.querySelector("#mIn")?.value === "yarım kalan mesaj"));
await adaBas(p, C.uid); await bekle(p, () => /Can son mesaj/.test(document.querySelector("#msgs")?.textContent || "")); await p.waitForTimeout(500);
kaydet("Listeden başka sohbete geçince o açılıyor, eskisinin mesajı kalmıyor", (await baslik(p)).startsWith("pc_can") && await p.evaluate(() => !/Mert son mesaj/.test(document.querySelector("#msgs").textContent) && !document.querySelector("#mIn").value), await baslik(p));
kaydet("Önceki sohbette yarım kalan yazı taslak oldu", await p.evaluate(c => /Taslak/.test(document.querySelector(`#view .row[data-cid="${c}"]`)?.textContent || ""), CB)); await foto(p, "mesaj-taslak");
for (let i = 0; i < 6; i++) { await adaBas(p, i % 2 ? C.uid : B.uid); await p.waitForTimeout(i < 3 ? 60 : 400); }
await p.waitForTimeout(900); kaydet("Hızlı hızlı sohbet değiştirince doğru sohbet açık", (await baslik(p)).startsWith("pc_can") && await p.evaluate(() => /Can son mesaj/.test(document.querySelector("#msgs").textContent)), await baslik(p));
await p.fill("#mIn", "PC'den selam"); await p.keyboard.press("Enter"); kaydet("Enter ile mesaj gitti", await bekle(p, () => [...document.querySelectorAll("#msgs .m.me")].some(m => /PC'den selam/.test(m.textContent) && m.dataset.mid)));
// karşıdan mesaj: Mert telefondan yazıyor, Ayşe Can'ın sohbetinde
await mert.p.evaluate(u => { state.tab = "mesajlar"; render(); openChat(state.chats.findIndex(c => c.u === u)) }, A.uid); await mert.p.waitForSelector("#chat.open #mIn"); await mert.p.waitForTimeout(700);
await mert.p.fill("#mIn", "Ayşe bak buraya"); await mert.p.click("#mGo");
kaydet("Başka sohbet açıkken gelen mesaj listede hemen görünüyor", await bekle(p, c => { const r = document.querySelector(`#view .row[data-cid="${c}"]`); return !!r && r.classList.contains("sl-okunmamis") }, 12000, CB), await p.evaluate(c => document.querySelector(`#view .row[data-cid="${c}"]`)?.innerText, CB));
kaydet("…açık sohbet yerinde kaldı", (await baslik(p)).startsWith("pc_can")); await foto(p, "mesaj-gelen");
await adaBas(p, B.uid); kaydet("Taslak geri geldi, yeni mesaj sohbette", await bekle(p, () => /Ayşe bak buraya/.test(document.querySelector("#msgs")?.textContent || "") && document.querySelector("#mIn")?.value === "yarım kalan mesaj", 8000));
await p.fill("#mIn", "gördüm"); await p.keyboard.press("Enter"); kaydet("Cevap karşı telefonda göründü", await bekle(mert.p, () => /gördüm/.test(document.querySelector("#msgs")?.textContent || ""), 10000));
kaydet("Okununca listede okunmamış işareti kalktı", await bekle(p, c => !document.querySelector(`#view .row[data-cid="${c}"]`)?.classList.contains("sl-okunmamis"), 8000, CB));
await p.keyboard.press("Escape"); await p.waitForTimeout(400); kaydet("Esc sohbeti kapatıyor, liste duruyor", await p.evaluate(() => !document.querySelector("#chat").classList.contains("open") && state.tab === "mesajlar" && document.querySelector(".pc-bos").offsetWidth > 0));
await adaBas(p, C.uid); await p.waitForSelector("#chat.open"); await p.waitForTimeout(400); await p.goBack().catch(() => {}); await p.waitForTimeout(600); kaydet("Tarayıcının geri tuşu sohbeti kapatıyor, siteden atmıyor", await p.evaluate(() => !document.querySelector("#chat").classList.contains("open") && !!state.me));
await sekme(p, "mesajlar"); await adaBas(p, C.uid); await p.waitForSelector("#chat.open"); await sekme(p, "akis"); kaydet("Sohbet açıkken menüden Akış'a geçince sohbet kapanıyor", await p.evaluate(() => state.tab === "akis" && !document.querySelector("#chat").classList.contains("open")));
await p.evaluate(u => startDM(u, "pcp0"), B.uid); await p.waitForTimeout(700); kaydet("Akıştan özelden yaz: var olan sohbet Mesajlar'da yan yana açılıyor", (await baslik(p)).startsWith("pc_mert") && await p.evaluate(() => state.tab === "mesajlar" && document.querySelectorAll("#view .row.pc-secili").length === 1), await baslik(p));

// ================= 6) Pencere küçülüp büyüyünce =================
await p.setViewportSize({ width: 700, height: 800 }); await p.waitForTimeout(700); kaydet("Pencere daralınca telefon görünümüne dönüyor, sohbet açık kalıyor", !(await pcMi(p)) && (await baslik(p)).startsWith("pc_mert") && await p.evaluate(() => document.querySelector("#chat").getBoundingClientRect().width >= 690 && !!document.querySelector(".top .brand"))); await foto(p, "dar-sohbet");
await p.evaluate(() => closeChat()); await p.waitForTimeout(300); await foto(p, "dar-liste"); kaydet("Dar pencerede alt menü ve üst bar yerinde", await p.evaluate(() => document.querySelector(".top").offsetHeight > 30 && document.querySelector(".nav").getBoundingClientRect().bottom >= innerHeight - 2 && !document.querySelector("#pcZil").offsetWidth));
await p.setViewportSize({ width: 1440, height: 900 }); await p.waitForTimeout(700); await sekme(p, "akis"); { const y = await yerlesim(p); kaydet("Tekrar genişleyince PC düzeni eksiksiz dönüyor", (await pcMi(p)) && !y.length && await p.evaluate(() => !!document.querySelector(".nav .brand")), y.join(" | ")); }
kaydet("Üye PC: sayfa hatası yok", !p._hata.length, p._hata.join(" | ")); kaydet("Mert telefon: sayfa hatası yok", !mert.p._hata.length, mert.p._hata.join(" | "));
await foto(mert.p, "telefon-mert"); await mert.ctx.close(); await ctx.close();

// ================= 7) Açık tema =================
{ const { ctx, p } = await ac(C, PC(1440, 900), "acik"); for (const t of ["akis", "kesfet", "mesajlar", "ben"]) { await sekme(p, t); await p.waitForTimeout(600); const y = await yerlesim(p); kaydet(`Açık tema ${t}: yerleşim düzgün`, !y.length, y.join(" | ")); await foto(p, "acik-" + t); } kaydet("Açık tema: sayfa hatası yok", !p._hata.length, p._hata.join(" | ")); await ctx.close(); }
} catch (e) { kaydet("Test yarıda kesildi", false, String(e && e.stack || e).slice(0, 700)); }
await browser.close();
const kotu = sonuc.filter(s => !s.ok); console.log(`\n${sonuc.length - kotu.length}/${sonuc.length} geçti`); if (kotu.length) { console.log("Kalanlar:\n - " + kotu.map(s => s.ad).join("\n - ")); process.exit(1); }
