// Eşleş'te yaş aralığı (17 Aralık 2026): iki yönlü yaş kontrolü, anonim itiraflar, seni beğenenler, sunucu kilitleri. Emülatörde, canlıya dokunmaz.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,database,functions --project kulis-1647d "node tests/site/esles-yas.mjs"
import pw from "playwright";
const { chromium, devices } = pw;
const SITE = process.env.SITE || "http://localhost:8765/";
const P = "kulis-1647d", AUTH = "http://127.0.0.1:9099", FS = "http://127.0.0.1:8080";
const OWNER = { Authorization: "Bearer owner", "Content-Type": "application/json" };
const val = v => v === null ? { nullValue: null } : v instanceof Date ? { timestampValue: v.toISOString() } : typeof v === "boolean" ? { booleanValue: v }
  : typeof v === "number" ? (Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v }) : typeof v === "string" ? { stringValue: v }
  : Array.isArray(v) ? { arrayValue: { values: v.map(val) } } : { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, val(x)])) } };
const DOC = yol => `${FS}/v1/projects/${P}/databases/(default)/documents/${yol}`;
async function yaz(yol, veri) { const r = await fetch(DOC(yol), { method: "PATCH", headers: OWNER, body: JSON.stringify({ fields: val(veri).mapValue.fields }) }); if (!r.ok) throw new Error(yol + ": " + await r.text()); }
const oku = async yol => { const r = await fetch(DOC(yol), { headers: OWNER }); return r.ok ? (await r.json()).fields : null; };
const b64 = o => Buffer.from(JSON.stringify(o)).toString("base64url");
const anahtar = uid => { const t = Math.floor(Date.now() / 1000);
  return b64({ alg: "none", typ: "JWT" }) + "." + b64({ iss: "bot@kulis.test", sub: "bot@kulis.test", aud: "https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit", iat: t, exp: t + 3600, uid }) + "."; };


const yil = new Date().getFullYear();
// B erkek 28 yaşında (Eşleş'i kullanan). Kadınlar: A 27, C 41, D 22. C'nin bir de anonim itirafı var.
const B = { uid: "yasErkek0000000000000000000b", n: "yas_mert", g: "Erkek", b: { d: 1, m: 1, y: yil - 28 } };
const A = { uid: "yasKadinA000000000000000000a", n: "yas_ayse", g: "Kadın", b: { d: 1, m: 1, y: yil - 27 } };
const C = { uid: "yasKadinC000000000000000000c", n: "yas_cigdem", g: "Kadın", b: { d: 1, m: 1, y: yil - 41 } };
const D = { uid: "yasKadinD000000000000000000d", n: "yas_deniz", g: "Kadın", b: { d: 1, m: 1, y: yil - 22 } };
const simdi = () => new Date();
const YASAL = JSON.parse((await import("node:fs")).readFileSync(new URL("../../build/yasal-metinler.json", import.meta.url), "utf8")).surum;
for (const b of [A, B, C, D]) {
  const r = await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${P}/accounts`, { method: "POST", headers: OWNER, body: JSON.stringify({ localId: b.uid, email: b.n + "@bot.kulis.test", emailVerified: true }) });
  if (!r.ok) throw new Error("hesap: " + await r.text());
  await yaz("users/" + b.uid, { n: b.n, c: "#FF8A65", s: "yengec", g: b.g, age: "", bio: "", createdAt: simdi(), lastSeen: simdi() });
  await yaz(`users/${b.uid}/private/info`, { ad: "Bot", soyad: b.n, email: b.n + "@bot.kulis.test", b: b.b, provider: "google" });
  await yaz(`users/${b.uid}/private/onay_${YASAL}`, { surum: YASAL, ts: simdi(), yol: "kayit" });
  await yaz(`users/${b.uid}/anon/onceki`, { ts: new Date(1) });// itirafı var: yoksa Mesajlar kilitli (h14-mesaj-kilidi.js)
  await yaz("nicks/" + b.n, { uid: b.uid });
}
await yaz(`users/${B.uid}/meta/rl`, { postAt: new Date(Date.now() - 864e5) });
const PA = "yasTestItirafA001", PC = "yasTestItirafC001", PD = "yasTestItirafD001", PX = "yasTestAnonimC001";
await yaz("posts/" + PA, { uid: A.uid, t: "A'nın deneme itirafı: kahveyi şekersiz içiyormuş gibi yapıyorum.", cat: "ask", r: { bende: 0, saril: 0, yok: 0 }, cm: 0, ts: new Date(Date.now() - 60e3) });
await yaz("posts/" + PC, { uid: C.uid, t: "C'nin deneme itirafı: bütün gece eski mesajları okudum.", cat: "ask", r: { bende: 0, saril: 0, yok: 0 }, cm: 0, ts: new Date(Date.now() - 90e3) });
await yaz("posts/" + PD, { uid: D.uid, t: "D'nin deneme itirafı: sınavdan önce hep burcuma bakarım.", cat: "ask", r: { bende: 0, saril: 0, yok: 0 }, cm: 0, ts: new Date(Date.now() - 100e3) });
await yaz("posts/" + PX, { anon: true, a: { g: "Kadın" }, t: "C'nin anonim deneme itirafı: kimse bilmiyor ama şarkı yazıyorum.", cat: "ask", r: { bende: 0, saril: 0, yok: 0 }, cm: 0, ts: new Date(Date.now() - 120e3) });
await yaz("anonOwners/" + PX, { uid: C.uid });
const ayar = (u, mn, mx) => yaz(`users/${u}/settings/main`, { yasMin: mn, yasMax: mx });

const sonuc = [];
const kaydet = (ad, ok, not = "") => { sonuc.push(ok); console.log(`${ok ? "✅" : "❌"} ${ad}${not && !ok ? " — " + not : ""}`); };
// sunucu fonksiyonu doğrudan
const tok = async uid => { const r = await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=x`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: anahtar(uid), returnSecureToken: true }) }); return (await r.json()).idToken; };
const fn = async (ad, uid, data) => { const h = { "Content-Type": "application/json" }; if (uid) h.Authorization = "Bearer " + await tok(uid); const r = await fetch(`http://127.0.0.1:5001/${P}/europe-west1/${ad}`, { method: "POST", headers: h, body: JSON.stringify({ data }) }); return r.json(); };

// ---- Sunucu ----
let r = await fn("eslesYas", B.uid, { uids: [A.uid, C.uid, D.uid], pids: [PX] });
kaydet("Aralıklar açıkken herkes uygun", r.result && r.result.u[A.uid] && r.result.u[C.uid] && r.result.u[D.uid] && r.result.p[PX] && r.result.acik === true, JSON.stringify(r));
await ayar(B.uid, 25, 35);
r = await fn("eslesYas", B.uid, { uids: [A.uid, C.uid, D.uid], pids: [PX] });
kaydet("B 25–35 seçince: A (27) uygun, C (41) ve D (22) değil", r.result && r.result.u[A.uid] === true && r.result.u[C.uid] === false && r.result.u[D.uid] === false, JSON.stringify(r));
kaydet("C'nin anonim itirafı da süzülüyor", r.result && r.result.p[PX] === false, JSON.stringify(r));
kaydet("Cevapta yaş ya da itiraf sahibi yok, sadece uygun/değil", r.result && Object.keys(r.result).sort().join() .replace("acik,e,", "acik,") === "acik,g,p,u" && [...Object.values(r.result.u), ...Object.values(r.result.p)].every(v => typeof v === "boolean") && !JSON.stringify(r.result.p).includes(C.uid), JSON.stringify(r));
// kişiye özel uyum (24 Aralık 2026): gökyüzü puanı iki taraftan aynı, 4'er adımlı, doğum tarihi sızmıyor, anonim itiraf için dönmüyor
{ const g = r.result.g || {}, ters = (await fn("eslesYas", A.uid, { uids: [B.uid], pids: [PX] })).result;
  kaydet("Uyum: iki taraf da aynı gökyüzü puanını alıyor", Array.isArray(g[A.uid]) && JSON.stringify(g[A.uid]) === JSON.stringify(ters.g[B.uid]), JSON.stringify([g, ters]));
  kaydet("Uyum: sadece yuvarlanmış puan ve yön dönüyor, doğum tarihi ve gezegen yok", Object.values(g).length === 3 && Object.values(g).every(v => v.length === 2 && v[0] % 4 === 0 && ["", "duygu", "cekim"].includes(v[1])), JSON.stringify(g));
  kaydet("Uyum: anonim itirafın sahibi uyumdan bulunamıyor", Object.keys(ters.g).join() === B.uid, JSON.stringify(ters)); }
await ayar(A.uid, 30, 40);
r = await fn("eslesYas", B.uid, { uids: [A.uid], pids: [] });
kaydet("İki yönlü: A 30–40 seçince 28 yaşındaki B ona uygun değil", r.result && r.result.u[A.uid] === false, JSON.stringify(r));
await ayar(B.uid, 40, 60);
r = await fn("eslesYas", B.uid, { uids: [C.uid], pids: [PX] });
kaydet("60+ ucu: B 40–60+ seçince 41 yaşındaki C ve anonim itirafı uygun", r.result && r.result.u[C.uid] === true && r.result.p[PX] === true, JSON.stringify(r));
r = await fn("eslesYas", null, { uids: [A.uid] });
kaydet("Giriş yapmamış kişi soramaz", !!(r && r.error));
// anonim geri beğeni: aralık dışındaysa eşleşme açılmaz
await ayar(B.uid, 18, 60); await ayar(A.uid, 18, 60);
await yaz(`users/${C.uid}/anonBegenen/${D.uid}`, { from: D.uid, pid: PX, ts: simdi() });
await ayar(C.uid, 35, 50);
r = await fn("anonGeriBegen", C.uid, { from: D.uid });
const cidCD = [C.uid, D.uid].sort().join("_");
kaydet("Aralık dışındaki beğeneni geri beğenmek eşleşme açmıyor", r.result && r.result.cid === null && !(await oku("chats/" + cidCD)), JSON.stringify(r));
await yaz(`users/${C.uid}/anonBegenen/${B.uid}`, { from: B.uid, pid: PX, ts: simdi() });
r = await fn("anonGeriBegen", C.uid, { from: B.uid });
kaydet("C 35–50 iken 28 yaşındaki B'yi geri beğenmek de eşleşme açmıyor", r.result && r.result.cid === null, JSON.stringify(r));
await ayar(C.uid, 18, 60);
await yaz(`users/${C.uid}/anonBegenen/${B.uid}`, { from: B.uid, pid: PX, ts: simdi() });
r = await fn("anonGeriBegen", C.uid, { from: B.uid });
kaydet("Aralık açılınca geri beğeni eşleşmeyi açıyor", r.result && typeof r.result.cid === "string" && !!(await oku("chats/" + r.result.cid)), JSON.stringify(r));
// temizle: B ile C artık eşleşmiş; tarayıcı testinde C'nin kartı bu yüzden çıkmaz -> sohbeti ve beğenileri sil
if (r.result && r.result.cid) { await fetch(DOC("chats/" + r.result.cid), { method: "DELETE", headers: OWNER }); for (const y of [`likes/${C.uid}_${B.uid}`, `likes/${B.uid}_${C.uid}`]) await fetch(DOC(y), { method: "DELETE", headers: OWNER }); }

// ---- Tarayıcı ----
const browser = await chromium.launch();
async function cihaz(ayar) {
  const ctx = await browser.newContext({ ...ayar, locale: "tr-TR", serviceWorkers: "block" });
  await ctx.addInitScript(() => { try { localStorage.setItem("arcana_consent", "no"); localStorage.setItem("kulis_aps_tanit", "1"); localStorage.setItem("kulis_play_tanit", "1"); localStorage.setItem("kulis_ios_nudge", String(Date.now())) } catch (e) {} }); // iPhone "ana ekrana ekle" hatırlatması tıklamaların üstüne açılmasın
  const p = await ctx.newPage(); p._hata = [];
  p.on("pageerror", e => p._hata.push(String(e).slice(0, 200)));
  await p.goto(SITE + "?emu=1");
  await p.waitForFunction(() => window.KDB && window.__emuGiris, null, { timeout: 20000 });
  await p.evaluate(async t => { const c = await window.__emuGiris(t); await remoteAfterAuth(c.user, "google"); }, anahtar(B.uid));
  await p.waitForFunction(() => typeof state !== "undefined" && state.me && (R.mapped || []).some(x => x.id === "yasTestItirafA001") && R.settingsOk, null, { timeout: 25000 });
  await p.evaluate(() => { document.querySelectorAll("#ckb,.cf-scrim").forEach(x => x.remove()); sw.mode = "eslesme"; state.tab = "kesfet"; render(); });
  await p.waitForTimeout(3500);
  return { ctx, p };
}
const kartlar = p => p.evaluate(() => swipePool().map(c => c.id).filter(id => /^yasTest/.test(id)).sort());
const TEST_U = [A.uid, C.uid, D.uid];
async function uyumListe(p) {
  await p.evaluate(() => { sw.mode = "uyum"; state.tab = "kesfet"; render(); });
  await p.waitForFunction(() => { vUyumlu(); return !/hazırlanıyor/.test((document.querySelector("#ksBody") || {}).innerText || ""); }, null, { timeout: 30000, polling: 1000 }).catch(() => {});
  await p.waitForTimeout(400);
  const r = await p.evaluate(t => ({ ids: [...document.querySelectorAll("#ksBody [data-prof]")].map(b => b.dataset.prof).filter(k => t.includes(k)).sort(), not: !!document.querySelector("#yasUyum"), metin: (document.querySelector("#ksBody") || {}).innerText || "", tasma: document.documentElement.scrollWidth > innerWidth + 1 }), TEST_U);
  return r;
}
const eslesDon = p => p.evaluate(() => { sw.mode = "eslesme"; render(); });

await ayar(A.uid, 18, 60); await ayar(C.uid, 18, 60); await ayar(B.uid, 25, 35);
const t1 = await cihaz(devices["iPhone 13"]);
kaydet("Telefon: 25–35 aralığında sadece A'nın kartı var", JSON.stringify(await kartlar(t1.p)) === JSON.stringify([PA]), JSON.stringify(await kartlar(t1.p)));
kaydet("Telefon: Eşleş'te 'Yaş aralığın: 25 – 35' notu görünüyor", await t1.p.evaluate(() => { const b = document.querySelector("#yasEsles"); return !!b && /25 – 35/.test(b.innerText) && b.getBoundingClientRect().width > 0; }));
await t1.p.screenshot({ path: "/tmp/esles-yas-telefon.png" });
let uy = await uyumListe(t1.p);
kaydet("Telefon: Uyumlu kişilerde 25–35 aralığında sadece A var", JSON.stringify(uy.ids) === JSON.stringify([A.uid]), JSON.stringify(uy));
kaydet("Telefon: Uyumlu kişilerde 'Yaş aralığın' notu var, sayfa yana taşmıyor", uy.not && /25 – 35/.test(uy.metin) && !uy.tasma, uy.metin.slice(0, 200));
await t1.p.screenshot({ path: "/tmp/esles-yas-uyumlu-telefon.png" });
await eslesDon(t1.p); await t1.p.waitForTimeout(800);
// not -> ayarlar, gizlilik grubu açık, yaş sürgüsü görünür
await t1.p.evaluate(() => { try { if (document.querySelector("#scrim.open")) closeSheet(); } catch (e) {} }); await t1.p.waitForTimeout(500);
await t1.p.click("#yasEsles"); await t1.p.waitForTimeout(900);
kaydet("Nota dokununca Ayarlar'da yaş aralığı açılıyor", await t1.p.evaluate(() => { const y = document.querySelector("#yasAra"); return !!y && y.offsetParent !== null && /Eşleş/.test(y.innerText); }));
await t1.p.screenshot({ path: "/tmp/esles-yas-ayar.png" });
// ayarı değiştir: 18–60+ -> bütün kartlar
await t1.p.evaluate(() => { document.querySelector("#yasHerkes").click(); });
await t1.p.waitForTimeout(2500);
await t1.p.evaluate(() => { closeSheet(); vEsles(); }); await t1.p.waitForTimeout(3000);
kaydet("'Herkes' seçince A, C, D ve anonim itiraf geri geliyor", JSON.stringify(await kartlar(t1.p)) === JSON.stringify([PA, PC, PD, PX].sort()), JSON.stringify(await kartlar(t1.p)));
kaydet("Aralık açıkken not görünmüyor", await t1.p.evaluate(() => (vEsles(), !document.querySelector("#yasEsles"))));
kaydet("Telefonda sayfa hatası yok", !t1.p._hata.length, t1.p._hata.join(" | "));
await t1.ctx.close();

// iki yönlü: A 30–40 isterse B (28) A'yı görmez
await ayar(B.uid, 18, 60); await ayar(A.uid, 30, 40);
const t2 = await cihaz({ viewport: { width: 1366, height: 800 } });
kaydet("Bilgisayar: A'nın aralığına uymayan B, A'nın kartını görmüyor", !(await kartlar(t2.p)).includes(PA) && (await kartlar(t2.p)).includes(PC), JSON.stringify(await kartlar(t2.p)));
await t2.p.screenshot({ path: "/tmp/esles-yas-bilgisayar.png" });
uy = await uyumListe(t2.p);
kaydet("Bilgisayar: Uyumlu kişilerde A yok (iki yönlü), C ve D var, aralık açıkken not yok", JSON.stringify(uy.ids) === JSON.stringify([C.uid, D.uid].sort()) && !uy.not, JSON.stringify(uy));
await t2.p.screenshot({ path: "/tmp/esles-yas-uyumlu-bilgisayar.png" });
kaydet("Bilgisayarda sayfa hatası yok", !t2.p._hata.length, t2.p._hata.join(" | "));
await t2.ctx.close();

// hiçbir kart aralığa uymuyorsa: yönlendiren mesaj
await ayar(A.uid, 18, 60); await ayar(B.uid, 55, 60);
const t3 = await cihaz(devices["Pixel 7"]);
kaydet("Aralığa uyan kart yoksa 'Yaş aralığına uyan kart kalmadı' çıkıyor", await t3.p.evaluate(() => /Yaş aralığına uyan kart kalmadı/.test((document.querySelector("#deck") || {}).innerText || "") && !!document.querySelector("#yasGenis")), await t3.p.evaluate(() => (document.querySelector("#ksBody") || {}).innerText));
await t3.p.screenshot({ path: "/tmp/esles-yas-bos.png" });
uy = await uyumListe(t3.p);
kaydet("Uyumlu kişilerde aralığa uyan kimse yoksa 'Yaş aralığına uyan kimse yok' çıkıyor", uy.ids.length === 0 && /Yaş aralığına uyan kimse yok/.test(uy.metin) && !/Henüz başka üye yok/.test(uy.metin), uy.metin.slice(0, 200));
await t3.p.screenshot({ path: "/tmp/esles-yas-uyumlu-bos.png" });
await eslesDon(t3.p); await t3.p.waitForTimeout(800);
// seni beğenenler: aralık dışındaki beğenen şeritte görünmez
await yaz(`likes/${C.uid}_${B.uid}`, { from: C.uid, to: B.uid, pid: null, ts: simdi() });
await ayar(B.uid, 25, 35);
await t3.p.waitForTimeout(4000); await t3.p.evaluate(() => vEsles()); await t3.p.waitForTimeout(3000);
kaydet("Aralık dışındaki C seni beğenmiş olsa da şeritte görünmüyor", await t3.p.evaluate(() => !document.querySelector("#likers")), await t3.p.evaluate(() => (document.querySelector("#likers") || {}).innerText));
await ayar(B.uid, 18, 60); await t3.p.waitForTimeout(4000); await t3.p.evaluate(() => vEsles()); await t3.p.waitForTimeout(3000);
kaydet("Aralık açılınca C şeritte görünüyor", await t3.p.evaluate(() => !!document.querySelector("#likers")));
kaydet("Pixel'de sayfa hatası yok", !t3.p._hata.length, t3.p._hata.join(" | "));
await t3.ctx.close();

await browser.close();
const ok = sonuc.filter(Boolean).length;
console.log(`\n${ok}/${sonuc.length} kontrol geçti`);
process.exit(ok === sonuc.length ? 0 : 1);
