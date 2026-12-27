// Yönetici paneli > Üyeler > Kurucu görevleri ekranı (Aralık 2026). tests/sunucu/kurucu-gorev.cjs'den SONRA çalışır (onun kurduğu üyeleri kullanır).
// Emülatörde (auth, firestore, functions) ve 3 ekran boyutunda gerçek tarayıcıyla; canlı veriye dokunmaz.
import pw from "playwright";
import fs from "node:fs";
const { chromium, devices } = pw;
const SITE = process.env.SITE || "http://localhost:8765/";
const EKRAN = process.env.EKRAN_DIR || "gorev-ekran";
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
const YASAL = JSON.parse(fs.readFileSync(new URL("../../build/yasal-metinler.json", import.meta.url), "utf8")).surum;
const trGun = ms => new Date(ms + 3 * 36e5).toISOString().slice(0, 10);
const gunler = n => Array.from({ length: n }, (_, i) => trGun(Date.now() - (n - i) * 864e5));
const simdi = () => new Date();
// kurucu-gorev.cjs'nin üyeleri + ekran çeşitliliği için birkaç üye daha
const ADM = { uid: "adminUid0000000000000000001", n: "yonetici", g: "Erkek" }, TAM = { uid: "tamamUid000000000000000001", n: "tamamci", g: "Kadın" };
const EKIP = { uid: "ekipUid0000000000000000001", n: "ekipten_biri", g: "Kadın" }, BAN = { uid: "banUid00000000000000000001", n: "banli_uye", g: "Erkek" };
const UZUN = { uid: "uzunUid0000000000000000001", n: "cokuzuntakmaadlikisi", g: "Kadın" };
for (const b of [ADM, TAM, EKIP, BAN, UZUN]) {
  await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${P}/accounts`, { method: "POST", headers: OWNER, body: JSON.stringify({ localId: b.uid, email: b.n + "@bot.kulis.test", emailVerified: true, displayName: b.n }) });
  // sunucu testinin açtığı hesaplar (yönetici, tamamci) zaten var: e-postası doğrulanmış olsun
  await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${P}/accounts:update`, { method: "POST", headers: OWNER, body: JSON.stringify({ localId: b.uid, emailVerified: true, displayName: b.n }) });
  const tam = b === EKIP || b === BAN;
  await yaz("users/" + b.uid, { n: b.n, c: "#7CC4FF", s: "koc", g: b.g, age: "25-29", createdAt: simdi(), lastSeen: simdi(), ...(b === TAM || tam || b === UZUN ? { av: "a1", banner: "b1", bio: "Ben bir test botuyum." } : {}) });
  await yaz(`users/${b.uid}/private/info`, { ad: "Bot", soyad: b.n, email: b.n + "@bot.kulis.test", b: { d: 1, m: 7, y: 1998 }, provider: "google" });
  await yaz(`users/${b.uid}/private/onay_${YASAL}`, { surum: YASAL, ts: simdi(), yol: "kayit" });
  await yaz(`users/${b.uid}/anon/onceki`, { ts: new Date(1) });// itirafı var: yoksa Mesajlar kilitli (h14-mesaj-kilidi.js)
  await yaz("nicks/" + b.n, { uid: b.uid });
  if (tam) { await yaz(`users/${b.uid}/private/gorev`, { gunler: gunler(16), anaEkran: true, paylas: true, tamam: true, tamamTs: new Date(Date.now() - 2 * 864e5) }); }
  if (b === UZUN) { await yaz(`users/${b.uid}/private/gorev`, { gunler: gunler(15), anaEkran: true, paylas: true }); await yaz(`users/${b.uid}/push/t1`, { ua: "Android" }); }
}
await yaz("config/moderators", { uids: [EKIP.uid] });
await yaz("bans/" + BAN.uid, { ts: simdi(), by: ADM.uid });
await yaz("config/genel", { acilis: true });
console.log("Hazırlık tamam");

const browser = await chromium.launch();
const sonuc = [];
const kaydet = (ad, ok, not = "") => { sonuc.push({ ad, ok }); console.log(`${ok ? "✅" : "❌"} ${ad}${not ? " — " + not : ""}`); };
async function ac(b, cihaz) {
  const ctx = await browser.newContext({ ...cihaz, locale: "tr-TR", serviceWorkers: "block" });
  await ctx.addInitScript(() => { try { localStorage.setItem("kulis_cerez", "0"); localStorage.setItem("arcana_consent", "no") } catch (e) {} });
  const p = await ctx.newPage(); p._hata = [];
  p.on("pageerror", e => p._hata.push(String(e).slice(0, 240)));
  await p.goto(SITE + "?emu=1");
  await p.waitForFunction(() => window.KDB && window.__emuGiris, null, { timeout: 20000 });
  await p.evaluate(async t => { const c = await window.__emuGiris(t); await remoteAfterAuth(c.user, "google"); }, anahtar(b.uid));
  await p.waitForFunction(() => typeof state !== "undefined" && state.me, null, { timeout: 25000 });
  await p.evaluate(() => { const c = document.querySelector("#ckb"); c && c.remove() });
  await p.waitForSelector("#ckNo", { timeout: 3000 }).then(() => p.click("#ckNo")).catch(() => {});
  await p.waitForTimeout(1500);
  return { ctx, p };
}
const bekle = async (p, fn, ms = 8000, arg) => { try { await p.waitForFunction(fn, arg, { timeout: ms, polling: 150 }); return true } catch (e) { return false } };
const tasma = p => p.evaluate(() => { const a = document.querySelector("#adm .adm-in") || document.documentElement; return Math.max(document.documentElement.scrollWidth - innerWidth, a.scrollWidth - a.clientWidth) });
const foto = async (p, ad) => { await p.waitForTimeout(400); await p.screenshot({ path: `${EKRAN}/${ad}.png` });
  if (process.env.EKRAN_LOG) { const b = await p.screenshot({ type: "jpeg", quality: 60, scale: "css" }); console.log(`EKRAN ${ad} ${b.toString("base64")}`); } };
const CIHAZLAR = [["iphone", devices["iPhone 13"]], ["dar360", { viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }], ["bilgisayar", { viewport: { width: 1280, height: 800 } }]];
const adlar = p => p.evaluate(() => [...document.querySelectorAll("#adm .gva-s .gva-ust b")].map(x => x.childNodes[0].textContent.trim()));

for (const [cad, cihaz] of CIHAZLAR) {
  const on = `[${cad}] `;
  const { ctx, p } = await ac(ADM, cihaz);
  kaydet(on + "Yönetici olarak girildi", await bekle(p, () => R.admin === true, 10000));
  await p.waitForTimeout(1500); const girisHata = p._hata.length; if (girisHata) console.log(on + "Girişte (Kurucu sekmesinden önce) sayfa hataları: " + p._hata.join(" | "));
  await p.evaluate(() => { ADM.tab = "gorev"; ADM.gvf = "hak"; ADM.gvq = ""; openAdmin() });
  let ok = await bekle(p, () => !!document.querySelector("#adm.open") && document.querySelectorAll("#adm .gva-s").length > 0, 30000);
  kaydet(on + "Kurucu görevleri sekmesi açıldı, liste geldi", ok);
  kaydet(on + "Sekme Üyeler grubunda görünüyor", await p.evaluate(() => /Kurucu görevleri/.test(document.querySelector("#adm").textContent)));
  const kpi = await p.evaluate(() => [...document.querySelectorAll("#adm .ym-k b")].map(x => x.textContent));
  kaydet(on + "Özet: 3 hak eden, 2 yaklaşan", kpi[0] === "3" && kpi[1] === "2", kpi.join(","));
  let a = await adlar(p);
  kaydet(on + "Hak edenler: tamamci, ekipten_biri, banli_uye", a.length === 3 && ["tamamci", "ekipten_biri", "banli_uye"].every(x => a.includes(x)), a.join(","));
  kaydet(on + "Ekip etiketi ve Banlı etiketi görünüyor", await p.evaluate(() => [...document.querySelectorAll("#adm .gva-s")].some(s => /ekipten_biri/.test(s.textContent) && s.querySelector(".gva-e")) && [...document.querySelectorAll("#adm .gva-s")].some(s => /banli_uye/.test(s.textContent) && s.querySelector(".adm-ban"))));
  kaydet(on + "Sonradan eksilen görev uyarısı (ekipten_biri: bildirim kapalı)", await p.evaluate(() => [...document.querySelectorAll("#adm .gva-s")].some(s => /ekipten_biri/.test(s.textContent) && /şu an eksik: Bildirim/.test(s.textContent))));
  kaydet(on + "Tam görev yapan tamamci'de uyarı yok", await p.evaluate(() => [...document.querySelectorAll("#adm .gva-s")].some(s => /tamamci/.test(s.textContent) && !s.querySelector(".gva-uyari"))));
  kaydet(on + "Özet kutuları tek satır", await p.evaluate(() => [...document.querySelectorAll("#adm .ym-k small")].every(x => x.getBoundingClientRect().height < 22)));
  kaydet(on + "Hak edenlerde 'Hak etti' ve tarih yazıyor", await p.evaluate(() => [...document.querySelectorAll("#adm .gva-n.ok")].length === 3 && [...document.querySelectorAll("#adm .gva-n.ok")].every(x => /Hak etti · \d/.test(x.textContent))));
  { const t = await tasma(p); kaydet(on + "Yana taşma yok (hak edenler)", t <= 2, t + "px"); }
  await foto(p, cad + "-1-hak-edenler");
  await p.click('[data-gvaf="yakin"]'); await p.waitForTimeout(400);
  a = await adlar(p);
  kaydet(on + "Yaklaşanlar: yakinci (4/6) ve uzun adlı (5/6)", a.length === 2 && a.includes("yakinci") && a.includes("cokuzuntakmaadlikisi"), a.join(","));
  kaydet(on + "Yaklaşanlarda eksik notu (itiraf serisi) var", await p.evaluate(() => [...document.querySelectorAll("#adm .gva-not")].some(x => /itiraf serisi \d\/3/.test(x.textContent))));
  kaydet(on + "Uzun takma ad kartı taşırmıyor", await p.evaluate(() => [...document.querySelectorAll("#adm .gva-s")].every(s => s.scrollWidth <= s.clientWidth + 1)));
  { const t = await tasma(p); kaydet(on + "Yana taşma yok (yaklaşanlar)", t <= 2, t + "px"); }
  await foto(p, cad + "-2-yaklasanlar");
  await p.click('[data-gvaf="hepsi"]'); await p.waitForTimeout(400);
  a = await adlar(p);
  kaydet(on + "Hepsi: 7 üye, hak edenler en üstte", a.length === 7 && ["tamamci", "ekipten_biri", "banli_uye"].includes(a[0]) && a[a.length - 1] !== "tamamci", a.join(","));
  await p.fill("#gvaQ", "yak"); await p.waitForTimeout(500);
  a = await adlar(p);
  kaydet(on + "Takma adla arama çalışıyor", a.length === 1 && a[0] === "yakinci", a.join(","));
  kaydet(on + "Arama kutusu yazarken odağı kaybetmiyor", await p.evaluate(() => document.activeElement && document.activeElement.id === "gvaQ"));
  await p.fill("#gvaQ", ""); await p.waitForTimeout(400);
  await foto(p, cad + "-3-hepsi");
  kaydet(on + "Kurucu görevleri ekranı yeni JS hatası çıkarmıyor", p._hata.length === girisHata, p._hata.slice(girisHata).join(" | "));
  // diğer sekmeler bozulmadı mı
  await p.evaluate(() => { ADM.tab = "uye"; openAdminRemote() });
  kaydet(on + "Üyeler > Liste sekmesi hâlâ açılıyor", await bekle(p, () => document.querySelectorAll("#adm .au-row").length > 0, 15000));
  await p.evaluate(() => { ADM.tab = "gunluk"; openAdminRemote() });
  kaydet(on + "Geliştirme günlüğü sekmesi hâlâ açılıyor", await bekle(p, () => !!document.querySelector("#adm.open") && ADM.tab === "gunluk", 10000));
  kaydet(on + "Diğer sekmelere geçince de yeni JS hatası yok", p._hata.length === girisHata, p._hata.slice(girisHata).join(" | "));
  await ctx.close();
}
// üyenin kendi Kurucu görevleri kartı (sunucu tarafı yeniden düzenlendi): hâlâ 6/6 gösteriyor mu
for (const [cad, cihaz] of [CIHAZLAR[0], CIHAZLAR[2]]) {
  const on = `[${cad}] `;
  const { ctx, p } = await ac(TAM, cihaz);
  await p.evaluate(() => { closeSheet(); state.tab = "ben"; render(); scrollTo(0, 0) });
  const h0 = p._hata.length;
  // emülatörde sitenin gorevDurum çağrısı kapalı (kulis-db EMU0): sunucu cevabı kurucu-gorev.cjs'de test edildi; burada kart ve ekran çiziliyor mu
  const ok = await bekle(p, () => !!document.querySelector("#pfGv,#gvKart"), 20000);
  kaydet(on + "Üyenin Profilim'deki Kurucu görevleri kartı duruyor", ok, await p.evaluate(() => (document.querySelector("#pfGv,#gvKart") || {}).textContent || "kart yok"));
  await p.click(await p.$("#pfGv") ? "#pfGv" : "#gvKart");
  kaydet(on + "Görev ekranı açılıyor, 6 görev listeleniyor", await bekle(p, () => document.querySelectorAll("#gvIc .gv-g").length === 6, 15000));
  await foto(p, cad + "-4-uye-gorev-ekrani");
  kaydet(on + "Görev kartı/ekranı yeni JS hatası çıkarmıyor (üye)", p._hata.length === h0, p._hata.slice(h0).join(" | "));
  await ctx.close();
}
await browser.close();
const bozuk = sonuc.filter(x => !x.ok);
console.log(`\n${sonuc.length - bozuk.length}/${sonuc.length} geçti`);
process.exit(bozuk.length ? 1 : 0);
