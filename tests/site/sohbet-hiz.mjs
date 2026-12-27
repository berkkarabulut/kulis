// Sohbet hızı testi (20 Aralık 2026): "sohbete tıklayınca mesajlar geç geliyor, yazarken harfler yavaş akıyor".
// Kural: SOHBET-KURALLARI.md (WhatsApp/Telegram). 600 mesajlık sohbet, telefon hızına düşürülmüş işlemci (4x yavaş):
// açılış süresi, ekrandaki mesaj sayısı, yukarı kaydırınca eski mesajlar (okunan yer kaymadan), en başa kadar inebilme,
// yazarken karşıdan mesaj yağarken ekranın takılması (en uzun kare arası), yukarıda okurken yeni mesaj gelince kaymama.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,database --project kulis-1647d "node tests/site/sohbet-hiz.mjs"
import pw from "playwright";
import fs from "node:fs";
const { chromium, devices } = pw;
const SITE = process.env.SITE || "http://localhost:8765/";
const EKRAN = process.env.EKRAN_DIR || "sohbet-hiz-ekran";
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

const A = { uid: "shAyse00000000000000000000001", n: "sh_ayse", g: "Kadın", s: "yengec", c: "#FF8A65" };
const B = { uid: "shMert00000000000000000000002", n: "sh_mert", g: "Erkek", s: "akrep", c: "#7CC4FF" };
const C = { uid: "shCan000000000000000000000003", n: "sh_can", g: "Erkek", s: "koc", c: "#9CCC65" };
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


const N = 600;
async function sohbetiKur() {
  await yaz("chats/" + CID, { members: [A.uid, B.uid].sort(), reqBy: A.uid, status: "open", match: false, from: null, last: "son", lastBy: B.uid, lastAt: once(1), n: N });
  const t0 = Date.now() - N * 60e3 - 3600e3;
  for (let bas = 0; bas < N; bas += 200) {
    const writes = [];
    for (let i = bas; i < Math.min(N, bas + 200); i++) writes.push({ update: { name: `projects/${P}/databases/(default)/documents/chats/${CID}/messages/h${String(i).padStart(4, "0")}`,
      fields: val({ uid: i % 3 ? B.uid : A.uid, t: `mesaj ${i} ` + "biraz uzunca bir yazı ki ekran dolsun ".repeat(1 + (i % 3)), ts: new Date(t0 + i * 60e3) }).mapValue.fields } });
    const r = await fetch(`${FS}/v1/projects/${P}/databases/(default)/documents:commit`, { method: "POST", headers: OWNER, body: JSON.stringify({ writes }) });
    if (!r.ok) throw new Error("toplu yazılamadı " + await r.text());
  }
  for (const b of [A, B]) await yaz(`users/${b.uid}/meta/rl`, { msgAt: once(10) });
}
await sohbetiKur();
console.log("Hazırlık tamam (" + N + " mesaj)");
const browser = await chromium.launch();
const sonuc = [];
const kaydet = (ad, ok, not = "") => { sonuc.push({ ad, ok }); console.log(`${ok ? "✅" : "❌"} ${ad}${not !== "" ? " — " + not : ""}`); };
async function ac(b, cihaz, tema) {
  const ctx = await browser.newContext({ ...cihaz, locale: "tr-TR", serviceWorkers: "block", colorScheme: tema === "acik" ? "light" : "dark" });
  await ctx.addInitScript(t => { try { localStorage.setItem("kulis_cerez", "0"); localStorage.setItem("arcana_consent", "no"); localStorage.setItem("kulis_push_asked", "true"); localStorage.setItem("kulis_tema", t === "acik" ? "acik" : "koyu") } catch (e) {} }, tema);
  const p = await ctx.newPage(); p._hata = [];
  p.on("pageerror", e => p._hata.push(String(e.stack || e).replace(/\s+/g, " ").slice(0, 600)));
  await p.goto(SITE + "?emu=1");
  await p.waitForFunction(() => window.KDB && window.__emuGiris, null, { timeout: 20000 });
  await p.evaluate(async t => { const c = await window.__emuGiris(t); await remoteAfterAuth(c.user, "google"); }, anahtar(b.uid));
  await p.waitForFunction(() => typeof state !== "undefined" && state.me && state.chats && state.chats.length > 0, null, { timeout: 25000 });
  await p.evaluate(() => { document.querySelectorAll("#ckb,#dsKarsila").forEach(c => c.remove()) });
  await p.waitForTimeout(1500);
  return { ctx, p };
}
const bekle = async (p, fn, ms = 8000, arg) => { try { await p.waitForFunction(fn, arg, { timeout: ms, polling: 100 }); return true } catch (e) { return false } };
const foto = async (p, ad) => { await p.waitForTimeout(300); await p.screenshot({ path: `${EKRAN}/${ad}.png` });
  if (process.env.EKRAN_LOG) { const b = await p.screenshot({ type: "jpeg", quality: 50, scale: "css" }); EKRANLAR.push(`EKRAN ${ad} ${b.toString("base64")}`); } };
const EKRANLAR = [];
const CIHAZLAR = [["iphone", devices["iPhone 13"], "koyu"], ["dar360", { viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, "acik"], ["bilgisayar", { viewport: { width: 1280, height: 800 } }, "koyu"]];

for (const [cad, cihaz, tema] of CIHAZLAR) {
  const on = `[${cad}] `;
  const a = await ac(A, cihaz, tema), b = await ac(B, devices["iPhone 13"], "koyu");
  const pa = a.p, pb = b.p;
  try {
    const cdp = await a.ctx.newCDPSession(pa);
    // ---- 1) sohbeti aç: telefon hızında ----
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    const sure = await pa.evaluate(async u => { closeSheet(); state.tab = "mesajlar"; render(); const i = state.chats.findIndex(c => c.u === u);
      const t0 = performance.now(); openChat(i);
      await new Promise(r => { const k = () => { if ([...document.querySelectorAll("#msgs .m")].some(m => m.textContent.includes("mesaj 599"))) r(); else requestAnimationFrame(k) }; k() });
      return Math.round(performance.now() - t0) }, B.uid);
    kaydet(on + "Sohbet açılışı (600 mesaj, telefon hızı): son mesaj 1,5 sn içinde ekranda", sure < 1500, sure + " ms");
    await pa.waitForTimeout(1500);
    const ilk = await pa.evaluate(() => ({ n: document.querySelectorAll("#msgs .m").length, alt: (() => { const m = document.querySelector("#msgs"); return Math.round(m.scrollHeight - m.scrollTop - m.clientHeight) })(), hepsi: state.chats[openIdx].hepsi }));
    kaydet(on + "Açılışta en fazla 60 mesaj çiziliyor (WhatsApp gibi)", ilk.n > 10 && ilk.n <= 60, String(ilk.n));
    kaydet(on + "Açılışta en altta (son mesaj görünüyor)", ilk.alt < 40, ilk.alt + " px");
    kaydet(on + "Daha eski mesaj olduğunu biliyor", ilk.hepsi === false, String(ilk.hepsi));
    await foto(pa, cad + "-1-acilis");
    // ---- 2) gelen mesaj sonrası yeniden çizim süresi ----
    const cizim = await pa.evaluate(() => { const t = performance.now(); drawChat(); return Math.round(performance.now() - t) });
    kaydet(on + "Bir değişiklikte ekranın yeniden hesaplanması 120 ms altında (telefon hızı)", cizim < 120, cizim + " ms");
    // ---- 3) yazarken karşıdan mesaj yağıyor: en uzun takılma ----
    await pa.click("#mIn");
    await pa.evaluate(() => { window.__kare = []; let son = performance.now(); window.__kareCalis = true; const f = () => { const s = performance.now(); __kare.push(s - son); son = s; if (__kareCalis) requestAnimationFrame(f) }; requestAnimationFrame(f);
      window.__tus = []; document.querySelector("#mIn").addEventListener("input", () => { const s = performance.now(); requestAnimationFrame(() => __tus.push(performance.now() - s)) }) });
    const yagmur = (async () => { for (let i = 0; i < 6; i++) { await yaz(`chats/${CID}/messages/yag${i}`, { uid: B.uid, t: `${cad} yağmur ${i}`, ts: new Date() }); await new Promise(r => setTimeout(r, 300)) } })();
    await pa.keyboard.type("merhaba bu bir yazma hızı denemesi yapıyorum şu an", { delay: 45 });
    await yagmur; await pa.waitForTimeout(1500);
    const k = await pa.evaluate(() => { __kareCalis = false; const s = [...__tus].sort((a, b) => a - b); return { maxKare: Math.round(Math.max(...__kare.slice(3))), tusOrt: Math.round(s.reduce((a, b) => a + b, 0) / s.length), tusMax: Math.round(s[s.length - 1]), deger: document.querySelector("#mIn").value } });
    kaydet(on + "Yazarken harf ekrana en geç 100 ms'de düşüyor (telefon hızı, karşıdan mesaj gelirken)", k.tusMax < 100, `ortalama ${k.tusOrt} ms, en kötü ${k.tusMax} ms`);
    kaydet(on + "Yazarken yazı kutusundaki yazı bozulmadı", k.deger === "merhaba bu bir yazma hızı denemesi yapıyorum şu an", JSON.stringify(k.deger));
    const gelen = await bekle(pa, c => [0, 1, 2, 3, 4, 5].every(i => [...document.querySelectorAll("#msgs .m.them")].some(m => m.textContent.includes(`${c} yağmur ${i}`))), 6000, cad);
    kaydet(on + "Yazarken gelen 6 mesajın hepsi ekranda", gelen);
    await pa.fill("#mIn", ""); await pa.evaluate(() => document.querySelector("#mIn").dispatchEvent(new Event("input", { bubbles: true })));
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
    // ---- 4) yukarı kaydır: eski mesajlar gelir, okunan yer kaymaz ----
    let kaymaMax = 0, tur = 0, enUst = null;
    for (tur = 0; tur < 40; tur++) {
      const r = await pa.evaluate(() => { const m = document.querySelector("#msgs"); const ust = [...m.querySelectorAll(".m[data-mid]")][0]; m.scrollTop = 0;
        return { id: ust && ust.dataset.mid, y: ust ? Math.round(ust.getBoundingClientRect().top) : null, hepsi: state.chats[openIdx].hepsi, n: state.chats[openIdx].msgs.length } });
      if (r.hepsi === true && r.n >= N) { enUst = r.id; break }
      const buyudu = await bekle(pa, n => state.chats[openIdx].msgs.length > n || state.chats[openIdx].hepsi === true, 6000, r.n); await pa.waitForTimeout(700);
      if (!buyudu) console.log(`YÜKLENMEDİ tur ${tur}: ` + JSON.stringify(await pa.evaluate(() => { const m = document.querySelector("#msgs"), c = state.chats[openIdx]; return { st: m.scrollTop, sh: m.scrollHeight, ch: m.clientHeight, hepsi: c.hepsi, eksik: c.eksik, n: c.msgs.length, yukAlt: c._yukAlt } })));
      const s = await pa.evaluate(id => { const e = document.querySelector(`#msgs .m[data-mid="${id}"]`); return { y: e ? Math.round(e.getBoundingClientRect().top) : null, n: state.chats[openIdx].msgs.length } }, r.id);
      if (s.n > r.n && s.y !== null) {
        // scrollTop=0 yapıldığı için okunan öğe ekranın üstündeydi; yeni mesajlar eklenince aynı yerde kalmalı (kaydırma konumu korunur)
        kaymaMax = Math.max(kaymaMax, Math.abs(s.y - (await pa.evaluate(() => document.querySelector("#msgs").getBoundingClientRect().top)) - (r.y - (await pa.evaluate(() => document.querySelector("#msgs").getBoundingClientRect().top)))));
      }
    }
    const tum = await pa.evaluate(() => { const c = state.chats[openIdx]; const ids = c.msgs.filter(m => m.id).map(m => m.id); return { n: ids.length, tekil: new Set(ids).size, sirali: c.msgs.every((m, i) => !i || (m.ts || 0) >= (c.msgs[i - 1].ts || 0)), ilk: !![...document.querySelectorAll("#msgs .m")].find(x => /mesaj 0 /.test(x.textContent)) } });
    kaydet(on + "Yukarı kaydırarak en başa kadar inilebiliyor (600+ mesaj)", tum.n >= N && tum.ilk, `${tum.n} mesaj, ilk mesaj ekranda: ${tum.ilk}`);
    kaydet(on + "Eski mesajlar gelince okunan yer kaymıyor (en fazla 30 px)", kaymaMax <= 30, kaymaMax + " px");
    kaydet(on + "Mesajlar tekrar etmiyor ve sırası doğru", tum.tekil === tum.n && tum.sirali, `${tum.tekil}/${tum.n}`);
    await foto(pa, cad + "-2-en-ust");
    // ---- 5) yukarıda okurken yeni mesaj gelir: ekran kaymaz ----
    await pa.evaluate(() => { const m = document.querySelector("#msgs"); m.scrollTop = 2000 });
    await pa.waitForTimeout(500);
    const once5 = await pa.evaluate(() => { const m = document.querySelector("#msgs"); const e = [...m.querySelectorAll(".m[data-mid]")].find(x => x.getBoundingClientRect().top > m.getBoundingClientRect().top + 50); return { id: e.dataset.mid, y: e.getBoundingClientRect().top } });
    await yaz(`chats/${CID}/messages/okurken`, { uid: B.uid, t: `${cad} okurken geldi`, ts: new Date() });
    await bekle(pa, c => state.chats[openIdx].msgs.some(m => m.t === `${c} okurken geldi`), 8000, cad); await pa.waitForTimeout(600);
    const sonra5 = await pa.evaluate(id => document.querySelector(`#msgs .m[data-mid="${id}"]`).getBoundingClientRect().top, once5.id);
    kaydet(on + "Yukarıda okurken yeni mesaj gelince okunan yer kaymıyor", Math.abs(sonra5 - once5.y) <= 2, Math.round(sonra5 - once5.y) + " px");
    // ---- 6) kapat-aç: yine son 50 ile hızlı açılır ----
    await pa.evaluate(() => closeChat()); await pa.waitForTimeout(400);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    const sure2 = await pa.evaluate(async u => { const i = state.chats.findIndex(c => c.u === u); const t0 = performance.now(); openChat(i);
      await new Promise(r => { const k = () => { if ([...document.querySelectorAll("#msgs .m")].some(m => m.textContent.includes("okurken geldi"))) r(); else requestAnimationFrame(k) }; k() }); return Math.round(performance.now() - t0) }, B.uid);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
    kaydet(on + "İkinci açılış (cihazdaki kopyadan) 1 sn içinde", sure2 < 1000, sure2 + " ms");
    await pa.waitForTimeout(1200);
    kaydet(on + "İkinci açılışta yine en fazla 60 mesaj çiziliyor", (await pa.evaluate(() => document.querySelectorAll("#msgs .m").length)) <= 60);
    // ---- 7) mesaj gönderme hâlâ çalışıyor ----
    await pa.fill("#mIn", `${cad} son mesaj`); await pa.evaluate(() => document.querySelector("#mIn").dispatchEvent(new Event("input", { bubbles: true }))); await pa.click("#mGo");
    let s7 = false; for (let i = 0; i < 30 && !s7; i++) { const l = await fetch(`${FS}/v1/projects/${P}/databases/(default)/documents/chats/${CID}:runQuery`, { method: "POST", headers: OWNER, body: JSON.stringify({ structuredQuery: { from: [{ collectionId: "messages" }], where: { fieldFilter: { field: { fieldPath: "t" }, op: "EQUAL", value: { stringValue: `${cad} son mesaj` } } } } }) }).then(r => r.json()); s7 = Array.isArray(l) && l.some(x => x.document); if (!s7) await pa.waitForTimeout(400) }
    kaydet(on + "Gönderilen mesaj sunucuya ulaştı", s7);
    kaydet(on + "Sayfada hata yok", !pa._hata.length, pa._hata.join(" | "));
    await foto(pa, cad + "-3-son");
  } catch (e) { kaydet(on + "Senaryo yarıda kesildi", false, String(e.message || e).replace(/\s+/g, " ").slice(0, 500)); await foto(pa, cad + "-HATA").catch(() => {}); }
  await a.ctx.close(); await b.ctx.close();
}
await browser.close();
const kotu = sonuc.filter(x => !x.ok);
console.log(`\n${sonuc.length - kotu.length}/${sonuc.length} kontrol geçti`);
if (kotu.length) console.log("TUTMAYANLAR:\n" + kotu.map(x => "- " + x.ad).join("\n"));
for (const e of EKRANLAR) await new Promise(r => process.stdout.write(e + "\n", r));
process.exit(kotu.length ? 1 : 0);
