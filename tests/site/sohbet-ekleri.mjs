// Sohbet ekleri uçtan uca testi (Aralık 2026): mesaj düzenleme, sohbette arama, sesli mesaj hızı, sabitle / arşivle / sessize al,
// profil ilgi alanları ve şarkı, yorumlara iç içe cevap. Firebase emülatörlerinde (gerçeğiyle aynı güvenlik kuralları) ve
// sitenin derlenmiş kopyasında çalışır; canlı veriye dokunmaz. Her ekranın telefon (360, 390) ve bilgisayar görüntüsünü EKRAN_DIR'e kaydeder.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,database --project kulis-1647d "node tests/site/sohbet-ekleri.mjs"
import pw from "playwright";
import fs from "node:fs";
const { chromium, devices } = pw;
const SITE = process.env.SITE || "http://localhost:8765/";
const EKRAN = process.env.EKRAN_DIR || "sohbet-ekran";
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
const B = { uid: "botMert000000000000000000002", n: "bot_mert", g: "Erkek", s: "akrep", c: "#7CC4FF", ilgi: ["muzik", "kahve"], sarki: "Sezen Aksu - Gidiyorum" };
const C = { uid: "botCan0000000000000000000003", n: "bot_can", g: "Erkek", s: "koc", c: "#9CCC65" };
const CID = [A.uid, B.uid].sort().join("_"), CID2 = [A.uid, C.uid].sort().join("_");
const simdi = () => new Date(), once = dk => new Date(Date.now() - dk * 60e3);
const YASAL = JSON.parse(fs.readFileSync(new URL("../../build/yasal-metinler.json", import.meta.url), "utf8")).surum;
for (const b of [A, B, C]) {
  const r = await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${P}/accounts`, { method: "POST", headers: OWNER, body: JSON.stringify({ localId: b.uid, email: b.n + "@bot.kulis.test", emailVerified: true, displayName: b.n }) });
  if (!r.ok) throw new Error("hesap açılamadı: " + await r.text());
  await yaz("users/" + b.uid, { n: b.n, c: b.c, s: b.s, g: b.g, age: "25-29", bio: "Ben bir test botuyum.", createdAt: simdi(), lastSeen: simdi(), ...(b.ilgi ? { ilgi: b.ilgi, sarki: b.sarki } : {}) });
  await yaz(`users/${b.uid}/private/info`, { ad: "Bot", soyad: b.n, email: b.n + "@bot.kulis.test", b: { d: 1, m: 7, y: 1998 }, provider: "google" });
  await yaz(`users/${b.uid}/private/onay_${YASAL}`, { surum: YASAL, ts: simdi(), yol: "kayit" });
  await yaz(`users/${b.uid}/anon/onceki`, { ts: once(9999) });// itirafı var: yoksa Mesajlar kilitli (h14-mesaj-kilidi.js)
  await yaz("nicks/" + b.n, { uid: b.uid });
}
await yaz("chats/" + CID, { members: [A.uid, B.uid].sort(), reqBy: A.uid, status: "open", match: false, from: null, last: "kahve içelim mi", lastBy: B.uid, lastAt: once(1), n: 4 });
await yaz(`chats/${CID}/messages/m1`, { uid: A.uid, t: "çok eski bir mesaj", ts: once(40) });
await yaz(`chats/${CID}/messages/m2`, { uid: B.uid, t: "", ts: once(30), aud: "https://firebasestorage.googleapis.com/v0/b/x/o/m%2Fses.webm", dur: 7 });
await yaz(`chats/${CID}/messages/m3`, { uid: B.uid, t: "kahve içelim mi", ts: once(1) });
await yaz("chats/" + CID2, { members: [A.uid, C.uid].sort(), reqBy: C.uid, status: "open", match: false, from: null, last: "naber", lastBy: C.uid, lastAt: once(20), n: 1 });
await yaz(`chats/${CID2}/messages/k1`, { uid: C.uid, t: "naber", ts: once(20) });
// Mert'in itirafı ve iç içe yorumlar: y1 (Ayşe) <- y2 (Mert) <- y3 (Can, cevabın cevabı); y1 <- y4, y5 (Can, Mert)
const yazar = b => ({ n: b.n, g: b.g, s: b.s, c: b.c });
await yaz("posts/pYorum", { uid: B.uid, t: "Bu bir test itirafı, yorumlar iç içe görünmeli.", r: { bende: 1 }, cm: 5, ts: once(60), a: yazar(B) });
const yorum = (id, b, t, dk, re) => yaz(`posts/pYorum/comments/${id}`, { uid: b.uid, t, ts: once(dk), a: yazar(b), ...(re ? { re } : {}) });
await yorum("y1", A, "İlk yorum, kök bu.", 50);
await yorum("y2", B, "Köke cevap.", 45, { id: "y1", n: A.n });
await yorum("y3", C, "Cevabın cevabı.", 40, { id: "y2", n: B.n });
await yorum("y4", C, "Köke ikinci cevap.", 35, { id: "y1", n: A.n });
await yorum("y5", B, "Köke üçüncü cevap.", 30, { id: "y1", n: A.n });
await yorum("y6", C, "Ayrı bir kök yorum.", 20);
// perde daveti için ısınmış sohbet: Mert ile Can, 14 mesaj
const CID3 = [B.uid, C.uid].sort().join("_");
await yaz("chats/" + CID3, { members: [B.uid, C.uid].sort(), reqBy: C.uid, status: "open", match: false, from: null, last: "m13", lastBy: C.uid, lastAt: once(1), n: 14 });
for (let i = 0; i < 14; i++) await yaz(`chats/${CID3}/messages/s${String(i).padStart(2, "0")}`, { uid: i % 2 ? B.uid : C.uid, t: "m" + i, ts: once(30 - i) });
console.log("Hazırlık tamam");

const browser = await chromium.launch();
const sonuc = [];
const kaydet = (ad, ok, not = "") => { sonuc.push({ ad, ok }); console.log(`${ok ? "✅" : "❌"} ${ad}${not ? " — " + not : ""}`); };
async function ac(b, cihaz) {
  const ctx = await browser.newContext({ ...cihaz, locale: "tr-TR", serviceWorkers: "block" });
  await ctx.addInitScript(() => { try { localStorage.setItem("kulis_cerez", "0"); localStorage.setItem("arcana_consent", "no"); localStorage.setItem("kulis_aps_tanit", "1") } catch (e) {} });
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

// ---- Ayşe (her cihazda) ----
let ilkTur = true;
for (const [cad, cihaz] of CIHAZLAR) {
  const { ctx, p } = await ac(A, cihaz), on = `[${cad}] `;
  await sohbetAc(p, B.uid);
  await p.waitForSelector("#chat.open #mIn", { timeout: 10000 });
  await bekle(p, () => document.querySelectorAll("#msgs .m[data-mid]").length >= 2, 8000);

  // başlık sığıyor mu (arama düğmesi eklendi)
  const bas = await p.evaluate(() => { const h = document.querySelector("#chatIn .chat-h"); const r = h.getBoundingClientRect(); return { ara: !!document.querySelector("#cAra"), tas: [...h.children].some(x => x.getBoundingClientRect().right > r.right + 1) } });
  kaydet(on + "Sohbet başlığında arama düğmesi var ve başlık taşmıyor", bas.ara && !bas.tas, JSON.stringify(bas));
  await foto(p, cad + "-1-sohbet");

  // arama
  await p.click("#cAra"); await p.fill("#araIn", "KAHVE");
  let ok = await bekle(p, () => (document.querySelector("#araSay") || {}).textContent === "1/1" && !!document.querySelector("#msgs .m.ara-akt"));
  kaydet(on + "Sohbette arama: büyük/küçük harf fark etmeden buluyor", ok, await p.evaluate(() => (document.querySelector("#araSay") || {}).textContent));
  await foto(p, cad + "-2-arama");
  await p.fill("#araIn", "olmayankelime");
  ok = await bekle(p, () => (document.querySelector("#araSay") || {}).textContent === "Yok" && !document.querySelector("#msgs .ara-es"));
  kaydet(on + "Sohbette arama: bulunamayınca 'Yok' yazıyor", ok);
  await p.click("#araX");
  kaydet(on + "Arama kapanıyor", !(await p.$("#araBar")));

  // sesli mesaj hızı
  await p.evaluate(() => { const v = document.querySelector("#msgs [data-ses]"); SES.konum = {}; SES.a = SES.a || new Audio(); SES.src = v.dataset.ses; sesCiz() });// hız butonu WhatsApp gibi sadece çalan seste görünür
  const hz = await p.$("#msgs [data-hiz]");
  kaydet(on + "Sesli mesajda hız düğmesi var", !!hz);
  if (hz) { await hz.click(); const t = await p.evaluate(() => [document.querySelector("#msgs [data-hiz]").textContent, localStorage.getItem("kulis_ses_hiz")]);
    kaydet(on + "Hız düğmesi 1,5x'e geçiyor ve hatırlanıyor", t[0] === "1,5x" && t[1] === "1.5", t.join(" / "));
    await p.click("#msgs [data-hiz]"); await p.click("#msgs [data-hiz]");
    kaydet(on + "Hız 2x'ten sonra 1x'e dönüyor", (await p.textContent("#msgs [data-hiz]")) === "1x"); }
  await p.evaluate(() => { SES.src = null; sesCiz() });

  // eski mesajda Düzenle yok
  await p.evaluate(() => { const el = [...document.querySelectorAll("#msgs .m[data-mid]")].find(x => /çok eski/.test(x.textContent)); mesajMenu(el) });
  kaydet(on + "15 dakikayı geçen mesajda 'Düzenle' çıkmıyor", !(await p.$("#mmDz")));
  await p.evaluate(() => closeSheet());

  if (ilkTur) {
    // yeni mesaj gönder, düzenle
    await p.fill("#mIn", "merhba nasılsın"); await p.click("#mGo");
    ok = await bekle(p, () => state.chats.some(c => c.msgs.some(m => m.me && m.id && m.t === "merhba nasılsın" && m.ts)), 8000);
    kaydet(on + "Mesaj gönderildi", ok);
    await p.waitForTimeout(600);
    await p.evaluate(() => { const el = [...document.querySelectorAll("#msgs .m[data-mid]")].reverse().find(x => /merhba/.test(x.textContent)); mesajMenu(el) });
    kaydet(on + "Yeni mesajda 'Düzenle' çıkıyor", !!(await p.$("#mmDz")));
    await foto(p, cad + "-3-mesaj-menusu");
    await p.click("#mmDz");
    kaydet(on + "Düzenleme çubuğu ve eski metin kutuda", await p.evaluate(() => !!document.querySelector("#dzBar") && document.querySelector("#mIn").value === "merhba nasılsın"));
    await foto(p, cad + "-4-duzenleniyor");
    await p.fill("#mIn", "merhaba nasılsın"); await p.keyboard.press("Enter");
    ok = await bekle(p, () => [...document.querySelectorAll("#msgs .m")].some(x => /merhaba nasılsın/.test(x.textContent) && x.querySelector(".m-ed")), 8000);
    kaydet(on + "Düzenlenen mesajda 'düzenlendi' yazıyor", ok);
    await p.waitForTimeout(1500);
    const sohbet = await oku("chats/" + CID);
    const msjlar = await (await fetch(`${FS}/v1/projects/${P}/databases/(default)/documents/chats/${CID}/messages`, { headers: OWNER })).json();
    const dm = (msjlar.documents || []).find(d => d.fields.t && d.fields.t.stringValue === "merhaba nasılsın");
    kaydet(on + "Veritabanında metin ve düzenlenme zamanı kayıtlı", !!(dm && dm.fields.ed && dm.fields.ed.timestampValue));
    kaydet(on + "Sohbet listesi önizlemesi de güncellendi", sohbet && sohbet.last && sohbet.last.stringValue === "merhaba nasılsın", sohbet && sohbet.last && sohbet.last.stringValue);
    kaydet(on + "Düzenleme bitince çubuk kalktı, kutu boş", await p.evaluate(() => !document.querySelector("#dzBar") && document.querySelector("#mIn").value === ""));
    // düzenlemeden sonra normal gönderme bozulmadı
    await p.fill("#mIn", "ikinci mesaj"); await p.click("#mGo");
    ok = await bekle(p, () => state.chats.some(c => c.msgs.some(m => m.me && m.t === "ikinci mesaj")), 8000);
    kaydet(on + "Düzenlemeden sonra normal mesaj gönderme çalışıyor", ok);
    // vazgeç
    await p.waitForTimeout(800);
    await p.evaluate(() => { const el = [...document.querySelectorAll("#msgs .m[data-mid]")].reverse().find(x => /ikinci mesaj/.test(x.textContent)); mesajMenu(el) });
    await p.click("#mmDz"); await p.click("#dzX");
    kaydet(on + "Düzenlemeden vazgeçilebiliyor", await p.evaluate(() => !document.querySelector("#dzBar") && document.querySelector("#mIn").value === ""));
  }

  // sohbet listesi: sabitle, arşivle, sessize al
  await p.evaluate(() => { closeChat(); state.tab = "mesajlar"; render() });
  await p.waitForSelector("[data-chat]");
  const uzunBas = async uid => {
    const sel = await p.evaluate(u => { const i = state.chats.findIndex(c => c.u === u); return `[data-chat="${i}"]` }, uid);
    const r = await p.$(sel); const k = await r.boundingBox();
    await p.mouse.move(k.x + 60, k.y + k.height / 2); await p.mouse.down(); await p.waitForTimeout(650); await p.mouse.up();
    return bekle(p, () => !!document.querySelector("#saAr"), 3000);
  };
  if (ilkTur) {
    kaydet(on + "Basılı tutunca sabitle/arşivle/sessiz menüsü çıkıyor", await uzunBas(C.uid));
    await foto(p, cad + "-5-sohbet-menusu");
    await p.click("#saSb");
    ok = await bekle(p, u => { const r = document.querySelector("[data-chat]"); return r && state.chats[+r.dataset.chat].u === u && !!r.querySelector(".sa-ic") }, 6000, C.uid);
    kaydet(on + "Sabitlenen sohbet en üstte, iğne simgesiyle", ok);
    await p.waitForTimeout(800);
    const sa = await oku(`users/${A.uid}/sohbetAyar/${CID2}`);
    kaydet(on + "Sabitleme veritabanına yazıldı", !!(sa && sa.sb && sa.sb.booleanValue === true));
    await uzunBas(B.uid); await p.click("#saSs"); await p.waitForTimeout(800);
    const ss = await oku(`users/${A.uid}/sohbetAyar/${CID}`);
    kaydet(on + "Sessize alma veritabanına yazıldı", !!(ss && ss.ss && ss.ss.booleanValue === true));
    await uzunBas(C.uid); await p.click("#saAr");
    ok = await bekle(p, () => !!document.querySelector("#saArs") && document.querySelectorAll("[data-chat]").length === 1, 6000);
    kaydet(on + "Arşivlenen sohbet listeden çıkıp 'Arşivlenmiş' satırına girdi", ok);
    await foto(p, cad + "-6-sohbet-listesi");
    await p.click("#saArs");
    ok = await bekle(p, u => !!document.querySelector("#saGeri") && [...document.querySelectorAll("[data-chat]")].every(r => state.chats[+r.dataset.chat].u === u), 5000, C.uid);
    kaydet(on + "Arşiv ekranında sadece arşivlenen sohbet var", ok);
    await foto(p, cad + "-7-arsiv");
    await p.click("#saGeri");
    kaydet(on + "Arşivden geri dönülüyor", await bekle(p, () => !document.querySelector("#saGeri") && !!document.querySelector("#saArs"), 4000));
    // arşivden çıkar
    await p.click("#saArs"); await uzunBas(C.uid); await p.click("#saAr");
    ok = await bekle(p, () => !document.querySelector("#saArs") && document.querySelectorAll("[data-chat]").length === 2, 6000);
    kaydet(on + "Arşivden çıkarılan sohbet listeye döndü", ok);
  } else {
    await foto(p, cad + "-6-sohbet-listesi");
  }

  // profil: ilgi alanları
  await p.evaluate(() => { state.tab = "ben"; render(); window.scrollTo(0, 0) });
  await p.waitForSelector("#ilgiDz", { timeout: 5000 }).catch(() => {});
  if (ilkTur) {
    kaydet(on + "Profilde 'ilgi alanı ekle' düğmesi var", !!(await p.$("#ilgiDz")));
    await p.click("#ilgiDz");
    for (const k of ["muzik", "film", "seyahat", "kitap", "dans", "spor"]) await p.click(`[data-il="${k}"]`);
    kaydet(on + "En fazla 5 ilgi alanı seçilebiliyor", (await p.$$eval('[data-il][aria-pressed="true"]', x => x.length)) === 5);
    await p.fill("#ilSarki", "Tarkan - Kuzu Kuzu");
    await foto(p, cad + "-8-ilgi-duzenle");
    await p.click("#ilKaydet");
    ok = await bekle(p, () => document.querySelectorAll(".pf-tanit .ilg .ic i").length === 5 && /Kuzu Kuzu/.test(document.querySelector(".pf-tanit .srk").textContent), 6000);
    kaydet(on + "Profilde ilgi alanları ve şarkı görünüyor", ok);
    await p.waitForTimeout(800);
    const u = await oku("users/" + A.uid);
    kaydet(on + "İlgi alanları veritabanına yazıldı", !!(u && u.ilgi && u.ilgi.arrayValue.values.length === 5 && u.sarki.stringValue === "Tarkan - Kuzu Kuzu"));
  }
  kaydet(on + "Profilde yatay taşma yok", (await tasma(p)) <= 2);
  await foto(p, cad + "-9-profilim");

  // başkasının profili: ortak ilgi
  await p.evaluate(u => showProfile(u), B.uid);
  ok = await bekle(p, () => !!document.querySelector("#sheet .tanit .ilg .ortak") && /Kahve/.test(document.querySelector("#sheet .tanit .ilg").textContent) && /Gidiyorum/.test((document.querySelector("#sheet .tanit .srk") || {}).textContent || ""), 6000);
  kaydet(on + "Başkasının profilinde ilgi alanları, şarkı ve ortak ilgi vurgusu", ok);
  await foto(p, cad + "-10-baskasinin-profili");
  await p.evaluate(() => closeSheet());

  // yorumlar iç içe
  await p.evaluate(() => { state.tab = "akis"; render(); showPost("pYorum") });
  ok = await bekle(p, () => document.querySelectorAll("#sheet .cm").length >= 6, 10000);
  const yap = await p.evaluate(() => { const l = [...document.querySelectorAll("#sheet .cm")]; return { sira: l.map(x => (x.querySelector("p") || {}).textContent), ic: l.map(x => x.classList.contains("cm-ic")), gizli: l.map(x => x.hidden), daha: (document.querySelector(".cm-daha") || {}).textContent || "" } });
  const bekl = ["İlk yorum, kök bu.", "Köke cevap.", "Cevabın cevabı.", "Köke ikinci cevap.", "Köke üçüncü cevap.", "Ayrı bir kök yorum."];
  kaydet(on + "Yorumlar kök + altındaki cevaplar sırasında", ok && JSON.stringify(yap.sira) === JSON.stringify(bekl), JSON.stringify(yap.sira));
  kaydet(on + "Cevaplar içeriden, kökler normal", JSON.stringify(yap.ic) === JSON.stringify([false, true, true, true, true, false]), JSON.stringify(yap.ic));
  kaydet(on + "4 cevaptan 2'si görünüyor, '2 cevap daha' düğmesi var", JSON.stringify(yap.gizli) === JSON.stringify([false, false, false, true, true, false]) && yap.daha === "2 cevap daha", JSON.stringify(yap));
  await foto(p, cad + "-11-yorumlar");
  await p.click(".cm-daha");
  kaydet(on + "'Cevap daha' açılınca hepsi görünüyor", await p.evaluate(() => [...document.querySelectorAll("#sheet .cm")].every(x => !x.hidden) && !document.querySelector(".cm-daha")));
  kaydet(on + "Yorumlarda yatay taşma yok", (await tasma(p)) <= 2);

  kaydet(on + "Sayfada hata yok", !p._hata.length, p._hata.join(" | "));
  await ctx.close();
  ilkTur = false;
}

// ---- Mert: düzenlenmiş mesajı görüyor ----
{
  const { ctx, p } = await ac(B, devices["Pixel 7"]);
  await sohbetAc(p, A.uid);
  const ok = await bekle(p, () => [...document.querySelectorAll("#msgs .m")].some(x => /merhaba nasılsın/.test(x.textContent) && x.querySelector(".m-ed")), 10000);
  kaydet("Karşı taraf (Mert) düzenlenmiş mesajı 'düzenlendi' yazısıyla görüyor", ok);
  await p.evaluate(() => { const el = [...document.querySelectorAll("#msgs .m[data-mid]")].find(x => /merhaba nasılsın/.test(x.textContent)); mesajMenu(el) });
  kaydet("Başkasının mesajında 'Düzenle' çıkmıyor", !(await p.$("#mmDz")));
  await p.evaluate(() => closeSheet());
  // Ayşe'nin ilgi alanları Mert'te, ortak "müzik"
  await p.evaluate(u => showProfile(u), A.uid);
  kaydet("Mert, Ayşe'nin ilgi alanlarını ve ortak 'Müzik'i görüyor", await bekle(p, () => [...document.querySelectorAll("#sheet .tanit .ilg .ortak")].some(x => x.textContent === "Müzik"), 6000));
  await p.evaluate(() => closeSheet());
  // perde: alttaki davet kartı kalktı (13 Aralık), yerine "Perdeyi aç" düğmesinin yanında kendi kendine kaybolan baloncuk
  await p.evaluate(u => { closeChat(); const i = state.chats.findIndex(c => c.u === u); openChat(i) }, C.uid);
  await p.waitForTimeout(1500);
  kaydet("Isınmış sohbette alttan perde daveti kartı çıkmıyor", await p.evaluate(() => !document.querySelector("#pdDavet")));
  kaydet("Perde ipucu baloncuğu 'Perdeyi aç' düğmesinin yanında çıkıyor", await p.evaluate(() => { const t = document.querySelector("#pdB"); if (!t || typeof ipbGoster !== "function") return false; ipbKapat(); ipbGoster(IPB.find(x => x.k === "perde"), t); return !!document.querySelector(".ipb"); }));
  await foto(p, "pixel-12-perde-ipucu");
  kaydet("Perde baloncuğu taşmıyor", (await tasma(p)) <= 2);
  kaydet("Baloncuk kendi kendine kayboluyor", await bekle(p, () => !document.querySelector(".ipb"), 9000));
  // bağlantı kopunca: bar çıkar, yazılan mesaj kaybolmaz, bağlantı gelince karşıya gider
  await p.evaluate(u => { closeChat(); const i = state.chats.findIndex(c => c.u === u); openChat(i) }, A.uid);
  await p.waitForSelector("#chat.open #mIn");
  await p.context().setOffline(true); await p.evaluate(() => dispatchEvent(new Event("offline")));
  kaydet("Bağlantı kopunca 'Bağlantı yok' barı çıkıyor", await bekle(p, () => !!document.querySelector("#byBar.yok.goster"), 5000));
  await foto(p, "pixel-13-baglanti-yok");
  await p.fill("#mIn", "çevrimdışı yazdım"); await p.click("#mGo");
  kaydet("Çevrimdışı yazılan mesaj ekranda duruyor", await bekle(p, () => [...document.querySelectorAll("#msgs .m")].some(x => /çevrimdışı yazdım/.test(x.textContent)), 5000));
  await p.context().setOffline(false); await p.evaluate(() => dispatchEvent(new Event("online")));
  kaydet("Bağlantı gelince bar 'geri geldi' deyip kayboluyor", await bekle(p, () => !!document.querySelector("#byBar.var")) && await bekle(p, () => !document.querySelector("#byBar.goster"), 5000));
  let gitti = false;
  for (let i = 0; i < 30 && !gitti; i++) { const j = await (await fetch(`${FS}/v1/projects/${P}/databases/(default)/documents/chats/${CID}/messages?pageSize=100`, { headers: OWNER })).json();
    gitti = (j.documents || []).some(d => d.fields.t && d.fields.t.stringValue === "çevrimdışı yazdım"); if (!gitti) await p.waitForTimeout(500); }
  kaydet("Çevrimdışı yazılan mesaj bağlantı gelince veritabanına ulaştı", gitti);
  kaydet("Mert'in sayfasında hata yok", !p._hata.length, p._hata.join(" | "));
  await ctx.close();
}
await browser.close();
const kotu = sonuc.filter(x => !x.ok);
console.log(`\n${sonuc.length - kotu.length}/${sonuc.length} kontrol geçti`);
process.exit(kotu.length ? 1 : 0);
