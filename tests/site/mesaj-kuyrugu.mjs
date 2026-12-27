// Mesaj kuyruğu testi (20 Aralık 2026): "mesajlar bazen taslakta kalıyor, sohbeti açınca eksik görünüyor".
// Hızlı art arda mesaj (1 sn hız sınırı), bağlantı kopukken biriken mesajlar, gidemeyen mesaj (Tekrar dene / Sil),
// sayfa kapanınca sıradaki mesaj kaybolmasın, iPhone klavyesinin gönderilen kelimeyi kutuya geri yazması, taslak temizliği.
// Firebase emülatörlerinde (gerçeğiyle aynı güvenlik kuralları), iki gerçek kullanıcıyla ve 3 ekran boyutunda; canlı veriye dokunmaz.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,database --project kulis-1647d "node tests/site/mesaj-kuyrugu.mjs"
import pw from "playwright";
import fs from "node:fs";
const { chromium, devices } = pw;
const SITE = process.env.SITE || "http://localhost:8765/";
const EKRAN = process.env.EKRAN_DIR || "mesaj-kuyrugu-ekran";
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

const A = { uid: "mkAyse00000000000000000000001", n: "mk_ayse", g: "Kadın", s: "yengec", c: "#FF8A65" };
const B = { uid: "mkMert00000000000000000000002", n: "mk_mert", g: "Erkek", s: "akrep", c: "#7CC4FF" };
const C = { uid: "mkCan000000000000000000000003", n: "mk_can", g: "Erkek", s: "koc", c: "#9CCC65" };
const CID = [A.uid, B.uid].sort().join("_"), CID2 = [A.uid, C.uid].sort().join("_");
const simdi = () => new Date(), once = dk => new Date(Date.now() - dk * 60e3);
const YASAL = JSON.parse(fs.readFileSync(new URL("../../build/yasal-metinler.json", import.meta.url), "utf8")).surum;
for (const b of [A, B, C]) {
  const r = await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${P}/accounts`, { method: "POST", headers: OWNER, body: JSON.stringify({ localId: b.uid, email: b.n + "@bot.kulis.test", emailVerified: true, displayName: b.n }) });
  if (!r.ok) throw new Error("hesap açılamadı: " + await r.text());
  await yaz("users/" + b.uid, { n: b.n, c: b.c, s: b.s, g: b.g, age: "25-29", bio: "Ben bir test botuyum.", createdAt: simdi(), lastSeen: simdi() });
  await yaz(`users/${b.uid}/private/info`, { ad: "Bot", soyad: b.n, email: b.n + "@bot.kulis.test", b: { d: 1, m: 7, y: 1998 }, provider: "google" });
  await yaz(`users/${b.uid}/private/onay_${YASAL}`, { surum: YASAL, ts: simdi(), yol: "kayit" });
  await yaz(`users/${b.uid}/anon/onceki`, { ts: once(9999) });// itirafı var: yoksa Mesajlar kilitli (h14-mesaj-kilidi.js)
  await yaz(`users/${b.uid}/private/premium`, { active: true, until: Date.now() + 864e5 * 30, tier: "tam" });
  await yaz("nicks/" + b.n, { uid: b.uid });
}

async function sohbetiKur() {
  // eski mesajları sil, sohbet ve hız sınırı başa
  const l = await fetch(`${FS}/v1/projects/${P}/databases/(default)/documents/chats/${CID}/messages?pageSize=500`, { headers: OWNER }).then(r => r.json()).catch(() => ({}));
  for (const d of (l.documents || [])) await fetch(`${FS}/v1/${d.name}`, { method: "DELETE", headers: OWNER });
  await yaz("chats/" + CID, { members: [A.uid, B.uid].sort(), reqBy: A.uid, status: "open", match: false, from: null, last: "selam", lastBy: B.uid, lastAt: once(5), n: 2 });
  await yaz(`chats/${CID}/messages/k0`, { uid: A.uid, t: "merhaba", ts: once(6) });
  await yaz(`chats/${CID}/messages/k1`, { uid: B.uid, t: "selam", ts: once(5) });
  for (const b of [A, B]) await yaz(`users/${b.uid}/meta/rl`, { msgAt: once(10) });
}
const sunucuMesajlar = async () => { const l = await fetch(`${FS}/v1/projects/${P}/databases/(default)/documents/chats/${CID}/messages?pageSize=500`, { headers: OWNER }).then(r => r.json()).catch(() => ({}));
  return (l.documents || []).map(d => (d.fields.t || {}).stringValue || ""); };
const sunucudaHepsi = async (yazilar, ms = 25000) => { const bit = Date.now() + ms; let s = [];
  while (Date.now() < bit) { s = await sunucuMesajlar(); if (yazilar.every(y => s.includes(y))) return { ok: true, s }; await new Promise(r => setTimeout(r, 500)); } return { ok: false, s }; };
await sohbetiKur();
console.log("Hazırlık tamam");

const browser = await chromium.launch();
const sonuc = [];
const kaydet = (ad, ok, not = "") => { sonuc.push({ ad, ok }); console.log(`${ok ? "✅" : "❌"} ${ad}${not ? " — " + not : ""}`); };
async function ac(b, cihaz, tema) {
  const ctx = await browser.newContext({ ...cihaz, locale: "tr-TR", serviceWorkers: "block", colorScheme: tema === "acik" ? "light" : "dark" });
  await ctx.addInitScript(t => { try { localStorage.setItem("kulis_cerez", "0"); localStorage.setItem("arcana_consent", "no"); localStorage.setItem("kulis_push_asked", "true"); localStorage.setItem("kulis_tema", t === "acik" ? "acik" : "koyu") } catch (e) {} }, tema);
  const p = await ctx.newPage(); p._hata = [];
  p.on("pageerror", e => p._hata.push(String(e.stack || e).replace(/\s+/g, " ").slice(0, 700)));
  await giris(p, b);
  return { ctx, p };
}
async function giris(p, b) {
  await p.goto(SITE + "?emu=1");
  await p.waitForFunction(() => window.KDB && window.__emuGiris, null, { timeout: 20000 });
  await p.evaluate(async t => { const c = await window.__emuGiris(t); await remoteAfterAuth(c.user, "google"); }, anahtar(b.uid));
  await p.waitForFunction(() => typeof state !== "undefined" && state.me && state.chats && state.chats.length > 0, null, { timeout: 25000 });
  await p.evaluate(() => { document.querySelectorAll("#ckb,#dsKarsila").forEach(c => c.remove()) });
  await p.waitForTimeout(1000);
}
const bekle = async (p, fn, ms = 8000, arg) => { try { await p.waitForFunction(fn, arg, { timeout: ms, polling: 150 }); return true } catch (e) { return false } };
const tasma = p => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
const sohbetAc = async (p, uid) => { await p.evaluate(u => { closeSheet(); state.tab = "mesajlar"; render(); const i = state.chats.findIndex(c => c.u === u); openChat(i) }, uid);
  await p.waitForSelector("#chat.open #mIn", { timeout: 10000 }); await bekle(p, () => document.querySelectorAll("#msgs .m").length >= 2, 10000); await p.evaluate(() => document.querySelectorAll("#ckb,#dsKarsila").forEach(c => c.remove())); };
const ekrandaki = p => p.evaluate(() => [...document.querySelectorAll("#msgs .m.me")].map(m => ({ t: m.textContent, bk: !!m.querySelector(".m-bk"), hata: m.classList.contains("m-hatali") })));
const yazGonder = async (p, metin) => { await p.evaluate(() => { try { closeSheet() } catch (e) {} }); await p.fill("#mIn", metin); await p.evaluate(() => document.querySelector("#mIn").dispatchEvent(new Event("input", { bubbles: true }))); await p.click("#mGo"); };
const foto = async (p, ad) => { await p.waitForTimeout(300); await p.screenshot({ path: `${EKRAN}/${ad}.png` });
  if (process.env.EKRAN_LOG) { const b = await p.screenshot({ type: "jpeg", quality: 50, scale: "css" }); EKRANLAR.push(`EKRAN ${ad} ${b.toString("base64")}`); } };
const EKRANLAR = [];
const CIHAZLAR = [["iphone", devices["iPhone 13"], "koyu"], ["dar360", { viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, "acik"], ["bilgisayar", { viewport: { width: 1280, height: 800 } }, "koyu"]];
const FS_YOLU = /127\.0\.0\.1:8080|localhost:8080/;

for (const [cad, cihaz, tema] of CIHAZLAR) {
  await sohbetiKur();
  const on = `[${cad}] `;
  const a = await ac(A, cihaz, tema), b = await ac(B, devices["iPhone 13"], "koyu");
  const pa = a.p, pb = b.p;
  try {
    await sohbetAc(pa, B.uid); await sohbetAc(pb, A.uid);
    // ---- 1) art arda 5 mesaj (hiç beklemeden): hepsi sunucuya ve karşıya ulaşmalı ----
    const hizli = [1, 2, 3, 4, 5].map(i => `${cad} hızlı ${i}`);
    for (const m of hizli) await yazGonder(pa, m);
    let r = await sunucudaHepsi(hizli);
    kaydet(on + "Art arda 5 mesaj: hepsi sunucuya ulaştı", r.ok, `${hizli.filter(y => r.s.includes(y)).length}/5`);
    let ok = await bekle(pb, l => l.every(y => [...document.querySelectorAll("#msgs .m.them")].some(m => m.textContent.includes(y))), 15000, hizli);
    kaydet(on + "Art arda 5 mesaj: karşı taraf 5'ini de görüyor", ok);
    ok = await bekle(pa, () => !document.querySelector("#msgs .m-bk,#msgs .m-hatali"), 10000);
    kaydet(on + "Art arda 5 mesaj: ulaşınca saat simgesi kalkıyor, hata yok", ok);
    const sira = await pa.evaluate(l => { const t = [...document.querySelectorAll("#msgs .m.me")].map(m => m.textContent); return l.map(y => t.findIndex(x => x.includes(y))) }, hizli);
    kaydet(on + "Art arda 5 mesaj: ekranda yazıldığı sırayla", sira.every((x, i) => x >= 0 && (i === 0 || x > sira[i - 1])), sira.join(","));
    const tekrar = (await sunucuMesajlar()).filter(t => hizli.includes(t)).length;
    kaydet(on + "Art arda 5 mesaj: hiçbiri iki kez gitmedi", tekrar === 5, String(tekrar));

    // ---- 2) bağlantı kopukken 3 mesaj: saat simgesiyle görünür, bağlantı gelince hepsi gider ----
    await pa.route(FS_YOLU, rt => rt.abort());
    await pa.evaluate(() => KDB.baglantiTazele());
    await pa.waitForTimeout(800);
    const kopuk = [1, 2, 3].map(i => `${cad} kopuk ${i}`);
    for (const m of kopuk) await yazGonder(pa, m);
    await pa.waitForTimeout(1500);
    let e = await ekrandaki(pa);
    kaydet(on + "Bağlantı yokken: 3 mesaj da ekranda", kopuk.every(y => e.some(x => x.t.includes(y))), e.slice(-3).map(x => x.t).join(" | "));
    kaydet(on + "Bağlantı yokken: 3'ünde de saat simgesi (gönderiliyor)", kopuk.every(y => e.some(x => x.t.includes(y) && x.bk)));
    kaydet(on + "Bağlantı yokken: yazı kutusu boş, taslak yok", await pa.evaluate(() => !document.querySelector("#mIn").value && !/kopuk/.test(localStorage.getItem("kulis_taslak") || "")));
    await foto(pa, cad + "-1-baglanti-yok");
    await pa.unroute(FS_YOLU);
    await pa.evaluate(() => KDB.baglantiTazele());
    r = await sunucudaHepsi(kopuk, 30000);
    kaydet(on + "Bağlantı gelince: 3 mesaj da sunucuya ulaştı", r.ok, `${kopuk.filter(y => r.s.includes(y)).length}/3`);
    ok = await bekle(pb, l => l.every(y => [...document.querySelectorAll("#msgs .m.them")].some(m => m.textContent.includes(y))), 15000, kopuk);
    kaydet(on + "Bağlantı gelince: karşı taraf 3'ünü de görüyor", ok);
    ok = await bekle(pa, () => !document.querySelector("#msgs .m-bk,#msgs .m-hatali"), 15000);
    kaydet(on + "Bağlantı gelince: saat simgeleri kalktı", ok);
    kaydet(on + "Bağlantı gelince: hiçbiri iki kez gitmedi", (await sunucuMesajlar()).filter(t => kopuk.includes(t)).length === 3);

    // ---- 3) gidemeyen mesaj: Gönderilemedi · Tekrar dene / Sil ----
    await yaz(`users/${A.uid}/meta/rl`, { msgAt: new Date(Date.now() + 3600e3) });// sunucu bu kişiden 1 saat mesaj kabul etmez
    await yazGonder(pa, `${cad} gidemeyen`);
    ok = await bekle(pa, () => !!document.querySelector("#msgs .m-hatali") && !!document.querySelector(".m-hata-sat [data-mtekrar]"), 20000);
    kaydet(on + "Gidemeyen mesaj: 'Gönderilemedi · Tekrar dene · Sil' çıkıyor", ok);
    kaydet(on + "Gidemeyen mesaj: ekranda kalıyor (kaybolmuyor)", (await ekrandaki(pa)).some(x => x.t.includes(`${cad} gidemeyen`) && x.hata));
    kaydet(on + "Gidemeyen mesaj: yatay taşma yok", (await tasma(pa)) <= 2);
    await foto(pa, cad + "-2-gonderilemedi");
    await pa.waitForTimeout(1500);
    // kapat-aç: hâlâ orada
    await pa.evaluate(() => closeChat()); await pa.waitForTimeout(400); await sohbetAc(pa, B.uid);
    ok = await bekle(pa, () => !!document.querySelector("#msgs .m-hatali"), 6000);
    kaydet(on + "Gidemeyen mesaj: sohbeti kapatıp açınca da duruyor", ok);
    await yaz(`users/${A.uid}/meta/rl`, { msgAt: once(10) });
    await pa.evaluate(() => { try { closeSheet() } catch (e) {} }); await pa.click(".m-hata-sat [data-mtekrar]");
    r = await sunucudaHepsi([`${cad} gidemeyen`], 15000);
    kaydet(on + "Tekrar dene: mesaj gitti", r.ok);
    ok = await bekle(pa, () => !document.querySelector("#msgs .m-hatali,.m-hata-sat,#msgs .m-bk"), 10000);
    kaydet(on + "Tekrar dene: uyarı satırı kalktı", ok);
    await yaz(`users/${A.uid}/meta/rl`, { msgAt: new Date(Date.now() + 3600e3) });
    await yazGonder(pa, `${cad} silinecek`);
    await bekle(pa, () => !!document.querySelector(".m-hata-sat [data-msil]"), 20000);
    await pa.evaluate(() => { try { closeSheet() } catch (e) {} }); await pa.click(".m-hata-sat [data-msil]");
    ok = await bekle(pa, t => ![...document.querySelectorAll("#msgs .m")].some(m => m.textContent.includes(t)) && !document.querySelector(".m-hata-sat"), 5000, `${cad} silinecek`);
    kaydet(on + "Sil: gidemeyen mesaj ekrandan kalktı", ok);
    kaydet(on + "Sil: cihazdaki sırada da kalmadı", await pa.evaluate(() => !/silinecek/.test(localStorage.getItem("kulis_bekleyen") || "")));
    await yaz(`users/${A.uid}/meta/rl`, { msgAt: once(10) });

    // ---- 4) sayfa kapanınca sıradaki mesaj kaybolmasın ----
    await pa.route(FS_YOLU, rt => rt.abort());
    await pa.evaluate(() => KDB.baglantiTazele()); await pa.waitForTimeout(800);
    await yazGonder(pa, `${cad} sayfa 1`); await yazGonder(pa, `${cad} sayfa 2`);
    await pa.waitForTimeout(800);
    kaydet(on + "Sayfa kapanmadan: sıradaki mesaj cihaza kaydedildi", await pa.evaluate(() => /sayfa 2/.test(localStorage.getItem("kulis_bekleyen") || "")));
    await pa.unroute(FS_YOLU);
    await pa.route(FS_YOLU, rt => rt.abort());
    await pa.reload().catch(() => {});
    await pa.unroute(FS_YOLU);
    await giris(pa, A);
    await sohbetAc(pa, B.uid);
    r = await sunucudaHepsi([`${cad} sayfa 1`], 30000);
    kaydet(on + "Sayfa yenilenince: ilk mesaj kendiliğinden gitti", r.ok);
    ok = await bekle(pa, t => [...document.querySelectorAll("#msgs .m.me")].some(m => m.textContent.includes(t)), 10000, `${cad} sayfa 2`);
    kaydet(on + "Sayfa yenilenince: ikinci mesaj kaybolmadı (ekranda)", ok);
    r = await sunucudaHepsi([`${cad} sayfa 2`], 20000);
    kaydet(on + "Sayfa yenilenince: sırada kalan ikinci mesaj kendiliğinden gitti (Tekrar dene gerekmeden)", r.ok);
    kaydet(on + "Sayfa yenilenince: sonunda ikisi de sunucuda, birer kez", r.ok && r.s.filter(t => t === `${cad} sayfa 1` || t === `${cad} sayfa 2`).length === 2);
    kaydet(on + "Sayfa yenilenince: ekranda 'Gönderilemedi' kalmadı", await bekle(pa, () => !document.querySelector("#msgs .m-hatali"), 8000));
    // gönderir göndermez sayfa kapanırsa mesaj kaybolmasın, iki kez de gitmesin
    await yazGonder(pa, `${cad} hemen kapat`);
    await pa.reload().catch(() => {}); await giris(pa, A); await sohbetAc(pa, B.uid);
    r = await sunucudaHepsi([`${cad} hemen kapat`], 20000);
    kaydet(on + "Gönderir göndermez sayfa kapandı: mesaj yine gitti, bir kez", r.ok && r.s.filter(t => t === `${cad} hemen kapat`).length === 1, String(r.s.filter(t => t === `${cad} hemen kapat`).length));

    // ---- 5) iPhone klavyesi gönderilen kelimeyi kutuya geri yazarsa ----
    await pa.fill("#mIn", `${cad} klavye testi`); await pa.evaluate(() => document.querySelector("#mIn").dispatchEvent(new Event("input", { bubbles: true })));
    await pa.waitForTimeout(500);
    await pa.evaluate(() => { try { closeSheet() } catch (e) {} });
    await pa.click("#mGo");
    await pa.evaluate(() => { const t = document.querySelector("#mIn"); t.value = "testi"; t.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertCompositionText", data: "testi" })) });
    await pa.waitForTimeout(600);
    const kv = await pa.evaluate(() => ({ v: document.querySelector("#mIn").value, tas: localStorage.getItem("kulis_taslak") || "" }));
    kaydet(on + "Klavye geri yazınca: kutu boş kalıyor", kv.v === "", JSON.stringify(kv.v));
    kaydet(on + "Klavye geri yazınca: taslak kaydedilmiyor", !/klavye|testi/.test(kv.tas), kv.tas);
    await pa.evaluate(() => { try { closeSheet() } catch (e) {} }); await pa.click("#mIn"); await pa.keyboard.type("ok", { delay: 30 });
    kaydet(on + "Gönderdikten hemen sonra elle yazılan yazı silinmiyor", (await pa.evaluate(() => document.querySelector("#mIn").value)) === "ok");
    await pa.fill("#mIn", ""); await pa.evaluate(() => document.querySelector("#mIn").dispatchEvent(new Event("input", { bubbles: true })));
    // ---- 6) taslak: yazıp bekle, gönder → taslak silinir; liste satırında 'Taslak:' yok ----
    await pa.evaluate(() => { try { closeSheet() } catch (e) {} }); await pa.click("#mIn"); await pa.keyboard.type(`${cad} taslak deneme`, { delay: 10 }); await pa.waitForTimeout(700);
    kaydet(on + "Taslak: yazarken cihaza kaydediliyor", await pa.evaluate(() => /taslak deneme/.test(localStorage.getItem("kulis_taslak") || "")));
    await pa.keyboard.press("Enter"); await pa.waitForTimeout(700);
    kaydet(on + "Taslak: gönderince siliniyor", await pa.evaluate(() => !/taslak deneme/.test(localStorage.getItem("kulis_taslak") || "")));
    await pa.evaluate(() => { closeChat(); state.tab = "mesajlar"; render() }); await pa.waitForTimeout(500);
    kaydet(on + "Taslak: listede 'Taslak:' yazmıyor", await pa.evaluate(() => !document.querySelector(".sl-tas")));
    r = await sunucudaHepsi([`${cad} klavye testi`, `${cad} taslak deneme`], 15000);
    kaydet(on + "Son iki mesaj da sunucuda", r.ok);
    // ---- 7) mesajlar eksik görünmesin: kapalıyken gelen mesajlar açınca hepsi orada ----
    for (let i = 1; i <= 4; i++) await yaz(`chats/${CID}/messages/kapali${i}`, { uid: B.uid, t: `${cad} kapalıyken ${i}`, ts: new Date(Date.now() + i) });
    await sohbetAc(pa, B.uid);
    ok = await bekle(pa, c => [1, 2, 3, 4].every(i => [...document.querySelectorAll("#msgs .m.them")].some(m => m.textContent.includes(`${c} kapalıyken ${i}`))), 10000, cad);
    kaydet(on + "Sohbet kapalıyken gelen 4 mesaj açınca hepsi görünüyor", ok);
    const sunucuSayi = (await sunucuMesajlar()).length, ekranSayi = await pa.evaluate(() => document.querySelectorAll("#msgs .m").length);
    kaydet(on + "Ekrandaki mesaj sayısı sunucudakiyle aynı", ekranSayi === sunucuSayi, `${ekranSayi}/${sunucuSayi}`);
    await foto(pa, cad + "-3-son");
    // ---- 8) kısa sohbette yukarı-aşağı kaydırmak eski mesaj yüklemeyi tetiklemez (dinleyici baştan başlamaz) ----
    await pa.evaluate(() => { window.__dy = 0; const o = KDB.mesajDahaYukle; KDB.mesajDahaYukle = function () { window.__dy++; return o.apply(this, arguments) } });
    for (let i = 0; i < 8; i++) { await pa.evaluate(i => { const m = document.querySelector("#msgs"); m.scrollTop = i % 2 ? m.scrollHeight : 0; m.dispatchEvent(new Event("scroll")) }, i); await pa.waitForTimeout(250) }
    kaydet(on + "Kısa sohbette kaydırınca eski mesaj yükleme hiç tetiklenmiyor", (await pa.evaluate(() => window.__dy)) === 0, String(await pa.evaluate(() => window.__dy)));
    // ---- 9) eski cihaz kopyası + sunucuda yeni mesajlar + açılışta mesaj bağlantısı yavaş (iPhone, 21 Aralık) ----
    await pa.evaluate(() => { closeChat(); state.tab = "mesajlar"; render() }); await pa.waitForTimeout(600);
    const yeniler = [1, 2, 3].map(i => `${cad} dün ${i}`);
    for (const [i, t] of yeniler.entries()) await yaz(`chats/${CID}/messages/dun${i}`, { uid: B.uid, t, ts: new Date(Date.now() + i) });
    await yaz("chats/" + CID, { members: [A.uid, B.uid].sort(), reqBy: A.uid, status: "open", match: false, from: null, last: yeniler[2], lastBy: B.uid, lastAt: new Date(Date.now() + 5), n: 200 });
    const ok9 = await bekle(pa, ([u, t]) => { const c = state.chats.find(x => x.u === u); return !!c && c.last === t }, 10000, [B.uid, yeniler[2]]);
    kaydet(on + "Eski kopya: sohbet listesi yeni son mesajı biliyor", ok9);
    // mesaj dinleme kanalı takılı (yazma kanalı açık): sohbet cihazdaki eski kopyayla açılır
    const DINLE = /Listen\/channel/;
    await pa.route(DINLE, rt => rt.abort());
    await pa.evaluate(() => KDB.baglantiTazele()); await pa.waitForTimeout(500);
    await sohbetAc(pa, B.uid).catch(() => {});
    await pa.waitForTimeout(1200);
    const e9 = await pa.evaluate(l => { const m = document.querySelector("#msgs"); const son = m && [...m.children].filter(x => x.offsetParent !== null).pop();
      return { gosterge: !!document.querySelector("#msgs .msj-yuk"), sonGosterge: !!son && son.classList.contains("msj-yuk"), yeniVar: l.some(t => m && m.textContent.includes(t)) } }, yeniler);
    kaydet(on + "Eski kopya: yeni mesajlar henüz yokken en altta 'Yeni mesajlar yükleniyor…' var", e9.gosterge && e9.sonGosterge, JSON.stringify(e9));
    await foto(pa, cad + "-4-eski-kopya");
    // bu sırada mesaj gönder: yazma kanalı açık, sunucu onaylar → saat simgesi kalkar (dinleyici takılı olsa da)
    await yazGonder(pa, `${cad} soru?`);
    let onay = false; for (let i = 0; i < 30 && !onay; i++) { const l = await sunucuMesajlar(); onay = l.includes(`${cad} soru?`); if (!onay) await pa.waitForTimeout(400) }
    kaydet(on + "Eski kopya: bağlantı takılıyken gönderilen mesaj sunucuya ulaştı", onay);
    const saatKalkti = await bekle(pa, t => { const m = [...document.querySelectorAll("#msgs .m.me")].find(x => x.textContent.includes(t)); return !!m && !m.querySelector(".m-bk") }, 8000, `${cad} soru?`);
    kaydet(on + "Eski kopya: sunucu onaylayınca mesajdaki saat simgesi kalkıyor (listeyle aynı durum)", saatKalkti);
    await pa.unroute(DINLE);
    await pa.evaluate(() => KDB.baglantiTazele());
    const geldi = await bekle(pa, l => l.every(t => [...document.querySelectorAll("#msgs .m")].some(m => m.textContent.includes(t))) && !document.querySelector("#msgs .msj-yuk"), 20000, yeniler);
    kaydet(on + "Eski kopya: bağlantı gelince yeni mesajlar geliyor, gösterge kalkıyor", geldi);
    const sira9 = await pa.evaluate(t => { const l = [...document.querySelectorAll("#msgs .m")].map(m => m.textContent); return l.findIndex(x => x.includes(t[2])) < l.findIndex(x => x.includes(t[3])) }, [...yeniler, `${cad} soru?`]);
    kaydet(on + "Eski kopya: sıra doğru (dünkü mesajlar, sonra benim sorum)", sira9);
    await foto(pa, cad + "-5-eski-kopya-sonra");
    kaydet(on + "Gönderenin sayfasında hata yok", !pa._hata.length, pa._hata.join(" | "));
    kaydet(on + "Alıcının sayfasında hata yok", !pb._hata.length, pb._hata.join(" | "));
  } catch (e) { kaydet(on + "Senaryo yarıda kesildi", false, String(e.message || e).replace(/\s+/g, " ").slice(0, 500)); await foto(pa, cad + "-HATA").catch(() => {}); }
  await a.ctx.close(); await b.ctx.close();
}
await browser.close();
const kotu = sonuc.filter(x => !x.ok);
console.log(`\n${sonuc.length - kotu.length}/${sonuc.length} kontrol geçti`);
if (kotu.length) console.log("TUTMAYANLAR:\n" + kotu.map(x => "- " + x.ad).join("\n"));
for (const e of EKRANLAR) await new Promise(r => process.stdout.write(e + "\n", r));
process.exit(kotu.length ? 1 : 0);
