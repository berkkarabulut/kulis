// Eşleş: kaydırılan itiraf 1 hafta bir daha gelmez (hesaba bağlı, her cihazda). Emülatörde gerçek tarayıcıyla, canlıya dokunmaz.
// Kullanım (CI): firebase emulators:exec --only auth,firestore --project kulis-1647d "node tests/site/esles-hafta.mjs"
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

const A = { uid: "eslesKadin000000000000000001", n: "es_ayse", g: "Kadın" }, B = { uid: "eslesErkek000000000000000002", n: "es_mert", g: "Erkek" };
const simdi = () => new Date();
// test hesapları güncel yasal metinleri onaylamış sayılır (yoksa "Sözleşmelerimizi güncelledik" ekranı çıkar)
const YASAL = JSON.parse((await import("node:fs")).readFileSync(new URL("../../build/yasal-metinler.json", import.meta.url), "utf8")).surum;
for (const b of [A, B]) {
  const r = await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${P}/accounts`, { method: "POST", headers: OWNER, body: JSON.stringify({ localId: b.uid, email: b.n + "@bot.kulis.test", emailVerified: true }) });
  if (!r.ok) throw new Error("hesap: " + await r.text());
  await yaz("users/" + b.uid, { n: b.n, c: "#FF8A65", s: "yengec", g: b.g, age: "25-29", bio: "", createdAt: simdi(), lastSeen: simdi() });
  await yaz(`users/${b.uid}/private/info`, { ad: "Bot", soyad: b.n, email: b.n + "@bot.kulis.test", b: { d: 1, m: 7, y: 1998 }, provider: "google" });
  await yaz(`users/${b.uid}/private/onay_${YASAL}`, { surum: YASAL, ts: simdi(), yol: "kayit" });
  await yaz(`users/${b.uid}/anon/onceki`, { ts: new Date(1) });// itirafı var: yoksa Mesajlar kilitli (h14-mesaj-kilidi.js)
  await yaz("nicks/" + b.n, { uid: b.uid });
}
const PID1 = "eslesTestItiraf0001", PID2 = "eslesTestItiraf0002";
// kaydıran üyenin daha önce yazdığı bir itiraf var (itiraf kapısı: itirafı olmayan Eşleş'te kaydıramaz)
await yaz(`users/${B.uid}/meta/rl`, { postAt: new Date(Date.now() - 864e5) });
await yaz("posts/" + PID1, { uid: A.uid, t: "Birinci deneme itirafı: her sabah aynı otobüse onun için biniyorum.", cat: "ask", r: { bende: 0, saril: 0, yok: 0 }, cm: 0, ts: new Date(Date.now() - 60e3) });
await yaz("posts/" + PID2, { uid: A.uid, t: "İkinci deneme itirafı: gitar çalabildiğimi söylüyorum ama tek şarkı biliyorum.", cat: "kimse", r: { bende: 0, saril: 0, yok: 0 }, cm: 0, ts: new Date(Date.now() - 120e3) });

const sonuc = [];
const kaydet = (ad, ok, not = "") => { sonuc.push(ok); console.log(`${ok ? "✅" : "❌"} ${ad}${not ? " — " + not : ""}`); };
const browser = await chromium.launch();
async function cihaz(ayar) {
  const ctx = await browser.newContext({ ...ayar, locale: "tr-TR", serviceWorkers: "block" });
  await ctx.addInitScript(() => { try { localStorage.setItem("arcana_consent", "no"); localStorage.setItem("kulis_aps_tanit", "1"); localStorage.setItem("kulis_play_tanit", "1"); localStorage.setItem("kulis_ios_nudge", String(Date.now())) } catch (e) {} }); // iPhone "ana ekrana ekle" hatırlatması tıklamaların üstüne açılmasın
  const p = await ctx.newPage(); p._hata = [];
  p.on("pageerror", e => p._hata.push(String(e).slice(0, 200)));
  await p.goto(SITE + "?emu=1");
  await p.waitForFunction(() => window.KDB && window.__emuGiris, null, { timeout: 20000 });
  await p.evaluate(async t => { const c = await window.__emuGiris(t); await remoteAfterAuth(c.user, "google"); }, anahtar(B.uid));
  await p.waitForFunction(() => typeof state !== "undefined" && state.me && (R.mapped || []).some(x => x.id === "eslesTestItiraf0001"), null, { timeout: 25000 });
  await p.evaluate(() => { document.querySelectorAll("#ckb,.cf-scrim").forEach(x => x.remove()); sw.mode = "eslesme"; state.tab = "kesfet"; render(); });
  await p.waitForTimeout(2500); // kaydırdıklarım listesi sunucudan gelsin
  // Eşleş yaş kontrolü (eslesYas) sunucudan dönsün: emülatörde fonksiyonun ilk açılışı birkaç saniye sürebilir
  await p.waitForFunction(() => { vEsles(); const d = document.querySelector("#deck"); return !d || !/hazırlanıyor/.test(d.innerText); }, null, { timeout: 30000, polling: 1000 }).catch(() => {});
  await p.waitForTimeout(500);
  return { ctx, p };
}
const kartlar = p => p.evaluate(() => swipePool().map(c => c.id).filter(id => /^eslesTest/.test(id)));
const ustKart = p => p.evaluate(() => { const c = swipePool()[0]; return c ? c.id : null; });

// 1) Telefon: iki kart da görünür, birini sağa birini sola kaydır
const t1 = await cihaz(devices["iPhone 13"]);
kaydet("Telefonda iki deneme itirafı Eşleş'te görünüyor", JSON.stringify((await kartlar(t1.p)).sort()) === JSON.stringify([PID1, PID2]), JSON.stringify(await kartlar(t1.p)));
// aynı kişinin iki itirafını da sağa kaydır: ikinci beğenide "Beğeni kaydedilemedi: permission-denied" çıkıyordu (13 Aralık 2026)
await t1.p.evaluate(() => { window.__toastlar = []; const t0 = toast; toast = function (m) { window.__toastlar.push(String(m)); return t0.apply(this, arguments); }; });
for (const yon of ["#swYes", "#swYes"]) {
  await t1.p.evaluate(ids => { while (swipePool()[0] && !ids.includes(swipePool()[0].id)) { const c = swipePool()[0]; sw.done.add(c.id) } vEsles(); }, [PID1, PID2]);
  try { await t1.p.waitForSelector(yon, { timeout: 8000 }); } catch (e) { console.log("TEŞHİS", JSON.stringify(await t1.p.evaluate(() => ({ tab: state.tab, ks: ($("#ksBody") || {}).innerText, view: document.querySelector("#view") && document.querySelector("#view").innerText.slice(0, 300), havuz: swipePool().length, used: sw.used, me: state.me && state.me.g })))); throw e; }
  await t1.p.evaluate(() => { try { if (document.querySelector("#scrim.open")) closeSheet(); } catch (e) {} }); await t1.p.waitForTimeout(400);
  await t1.p.evaluate(() => { try { if (document.querySelector("#scrim.open")) closeSheet(); } catch (e) {} }); await t1.p.waitForTimeout(300);
  await t1.p.click(yon); await t1.p.waitForTimeout(1500); // araya giren tanıtım penceresi (Ana Ekrana Ekle) testi bozmasın
}
kaydet("Kaydırınca ikisi de telefonda kayboldu", (await kartlar(t1.p)).length === 0, JSON.stringify(await kartlar(t1.p)));
kaydet("Aynı kişinin ikinci itirafını beğenince hata çıkmıyor", !(await t1.p.evaluate(() => (window.__toastlar || []).some(m => /kaydedilemedi|permission/i.test(m)))), JSON.stringify(await t1.p.evaluate(() => window.__toastlar)));
const k1 = await oku(`users/${B.uid}/kaydir/${PID1}`), k2 = await oku(`users/${B.uid}/kaydir/${PID2}`);
kaydet("Sağa ve sola kaydırma hesaba kaydedildi (sunucu)", !!k1 && !!k2 && !!k1.ts && !!k2.ts);
kaydet("Telefonda sayfa hatası yok", !t1.p._hata.length, t1.p._hata.join(" | "));
await t1.ctx.close();

// 2) Bilgisayar (yerel kayıt yok): aynı kartlar çıkmamalı
const t2 = await cihaz({ viewport: { width: 1366, height: 800 } });
kaydet("Başka cihazda kaydırılan itiraflar çıkmıyor", (await kartlar(t2.p)).length === 0, JSON.stringify(await kartlar(t2.p)));
await t2.p.screenshot({ path: "/tmp/esles-bilgisayar.png" });
await t2.ctx.close();

// 3) 1 hafta geçmiş gibi yap: PID1'in kaydı 8 gün önceye, PID2'ninki 6 gün önceye
await yaz(`users/${B.uid}/kaydir/${PID1}`, { ts: new Date(Date.now() - 8 * 864e5) });
await yaz(`users/${B.uid}/kaydir/${PID2}`, { ts: new Date(Date.now() - 6 * 864e5) });
const t3 = await cihaz(devices["Pixel 7"]);
const k3 = await kartlar(t3.p);
kaydet("1 hafta dolan itiraf tekrar çıkıyor, dolmayan çıkmıyor", JSON.stringify(k3) === JSON.stringify([PID1]), JSON.stringify(k3));
await t3.p.waitForTimeout(1500);
kaydet("Süresi dolan kayıt sunucudan temizlendi", !(await oku(`users/${B.uid}/kaydir/${PID1}`)));
kaydet("Eşleş ekranı kart gösteriyor", await t3.p.evaluate(() => !!document.querySelector("#swTop")));
kaydet("Sayfa hatası yok", !t3.p._hata.length, t3.p._hata.join(" | "));
await t3.ctx.close();

// 4) Aynı cihazda yerel kayıt: 8 gün önce kaydırılan yerelde de süresi dolmuş sayılır
const t4 = await cihaz(devices["iPhone 13"]);
await t4.p.evaluate(() => { const k = "kulis_beta_local", d = JSON.parse(localStorage.getItem(k) || "{}"); d.sw = { done: ["eslesTestItiraf0001"], zaman: { eslesTestItiraf0001: Date.now() - 8 * 864e5 }, used: 0, hist: [] }; localStorage.setItem(k, JSON.stringify(d)); loadData(); vEsles(); });
kaydet("Yerelde 8 gün önceki kaydırma da süresi dolmuş sayılıyor", (await kartlar(t4.p)).includes(PID1), JSON.stringify(await kartlar(t4.p)));
await t4.ctx.close();

await browser.close();
const ok = sonuc.filter(Boolean).length;
console.log(`\n${ok}/${sonuc.length} kontrol geçti`);
process.exit(ok === sonuc.length ? 0 : 1);
