// Mesaj istekleri uçtan uca testi (Aralık 2026): Mesajlar sekmesindeki "Mesaj istekleri" tuşu, istek listesi, isteği okuma
// (karşı tarafa "görüldü" GİTMEMELİ), Reddet (iki dokunuş) ve Kabul et, istek bildirimine dokununca doğrudan isteğin açılması. Firebase emülatörlerinde (gerçeğiyle aynı güvenlik kuralları) ve
// sitenin derlenmiş kopyasında çalışır; canlı veriye dokunmaz. Her ekranın telefon (360, 390) ve bilgisayar görüntüsünü EKRAN_DIR'e kaydeder.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,database --project kulis-1647d "node tests/site/mesaj-istekleri.mjs"
import pw from "playwright";
import fs from "node:fs";
const { chromium, devices } = pw;
const SITE = process.env.SITE || "http://localhost:8765/";
const EKRAN = process.env.EKRAN_DIR || "istek-ekran";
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

const A = { uid: "botAyse000000000000000000001", n: "bot_ayse", g: "Kadın", s: "yengec", c: "#FF8A65" };
const B = { uid: "botMert000000000000000000002", n: "bot_mert", g: "Erkek", s: "akrep", c: "#7CC4FF" };
const C = { uid: "botCan0000000000000000000003", n: "bot_can", g: "Erkek", s: "koc", c: "#9CCC65" };
const D = { uid: "botDeniz00000000000000000004", n: "bot_deniz", g: "Erkek", s: "balik", c: "#B98CFF" };
const E = { uid: "botEmre000000000000000000005", n: "bot_emre", g: "Erkek", s: "aslan", c: "#FFD54F" };
const cid = (x, y) => [x.uid, y.uid].sort().join("_");
const simdi = () => new Date(), once = dk => new Date(Date.now() - dk * 60e3);
const YASAL = JSON.parse(fs.readFileSync(new URL("../../build/yasal-metinler.json", import.meta.url), "utf8")).surum;
for (const b of [A, B, C, D, E]) {
  const r = await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${P}/accounts`, { method: "POST", headers: OWNER, body: JSON.stringify({ localId: b.uid, email: b.n + "@bot.kulis.test", emailVerified: true, displayName: b.n }) });
  if (!r.ok) throw new Error("hesap açılamadı: " + await r.text());
  await yaz("users/" + b.uid, { n: b.n, c: b.c, s: b.s, g: b.g, age: "25-29", bio: "Ben bir test botuyum.", createdAt: simdi(), lastSeen: simdi() });
  await yaz(`users/${b.uid}/private/info`, { ad: "Bot", soyad: b.n, email: b.n + "@bot.kulis.test", b: { d: 1, m: 7, y: 1998 }, provider: "google" });
  await yaz(`users/${b.uid}/private/onay_${YASAL}`, { surum: YASAL, ts: simdi(), yol: "kayit" });
  await yaz(`users/${b.uid}/anon/onceki`, { ts: once(9999) });// itirafı var: yoksa Mesajlar kilitli (h14-mesaj-kilidi.js)
  await yaz("nicks/" + b.n, { uid: b.uid });
}
// Ayşe'nin açık bir sohbeti (Mert) var; Can, Deniz ve Emre ona istek gönderdi
await yaz("chats/" + cid(A, B), { members: [A.uid, B.uid].sort(), reqBy: A.uid, status: "open", match: false, from: null, last: "selam", lastBy: B.uid, lastAt: once(3), n: 1 });
await yaz(`chats/${cid(A, B)}/messages/b1`, { uid: B.uid, t: "selam", ts: once(3) });
async function istekKur() {
  const l = [[C, "İtirafını okudum, çok tanıdık geldi. Biraz konuşmak ister misin?", "Annemin aradığını görünce telefonu sessize alıyorum.", 12],
             [D, "Selam, burçlarımız uyumlu çıktı 🙂", null, 60 * 26], [E, "Merhaba, profilindeki yazı çok hoşuma gitti.", null, 60 * 24 * 4]];
  for (const [k, t, from, dk] of l) {
    await yaz("chats/" + cid(A, k), { members: [A.uid, k.uid].sort(), reqBy: k.uid, status: "wait", match: false, from, last: t, lastBy: k.uid, lastAt: once(dk), n: 1 });
    await yaz(`chats/${cid(A, k)}/messages/i1`, { uid: k.uid, t, ts: once(dk) });
  }
}
console.log("Hazırlık tamam");
const browser = await chromium.launch();
const sonuc = [];
const kaydet = (ad, ok, not = "") => { sonuc.push({ ad, ok }); console.log(`${ok ? "✅" : "❌"} ${ad}${not ? " — " + not : ""}`); };
async function ac(b, cihaz) {
  const ctx = await browser.newContext({ ...cihaz, locale: "tr-TR", serviceWorkers: "block" });
  await ctx.addInitScript(() => { try { localStorage.setItem("kulis_cerez", "0"); localStorage.setItem("arcana_consent", "no"); localStorage.setItem("kulis_aps_tanit", "1") /* App Store tanıtım penceresi testin ortasında ekranı örtmesin (2 Ocak 2027) */ } catch (e) {} });
  const p = await ctx.newPage(); p._hata = [];
  p.on("pageerror", e => p._hata.push(String(e).slice(0, 240)));
  await p.goto(SITE + "?emu=1");
  await p.waitForFunction(() => window.KDB && window.__emuGiris, null, { timeout: 20000 });
  await p.evaluate(async t => { const c = await window.__emuGiris(t); await remoteAfterAuth(c.user, "google"); }, anahtar(b.uid));
  await p.waitForFunction(() => typeof state !== "undefined" && state.me && state.chats && state.chats.length > 0, null, { timeout: 25000 });
  await p.evaluate(() => { const c = document.querySelector("#ckb"); c && c.remove() });
  await p.waitForSelector("#ckNo", { timeout: 3000 }).then(() => p.click("#ckNo")).catch(() => {});
  await p.waitForTimeout(1200);
  return { ctx, p };
}
const bekle = async (p, fn, ms = 8000, arg) => { try { await p.waitForFunction(fn, arg, { timeout: ms, polling: 120 }); return true } catch (e) { return false } };
const tasma = p => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
const sohbetAc = (p, uid) => p.evaluate(u => { closeSheet(); state.tab = "mesajlar"; render(); const i = state.chats.findIndex(c => c.u === u); openChat(i) }, uid);
const foto = async (p, ad) => { await p.waitForTimeout(350); await p.screenshot({ path: `${EKRAN}/${ad}.png` });
  // EKRAN_LOG=1: görüntüyü test günlüğüne de yaz (yapay zekâ kontrolü için; dosya indirilemeyen ortamlarda)
  if (process.env.EKRAN_LOG) { const b = await p.screenshot({ type: "jpeg", quality: 55, scale: "css" }); console.log(`EKRAN ${ad} ${b.toString("base64")}`); } };
const CIHAZLAR = [["iphone", devices["iPhone 13"]], ["dar360", { viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }], ["bilgisayar", { viewport: { width: 1280, height: 800 } }]];


const sayGor = p => p.evaluate(() => { const b = document.querySelector("#istekRow .istek-say"); return b ? b.textContent : "" });
let ilkTur = true;
for (const [cad, cihaz] of CIHAZLAR) {
  await istekKur();
  const { ctx, p } = await ac(A, cihaz), on = `[${cad}] `;
  await p.evaluate(() => { closeSheet(); state.tab = "mesajlar"; render(); scrollTo(0, 0) });
  let ok = await bekle(p, () => state.requests.length === 3 && !!document.querySelector("#istekRow"), 10000);
  kaydet(on + "Mesajlar sekmesinde 'Mesaj istekleri' tuşu var, 3 istek sayılıyor", ok && (await sayGor(p)) === "3", await sayGor(p));
  kaydet(on + "Eski satır içi istek listesi yok", await p.evaluate(() => !document.querySelector("#view .req") && !document.querySelector("#view [data-rq]")));
  { const t = await tasma(p); kaydet(on + "Sayfa yana taşmıyor (Mesajlar)", t <= 2, t + "px"); }
  await foto(p, cad + "-1-mesajlar");
  await p.click("#istekRow");
  ok = await bekle(p, () => document.querySelectorAll("#sheet [data-istek]").length === 3, 5000);
  kaydet(on + "Tuşa dokununca 3 istek listeleniyor", ok);
  const sira = await p.evaluate(() => [...document.querySelectorAll("#sheet [data-istek] .t b")].map(x => x.textContent.split(" ")[0]));
  kaydet(on + "İstekler en yeniden eskiye sıralı", sira.join() === "bot_can,bot_deniz,bot_emre", sira.join());
  await foto(p, cad + "-2-istek-listesi");
  // Can'ın isteğini aç: okundu yazılmamalı
  await p.click(`#sheet [data-istek="${cid(A, C)}"]`);
  ok = await bekle(p, () => [...document.querySelectorAll("#istekMsgs .m")].some(x => /çok tanıdık geldi/.test(x.textContent)) && !!document.querySelector("#istekKabul") && !!document.querySelector("#istekRed"), 8000);
  kaydet(on + "İsteğe dokununca mesajın tamamı, Kabul et ve Reddet görünüyor", ok);
  kaydet(on + "İstekte itiraf alıntısı görünüyor", await p.evaluate(() => /sessize alıyorum/.test((document.querySelector(".istek-origin") || {}).textContent || "")));
  kaydet(on + "İstek ekranında mesaj saati var", await p.evaluate(() => /^\d\d:\d\d$/.test(((document.querySelector("#istekMsgs .m .m-st") || {}).textContent || "").trim())));
  { const t = await tasma(p); kaydet(on + "Sayfa yana taşmıyor (istek)", t <= 2, t + "px"); }
  await foto(p, cad + "-3-istek-acik");
  await p.waitForTimeout(1500);
  const sc = await oku("chats/" + cid(A, C));
  const seenA = sc && sc.seen && sc.seen.mapValue && sc.seen.mapValue.fields && sc.seen.mapValue.fields[A.uid];
  kaydet(on + "İsteği okumak karşı tarafa 'görüldü' yazmıyor (veritabanı)", !!sc && !seenA, JSON.stringify(sc && sc.seen || null));
  kaydet(on + "İsteği okumak yerel 'görüldü' kaydı da tutmuyor", await p.evaluate(c => !(JSON.parse(localStorage.getItem("kulis_seen") || "{}")[c]), cid(A, C)));
  kaydet(on + "İstek hâlâ bekliyor (okumak kabul etmiyor)", (sc && sc.status && sc.status.stringValue) === "wait");
  // geri dön
  await p.click("#istekGeri");
  kaydet(on + "Geri tuşu listeye dönüyor", await bekle(p, () => document.querySelectorAll("#sheet [data-istek]").length === 3, 4000));
  // Reddet: tek dokunuşta siler
  await p.click(`#sheet [data-istek="${cid(A, C)}"]`); await p.waitForSelector("#istekRed");
  await foto(p, cad + "-4-reddet-once");
  await p.click("#istekRed");
  let silindi = false; for (let i = 0; i < 30 && !silindi; i++) { silindi = !(await oku("chats/" + cid(A, C))); if (!silindi) await p.waitForTimeout(250); }
  kaydet(on + "Reddet tek dokunuşta isteği siliyor (veritabanı)", silindi);
  ok = await bekle(p, () => state.requests.length === 2 && document.querySelectorAll("#sheet [data-istek]").length === 2, 8000);
  kaydet(on + "Reddettikten sonra liste 2 isteğe iniyor", ok);
  // Kabul et: Deniz
  await p.click(`#sheet [data-istek="${cid(A, D)}"]`); await p.waitForSelector("#istekKabul");
  await p.click("#istekKabul");
  let acik = false; for (let i = 0; i < 30 && !acik; i++) { const d = await oku("chats/" + cid(A, D)); acik = d && d.status && d.status.stringValue === "open"; if (!acik) await p.waitForTimeout(250); }
  kaydet(on + "Kabul et sohbeti açıyor (veritabanı)", acik);
  ok = await bekle(p, u => document.querySelector("#chat.open") && state.chats[openIdx] && state.chats[openIdx].u === u, 8000, D.uid);
  kaydet(on + "Kabul edince doğrudan o sohbete giriliyor", ok);
  await foto(p, cad + "-5-kabul-sonrasi-sohbet");
  await p.evaluate(() => { closeChat(); state.tab = "mesajlar"; render() });
  ok = await bekle(p, () => state.requests.length === 1, 6000);
  kaydet(on + "Tuştaki sayı 1'e iniyor", ok && (await sayGor(p)) === "1", await sayGor(p));
  // istek bildirimine dokununca: doğrudan Emre'nin isteği açılsın
  await p.evaluate(u => bildirimeGit({ id: "x", type: "req", u, text: "sana mesaj isteği gönderdi", go: { tab: "mesajlar" }, read: true }), E.uid);
  ok = await bekle(p, () => [...document.querySelectorAll("#istekMsgs .m")].some(x => /profilindeki yazı/.test(x.textContent)), 6000);
  kaydet(on + "İstek bildirimine dokununca o istek doğrudan açılıyor", ok);
  await p.evaluate(() => closeSheet());
  if (ilkTur) {
    // boş durum: kalan isteği de reddet
    await p.click("#istekRow"); await p.waitForSelector(`#sheet [data-istek="${cid(A, E)}"]`);
    await p.click(`#sheet [data-istek="${cid(A, E)}"]`); await p.waitForSelector("#istekRed");
    await p.click("#istekRed");
    ok = await bekle(p, () => state.requests.length === 0 && !document.querySelector("#scrim.open"), 8000);
    kaydet(on + "Son istek reddedilince pencere kapanıyor", ok, ok ? "" : await p.evaluate(() => state.requests.length + " istek, açık pencere: " + ((document.querySelector("#scrim.open #sheet") || {}).textContent || "yok").replace(/\s+/g, " ").slice(0, 160)));
    kaydet(on + "İstek yokken tuş 'Bekleyen istek yok' diyor", await p.evaluate(() => /Bekleyen istek yok/.test(document.querySelector("#istekRow").textContent)));
    await p.click("#istekRow");
    kaydet(on + "Boş listede bilgi yazısı çıkıyor", await bekle(p, () => !!document.querySelector("#sheet .istek-bos"), 4000));
    await foto(p, cad + "-6-bos");
    await p.evaluate(() => closeSheet());
    ilkTur = false;
  }
  kaydet(on + "Sayfada hata yok", !p._hata.length, p._hata.join(" | "));
  await ctx.close();
  // sonraki cihaz için temizle: kabul edilen sohbeti sil
  await fetch(`${FS}/v1/projects/${P}/databases/(default)/documents/chats/${cid(A, D)}`, { method: "DELETE", headers: OWNER });
}
// isteği gönderen taraf: Can isteğini bekliyor görmeli, sohbeti açınca 'istek bekliyor' yazmalı (eski davranış bozulmadı)
await istekKur();
{ const { ctx, p } = await ac(C, devices["iPhone 13"]);
  await p.evaluate(() => { state.tab = "mesajlar"; render() });
  const ok = await bekle(p, u => state.chats.some(c => c.u === u && c.status === "wait") && state.requests.length === 0, 8000, A.uid);
  kaydet("[gönderen] İsteği gönderen tarafta sohbet 'bekliyor' olarak duruyor, kendi isteği istek listesine düşmüyor", ok);
  kaydet("[gönderen] Sayfada hata yok", !p._hata.length, p._hata.join(" | "));
  await ctx.close(); }
await browser.close();
const kotu = sonuc.filter(x => !x.ok);
console.log(`\n${sonuc.length - kotu.length}/${sonuc.length} kontrol geçti`);
process.exit(kotu.length ? 1 : 0);
