// Akış ekranı 4 cihazda (Android uygulaması, iPhone uygulaması, tablet, bilgisayar): emülatörde demo veri kurulur,
// sitenin derlenmiş kopyası her cihaz boyutunda açılıp akış çekilir. Canlı veriye dokunmaz. Çağıran: akis-ekran.yml
import pw from "playwright";
import fs from "node:fs";
const { chromium } = pw;
const SITE = process.env.SITE || "http://localhost:8765/";
const OUT = process.env.OUT_DIR || "/tmp/ekran";
fs.mkdirSync(OUT, { recursive: true });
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
const once = dk => new Date(Date.now() - dk * 60000);

// Demo kullanıcılar (src/js/02-veri.js'teki örneklerle aynı)
const K = {
  gecekusu: { av: "preset:k1", banner: "preset:b1", n: "gecekuşu", s: "akrep", age: "25-29", g: "Kadın", c: "#C79AF2", bio: "Gece 3'ten sonra dürüst olurum." },
  sessizlimon: { av: "preset:k4", banner: "preset:b5", n: "sessizlimon", s: "terazi", age: "20-24", g: "Kadın", c: "#E9B96E", bio: "Kararsızım ama bu konuda değil." },
  kirmiziceket: { n: "kırmızıceket", s: "koc", age: "20-24", g: "Kadın", c: "#E8505B", bio: "Önce yaparım, sonra itiraf ederim." },
  kumsaati: { av: "preset:k5", n: "kumsaati", s: "yengec", age: "30-34", g: "Kadın", c: "#86A8F0", bio: "Annemle aramdaki her şey burada." },
  kedikahve: { av: "preset:k3", banner: "preset:b2", n: "kedikahve", s: "yay", age: "25-29", g: "Kadın", c: "#7CC6A4", bio: "Plansız biletler, uzun mesajlar." },
  mavimerdiven: { banner: "preset:b4", n: "mavimerdiven", s: "basak", age: "25-29", g: "Erkek", c: "#86A8F0", bio: "Her şeyi planlarım, kalbim hariç." },
  yorgunkaptan: { av: "preset:e2", banner: "preset:b3", n: "yorgunkaptan", s: "oglak", age: "30-34", g: "Erkek", c: "#7CC6A4", bio: "Plazada çalışıyorum, ruhum Kaş'ta." },
  eskiplak: { av: "preset:e4", banner: "preset:b6", n: "eskiplak", s: "balik", age: "25-29", g: "Erkek", c: "#F29A7C", bio: "Hâlâ 2016'dayım bazı konularda." },
  dumanli: { av: "preset:e5", n: "dumanlı", s: "kova", age: "30-34", g: "Erkek", c: "#E9B96E", bio: "Kimseyi kırmadan dürüst olmayı deniyorum." },
};
const ben = { uid: "sunumIzleyici0000000000000001", n: "derinmavi", s: "kova", age: "25-29", g: "Erkek", c: "#7CC4FF", av: "preset:e2", bio: "Az konuşur, çok dinlerim." };
const uidOf = k => ("demo_" + k + "_000000000000000000").slice(0, 28);
const yazar = k => { const u = K[k]; return { n: u.n, c: u.c, s: u.s, g: u.g, age: u.age, av: u.av || null }; };

const ITIRAFLAR = [
  { id: "p1", u: "gecekusu", cat: "ask", dk: 18, t: "Üç yıldır en yakın arkadaşımın sevgilisine aşığım. İkisinin düğününde nedime olacağım. Kimse bilmiyor, o bile. #aşk", r: { bende: 214, saril: 388, yok: 96 },
    cm: [["eskiplak", "Bunu taşımak çok ağır. Düğünden sonra biraz uzaklaşmak sana iyi gelebilir.", 12], ["sessizlimon", "Ben de benzerini yaşadım. Zaman gerçekten geçiriyor, söz.", 9], ["dumanli", "Nedimeliği bırakmak bir seçenek mi? Kendini korumak bencillik değil.", 4]] },
  { id: "p3", u: "kumsaati", cat: "aile", dk: 60, t: "Annemin aradığını görünce telefonu sessize alıyorum. Sonra bütün gece suçluluk duyuyorum.", r: { bende: 640, saril: 410, yok: 12 },
    cm: [["yorgunkaptan", "Bu itirafı okuyan herkes kendini gördü.", 50]] },
  { id: "p4", u: "kirmiziceket", cat: "arkadas", dk: 120, t: "Arkadaş grubunda doğum günümü kimse hatırlamadı. Ben de söylemedim. Hâlâ söylemedim.", r: { bende: 188, saril: 502, yok: 73 },
    cm: [["gecekusu", "Söyle. Unutmaları senin değersiz olduğun anlamına gelmiyor.", 70], ["dumanli", "Geç kalmış doğum günü kutlaması da kutlamadır.", 65]] },
  { id: "p7", u: "sessizlimon", cat: "ask", dk: 360, t: "Sevgilim beni Terazi diye kararsız sanıyor. Aslında üç aydır ayrılmaya karar vermiş durumdayım, sadece söyleyemiyorum.", r: { bende: 233, saril: 301, yok: 140 }, cm: [] },
  { id: "p8", u: "kedikahve", cat: "kimse", dk: 1500, t: "Annemlere iş gezisi dedim, tek başıma Mardin'e gittim. Hayatımın en iyi üç günüydü. #tekbaşına #mardin", r: { bende: 310, saril: 84, yok: 52 },
    cm: [["mavimerdiven", "Yalan ama güzel yalan.", 1400]] },
  { id: "p2", u: "yorgunkaptan", cat: "is", dk: 42, t: "İşyerinde herkes beni çok çalışkan sanıyor. Aslında iki aydır her gün öğle arasında arabada uyuyorum.", r: { bende: 520, saril: 61, yok: 44 }, cm: [] },
  { id: "p6", u: "eskiplak", cat: "ask", dk: 300, t: "Eski sevgilimin Spotify çalma listesini hâlâ takip ediyorum. Yeni şarkı ekleyince kime eklediğini düşünüyorum.", r: { bende: 702, saril: 120, yok: 88 }, cm: [] },
];
const SOHBET = [
  ["o", "Mardin itirafın sen miydin? Ben de geçen yaz tek başıma gittim.", 26],
  ["ben", "Evet benim 😄 Dara'ya da gittin mi?", 25],
  ["o", "Gittim! Gün batımında bütün kalıntılar turuncuya dönüyor.", 24],
  ["ben", "Ben de onu görmek için ikinci gün tekrar çıktım.", 22],
  ["o", "Annemler hâlâ iş gezisi sanıyor bu arada.", 20],
  ["ben", "Sır bende kalır. Bir dahaki plansız bilet nereye?", 18],
  ["o", "Kars olabilir. Kışın gitmek istiyorum.", 15],
];

for (const [k, u] of Object.entries(K)) {
  const uid = uidOf(k);
  await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${P}/accounts`, { method: "POST", headers: OWNER, body: JSON.stringify({ localId: uid, email: k + "@demo.kulis.test", emailVerified: true, displayName: u.n }) });
  await yaz("users/" + uid, { ...u, createdAt: once(60 * 24 * 40), lastSeen: once(3) });
  await yaz("nicks/" + u.n, { uid });
}
{ const r = await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${P}/accounts`, { method: "POST", headers: OWNER, body: JSON.stringify({ localId: ben.uid, email: "izleyici@demo.kulis.test", emailVerified: true, displayName: ben.n }) });
  if (!r.ok) throw new Error("izleyici açılamadı: " + await r.text()); }
const { uid: _u, ...benPub } = ben;
await yaz("users/" + ben.uid, { ...benPub, createdAt: once(60 * 24 * 20), lastSeen: once(0) });
await yaz(`users/${ben.uid}/private/info`, { ad: "Demo", soyad: "İzleyici", email: "izleyici@demo.kulis.test", b: { d: 3, m: 2, y: 1999 }, provider: "google" });
{ const YASAL = JSON.parse(fs.readFileSync(new URL("../../build/yasal-metinler.json", import.meta.url), "utf8")).surum;
  await yaz(`users/${ben.uid}/private/onay_${YASAL}`, { surum: YASAL, ts: new Date(), yol: "kayit" }); }
await yaz(`users/${ben.uid}/private/premium`, { active: true, until: Date.now() + 30 * 864e5, tier: "tam", productId: "kulis_tam_aylik", state: "DEMO" });
await yaz("nicks/" + ben.n, { uid: ben.uid });
for (const p of ITIRAFLAR) {
  await yaz("posts/" + p.id, { uid: uidOf(p.u), t: p.t, cat: p.cat, r: p.r, cm: p.cm.length, ts: once(p.dk), a: yazar(p.u) });
  let i = 0;
  for (const [k, t, dk] of p.cm) await yaz(`posts/${p.id}/comments/c${i++}`, { uid: uidOf(k), t, ts: once(dk), a: yazar(k) });
}
const o = uidOf("kedikahve"), CID = [ben.uid, o].sort().join("_");
const son = SOHBET[SOHBET.length - 1];
await yaz("chats/" + CID, { members: [ben.uid, o].sort(), reqBy: o, status: "open", match: true, from: "Annemlere iş gezisi dedim, tek başıma Mardin'e gittim.", last: son[1], lastBy: o, lastAt: once(son[2]), n: SOHBET.length });
let i = 0;
for (const [kim, t, dk] of SOHBET) await yaz(`chats/${CID}/messages/m${String(i++).padStart(2, "0")}`, { uid: kim === "ben" ? ben.uid : o, t, ts: once(dk) });
// yeni özellikler için ek veri: beğenenler, ziyaretçiler, anonim sorular, seri, yeni eşleşme (buz kırıcı), tepkili mesaj
for (const [k, dk] of [["gecekusu", 30], ["sessizlimon", 90], ["kumsaati", 300]]) await yaz(`likes/${uidOf(k)}_${ben.uid}`, { from: uidOf(k), to: ben.uid, pid: null, ts: once(dk) });
for (const [k, dk] of [["kirmiziceket", 12], ["gecekusu", 70], ["kumsaati", 200], ["sessizlimon", 900]]) await yaz(`users/${ben.uid}/ziyaret/${uidOf(k)}`, { ts: once(dk) });
for (const [t, dk] of [["En son ne zaman ağladın?", 8], ["Beni fark ettin mi hiç? 👀", 40], ["Kova burcu olarak en büyük kusurun ne?", 180]]) await yaz(`users/${ben.uid}/sorular/s${dk}`, { t, ts: once(dk) });
await yaz(`seriler/${ben.uid}`, { gun: new Date(Date.now() + 3 * 36e5 - 864e5).toISOString().slice(0, 10), n: 6, en: 9, ts: once(60 * 20) });
{ const g = uidOf("gecekusu"), cid2 = [ben.uid, g].sort().join("_");
  await yaz("chats/" + cid2, { members: [ben.uid, g].sort(), reqBy: g, status: "open", match: true, from: "Üç yıldır en yakın arkadaşımın sevgilisine aşığım. İkisinin düğününde nedime olacağım.", last: null, lastBy: g, lastAt: once(2), n: 0 }); }
await yaz(`chats/${CID}/messages/m02`, { uid: o, t: "Gittim! Gün batımında bütün kalıntılar turuncuya dönüyor.", ts: once(24), tp: { [ben.uid]: "❤️" } });
await yaz(`chats/${CID}/messages/m05`, { uid: ben.uid, t: "Sır bende kalır. Bir dahaki plansız bilet nereye?", ts: once(18), re: { id: "m04", t: "Annemler hâlâ iş gezisi sanıyor bu arada.", u: o } });
console.log("Demo veri hazır");

const browser = await chromium.launch();
// Capacitor taklidi: site uygulama içinde mi diye window.Capacitor'a bakıyor; eklenti çağrıları boş döner
const capTaklit = platform => {
  const bos = new Proxy({}, { get: () => new Proxy(function () {}, { get: () => async () => ({}), apply: async () => ({}) }) });
  window.Capacitor = { isNativePlatform: () => true, getPlatform: () => platform, isPluginAvailable: () => false, Plugins: bos, registerPlugin: () => bos, nativePromise: async () => ({}), triggerEvent: () => {} };
};
const CIHAZ = [
  { ad: "1-android-uygulama", url: "?emu=1&src=cap", cap: "android", o: { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true,
    userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36" } },
  { ad: "2-iphone-uygulama", url: "?emu=1&src=cap", cap: "ios", o: { viewport: { width: 393, height: 852 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true,
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148" } },
  { ad: "3-tablet", url: "?emu=1", o: { viewport: { width: 820, height: 1180 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
    userAgent: "Mozilla/5.0 (iPad; CPU OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1" } },
  { ad: "4-bilgisayar", url: "?emu=1", o: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 } },
  // App Store hazırlığı (21 Aralık 2026): iPhone'da tarayıcıdan giren, onaydan önce ve sonra (?appstore_dene=1); Android tarayıcı
  { ad: "5-iphone-web-simdi", url: "?emu=1", profil: true, o: { viewport: { width: 393, height: 852 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1" } },
  { ad: "6-iphone-web-appstore", url: "?emu=1&appstore_dene=1", profil: true, o: { viewport: { width: 393, height: 852 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1" } },
  { ad: "7-android-web", url: "?emu=1", profil: true, o: { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true, userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36" } },
];
for (const c of CIHAZ) {
  try {
    const ctx = await browser.newContext({ ...c.o, locale: "tr-TR", serviceWorkers: "block" });
    await ctx.addInitScript(u => { try { localStorage.setItem("kulis_cerez", "0"); if (!localStorage.getItem("kulis_ilk_" + u)) localStorage.setItem("kulis_ilk_" + u, JSON.stringify({ t: Date.now(), d: {} })) } catch (e) {} }, ben.uid);
    if (c.cap) await ctx.addInitScript(capTaklit, c.cap);
    const p = await ctx.newPage();
    const log = []; p.on("pageerror", e => log.push("HATA " + e));
    await p.goto(SITE + c.url);
    await p.waitForFunction(() => window.KDB && window.__emuGiris, null, { timeout: 20000 });
    await p.evaluate(async t => { const x = await window.__emuGiris(t); await remoteAfterAuth(x.user, "google"); }, anahtar(ben.uid));
    await p.waitForFunction(() => typeof state !== "undefined" && state.me && allPosts().length > 0, null, { timeout: 25000 });
    await p.evaluate(() => { state.tab = "akis"; state.sort = "populer"; render(); scrollTo(0, 0); });
    await p.waitForTimeout(3500);
    await p.evaluate(() => { document.querySelectorAll("#ckb,#dsKarsila").forEach(e => e.remove()); const t = document.querySelector("#toast"); if (t) t.classList.remove("show"); });
    await p.waitForTimeout(3000);// alttaki uygulama bandı 2,5 sn sonra çıkar
    await p.screenshot({ path: `${OUT}/${c.ad}.png` });
    const bilgi = await p.evaluate(() => ({ hikaye: [...document.querySelectorAll(".hk-c b")].map(b => b.textContent),
      bant: (document.querySelector(".ply-bant b") || {}).textContent || "-", uyg: typeof UYGULAMA !== "undefined" ? UYGULAMA.ios : "?",
      anaEkran: typeof anaEkranGerek === "function" ? anaEkranGerek() : "?" }));
    console.log("📸 " + c.ad, "| IOS_UYG:", await p.evaluate(() => typeof IOS_UYG !== "undefined" && IOS_UYG), "|", JSON.stringify(bilgi), log.slice(0, 5).join(" | "));
    if (c.profil) {
      await p.evaluate(() => { document.querySelectorAll(".sheet.open,.scrim.open").forEach(e => e.classList.remove("open")); state.tab = "ben"; render(); const a = document.getElementById("pfAna"); if (a) a.scrollIntoView({ block: "center" }); });
      await p.waitForTimeout(1500);
      await p.screenshot({ path: `${OUT}/${c.ad}-profil.png` });
      console.log("   profil kartı:", await p.evaluate(() => { const a = document.getElementById("pfAna"); return a ? a.innerText.replace(/\s+/g, " ") : "yok"; }));
    }
    await ctx.close();
  } catch (e) { console.log("❌ " + c.ad + ": " + String(e).slice(0, 300)); }
}
await browser.close();
process.exit(0);
