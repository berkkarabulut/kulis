// Profil + eski isim + uygulamaya dönüş testi (17 Aralık 2026). Emülatörde demo botlar kurulur (sunum-ekranlari.mjs ile aynı),
// sonra: 1) akışta yüklü olmayan birinin profilinde itirafları sunucudan geliyor mu, en çok tepki alan 3'ü + perde kartı
// 2) üye adını değiştirince eski itiraflarındaki eski ad güncel adın üstüne yazıyor mu  3) arka plandan dönünce bağlantı tazeleniyor mu,
// arkadayken gelen mesaj dönüşte hemen görünüyor mu. Canlı veriye dokunmaz.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,database --project kulis-1647d "node tests/site/profil-baglanti.mjs"
import pw from "playwright";
import fs from "node:fs";
const { chromium } = pw;
const SITE = process.env.SITE || "http://localhost:8765/";
const OUT = process.env.OUT_DIR || "/tmp/profil-test";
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

// gecekuşu'na ek itiraflar: toplam 6 (en çok tepki alan 3'ü açık, 3'ü perde arkasında)
const EK=[["q1",900,"Annemin doğum gününü unuttum, Facebook hatırlattı.",{bende:96,saril:140,yok:20}],
 ["q2",2000,"Ex'imin yeni sevgilisinin Instagram'ını gizli hesaptan takip ediyorum.",{bende:512,saril:90,yok:61}],
 ["q3",3000,"İşe her gün 20 dakika geç gidiyorum, kimse fark etmiyor.",{bende:44,saril:61,yok:9}],
 ["q4",5000,"Gece 3'te yalnız yürüyüşe çıkıyorum.",{bende:31,saril:18,yok:4}],
 ["q5",8000,"Kardeşimin düğününde ağlayan tek kişi bendim ama mutluluktan değil.",{bende:210,saril:330,yok:14}]];
for(const [id,dk,t,r] of EK) await yaz("posts/"+id,{uid:uidOf("gecekusu"),t,cat:"kimse",r,cm:0,ts:once(dk),a:yazar("gecekusu")});
console.log("Demo veri hazır");

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 412, height: 860 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: "tr-TR", colorScheme: "dark", serviceWorkers: "block" });
await ctx.addInitScript(u => { try { localStorage.setItem("kulis_cerez", "0"); if (!localStorage.getItem("kulis_ilk_" + u)) localStorage.setItem("kulis_ilk_" + u, JSON.stringify({ t: Date.now(), d: {} })) } catch (e) {} }, ben.uid);
const p = await ctx.newPage();
const log = []; p.on("console", m => log.push(m.type() + ": " + m.text().slice(0, 200))); p.on("pageerror", e => log.push("HATA " + e));
await p.goto(SITE + "?emu=1");
await p.waitForFunction(() => window.KDB && window.__emuGiris, null, { timeout: 20000 });
await p.evaluate(async t => { const c = await window.__emuGiris(t); await remoteAfterAuth(c.user, "google"); }, anahtar(ben.uid));
try { await p.waitForFunction(() => typeof state !== "undefined" && state.me && state.chats && state.chats.length > 0, null, { timeout: 25000 }); }
catch (e) { console.log(log.slice(-40).join("\n")); throw e; }
await p.waitForTimeout(3000);

const temizle = () => p.evaluate(() => { document.querySelectorAll("#ckb").forEach(e => e.remove()); const t = document.querySelector("#toast"); if (t) t.classList.remove("show"); });
let hata = 0; const ok = (k, m) => { console.log((k ? "✅ " : "❌ ") + m); if (!k) hata++; };
const G = uidOf("gecekusu");

// 1) PROFİL: akışta yüklü olmasa da itirafları sunucudan gelir
await p.evaluate(g => { R.mapped = (R.mapped || []).filter(x => x.u !== g); closeSheet(); showProfile(g); }, G);
try { await p.waitForFunction(() => document.querySelectorAll("#sheet .kpr .serit .kart").length === 3, null, { timeout: 15000 }); } catch (e) {}
const pr = await p.evaluate(() => ({ kart: document.querySelectorAll("#sheet .kpr .serit .kart").length, kilit: (document.querySelector("#sheet .kilitli h4") || {}).textContent || "",
  ilk: (document.querySelector("#sheet .kpr .kart q") || {}).textContent || "", sayi: (document.querySelector("#pkSayi b") || {}).textContent || "", bos: !!document.querySelector("#sheet .kpr .bos") }));
ok(pr.kart === 3, "profilde en çok tepki alan 3 itiraf görünüyor (" + pr.kart + ")");
ok(/3 itirafı daha perde arkasında/.test(pr.kilit), "kalan 3 itiraf perde kartında: " + pr.kilit);
ok(/arkadaşımın sevgilisine/.test(pr.ilk), "1. sırada en çok tepki alan itiraf var");
ok(pr.sayi === "6", "itiraf sayısı 6 (" + pr.sayi + ")");
ok(!pr.bos, "boş profil yazısı çıkmıyor");
ok(await p.evaluate(() => document.querySelectorAll("#pkSayi > div").length === 3 && !!document.querySelector("#sheet .uyum2 .hat em")), "sayı kutuları (itiraf, tepki, alkış) ve burç uyumu kartı var");
await p.click('#sheet [data-pkt="perde"]'); await p.waitForTimeout(400);
ok(await p.evaluate(() => !!document.querySelector("#sheet .kilitli") && !document.querySelector("#sheet .serit")), "perde arkası sekmesi kapalı perdede kilit kartını gösteriyor");
await p.click('#sheet [data-pkt="en"]'); await p.waitForTimeout(400);
await temizle(); await p.screenshot({ path: `${OUT}/profil-ust.png` });
await p.evaluate(() => { const s = document.querySelector("#sheet"); if (s) s.scrollTop = 99999 }); await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/profil-alt.png` });
// itiraf kartına dokununca itiraf açılır
await p.click("#sheet .kpr .serit .kart"); await p.waitForTimeout(1500);
ok(await p.evaluate(() => /arkadaşımın sevgilisine/.test((document.querySelector("#sheet") || {}).textContent || "")), "profildeki itirafa dokununca itiraf açılıyor");
await p.evaluate(() => closeSheet());
// itirafı olmayan biri: boş yazısı
await p.evaluate(() => { const k = Object.keys(U).find(k => U[k].n === "mavimerdiven"); showProfile(k) });
await p.waitForTimeout(3000);
ok(await p.evaluate(() => !!document.querySelector("#sheet .kpr .bos") && !document.querySelector("#sheet .kilitli")), "itirafı olmayan kişide boş yazısı var, perde kartı yok");
await p.evaluate(() => closeSheet());

// 2) ESKİ İSİM: ad değişince eski itirafların içindeki eski ad güncel adı ezmemeli
const gu = K.gecekusu;
await yaz("users/" + G, { ...gu, n: "yenikus", createdAt: once(60 * 24 * 40), lastSeen: once(1) });
await p.waitForFunction(g => U[g] && U[g].n === "yenikus", G, { timeout: 15000 }).catch(() => {});
// itiraf listesi yeniden gelsin (eski adlı kopya tekrar işlensin)
await yaz("posts/p1", { uid: G, t: ITIRAFLAR[0].t, cat: "ask", r: { bende: 215, saril: 388, yok: 96 }, cm: 3, ts: once(18), a: yazar("gecekusu") });
await p.waitForTimeout(4000);
ok(await p.evaluate(g => U[g] && U[g].n, G) === "yenikus", "ad değişikliğinden sonra eski itiraf yeni adı ezmiyor (" + await p.evaluate(g => U[g] && U[g].n, G) + ")");
await p.evaluate(() => { state.tab = "akis"; render(); scrollTo(0, 0) }); await p.waitForTimeout(800);
ok(await p.evaluate(() => !/gecekuşu/.test(document.querySelector("#view").textContent)), "akışta eski ad (gecekuşu) görünmüyor");

// 3) UYGULAMAYA DÖNÜŞ: arkadayken gelen mesaj, dönünce hemen görünür; bağlantı tazelenir
const KK = uidOf("kedikahve"), CID2 = [ben.uid, KK].sort().join("_");
await p.evaluate(k => { const i = state.chats.findIndex(c => c.u === k); openChat(i) }, KK); await p.waitForTimeout(2000);
await p.evaluate(() => { window.__taze = 0; const f = KDB.baglantiTazele; KDB.baglantiTazele = function () { window.__taze++; return f.apply(this, arguments) };
  window.__gorunum = v => { Object.defineProperty(document, "hidden", { configurable: true, get: () => !v }); Object.defineProperty(document, "visibilityState", { configurable: true, get: () => v ? "visible" : "hidden" }); document.dispatchEvent(new Event("visibilitychange")) } });
await p.evaluate(() => __gorunum(false));
await yaz(`chats/${CID2}/messages/m90`, { uid: KK, t: "Arka plandayken yazdım, görüyor musun?", ts: new Date() });
await p.waitForTimeout(3500);
const t0 = Date.now(); await p.evaluate(() => __gorunum(true));
let geldi = false; try { await p.waitForFunction(() => /Arka plandayken yazdım/.test(document.querySelector("#chat").textContent), null, { timeout: 8000 }); geldi = true } catch (e) {}
ok(geldi, "arkadayken gelen mesaj dönüşte görünüyor (" + (Date.now() - t0) + " ms)");
ok(await p.evaluate(() => window.__taze) === 1, "dönüşte bağlantı bir kez tazelendi");
// kısa süreli gizlenme (3 sn altı) tazeleme yapmaz
await p.evaluate(() => __gorunum(false)); await p.waitForTimeout(500); await p.evaluate(() => __gorunum(true)); await p.waitForTimeout(500);
ok(await p.evaluate(() => window.__taze) === 1, "kısa gizlenmede gereksiz tazeleme yok");
// tazeledikten sonra mesaj göndermek hâlâ çalışıyor
await p.fill("#mIn", "Dönüşten sonra gönderdim"); await p.click("#mGo");
await p.waitForTimeout(3000);
const r = await fetch(`${FS}/v1/projects/${P}/databases/(default)/documents/chats/${CID2}/messages?pageSize=300`, { headers: OWNER }).then(x => x.json());
ok((r.documents || []).some(d => /Dönüşten sonra gönderdim/.test(JSON.stringify(d.fields))), "dönüşten sonra mesaj gönderilebiliyor");
await temizle(); await p.screenshot({ path: `${OUT}/sohbet-donus.png` });

const ciddi = log.filter(l => l.startsWith("HATA"));
ok(!ciddi.length, "sayfada JS hatası yok" + (ciddi.length ? ": " + ciddi.slice(0, 3).join(" | ") : ""));
await browser.close();
console.log(hata ? `\n${hata} kontrol başarısız` : "\nHepsi geçti");
process.exit(hata ? 1 : 0);
