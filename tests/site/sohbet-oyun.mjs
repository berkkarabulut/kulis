// Sohbet oyunları ve sohbet serisi uçtan uca testi (Aralık 2026): iki gerçek tarayıcı (iki kişi) aynı sohbette oyun oynar.
// Oyun kolu, menü, davet kartı, kabul/ret/geri çekme, sıra kuralı, XOX / Bu mu Şu mu / Aynı Anda Aç / 2 Doğru 1 Yalan,
// sonuç kartı, boş sohbet kartı, seri işaretleri ve "seriniz koptu" paneli. Firebase emülatörlerinde (gerçek güvenlik
// kurallarıyla) ve sitenin derlenmiş kopyasında çalışır; canlı veriye dokunmaz. Ekran görüntüleri: telefon (390, 360) ve bilgisayar.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,database --project kulis-1647d "node tests/site/sohbet-oyun.mjs"
import pw from "playwright";
import fs from "node:fs";
const { chromium, devices } = pw;
const SITE = process.env.SITE || "http://localhost:8765/";
const EKRAN = process.env.EKRAN_DIR || "oyun-ekran";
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
async function liste(yol) { const r = await fetch(`${FS}/v1/projects/${P}/databases/(default)/documents/${yol}?pageSize=300`, { headers: OWNER }); return r.ok ? ((await r.json()).documents || []) : []; }
async function sil(yol) { await fetch(`${FS}/v1/projects/${P}/databases/(default)/documents/${yol}`, { method: "DELETE", headers: OWNER }); }
const b64 = o => Buffer.from(JSON.stringify(o)).toString("base64url");
const anahtar = uid => { const t = Math.floor(Date.now() / 1000);
  return b64({ alg: "none", typ: "JWT" }) + "." + b64({ iss: "bot@kulis.test", sub: "bot@kulis.test", aud: "https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit", iat: t, exp: t + 3600, uid }) + "."; };
const gun = o => new Date(Date.now() + 3 * 36e5 + o * 864e5).toISOString().slice(0, 10);

const A = { uid: "oyAyse000000000000000000001", n: "oy_ayse", g: "Kadın", s: "yengec", c: "#FF8A65" };
const B = { uid: "oyMert000000000000000000002", n: "oy_mert", g: "Erkek", s: "akrep", c: "#7CC4FF" };
const C = { uid: "oyCan0000000000000000000003", n: "oy_can", g: "Erkek", s: "koc", c: "#9CCC65" };
const D = { uid: "oyDeniz00000000000000000004", n: "oy_deniz", g: "Erkek", s: "balik", c: "#B98CFF" };
const E = { uid: "oyEmre000000000000000000005", n: "oy_emre", g: "Erkek", s: "aslan", c: "#FFD54F" };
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
async function sohbetKur() {
  // canlıdaki gibi açılış dönemi (web tamamen ücretsiz): uzun test oyun kartlarıyla 20 mesaj sınırına takılmasın
  await yaz("config/genel", { acilis: true });
  // Ayşe–Mert: 7 günlük seri bugün tamamlanmış (başlıkta işaret + "7 gündür" satırı)
  await yaz("chats/" + cid(A, B), { members: [A.uid, B.uid].sort(), reqBy: A.uid, status: "open", match: false, from: null, last: "selam", lastBy: B.uid, lastAt: once(3), n: 2,
    seri: { n: 7, gun: gun(0), en: 7, g: { [A.uid]: gun(0), [B.uid]: gun(0) } } });
  await yaz(`chats/${cid(A, B)}/messages/b0`, { uid: A.uid, t: "nasılsın", ts: once(4) });
  await yaz(`chats/${cid(A, B)}/messages/b1`, { uid: B.uid, t: "selam", ts: once(3) });
  // Ayşe–Can: yeni eşleşme, hiç mesaj yok (boş sohbet kartı)
  await yaz("chats/" + cid(A, C), { members: [A.uid, C.uid].sort(), reqBy: C.uid, status: "open", match: true, from: null, last: null, lastBy: C.uid, lastAt: once(10) });
  // Ayşe–Deniz: 12 günlük seri dün kaçmış (kurtarılabilir)
  await yaz("chats/" + cid(A, D), { members: [A.uid, D.uid].sort(), reqBy: A.uid, status: "open", match: false, from: null, last: "görüşürüz", lastBy: D.uid, lastAt: once(60 * 30), n: 1,
    seri: { n: 12, gun: gun(-2), en: 12, g: { [A.uid]: gun(-2), [D.uid]: gun(-2) } } });
  await yaz(`chats/${cid(A, D)}/messages/d1`, { uid: D.uid, t: "görüşürüz", ts: once(60 * 30) });
  // Ayşe–Emre: 5 günlük seri dün sayılmış, bugün henüz yazılmamış (canlı)
  await yaz("chats/" + cid(A, E), { members: [A.uid, E.uid].sort(), reqBy: A.uid, status: "open", match: false, from: null, last: "yarın konuşuruz", lastBy: E.uid, lastAt: once(60 * 20), n: 1,
    seri: { n: 5, gun: gun(-1), en: 5, g: { [A.uid]: gun(-1), [E.uid]: gun(-1) } } });
  await yaz(`chats/${cid(A, E)}/messages/e1`, { uid: E.uid, t: "yarın konuşuruz", ts: once(60 * 20) });
}
await sohbetKur();
console.log("Hazırlık tamam");
const browser = await chromium.launch();
const sonuc = [];
const kaydet = (ad, ok, not = "") => { sonuc.push({ ad, ok }); console.log(`${ok ? "✅" : "❌"} ${ad}${not && !ok ? " — " + not : ""}`); };
async function ac(b, cihaz) {
  const ctx = await browser.newContext({ ...cihaz, locale: "tr-TR", serviceWorkers: "block" });
  await ctx.addInitScript(() => { try { localStorage.setItem("kulis_cerez", "0"); localStorage.setItem("arcana_consent", "no") } catch (e) {} });
  const p = await ctx.newPage(); p._hata = [];
  p.on("pageerror", e => p._hata.push(String(e).slice(0, 240)));
  p.on("dialog", d => d.accept());
  await p.goto(SITE + "?emu=1");
  await p.waitForFunction(() => window.KDB && window.__emuGiris, null, { timeout: 20000 });
  await p.evaluate(async t => { const c = await window.__emuGiris(t); await remoteAfterAuth(c.user, "google"); }, anahtar(b.uid));
  await p.waitForFunction(() => typeof state !== "undefined" && state.me && state.chats && state.chats.length > 0, null, { timeout: 25000 });
  await p.evaluate(() => { const c = document.querySelector("#ckb"); c && c.remove() });
  await p.waitForSelector("#ckNo", { timeout: 3000 }).then(() => p.click("#ckNo")).catch(() => {});
  await p.waitForTimeout(1200);
  await p.evaluate(() => { try { closeSheet() } catch (e) {} });
  return { ctx, p };
}
const bekle = async (p, fn, ms = 10000, arg) => { try { await p.waitForFunction(fn, arg, { timeout: ms, polling: 120 }); return true } catch (e) { return false } };
const tasma = p => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
const sohbetAc = async (p, uid) => { await p.evaluate(u => { closeSheet(); state.tab = "mesajlar"; render(); const i = state.chats.findIndex(c => c.u === u); openChat(i) }, uid);
  await bekle(p, u => document.querySelector("#chat.open") && state.chats[openIdx] && state.chats[openIdx].u === u && SOY.hazir, 10000, uid); await p.waitForTimeout(400); };
const foto = async (p, ad) => { await p.waitForTimeout(450); await p.screenshot({ path: `${EKRAN}/${ad}.png` });
  if (process.env.EKRAN_LOG) { const b = await p.screenshot({ type: "jpeg", quality: 55, scale: "css" }); console.log(`EKRAN ${ad} ${b.toString("base64")}`); } };
const CIHAZLAR = [["iphone", devices["iPhone 13"]], ["dar360", { viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }], ["bilgisayar", { viewport: { width: 1280, height: 800 } }]];
const oyunSayisi = async () => (await liste(`chats/${cid(A, B)}/oyunlar`)).length;
const canliOyun = p => p.evaluate(() => { const o = oyCanli(); return o ? o.id : null });
const ekranAcik = p => p.evaluate(() => !!document.querySelector("#oyEkran.acik"));
// Ayşe davet eder, Mert kabul eder; ikisinde de oyun ekranı açık döner
async function baslat(pa, pb, k, on) {
  await pa.evaluate(() => { oyEkranKapat(); closeSheet() });
  await pb.evaluate(() => { oyEkranKapat(); closeSheet() });
  await pa.waitForTimeout(1300); // mesaj hız sınırı (1 sn)
  await pa.click("#oyB");
  await bekle(pa, () => document.querySelectorAll("#sheet [data-oyk]").length >= 4, 5000);
  await pa.click(`#sheet [data-oyk="${k}"]`);
  let ok = await bekle(pa, kk => { const o = oyCanli(); return o && o.k === kk && o.du === "davet" && [...document.querySelectorAll("#msgs .oy-davet.ben")].some(x => /Cevap bekleniyor/.test(x.textContent)) }, 10000, k);
  kaydet(on + `${k}: davet kartı gönderende 'Cevap bekleniyor' diyor`, ok);
  ok = await bekle(pb, kk => { const o = oyCanli(); return o && o.k === kk && !!document.querySelector("#msgs [data-oy-kabul]") }, 10000, k);
  kaydet(on + `${k}: davet karşı tarafa 'Kabul et' ile düşüyor`, ok);
  await pb.click("#msgs [data-oy-kabul]");
  ok = await bekle(pb, () => !!document.querySelector("#oyEkran.acik") && oyCanli() && oyCanli().du === "aktif", 10000);
  kaydet(on + `${k}: kabul edince oyun ekranı açılıyor`, ok);
  ok = await bekle(pa, () => !!document.querySelector("#msgs [data-oy-ac]") && oyCanli() && oyCanli().du === "aktif", 10000);
  kaydet(on + `${k}: davet edende kart 'Oyuna dön'e dönüyor`, ok);
  const gid = await canliOyun(pa);
  await pa.click(`#msgs [data-oy-ac="${gid}"]`);
  await bekle(pa, kk => !!document.querySelector("#oyEkran.acik") && document.querySelector("#oyEkran .oy-e-" + kk), 5000, k);
}
const sonucKarti = (p, k) => bekle(p, kk => [...document.querySelectorAll("#msgs .oy-sonuc")].some(x => x.closest(".m") && SOY.liste.some(o => o.k === kk && o.du === "bitti")), 12000, k);

let ilk = true;
for (const [cad, cihaz] of CIHAZLAR) {
  const on = `[${cad}] `;
  const { ctx: ca, p: pa } = await ac(A, cihaz);
  const { ctx: cb, p: pb } = await ac(B, devices["iPhone 13"]);
  // ---- Seri: liste ----
  await pa.evaluate(() => { closeSheet(); state.tab = "mesajlar"; render(); scrollTo(0, 0) });
  let ok = await bekle(pa, () => document.querySelectorAll("#view .row[data-chat] .sseri").length >= 2, 8000);
  const seriler = await pa.evaluate(() => [...document.querySelectorAll("#view .row[data-chat]")].map(r => { const c = state.chats[+r.dataset.chat]; const s = r.querySelector(".sseri b"); return (U[c.u] || {}).n + ":" + (s ? s.textContent : "-") }));
  kaydet(on + "Mesajlar listesinde seri işaretleri doğru (Mert 7, Emre 5, Deniz yok, Can yok)",
    ok && seriler.includes("oy_mert:7") && seriler.includes("oy_emre:5") && seriler.includes("oy_deniz:-") && seriler.includes("oy_can:-"), seriler.join(", "));
  const aksam = new Date(Date.now() + 3 * 36e5).getUTCHours() >= 18;
  const uyari = await pa.evaluate(() => { const u = document.querySelector("#sseriUyari"); return u ? u.textContent : "" });
  kaydet(on + `Bitmek üzere uyarısı ${aksam ? "akşam çıkıyor" : "18:00'den önce çıkmıyor"}`, aksam ? /oy_emre ile seriniz bu gece bitiyor/.test(uyari) : !uyari, uyari);
  { const t = await tasma(pa); kaydet(on + "Sayfa yana taşmıyor (Mesajlar)", t <= 2, t + "px"); }
  await foto(pa, cad + "-01-mesajlar-seri");
  // ---- Seri: sohbet başlığı ve 7. gün satırı ----
  await sohbetAc(pa, B.uid); await sohbetAc(pb, A.uid);
  kaydet(on + "Sohbet başlığında 7 günlük seri işareti var", await pa.evaluate(() => (document.querySelector("#chatIn .chat-h .sseri b") || {}).textContent === "7"));
  kaydet(on + "Mesajların arasında '7 gündür her gün konuşuyorsunuz' satırı var", await pa.evaluate(() => /7 gündür her gün konuşuyorsunuz/.test((document.querySelector("#msgs .sseri-sys") || {}).textContent || "")));
  kaydet(on + "Yazma kutusunda oyun kolu var", await pa.evaluate(() => !!document.querySelector("#chatIn .composer #oyB")));
  if (ilk) kaydet(on + "Oyun kolunda 'yeni' noktası var (ilk kez)", await pa.evaluate(() => document.querySelector("#oyB").classList.contains("yeni")));
  { const r = await pa.evaluate(() => { const k = document.querySelector("#chatIn .composer .box"), t = document.querySelector("#mIn"); return { kutu: k.scrollWidth - k.clientWidth, yazi: t.getBoundingClientRect().width } });
    kaydet(on + "Yazma kutusu taşmıyor, yazı alanı yeterince geniş", r.kutu <= 1 && r.yazi >= 100, JSON.stringify(r));
    await pa.fill("#mIn", "biraz uzun bir mesaj yazıyorum");
    const g = await pa.evaluate(() => ({ w: document.querySelector("#mIn").getBoundingClientRect().width, tb: [...document.querySelectorAll("#chatIn .composer .box>.tb:not(#emoB)")].filter(x => x.offsetWidth).length, genis: innerWidth > 600 }));
    kaydet(on + "Telefonda yazarken yan butonlar çekiliyor, yazı alanı genişliyor", g.genis || (g.tb === 0 && g.w >= 200), JSON.stringify(g));
    await pa.fill("#mIn", "");
    kaydet(on + "Yazı silinince butonlar geri geliyor", await pa.evaluate(() => [...document.querySelectorAll("#chatIn .composer .box>.tb")].filter(x => x.offsetWidth).length >= 3)); }
  await foto(pa, cad + "-02-sohbet-seri");
  // ---- Menü ----
  await pa.click("#oyB");
  ok = await bekle(pa, () => document.querySelectorAll("#sheet [data-oyk]").length === 13, 5000);
  kaydet(on + "Oyun koluna dokununca 13 oyunluk menü açılıyor", ok, String(await pa.evaluate(() => document.querySelectorAll("#sheet [data-oyk]").length)));
  kaydet(on + "Menü başlığı 'Oyun zamanı!'", await pa.evaluate(() => /Oyun zamanı!/.test(document.querySelector("#sheet .oy-menu h2").textContent)));
  kaydet(on + "Kola dokununca 'yeni' noktası kalkıyor", await pa.evaluate(() => !document.querySelector("#oyB").classList.contains("yeni")));
  { const t = await pa.evaluate(() => { const s = document.querySelector("#sheet"); return s.scrollWidth - s.clientWidth }); kaydet(on + "Menü yana taşmıyor", t <= 1, t + "px"); }
  await foto(pa, cad + "-03-menu");
  await pa.evaluate(() => closeSheet());
  await pa.waitForTimeout(500);
  kaydet(on + "Menü kapanınca pencere oyun rengini bırakıyor", await pa.evaluate(() => !document.querySelector("#sheet").classList.contains("oy-sheet")));

  // ---- XOX: davet, geri çekme ----
  await pa.waitForTimeout(1300);
  await pa.click("#oyB"); await bekle(pa, () => !!document.querySelector('#sheet [data-oyk="xox"]'), 5000);
  await pa.click('#sheet [data-oyk="xox"]');
  ok = await bekle(pa, () => oyCanli() && oyCanli().du === "davet" && !!document.querySelector("#msgs [data-oy-geri]"), 10000);
  kaydet(on + "XOX daveti gidiyor, gönderende 'Geri çek' var", ok);
  await foto(pa, cad + "-04-davet-gonderen");
  await bekle(pb, () => !!document.querySelector("#msgs [data-oy-kabul]"), 10000);
  await foto(pb, cad + "-05-davet-alan");
  kaydet(on + "Sohbet listesinde son mesaj olarak davet görünüyor", await pb.evaluate(() => /XOX oynamaya çağırdı/.test(state.chats.find(c => c.u === "oyAyse000000000000000000001").last || "")));
  // süren davet varken ikinci davet açılmaz
  await pa.waitForTimeout(1300);
  const once2 = await oyunSayisi();
  await pa.click("#oyB"); await bekle(pa, () => !!document.querySelector('#sheet [data-oyk="bumu"]'), 5000); await pa.click('#sheet [data-oyk="bumu"]');
  await pa.waitForTimeout(1500);
  kaydet(on + "Bekleyen davet varken ikinci oyun açılmıyor", (await oyunSayisi()) === once2 && await ekranAcik(pa));
  await pa.evaluate(() => oyEkranKapat());
  await pa.click("#msgs [data-oy-geri]");
  ok = await bekle(pa, () => !oyCanli() && SOY.liste[0].du === "iptal", 8000);
  kaydet(on + "Davet geri çekilebiliyor", ok);
  ok = await bekle(pb, () => !document.querySelector("#msgs [data-oy-kabul]") && /iptal/.test([...document.querySelectorAll("#msgs .oy-davet")].pop().textContent), 8000);
  kaydet(on + "Geri çekilen davet karşı tarafta 'iptal edildi' görünüyor", ok);
  // ---- Ret ----
  await pa.waitForTimeout(1300);
  await pa.click("#oyB"); await bekle(pa, () => !!document.querySelector('#sheet [data-oyk="xox"]'), 5000); await pa.click('#sheet [data-oyk="xox"]');
  await bekle(pb, () => !!document.querySelector("#msgs [data-oy-red]"), 10000);
  await pb.click("#msgs [data-oy-red]");
  ok = await bekle(pa, () => !oyCanli() && /sonraya bıraktı/.test([...document.querySelectorAll("#msgs .oy-davet")].pop().textContent), 8000);
  kaydet(on + "'Sonra' deyince davet eden 'sonraya bıraktı' görüyor", ok);

  // ---- XOX oyunu ----
  await baslat(pa, pb, "xox", on);
  await foto(pb, cad + "-06-xox-basladi-mert");
  kaydet(on + "XOX: sıra davet edende (X), Mert'in kareleri kapalı", await pb.evaluate(() => [...document.querySelectorAll("#oyEkran [data-xox]")].every(b => b.disabled)));
  const oyna = async (p, i, sonraki) => { await p.click(`#oyEkran [data-xox="${i}"]`); await bekle(sonraki, ii => !document.querySelector(`#oyEkran [data-xox="${ii}"]`) || document.querySelector(`#oyEkran [data-xox="${ii}"] svg`), 8000, i); };
  await oyna(pa, 0, pb); await oyna(pb, 3, pa); await oyna(pa, 1, pb);
  // sıra Mert'te değilken Ayşe tıklayamıyor
  kaydet(on + "XOX: hamleden sonra kareler en geç 1 sn içinde kapanıyor", await bekle(pa, () => { const l = [...document.querySelectorAll("#oyEkran [data-xox]")]; return l.length === 9 && l.every(b => b.disabled) }, 1000));
  await foto(pa, cad + "-07-xox-oyun-ortasi");
  await oyna(pb, 4, pa); await oyna(pa, 2, pb);
  ok = await bekle(pa, () => /Kazandın!/.test((document.querySelector("#oyEkran .oy-hap") || {}).textContent || "") && document.querySelectorAll("#oyEkran .oy-kare.kazan").length === 3, 8000);
  kaydet(on + "XOX: üçü yan yana gelince 'Kazandın!' ve kazanan hat yanıyor", ok);
  ok = await bekle(pb, () => /oy_ayse kazandı/.test((document.querySelector("#oyEkran .oy-hap") || {}).textContent || ""), 8000);
  kaydet(on + "XOX: karşı taraf 'oy_ayse kazandı' görüyor", ok);
  kaydet(on + "XOX: bitince Rövanş butonu çıkıyor", await pa.evaluate(() => !!document.querySelector("#oyRovans")));
  { const t = await tasma(pa); kaydet(on + "Oyun ekranı yana taşmıyor (XOX)", t <= 2, t + "px"); }
  await foto(pa, cad + "-08-xox-kazandi");
  await foto(pb, cad + "-09-xox-kaybetti");
  await pa.evaluate(() => oyEkranKapat()); await pb.evaluate(() => oyEkranKapat());
  ok = await bekle(pa, () => [...document.querySelectorAll("#msgs .oy-sonuc")].some(x => /KAZANDIN/.test(x.textContent)), 12000);
  kaydet(on + "XOX: sohbete sonuç kartı düşüyor (KAZANDIN)", ok);
  ok = await bekle(pb, () => [...document.querySelectorAll("#msgs .oy-sonuc")].some(x => /KAYBETTİN/.test(x.textContent)), 12000);
  kaydet(on + "XOX: karşı tarafta sonuç kartı KAYBETTİN diyor", ok);
  await foto(pa, cad + "-10-sonuc-karti");
  // ---- Bu mu Şu mu ----
  await baslat(pa, pb, "bumu", on);
  await foto(pa, cad + "-11-bumu-soru");
  for (const p of [pa, pb]) await p.evaluate(() => { window.__t = []; const t = document.querySelector("#toast"); new MutationObserver(() => window.__t.push(t.textContent)).observe(t, { childList: true, characterData: true, subtree: true }); });
  const hazirMi = async (p, i, ad) => { const h = await bekle(p, ii => (document.querySelector("#oyEkran .oy-ilerle") || {}).textContent === `SORU ${ii + 1} / 10` && !document.querySelector("#oyEkran [data-bumu]").disabled, 10000, i);
    if (!h) console.log(`  (bumu ${ad} soru ${i + 1} hazır değil: ${await p.evaluate(() => JSON.stringify({ e: (document.querySelector("#oyEkran .oy-ilerle") || {}).textContent, st: SOY.liste[0] && SOY.liste[0].st && SOY.liste[0].st.c, v: SOY.liste[0] && SOY.liste[0].v, t: window.__t, m: SOY.mesgul }))})`); return h };
  for (let i = 0; i < 10; i++) {
    const sb = i % 2 ? "b" : "a";
    if (i % 3 === 0) {
      // ikisi aynı anda dokunuyor: geç kalanın cevabı kaybolmamalı
      await hazirMi(pa, i, "Ayşe"); await hazirMi(pb, i, "Mert");
      await Promise.all([pa.click(`#oyEkran [data-bumu="a"]`), pb.click(`#oyEkran [data-bumu="${sb}"]`)]);
    } else {
      await hazirMi(pa, i, "Ayşe"); await pa.click(`#oyEkran [data-bumu="a"]`);
      await hazirMi(pb, i, "Mert"); await pb.click(`#oyEkran [data-bumu="${sb}"]`);
    }
  }
  ok = await bekle(pa, () => /%50/.test((document.querySelector("#oyEkran .oy-skor") || {}).textContent || ""), 10000);
  kaydet(on + "Bu mu Şu mu: 10 soru bitince %50 uyum (5/10 aynı), aynı anda dokunuşlarda cevap kaybolmuyor", ok);
  kaydet(on + "Bu mu Şu mu: hiç hata mesajı çıkmadı", await pa.evaluate(() => !(window.__t || []).some(x => /Olmadı/.test(x))) && await pb.evaluate(() => !(window.__t || []).some(x => /Olmadı/.test(x))));
  kaydet(on + "Bu mu Şu mu: cevap listesi 10 satır", await pa.evaluate(() => document.querySelectorAll("#oyEkran .oy-liste li").length === 10));
  await foto(pa, cad + "-12-bumu-sonuc");
  // ---- Aynı Anda Aç ----
  await baslat(pa, pb, "acil", on);
  await foto(pa, cad + "-13-acil-soru");
  // "Başka soru" cevap yazılmadan önce çalışıyor
  const s1 = await pa.evaluate(() => document.querySelector("#oyEkran .oy-soru").textContent);
  await pa.click("#acilBaska");
  ok = await bekle(pa, s => document.querySelector("#oyEkran .oy-soru") && document.querySelector("#oyEkran .oy-soru").textContent !== s, 8000, s1);
  kaydet(on + "Aynı Anda Aç: 'Başka soru' soruyu değiştiriyor", ok);
  await pa.click("#acilCesur");
  ok = await bekle(pa, () => /CESUR/.test((document.querySelector("#oyEkran .oy-soru-etk") || {}).textContent || ""), 8000);
  kaydet(on + "Aynı Anda Aç: 'Daha cesur soru' cesur soru getiriyor", ok);
  for (let i = 0; i < 5; i++) {
    await bekle(pa, () => !!document.querySelector("#acilIn"), 8000);
    await pa.fill("#acilIn", "Ayşe cevap " + (i + 1)); await pa.click("#acilGo");
    ok = await bekle(pb, () => document.querySelector("#oyEkran .oy-cevap:not(.ben)") && /Cevabı hazır/.test(document.querySelector("#oyEkran .oy-cevap:not(.ben)").textContent) && !/Ayşe cevap/.test(document.querySelector("#oyEkran").textContent), 8000);
    if (i === 0) { kaydet(on + "Aynı Anda Aç: karşı tarafın cevabı kendisi yazana kadar gizli", ok); await foto(pb, cad + "-14-acil-gizli"); }
    await bekle(pb, () => !!document.querySelector("#acilIn"), 8000);
    await pb.fill("#acilIn", "Mert cevap " + (i + 1)); await pb.click("#acilGo");
    if (i < 4) {
      ok = await bekle(pa, ii => new RegExp("Mert cevap " + (ii + 1)).test(document.querySelector("#oyEkran").textContent) && !!document.querySelector("#acilSonra"), 8000, i);
      if (i === 0) { kaydet(on + "Aynı Anda Aç: ikisi de yazınca iki cevap birlikte açılıyor", ok); await foto(pa, cad + "-15-acil-acildi"); }
      await pa.click("#acilSonra");
    }
  }
  ok = await bekle(pa, () => document.querySelectorAll("#oyEkran .oy-acil-l li").length === 5 && /Mert cevap 5/.test(document.querySelector("#oyEkran").textContent), 10000);
  kaydet(on + "Aynı Anda Aç: 5 soru bitince bütün cevaplar listeleniyor", ok);
  await foto(pa, cad + "-16-acil-son");
  // ---- 2 Doğru 1 Yalan ----
  await baslat(pa, pb, "yalan", on);
  await foto(pa, cad + "-17-yalan-yaz");
  const doldur = async (p, l, yalan) => { for (let i = 0; i < 3; i++) await p.fill("#yl" + i, l[i]); await p.check(`#oyEkran input[name=ylL][value="${yalan}"]`); await p.click("#ylGo"); };
  await doldur(pa, ["Hiç denize girmedim", "Bir konserde sahneye çıktım", "Gece 3'ten önce uyumam"], 1);
  ok = await bekle(pa, () => /kendi üç şeyini yazıyor/.test(document.querySelector("#oyEkran").textContent), 8000);
  kaydet(on + "2 Doğru 1 Yalan: yazınca karşı tarafı bekliyor", ok);
  await doldur(pb, ["Üç dil biliyorum", "Hiç uçağa binmedim", "Kedim var"], 2);
  ok = await bekle(pb, () => document.querySelectorAll("#oyEkran [data-yalan]").length === 3 && /Hiç denize girmedim/.test(document.querySelector("#oyEkran").textContent), 8000);
  kaydet(on + "2 Doğru 1 Yalan: karşının üç cümlesi kart olarak geliyor", ok);
  await foto(pb, cad + "-18-yalan-tahmin");
  await pb.click('#oyEkran [data-yalan="1"]'); // doğru tahmin
  ok = await bekle(pb, () => !!document.querySelector("#oyEkran .oy-damga") && /\+10/.test(document.querySelector("#oyEkran").textContent), 8000);
  kaydet(on + "2 Doğru 1 Yalan: doğru tahminde YALAN damgası ve +10", ok);
  await bekle(pa, () => document.querySelectorAll("#oyEkran [data-yalan]").length === 3, 8000);
  await pa.click('#oyEkran [data-yalan="0"]'); // yanlış tahmin
  ok = await bekle(pb, () => /Kazandın!/.test((document.querySelector("#oyEkran .oy-hap") || {}).textContent || ""), 10000);
  kaydet(on + "2 Doğru 1 Yalan: bilen kazanıyor", ok);
  ok = await bekle(pa, () => /oy_mert kazandı/.test((document.querySelector("#oyEkran .oy-hap") || {}).textContent || ""), 10000);
  kaydet(on + "2 Doğru 1 Yalan: bilemeyen 'oy_mert kazandı' görüyor", ok);
  await foto(pa, cad + "-19-yalan-sonuc");
  // ---- 4'lü Bağla ----
  await baslat(pa, pb, "dort", on);
  const dortOyna = async (p, x, diger) => { await bekle(p, xx => { const b = document.querySelector(`#oyEkran [data-dort="${xx}"]`); return b && !b.disabled }, 8000, x); await p.click(`#oyEkran [data-dort="${x}"]`); await p.waitForTimeout(250); };
  for (const [p, x] of [[pa, 0], [pb, 1], [pa, 0], [pb, 1], [pa, 0], [pb, 1]]) await dortOyna(p, x);
  await foto(pa, cad + "-22-dort-orta");
  await dortOyna(pa, 0);
  ok = await bekle(pa, () => /Kazandın!/.test((document.querySelector("#oyEkran .oy-hap") || {}).textContent || "") && document.querySelectorAll("#oyEkran .oy-tas4.kazan").length === 4, 8000);
  kaydet(on + "4'lü Bağla: dört taş üst üste gelince kazanılıyor, taşlar işaretleniyor", ok);
  ok = await bekle(pb, () => /oy_ayse kazandı/.test((document.querySelector("#oyEkran .oy-hap") || {}).textContent || ""), 8000);
  kaydet(on + "4'lü Bağla: karşı taraf kaybettiğini görüyor", ok);
  { const t = await tasma(pa); kaydet(on + "Oyun ekranı yana taşmıyor (4'lü Bağla)", t <= 2, t + "px"); }
  await foto(pa, cad + "-23-dort-son");
  // ---- Beni Ne Kadar Tanıyorsun ----
  await baslat(pa, pb, "tani", on);
  await foto(pa, cad + "-24-tani-soru");
  for (let i = 0; i < 5; i++) {
    for (const [p, tah] of [[pa, 0], [pb, 1]]) {
      await bekle(p, ii => (document.querySelector("#oyEkran .oy-ilerle") || {}).textContent === `SORU ${ii + 1} / 5` && !!document.querySelector('#oyEkran [data-tken="0"]'), 10000, i);
      await p.click('#oyEkran [data-tken="0"]');
      await bekle(p, () => !!document.querySelector('#oyEkran [data-ttah]'), 5000);
      if (i === 0 && p === pa) await foto(pa, cad + "-25-tani-tahmin");
      await p.click(`#oyEkran [data-ttah="${tah}"]`);
    }
  }
  ok = await bekle(pa, () => /%50/.test((document.querySelector("#oyEkran .oy-kalp b") || {}).textContent || "") && /Sen 5\/5 bildin/.test(document.querySelector("#oyEkran").textContent), 10000);
  kaydet(on + "Beni Ne Kadar Tanıyorsun: Ayşe 5/5, Mert 0/5, uyum %50", ok);
  await foto(pa, cad + "-26-tani-son");
  // ---- Burç Uyumu ----
  await baslat(pa, pb, "burc", on);
  ok = await bekle(pa, () => /%\d+/.test((document.querySelector("#oyEkran .oy-buyuk.altin") || {}).textContent || "") && /Eğlence amaçlıdır/.test(document.querySelector("#oyEkran").textContent), 10000);
  kaydet(on + "Burç Uyumu: kabul edilince sonuç iki tarafta da açılıyor", ok && await bekle(pb, () => !!document.querySelector("#oyEkran .oy-buyuk.altin"), 8000));
  kaydet(on + "Burç Uyumu: iki tarafın burcu doğru (Yengeç ve Akrep)", await pa.evaluate(() => /Yengeç/.test(document.querySelector("#oyEkran").textContent) && /Akrep/.test(document.querySelector("#oyEkran").textContent)));
  await foto(pa, cad + "-27-burc");
  // ---- Doğruluk mu Cesaret mi ----
  await baslat(pa, pb, "dc", on);
  await bekle(pa, () => !!document.querySelector('#oyEkran [data-dc="d"]'), 8000);
  await foto(pa, cad + "-28-dc-sec");
  await pa.click('#oyEkran [data-dc="d"]');
  await bekle(pa, () => !!document.querySelector("#dcIn"), 8000);
  await foto(pa, cad + "-29-dc-soru");
  await pa.fill("#dcIn", "Dün akşam"); await pa.click("#dcGo");
  ok = await bekle(pb, () => !!document.querySelector('#oyEkran [data-dc="c"]') && /Dün akşam/.test(document.querySelector("#oyEkran").textContent), 8000);
  kaydet(on + "Doğruluk mu Cesaret mi: cevap karşıya geçiyor, sıra karşıya dönüyor", ok);
  await pb.click('#oyEkran [data-dc="c"]'); await bekle(pb, () => !!document.querySelector("#dcGo"), 8000); await pb.click("#dcGo");
  await bekle(pa, () => !!document.querySelector('#oyEkran [data-dc="d"]'), 8000); await pa.click('#oyEkran [data-dc="d"]');
  await bekle(pa, () => !!document.querySelector("#dcPas"), 8000); await pa.click("#dcPas");
  await bekle(pb, () => !!document.querySelector("#dcBitir") && !!document.querySelector('#oyEkran [data-dc="d"]'), 8000); await pb.click("#dcBitir");
  ok = await bekle(pa, () => /3 tur oynadınız/.test(document.querySelector("#oyEkran").textContent), 8000);
  kaydet(on + "Doğruluk mu Cesaret mi: 3 tur sonra bitirilince özet çıkıyor (pas dahil)", ok);
  await foto(pa, cad + "-30-dc-son");
  // ---- Emojiyle Bul ----
  await baslat(pa, pb, "emoji", on);
  await foto(pa, cad + "-31-emoji");
  for (let i = 0; i < 6; i++) {
    const p = i % 2 ? pb : pa;
    await bekle(p, ii => (document.querySelector("#oyEkran .oy-ilerle") || {}).textContent.startsWith(`TUR ${ii + 1} / 6`) && !!document.querySelector("#oyEkran [data-emoji]:not([disabled])"), 10000, i);
    const sec = await p.evaluate(ii => { const o = SOY.liste[0], d = EMOJI_BUL[o.st.q[ii]][1], l = [...document.querySelectorAll("#oyEkran [data-emoji]")].map(b => b.dataset.emoji); return ii % 2 ? l.find(x => x !== d) : d }, i);
    await p.click(`#oyEkran [data-emoji="${sec}"]`);
  }
  ok = await bekle(pa, () => /Kazandın!/.test((document.querySelector("#oyEkran .oy-hap") || {}).textContent || "") && /60 – 0/.test(document.querySelector("#oyEkran .oy-skor").textContent), 10000);
  kaydet(on + "Emojiyle Bul: 6 tur, doğru bilen 60-0 kazanıyor", ok);
  kaydet(on + "Emojiyle Bul: şıklar iki tarafta aynı ve doğru cevap içinde", await pa.evaluate(() => { const o = SOY.liste[0]; return [0, 1, 2, 3, 4, 5].every(i => emojiSiklar(o, i).includes(EMOJI_BUL[o.st.q[i]][1]) && emojiSiklar(o, i).length === 4) }));
  await foto(pa, cad + "-32-emoji-son");
  // ---- Amiral Battı ----
  await baslat(pa, pb, "amiral", on);
  await bekle(pa, () => !!document.querySelector("#amHazir"), 8000);
  kaydet(on + "Amiral Battı: gemiler otomatik diziliyor (12 hücre)", await pa.evaluate(() => document.querySelectorAll("#oyEkran .oy-am-k.gemi").length === 12));
  await pa.click("#amKaristir"); await foto(pa, cad + "-33-amiral-diz");
  await pa.click("#amHazir");
  ok = await bekle(pa, () => /gemilerini diziyor/.test(document.querySelector("#oyEkran").textContent), 8000);
  kaydet(on + "Amiral Battı: hazır olan karşıyı bekliyor", ok);
  await bekle(pb, () => !!document.querySelector("#amHazir"), 8000); await pb.click("#amHazir");
  ok = await bekle(pa, () => !!document.querySelector("#oyEkran [data-am]"), 10000);
  kaydet(on + "Amiral Battı: ikisi de hazır olunca savaş başlıyor, sıra davet edende", ok);
  kaydet(on + "Amiral Battı: rakibin gemileri görünmüyor", await pa.evaluate(() => document.querySelectorAll("#oyEkran .deniz .oy-am-k.gemi").length === 0) && await pb.evaluate(() => document.querySelectorAll("#oyEkran .deniz .oy-am-k.gemi").length === 0));
  const gemiB = await pa.evaluate(() => { const o = SOY.liste[0]; return o.st.g[o.to].flat() });
  const gemiA = await pa.evaluate(() => { const o = SOY.liste[0]; return o.st.g[o.by].flat() });
  const bos = (g) => { for (let c = 0; c < 64; c++) if (!g.includes(c)) return c; };
  const ates = async (p, c) => { await bekle(p, cc => !!document.querySelector(`#oyEkran [data-am="${cc}"]`), 8000, c); await p.click(`#oyEkran [data-am="${c}"]`); await bekle(p, () => !!document.querySelector("#amAtes:not([disabled])"), 3000); await p.click("#amAtes"); await p.waitForTimeout(300); };
  await ates(pa, bos(gemiB));
  ok = await bekle(pb, () => !!document.querySelector("#oyEkran [data-am]"), 8000);
  kaydet(on + "Amiral Battı: karavana atınca sıra karşıya geçiyor", ok);
  await foto(pb, cad + "-34-amiral-mert");
  await ates(pb, bos(gemiA));
  for (const c of gemiB) await ates(pa, c);
  ok = await bekle(pa, () => /Kazandın/.test((document.querySelector("#oyEkran .oy-hap") || {}).textContent || ""), 10000);
  kaydet(on + "Amiral Battı: isabet eden tekrar atıyor, bütün gemileri batıran kazanıyor", ok);
  { const t = await tasma(pa); kaydet(on + "Oyun ekranı yana taşmıyor (Amiral Battı)", t <= 2, t + "px"); }
  await foto(pa, cad + "-35-amiral-son");
  // ---- Balon Patlat ----
  await baslat(pa, pb, "balon", on);
  await bekle(pa, () => !!document.querySelector("#blK"), 8000);
  await pa.click("#blOner"); kaydet(on + "Balon Patlat: 'Bana kelime öner' kelime ve ipucu dolduruyor", await pa.evaluate(() => BL_KELIME.test(document.querySelector("#blK").value) && document.querySelector("#blI").value.length > 3));
  await pa.fill("#blK", "taxi"); await pa.click("#blGo"); await pa.waitForTimeout(300); kaydet(on + "Balon Patlat: klavyede olmayan harfli kelime gitmiyor", await pa.evaluate(() => /klavyesinde yok/.test(document.querySelector("#toast").textContent) && !!document.querySelector("#blK")));
  await pa.fill("#blK", "kulis"); await pa.fill("#blI", "Bir uygulama"); await foto(pa, cad + "-36-balon-kelime"); await pa.click("#blGo");
  ok = await bekle(pb, () => document.querySelectorAll("#oyEkran .oy-harf-k").length === 5 && /Bir uygulama/.test(document.querySelector("#oyEkran").textContent), 8000);
  kaydet(on + "Balon Patlat: kelime karşıya 5 boş kutu ve ipucuyla gidiyor", ok);
  kaydet(on + "Balon Patlat: kelime bulana görünmüyor", await pb.evaluate(() => !/KULİS/.test([...document.querySelectorAll("#oyEkran .oy-harf-k")].map(x => x.textContent).join(""))));
  for (const h of ["K", "U", "A", "L", "İ", "S"]) { await bekle(pb, hh => { const b = document.querySelector(`#oyEkran [data-bl="${hh}"]`); return b && !b.disabled }, 8000, h); await pb.click(`#oyEkran [data-bl="${h}"]`); await pb.waitForTimeout(200); }
  ok = await bekle(pb, () => !!document.querySelector("#blK"), 8000);
  kaydet(on + "Balon Patlat: kelime bulununca sıra bulana geçiyor (kelime seçme)", ok);
  await foto(pa, cad + "-37-balon-tur1");
  await pb.fill("#blK", "elma"); await pb.click("#blGo");
  for (const h of ["B", "C", "D", "F", "G", "H"]) { await bekle(pa, hh => { const b = document.querySelector(`#oyEkran [data-bl="${hh}"]`); return b && !b.disabled }, 8000, h); await pa.click(`#oyEkran [data-bl="${h}"]`); await pa.waitForTimeout(200); }
  ok = await bekle(pb, () => /Kazandın!/.test((document.querySelector("#oyEkran .oy-hap") || {}).textContent || "") && /5 – 0/.test(document.querySelector("#oyEkran .oy-skor").textContent), 10000);
  kaydet(on + "Balon Patlat: 6 balon patlayınca tur bitiyor, puanlar doğru (5-0)", ok);
  await foto(pa, cad + "-38-balon-son");
  // ---- Kelime Zinciri ----
  await baslat(pa, pb, "zincir", on);
  const kelime = async (p, w) => { await bekle(p, () => !!document.querySelector("#znIn") && !document.querySelector("#znGo").disabled, 8000); await p.fill("#znIn", w); await p.click("#znGo"); await p.waitForTimeout(300); };
  // zincir her oyunda başka harfle açılır; ilk kelime o harften, "m" ile biter
  const ILK = { a: "adam", b: "bölüm", c: "cam", "ç": "çim", d: "dilim", e: "ekim", f: "film", g: "gelişim", h: "hakem", i: "ilim", k: "kalem", l: "lüzum", m: "mum", n: "nem", o: "okulum", "ö": "ölçüm", p: "program", s: "selam", "ş": "şifam", t: "takım", u: "uçurum", v: "verim", y: "yorum", z: "zulüm" };
  const zh = await pa.evaluate(() => SOY.liste[0].st.l); kaydet(on + "Kelime Zinciri: başlangıç harfi veriliyor", !!ILK[zh], zh);
  await kelime(pa, ILK[zh]); await kelime(pb, "masa");
  await foto(pa, cad + "-39-zincir");
  await kelime(pa, "araba");
  await bekle(pb, () => !!document.querySelector("#znIn"), 8000);
  await pb.evaluate(() => { window.__t = []; const t = document.querySelector("#toast"); new MutationObserver(() => window.__t.push(t.textContent)).observe(t, { childList: true, characterData: true, subtree: true }) });
  await pb.fill("#znIn", "elma"); await pb.click("#znGo");
  kaydet(on + "Kelime Zinciri: yanlış harfle başlayan kelime kabul edilmiyor", await bekle(pb, () => (window.__t || []).some(x => /ile başlamalı/.test(x)), 3000));
  await kelime(pb, "anahtar");
  ok = await bekle(pa, () => document.querySelectorAll("#oyEkran .oy-zk").length === 4 && /R/.test(document.querySelector("#oyEkran .oy-zn-harf").textContent), 8000);
  kaydet(on + "Kelime Zinciri: zincir büyüyor, sıradaki harf doğru (R)", ok);
  for (const w of ["radyo", "okul", null]) {
    await bekle(pa, () => !!document.querySelector("#znPas"), 8000); await pa.click("#znPas");
    if (w) await kelime(pb, w);
  }
  ok = await bekle(pb, () => /Kazandın!/.test((document.querySelector("#oyEkran .oy-hap") || {}).textContent || ""), 10000);
  kaydet(on + "Kelime Zinciri: 3 canı biten kaybediyor", ok);
  await foto(pa, cad + "-40-zincir-son");
  if (ilk) {
    // süre dolunca: sırası olan cevap vermezse bekleyen taraf turu geçiriyor
    await baslat(pa, pb, "zincir", on);
    await pa.evaluate(() => oyEkranKapat()); // Ayşe ekranı kapattı (sitesi süreyi işaretleyemez)
    ok = await bekle(pb, () => /oy_ayse.*?(\d)/.test("") || (SOY.liste[0] && SOY.liste[0].st.can && SOY.liste[0].st.can[SOY.liste[0].by] === 2), 40000);
    kaydet(on + "Kelime Zinciri: süresi dolan taraf can kaybediyor (bekleyen taraf işaretliyor)", ok);
    await pb.click("#oyCik").catch(() => {});
    await bekle(pa, () => !oyCanli(), 8000);
  }
  // ---- Çiz Bakalım ----
  await baslat(pa, pb, "ciz", on);
  await pa.evaluate(() => { window.__t = []; const t = document.querySelector("#toast"); new MutationObserver(() => window.__t.push(t.textContent)).observe(t, { childList: true, characterData: true, subtree: true }) });
  ok = await bekle(pa, () => /Çiz:/.test(document.querySelector("#oyEkran").textContent) && !!document.querySelector("#czKagit.ben"), 8000);
  kaydet(on + "Çiz Bakalım: çizen kelimeyi görüyor", ok);
  kaydet(on + "Çiz Bakalım: tahmin eden kelimeyi görmüyor", await pb.evaluate(() => { const o = SOY.liste[0], k = CZ_KELIME[o.st.q[0]]; const kel = document.querySelector("#oyEkran").innerText.toLocaleLowerCase("tr").split(/[^a-zçğıöşü]+/); return !kel.includes(k.toLocaleLowerCase("tr")) && !!document.querySelector("#czIn") }));
  { const kb = await pa.locator("#czKagit").boundingBox();
    await pa.mouse.move(kb.x + kb.width * .2, kb.y + kb.height * .2); await pa.mouse.down();
    for (let j = 1; j <= 12; j++) await pa.mouse.move(kb.x + kb.width * (.2 + j * .05), kb.y + kb.height * (.2 + j * .04));
    await pa.mouse.up(); }
  ok = await bekle(pb, () => document.querySelectorAll("#czSvg polyline").length === 1, 8000);
  kaydet(on + "Çiz Bakalım: çizilen çizgi karşıya geçiyor", ok);
  await foto(pa, cad + "-41-ciz-cizen"); 
  // ---- Aralık 2026: "çizim donuyor, geç geliyor" şikâyeti için ek senaryolar ----
  { const kb = () => pa.locator("#czKagit").boundingBox();
    const sayB = () => pb.evaluate(() => document.querySelectorAll("#czSvg polyline").length);
    // tahmin kutusuna yazılan yazı ve kutunun kendisi çizgiler gelirken bozulmasın (iPhone'da klavye kapanmasın)
    await pb.fill("#czIn", "yazıyorum"); await pb.evaluate(() => { window.__czIn = document.querySelector("#czIn"); window.__czIn.focus() });
    // 1) canlı çizim: parmak kalkmadan çizginin bir kısmı karşıya geçiyor
    const once1 = await sayB(); let k = await kb();
    await pa.mouse.move(k.x + k.width * .1, k.y + k.height * .7); await pa.mouse.down();
    for (let j = 1; j <= 14; j++) { await pa.mouse.move(k.x + k.width * (.1 + j * .05), k.y + k.height * (.7 - (j % 2) * .15)); await pa.waitForTimeout(110); }
    ok = await bekle(pb, n => document.querySelectorAll("#czSvg polyline").length > n, 4000, once1);
    kaydet(on + "Çiz Bakalım: çizim parmak kalkmadan karşıya canlı geçiyor", ok);
    await pa.mouse.up();
    // 2) yavaş internet + hızlı ardışık çizgiler: hiçbiri kaybolmuyor, hepsi karşıya geçiyor
    await pa.evaluate(() => { const y = KDB.oyunYaz; window.__czYaz = y; KDB.oyunYaz = async (...a) => { await new Promise(r => setTimeout(r, 900)); return y(...a) } });
    k = await kb();
    for (let s = 0; s < 12; s++) { const y0 = .08 + s * .07; await pa.mouse.move(k.x + k.width * .15, k.y + k.height * y0); await pa.mouse.down();
      for (let j = 1; j <= 8; j++) await pa.mouse.move(k.x + k.width * (.15 + j * .08), k.y + k.height * (y0 + (j % 2) * .03));
      await pa.mouse.up(); }
    const yerelHemen = await pa.evaluate(() => document.querySelectorAll("#czSvg polyline").length);
    ok = await bekle(pa, () => !SOY.czGidiyor && !(SOY.czKuy || []).length && !(SOY.czBek || []).length, 20000);
    kaydet(on + "Çiz Bakalım: yavaş internette art arda çizilen 12 çizginin gönderimi bitiyor", ok);
    await pa.evaluate(() => { KDB.oyunYaz = window.__czYaz });
    const sunucu = await pa.evaluate(() => SOY.liste[0].st.c.length);
    ok = await bekle(pb, n => document.querySelectorAll("#czSvg polyline").length === n, 8000, sunucu);
    const yerelSon = await pa.evaluate(() => document.querySelectorAll("#czSvg polyline").length);
    kaydet(on + "Çiz Bakalım: hiçbir çizgi kaybolmuyor (çizende ve karşıda aynı sayıda)", ok && yerelSon === sunucu && yerelHemen >= once1 + 13, `çizen hemen ${yerelHemen}, çizen sonra ${yerelSon}, sunucu ${sunucu}`);
    kaydet(on + "Çiz Bakalım: 'Kâğıt doldu' uyarısı erken çıkmıyor", await pa.evaluate(() => !(window.__t || []).some(t => /Kâğıt doldu/.test(t)) && czMetin(SOY.liste[0]) < 7000));
    kaydet(on + "Çiz Bakalım: çizgiler gelirken tahmin kutusu yerinde, yazı ve odak duruyor", await pb.evaluate(() => document.querySelector("#czIn") === window.__czIn && window.__czIn.value === "yazıyorum" && document.activeElement === window.__czIn));
    await foto(pb, cad + "-41b-ciz-tahminci-cok-cizgi");
    // 3) Temizle: iki tarafta da kâğıt boşalıyor
    await pa.click("#czSil");
    ok = await bekle(pb, () => document.querySelectorAll("#czSvg polyline").length === 0 && SOY.liste[0].st.c.length === 0, 8000);
    kaydet(on + "Çiz Bakalım: Temizle iki tarafta da kâğıdı boşaltıyor", ok && await pa.evaluate(() => document.querySelectorAll("#czSvg polyline").length === 0));
    await pb.fill("#czIn", "");
    // tekrar bir çizgi (sonraki adımlar için)
    k = await kb(); await pa.mouse.move(k.x + k.width * .3, k.y + k.height * .3); await pa.mouse.down(); await pa.mouse.move(k.x + k.width * .6, k.y + k.height * .5); await pa.mouse.up();
    await bekle(pb, () => document.querySelectorAll("#czSvg polyline").length >= 1, 8000);
  }
  const tahmin = async (p, v) => { await bekle(p, () => !!document.querySelector("#czIn"), 8000); await p.fill("#czIn", v); await p.click("#czGo"); await p.waitForTimeout(400); };
  await tahmin(pb, "yanlışkelime");
  ok = await bekle(pa, () => /yanlışkelime/.test((document.querySelector("#oyEkran .oy-ciz-tah") || {}).textContent || ""), 8000);
  kaydet(on + "Çiz Bakalım: yanlış tahmin çizene görünüyor", ok);
  await foto(pb, cad + "-42-ciz-tahmin");
  for (let tur = 0; tur < 4; tur++) {
    const [cizen, bilen] = tur % 2 ? [pb, pa] : [pa, pb];
    await bekle(bilen, tt => SOY.liste[0] && (SOY.liste[0].st.i || 0) === tt && !!document.querySelector("#czIn"), 10000, tur);
    const k = await bilen.evaluate(() => { const o = SOY.liste[0]; return CZ_KELIME[o.st.q[o.st.i || 0]] });
    await tahmin(bilen, k.toLocaleUpperCase("tr"));
  }
  ok = await bekle(pa, () => /Berabere!/.test((document.querySelector("#oyEkran .oy-hap") || {}).textContent || "") && /30 – 30/.test(document.querySelector("#oyEkran .oy-skor").textContent), 10000);
  kaydet(on + "Çiz Bakalım: 4 tur, bilen +10 çizen +5, 30-30 berabere", ok);
  await foto(pa, cad + "-43-ciz-son");
  // ---- oyundan çıkma ----
  await baslat(pa, pb, "xox", on);
  await pb.click("#oyCik");
  ok = await bekle(pa, () => !oyCanli() && SOY.liste[0].du === "iptal", 8000);
  kaydet(on + "Süren oyundan çıkılınca oyun iki tarafta da iptal", ok);
  // ---- Sınırsız XOX: 4. taşta en eskisi kalkıyor, süre dolunca sıra geçiyor ----
  await baslat(pa, pb, "xox", on);
  const koy = async (p, i) => { await bekle(p, ii => { const b = document.querySelector(`#oyEkran [data-xox="${ii}"]`); return b && !b.disabled }, 8000, i); await p.click(`#oyEkran [data-xox="${i}"]`) };
  for (const [p, i] of [[pa, 0], [pb, 1], [pa, 4], [pb, 8], [pa, 5], [pb, 3]]) await koy(p, i);
  ok = await bekle(pa, () => !!document.querySelector('#oyEkran [data-xox="0"].gidecek') && !!document.querySelector("#xoSn"), 6000);
  kaydet(on + "XOX: kalkacak taş soluk, süre sayıyor", ok); await foto(pa, cad + "-44-xox-sinirsiz");
  await koy(pa, 7);
  kaydet(on + "XOX: 4. taş konunca en eskisi iki tarafta da kalkıyor", await bekle(pb, () => { const k = i => !!document.querySelector(`#oyEkran [data-xox="${i}"] svg`); return !k(0) && k(4) && k(5) && k(7) }, 6000));
  { const t0 = Date.now(), gecti = await bekle(pa, () => SOY.liste[0].sira === R.uid && SOY.liste[0].st.n === 8, 14000), sn = (Date.now() - t0) / 1000;
    kaydet(on + "XOX: 8 saniye dolunca sıra karşıya geçiyor, oyun sürüyor", gecti && sn > 5 && sn < 12 && await pa.evaluate(() => SOY.liste[0].du === "aktif"), sn); }
  await pb.click("#oyCik"); await bekle(pa, () => !oyCanli(), 8000);
  await pa.evaluate(() => oyEkranKapat()); await pb.evaluate(() => oyEkranKapat());
  // ---- Oyun ekranından mesaj ----
  await pa.evaluate(() => { const c = state.chats[openIdx]; oyEkranAc(SOY.liste[0].id) });
  await pa.waitForTimeout(1300);
  await pa.fill("#oyMsg", "oyundan selam"); await pa.click("#oyMsgGo");
  kaydet(on + "Oyun ekranından yazılan mesaj gönderende anında görünüyor (oyun ekranında)", await bekle(pa, () => /Sen: oyundan selam/.test((document.querySelector("#oyEkran .oy-son") || {}).textContent || ""), 1500));
  kaydet(on + "Oyun ekranından yazılan mesaj sohbetin en altında anında görünüyor", await bekle(pa, () => { const l = [...document.querySelectorAll("#msgs .m")]; return l.length && /oyundan selam/.test(l[l.length - 1].textContent) }, 1500));
  ok = await bekle(pb, () => state.chats[openIdx].msgs.some(m => m.t === "oyundan selam"), 8000);
  kaydet(on + "Oyun ekranından yazılan mesaj karşı tarafa düşüyor", ok);
  await pa.waitForTimeout(1500);
  kaydet(on + "Sunucu onayından sonra da mesaj sohbetin en altında kalıyor", await pa.evaluate(() => { const l = state.chats[openIdx].msgs; return l[l.length - 1].t === "oyundan selam" && l.filter(m => m.t === "oyundan selam").length === 1 }));
  // geri tuşu: önce oyun ekranı kapanır, sohbet açık kalır; ikinci geri sohbeti kapatır
  await pa.waitForTimeout(600);
  await pa.evaluate(() => history.back());
  ok = await bekle(pa, () => !document.querySelector("#oyEkran.acik") && !!document.querySelector("#chat.open"), 5000);
  kaydet(on + "Geri tuşu önce oyun ekranını kapatıyor, sohbet açık kalıyor", ok);
  await pa.waitForTimeout(600);
  await pa.evaluate(() => history.back());
  ok = await bekle(pa, () => !document.querySelector("#chat.open"), 5000);
  kaydet(on + "İkinci geri sohbeti kapatıyor", ok);
  // ---- boş sohbet kartı ----
  await sohbetAc(pa, C.uid);
  ok = await bekle(pa, () => !!document.querySelector("#msgs .oy-bos") && document.querySelectorAll("#msgs .oy-bos [data-oyk]").length === 3, 8000);
  kaydet(on + "Boş sohbette 'Bir oyunla başla' kartı çıkıyor", ok);
  { const t = await pa.evaluate(() => { const k = document.querySelector("#msgs .oy-bos"); return k ? k.getBoundingClientRect().right - document.querySelector("#msgs").getBoundingClientRect().right : 99 }); kaydet(on + "Boş sohbet kartı ekrandan taşmıyor", t <= 1, t + "px"); }
  await foto(pa, cad + "-20-bos-sohbet");
  // ---- seri koptu paneli ----
  await pa.evaluate(() => localStorage.removeItem("kulis_seri_kapat"));
  await sohbetAc(pa, D.uid);
  ok = await bekle(pa, () => /12 günlük seriniz koptu/.test((document.querySelector("#sheet .sseri-p") || {}).textContent || "") && document.querySelector("#scrim.open"), 6000);
  kaydet(on + "Dün kaçan seride 'seriniz koptu' paneli açılıyor", ok);
  await foto(pa, cad + "-21-seri-koptu");
  await pa.click("#sseriSifir");
  await sohbetAc(pa, E.uid); await sohbetAc(pa, D.uid);
  await pa.waitForTimeout(1200);
  kaydet(on + "'Sıfırdan başlasın' denince aynı gün tekrar sorulmuyor", await pa.evaluate(() => !document.querySelector("#scrim.open")));
  await sohbetAc(pa, E.uid);
  await pa.waitForTimeout(900);
  kaydet(on + "Canlı seride (dün sayılmış) panel açılmıyor", await pa.evaluate(() => !document.querySelector("#scrim.open")));
  kaydet(on + "Sayfada hata yok (Ayşe)", !pa._hata.length, pa._hata.join(" | "));
  kaydet(on + "Sayfada hata yok (Mert)", !pb._hata.length, pb._hata.join(" | "));
  await ca.close(); await cb.close();
  // sonraki cihaz için oyunları temizle
  for (const d of await liste(`chats/${cid(A, B)}/oyunlar`)) await sil(d.name.split("/documents/")[1]);
  for (const d of await liste(`chats/${cid(A, B)}/messages`)) await sil(d.name.split("/documents/")[1]);
  await sohbetKur();
  ilk = false;
}
await browser.close();
const kotu = sonuc.filter(x => !x.ok);
console.log(`\n${sonuc.length - kotu.length}/${sonuc.length} senaryo tamam`);
if (kotu.length) { console.log("TUTMAYANLAR:\n" + kotu.map(x => " - " + x.ad).join("\n")); process.exit(1); }
process.exit(0);
