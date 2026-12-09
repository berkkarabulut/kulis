// İlk mesaj (mesaj isteği) testi: aralarında hiç sohbet OLMAYAN iki bot. Ayşe, Mert'e "Özelden yaz" ile istek atar,
// Mert isteği görür, kabul eder, cevap yazar; cevap Ayşe'ye düşer. 3-7 Aralık'taki "yeni istekler gitmiyor" hatasını yakalar
// (bot-yazisma.mjs sohbeti hazır açtığı için o hatayı göremiyordu).
// Firebase emülatörlerinde (gerçeğiyle aynı güvenlik kuralları) ve sitenin derlenmiş kopyasında çalışır; canlı veriye dokunmaz.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,database --project kulis-1647d "node tests/site/ilk-mesaj.mjs"
import pw from "playwright";
import fs from "node:fs";
const { chromium, devices } = pw;
const SITE = process.env.SITE || "http://localhost:8765/";
const EKRAN = process.env.EKRAN_DIR || "ilk-mesaj-ekran";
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
const b64 = o => Buffer.from(JSON.stringify(o)).toString("base64url");
const anahtar = uid => { const t = Math.floor(Date.now() / 1000);
  return b64({ alg: "none", typ: "JWT" }) + "." + b64({ iss: "bot@kulis.test", sub: "bot@kulis.test", aud: "https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit", iat: t, exp: t + 3600, uid }) + "."; };

const BOTLAR = [
  { uid: "botIlkAyse0000000000000000011", n: "ilk_ayse", g: "Kadın", s: "yengec", c: "#FF8A65", cihaz: devices["Pixel 7"] },
  { uid: "botIlkMert0000000000000000012", n: "ilk_mert", g: "Erkek", s: "akrep", c: "#7CC4FF", cihaz: devices["iPhone 13"] }
];
const [A, B] = BOTLAR, simdi = () => new Date();
const YASAL = JSON.parse(fs.readFileSync(new URL("../../build/yasal-metinler.json", import.meta.url), "utf8")).surum;
for (const b of BOTLAR) {
  const r = await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${P}/accounts`, { method: "POST", headers: OWNER, body: JSON.stringify({ localId: b.uid, email: b.n + "@bot.kulis.test", emailVerified: true, displayName: b.n }) });
  if (!r.ok) throw new Error("hesap açılamadı: " + await r.text());
  await yaz("users/" + b.uid, { n: b.n, c: b.c, s: b.s, g: b.g, age: "25-29", bio: "Ben bir test botuyum.", createdAt: simdi(), lastSeen: simdi() });
  await yaz(`users/${b.uid}/private/info`, { ad: "Bot", soyad: b.n, email: b.n + "@bot.kulis.test", b: { d: 1, m: 7, y: 1998 }, provider: "google" });
  await yaz(`users/${b.uid}/private/onay_${YASAL}`, { surum: YASAL, ts: simdi(), yol: "kayit" });
  await yaz("nicks/" + b.n, { uid: b.uid });
  b.token = anahtar(b.uid);
}

const browser = await chromium.launch();
const sonuc = [];
const kaydet = (ad, ok, not = "") => { sonuc.push({ ad, ok, not }); console.log(`${ok ? "✅" : "❌"} ${ad}${not ? " — " + not : ""}`); };
const bekle = async (p, fn, ms, arg) => { const t0 = Date.now(); try { await p.waitForFunction(fn, arg, { timeout: ms, polling: 150 }); return Date.now() - t0 } catch (e) { return -1 } };
async function botAc(b) {
  const ctx = await browser.newContext({ ...b.cihaz, locale: "tr-TR", serviceWorkers: "block" });
  await ctx.addInitScript(() => { try { localStorage.setItem("kulis_cerez", "0") } catch (e) {} });
  const p = await ctx.newPage(); p._hata = []; p._log = [];
  p.on("pageerror", e => p._hata.push(String(e).slice(0, 200)));
  p.on("console", m => { p._log.push(m.type() + ": " + m.text().slice(0, 300)); if (m.type() === "error" && !/misafirAkis|ERR_|favicon|messaging|push|Failed to load resource/i.test(m.text())) p._hata.push("konsol: " + m.text().slice(0, 200)) });
  await p.goto(SITE + "?emu=1");
  await p.waitForFunction(() => window.KDB && window.__emuGiris, null, { timeout: 20000 });
  await p.evaluate(async t => { const c = await window.__emuGiris(t); await remoteAfterAuth(c.user, "google"); }, b.token);
  await p.waitForFunction(() => typeof state !== "undefined" && state.me && Array.isArray(state.chats), null, { timeout: 25000 });
  // gerçek kullanıcı gibi çerez bandını kapat (kapatılmazsa "İsteği gönder" düğmesinin üstüne biniyor)
  await p.waitForSelector("#ckNo", { timeout: 5000 }).then(() => p.click("#ckNo")).catch(() => {});
  return { ctx, p };
}
const ekran = (p, ad) => p.screenshot({ path: `${EKRAN}/${ad}.png` }).catch(() => {});

let a, b;
try {
  a = await botAc(A); b = await botAc(B);
  kaydet("İki bot da giriş yaptı (aralarında sohbet yok)", await a.p.evaluate(() => state.chats.length === 0) && await b.p.evaluate(() => state.chats.length === 0));

  // 1) Ayşe, Mert'in profilinden "Özelden yaz" penceresini açar ve isteği gönderir (butonun çağırdığı fonksiyonun aynısı)
  await a.p.evaluate(async uid => { const d = await KDB.getProfile(uid); putUser(uid, d); startDM(uid, ""); }, B.uid);
  await a.p.waitForSelector("#dmIn", { timeout: 8000 });
  await a.p.fill("#dmIn", "Selam, itirafını okudum, aynısını ben de yaşadım. Konuşalım mı?");
  await a.p.dispatchEvent("#dmIn", "input");
  await a.p.click("#dmGo");
  let s = await bekle(a.p, () => !document.querySelector("#dmIn") || /İstek gönderildi/.test(document.body.innerText), 10000);
  const uyari = await a.p.evaluate(() => (document.querySelector("#dmWarn") || {}).innerText || "");
  kaydet("Ayşe'nin isteği gönderildi", s >= 0 && !uyari, s >= 0 ? (uyari ? "uyarı: " + uyari : `${s} ms`) : "pencere kapanmadı: " + uyari);
  await ekran(a.p, "1-ayse-istek-gonderdi");

  // 2) İstek ve ilk mesaj sunucuda gerçekten duruyor mu (kural reddederse burada yakalanır)
  const cid = [A.uid, B.uid].sort().join("_");
  const doc = await fetch(`${FS}/v1/projects/${P}/databases/(default)/documents/chats/${cid}`, { headers: OWNER }).then(r => r.ok ? r.json() : null);
  const msgs = await fetch(`${FS}/v1/projects/${P}/databases/(default)/documents/chats/${cid}/messages`, { headers: OWNER }).then(r => r.ok ? r.json() : {});
  kaydet("Sohbet isteği sunucuya yazıldı (durum: bekliyor)", !!doc && doc.fields && doc.fields.status && doc.fields.status.stringValue === "wait");
  kaydet("İlk mesaj sunucuya yazıldı", !!(msgs.documents && msgs.documents.length === 1), "mesaj sayısı: " + ((msgs.documents || []).length));

  // 3) Mert, Mesajlar'da isteği görür ve kabul eder
  await b.p.evaluate(() => { state.tab = "mesajlar"; render(); });
  s = await bekle(b.p, () => !!document.querySelector('[data-rq$=":ok"]'), 10000);
  kaydet("Mert, mesaj isteğini Mesajlar'da görüyor", s >= 0, s >= 0 ? `${s} ms` : "istek görünmedi");
  await ekran(b.p, "2-mert-istegi-gordu");
  if (s >= 0) {
    await b.p.click('[data-rq$=":ok"]');
    s = await bekle(b.p, () => state.chats.some(c => c.status === "open"), 10000);
    kaydet("Mert isteği kabul etti, sohbet açıldı", s >= 0, s >= 0 ? `${s} ms` : "açılmadı");

    // 4) Mert sohbete girip cevap yazar
    await b.p.evaluate(() => { const i = state.chats.findIndex(c => c.status === "open"); render(); openChat(i); });
    await b.p.waitForSelector("#chat.open #mIn", { timeout: 10000 });
    s = await bekle(b.p, () => [...document.querySelectorAll("#msgs .m, #msgs > div")].some(e => /aynısını ben de yaşadım/.test(e.textContent)), 8000);
    kaydet("Ayşe'nin ilk mesajı Mert'in sohbetinde görünüyor", s >= 0);
    await b.p.fill("#mIn", "Aleyküm selam, olur konuşalım");
    await b.p.dispatchEvent("#mIn", "input");
    await b.p.keyboard.press("Enter");
    await ekran(b.p, "3-mert-cevap-yazdi");

    // 5) cevap Ayşe'ye ulaşır, Ayşe de yazabilir
    s = await bekle(a.p, () => state.chats.some(c => c.status === "open"), 10000);
    kaydet("Ayşe'de sohbet açık görünüyor", s >= 0);
    await a.p.evaluate(() => { const i = state.chats.findIndex(c => c.status === "open"); state.tab = "mesajlar"; render(); openChat(i); });
    s = await bekle(a.p, () => [...document.querySelectorAll("#msgs .m, #msgs > div")].some(e => /olur konuşalım/.test(e.textContent)), 10000);
    kaydet("Mert'in cevabı Ayşe'ye ulaştı", s >= 0, s >= 0 ? `${s} ms` : "gelmedi");
    await a.p.fill("#mIn", "Süper, yazıyorum o zaman");
    await a.p.dispatchEvent("#mIn", "input");
    await a.p.keyboard.press("Enter");
    s = await bekle(b.p, () => [...document.querySelectorAll("#msgs .m, #msgs > div")].some(e => /yazıyorum o zaman/.test(e.textContent)), 10000);
    kaydet("Kabulden sonra Ayşe'nin ikinci mesajı Mert'e ulaştı", s >= 0, s >= 0 ? `${s} ms` : "gelmedi");
    await ekran(a.p, "4-ayse-sohbet");
  }
  kaydet("Ayşe'nin sayfasında hata yok", !a.p._hata.length, a.p._hata.join(" | "));
  kaydet("Mert'in sayfasında hata yok", !b.p._hata.length, b.p._hata.join(" | "));
} catch (e) {
  kaydet("Test beklenmedik şekilde durdu", false, String(e && e.stack || e).slice(0, 800));
  for (const x of [a, b]) if (x) console.log("KONSOL\n" + x.p._log.slice(-30).join("\n"));
}
await browser.close();
const kotu = sonuc.filter(x => !x.ok);
console.log(`\n${sonuc.length - kotu.length}/${sonuc.length} ilk mesaj kontrolü geçti`);
process.exit(kotu.length ? 1 : 0);
