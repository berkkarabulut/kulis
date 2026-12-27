// Aynı hesap iki cihazda (22 Aralık 2026): "itirafı beğeniyorum, başka cihazdan girince gözükmeyebiliyor".
// Firebase emülatöründe, gerçek güvenlik kurallarıyla: telefon ve bilgisayar aynı hesapla açık, birinde yapılan öbüründe görünmeli.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,database --project kulis-1647d "node tests/site/senkron-iki.mjs"
import pw from "playwright";
import fs from "node:fs";
const { chromium, devices } = pw;
const SITE = process.env.SITE || "http://localhost:8765/";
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

const A = { uid: "skAyse00000000000000000000001", n: "sk_ayse", g: "Kadın", s: "yengec", c: "#FF8A65" };
const B = { uid: "skMert00000000000000000000002", n: "sk_mert", g: "Erkek", s: "akrep", c: "#7CC4FF" };
const C = { uid: "skCan000000000000000000000003", n: "sk_can", g: "Erkek", s: "koc", c: "#9CCC65" };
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

for (let i = 0; i < 30; i++) await yaz("posts/skp" + String(i).padStart(2, "0"), { uid: i % 2 ? B.uid : C.uid, t: `test itirafı ${i} burada yazıyor`, cat: "ask", r: { bende: 2, saril: 1, yok: 0 }, cm: 0, ts: once(i * 7 + 1), a: { n: i % 2 ? B.n : C.n, c: "#7CC4FF", s: "koc", g: "Erkek", age: "25-29" } });
await yaz("posts/skben", { uid: A.uid, t: "kendi itirafım, itiraf kapısı açık olsun", cat: "ask", r: { bende: 0, saril: 0, yok: 0 }, cm: 0, ts: once(3000) });
await yaz("posts/skp03/comments/y1", { uid: B.uid, t: "ilk yorum burada", ts: once(5), a: { n: B.n, c: "#7CC4FF", s: "koc", g: "Erkek", age: "25-29" } });
await yaz(`posts/skp05/alkis/${A.uid}`, { n: 2, ts: simdi() }); await yaz("posts/skp05", { uid: B.uid, t: "test itirafı 5 alkışlı", cat: "ask", r: { bende: 0, saril: 0, yok: 0 }, cm: 0, al: 2, ts: once(36) });
await yaz("chats/" + CID, { members: [A.uid, B.uid].sort(), reqBy: A.uid, status: "open", match: false, from: null, last: "selam", lastBy: B.uid, lastAt: once(1), n: 1 });
await yaz(`users/${A.uid}/notifs/dm_${CID}`, { type: "dm", from: B.uid, text: "sana mesaj gönderdi", go: { chat: B.uid }, ts: once(1), read: false, n: 1 });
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

const tel = (await ac(A, devices["iPhone 13"], "koyu")).p, pc = (await ac(A, { viewport: { width: 1280, height: 800 } }, "acik")).p;
for (const p of [tel, pc]) { await p.evaluate(() => { closeSheet(); document.querySelectorAll(".ynk,.cf-scrim,.gip,.ipb").forEach(x => x.remove()); state.tab = "akis"; state.sort = "yeni"; render() }); await p.waitForTimeout(500) }
const bas = (p, id, k) => p.evaluate(([id, k]) => document.querySelector(`#view [data-react="${id}:${k}"]`).click(), [id, k]);
const basili = (p, id, k, v, ms = 15000) => bekle(p, ([id, k, v]) => { const b = document.querySelector(`#view [data-react="${id}:${k}"]`); return !!b && (b.getAttribute("aria-pressed") === "true") === v }, ms, [id, k, v]);
const sunucu = async id => { const x = await oku(`posts/${id}/reactions/${A.uid}`); return x && x.k ? x.k.stringValue : null };
const say = async (id, k) => { const x = await oku("posts/" + id); return +(x.r.mapValue.fields[k] || { integerValue: 0 }).integerValue };
const K = await pc.evaluate(() => document.querySelector('#view [data-react$=":begen"]') ? "begen" : "bende");
await bas(tel, "skp01", K); kaydet("Telefonda beğendim: telefonda basılı", await basili(tel, "skp01", K, true)); kaydet("Telefonda beğendim: açık duran bilgisayarda da görünüyor", await basili(pc, "skp01", K, true)); kaydet("Sunucuda kayıtlı", await sunucu("skp01") === K);
await bas(pc, "skp01", K); kaydet("Bilgisayarda geri aldım: telefonda da kalktı", await basili(tel, "skp01", K, false)); kaydet("Sunucudan silindi, sayı doğru", await sunucu("skp01") === null && await say("skp01", K) === (K === "bende" ? 2 : 0));
// Geri alma, telefondaki tepkinin hemen ardına her anda denk gelebilir (24 Aralık 2026: 2-4 sn arasına denk gelince telefonda basılı kalıyordu)
{ const kalan = [], AR = [600, 1500, 2300, 2700, 3100, 3500, 3900, 4600];
  for (const [i, ms] of AR.entries()) { const id = "skp" + String(i + 8).padStart(2, "0"); await tel.evaluate(([id, k]) => { tepkiSec(id, k); render() }, [id, K]);
    await bekle(tel, ([id]) => TEPKI_YAZ[id] && !TEPKI_YAZ[id].is && TEPKI_YAZ[id].bitti, 10000, [id]); const t0 = await tel.evaluate(id => TEPKI_YAZ[id].bitti, id);
    // o sırada akışta başka biri başka itirafa tepki veriyor: sorma saati öne çekiliyordu, hatanın çıkması için gereken buydu
    await fetch(`${FS}/v1/projects/${P}/databases/(default)/documents:commit`, { method: "POST", headers: OWNER, body: JSON.stringify({ writes: [{ transform: { document: `projects/${P}/databases/(default)/documents/posts/skp20`, fieldTransforms: [{ fieldPath: "r.saril", increment: { integerValue: "1" } }] } }] }) });
    await new Promise(r => setTimeout(r, Math.max(0, t0 + ms - Date.now())));
    await fetch(`${FS}/v1/projects/${P}/databases/(default)/documents:commit`, { method: "POST", headers: OWNER, body: JSON.stringify({ writes: [{ delete: `projects/${P}/databases/(default)/documents/posts/${id}/reactions/${A.uid}` }, { transform: { document: `projects/${P}/databases/(default)/documents/posts/${id}`, fieldTransforms: [{ fieldPath: "r." + K, increment: { integerValue: "-1" } }] } }] }) });
    if (!await bekle(tel, id => !state.react[id], 12000, id)) kalan.push(ms) }
  kaydet("Tepkimin hemen ardından öbür cihazdan geri alınca (0,6–4,6 sn, 8 ayrı an) telefonda da kalktı", !kalan.length, kalan.length ? "basılı kalan anlar: " + kalan.join(", ") + " ms" : ""); }
// iki cihaz aynı anda basıyor
await Promise.all([bas(tel, "skp02", K), bas(pc, "skp02", "bende" === K ? "saril" : "bende")]); await tel.waitForTimeout(9000);
{ const s = await sunucu("skp02"), oku2 = p => p.evaluate(() => state.react.skp02 || null), a = await oku2(tel), b = await oku2(pc); kaydet("İki cihazdan aynı anda farklı tepki: ikisi de sunucuyla aynı", a === s && b === s, `sunucu ${s}, telefon ${a}, bilgisayar ${b}`); }
for (let i = 0; i < 5; i++) await bas(tel, "skp04", K); await tel.waitForTimeout(5000);
kaydet("Hızlı hızlı 5 kez basınca telefon, sunucu ve bilgisayar aynı", await sunucu("skp04") === K && await basili(tel, "skp04", K, true, 3000) && await basili(pc, "skp04", K, true));
kaydet("Alkışladığım itiraf iki cihazda da işaretli", (await Promise.all([tel, pc].map(p => bekle(p, () => { const b = document.querySelector('#view [data-alkis="skp05"]'); return b && b.getAttribute("aria-pressed") === "true" }, 15000)))).every(Boolean));
// gizleme, zil, hikâye, profil
await tel.evaluate(() => { icerikGizle("p:skp06"); render() }); kaydet("Telefonda gizlediğim itiraf bilgisayarda da gizlendi", await bekle(pc, () => state.hidden.has("p:skp06") && !document.querySelector('#view [data-more="skp06"]'), 15000));
{ const z = p => p.evaluate(() => !document.querySelector("#bellPip").hidden), o1 = await z(pc); await tel.evaluate(() => { showNotifs(); closeSheet() }); const o2 = await bekle(pc, () => document.querySelector("#bellPip").hidden, 15000); kaydet("Telefonda zili açınca bilgisayardaki sayı söndü", o1 && o2, `${o1}/${o2}`); }
await tel.evaluate(() => hkGorYaz("nasil_profil2")); kaydet("Telefonda izlediğim hikâye bilgisayarda da izlenmiş", await bekle(pc, () => hkGorOku().has("nasil_profil2"), 15000));
await tel.evaluate(() => { state.me.bio = "telefondan yazdım"; save(); render() }); kaydet("Telefonda değişen profil yazısı bilgisayarda da değişti", await bekle(pc, () => state.me.bio === "telefondan yazdım", 15000));
await tel.evaluate(() => openChat(0)); await tel.waitForTimeout(1500); kaydet("Telefonda okuduğum sohbet bilgisayarda okunmuş", await bekle(pc, () => !sohbetOkunmamis(state.chats[0]) || document.querySelector("#pip").hidden, 15000)); await tel.evaluate(() => closeChat());
// yorum oyu: telefonda oy, bilgisayarda yorumları açınca görünür
await tel.evaluate(() => showPost("skp03")); await bekle(tel, () => document.querySelector("#cmListe [data-oy]"), 8000); await tel.evaluate(() => document.querySelector('#cmListe [data-oy$=":up"]').click()); await tel.waitForTimeout(1500);
await pc.evaluate(() => showPost("skp03")); kaydet("Telefonda verdiğim yorum oyu bilgisayarda işaretli", await bekle(pc, () => { const b = document.querySelector('#cmListe [data-oy$=":up"]'); return b && b.getAttribute("aria-pressed") === "true" }, 10000));
await tel.evaluate(() => closeSheet()); await pc.evaluate(() => closeSheet());
// uygulama yeniden açılınca hepsi duruyor
{ const y = (await ac(A, { viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true }, "acik")).p; await y.evaluate(() => { closeSheet(); state.sort = "yeni"; render() }); kaydet("Üçüncü cihazdan ilk kez girince beğenim görünüyor", await basili(y, "skp04", K, true)); kaydet("Üçüncü cihazda gizlediğim itiraf gizli", await bekle(y, () => state.hidden.has("p:skp06"), 8000)); kaydet("Üçüncü cihazda hata yok", !y._hata.length, y._hata.join(" | ")); }
kaydet("Telefonda ve bilgisayarda hata yok", !tel._hata.length && !pc._hata.length, [...tel._hata, ...pc._hata].join(" | "));
await browser.close();
const kotu = sonuc.filter(x => !x.ok);
console.log(`\n${sonuc.length - kotu.length}/${sonuc.length} kontrol geçti`);
process.exit(kotu.length ? 1 : 0);
