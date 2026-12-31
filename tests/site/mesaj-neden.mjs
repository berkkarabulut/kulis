// Gidemeyen mesajın ve yorumun paneldeki kaydı (27 Aralık 2026, Berk): engelden dönen hata sayılmaz, gerçekten gitmeyenin sebebi Türkçe yazar.
// Eskiden hepsi "mesaj reddedildi: permission-denied" diye düşüyordu: sebep belli değildi, engellenen birinin yazdığı mesaj da arıza gibi görünüyordu.
// Üyenin ekranı değişmez ("Gönderilemedi · Tekrar dene · Sil"), mesajın ve yorumun metni kayda girmez.
// Firebase emülatörlerinde, gerçek güvenlik kurallarıyla; canlı veriye dokunmaz.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,database --project kulis-1647d "node tests/site/mesaj-neden.mjs"
import pw from "playwright";
import fs from "node:fs";
const { chromium, devices } = pw;
const SITE = process.env.SITE || "http://localhost:8765/";
const EKRAN = process.env.EKRAN_DIR || "mesaj-neden-ekran";
fs.mkdirSync(EKRAN, { recursive: true });
const P = "kulis-1647d", AUTH = "http://127.0.0.1:9099", KOK = `http://127.0.0.1:8080/v1/projects/${P}/databases/(default)/documents`;
const OWNER = { Authorization: "Bearer owner", "Content-Type": "application/json" };
const val = v => v === null ? { nullValue: null } : v instanceof Date ? { timestampValue: v.toISOString() } : typeof v === "boolean" ? { booleanValue: v }
  : typeof v === "number" ? (Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v }) : typeof v === "string" ? { stringValue: v }
  : Array.isArray(v) ? { arrayValue: { values: v.map(val) } } : { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, val(x)])) } };
async function yaz(yol, veri) {
  const r = await fetch(`${KOK}/${yol}`, { method: "PATCH", headers: OWNER, body: JSON.stringify({ fields: val(veri).mapValue.fields }) });
  if (!r.ok) throw new Error(yol + " yazılamadı: " + r.status + " " + await r.text());
}
const sil = yol => fetch(`${KOK}/${yol}`, { method: "DELETE", headers: OWNER });
const liste = async yol => (await fetch(`${KOK}/${yol}?pageSize=300`, { headers: OWNER }).then(r => r.json()).catch(() => ({}))).documents || [];
const bosalt = async yol => { for (const d of await liste(yol)) await fetch(`http://127.0.0.1:8080/v1/${d.name}`, { method: "DELETE", headers: OWNER }); };
const b64 = o => Buffer.from(JSON.stringify(o)).toString("base64url");
const anahtar = uid => { const t = Math.floor(Date.now() / 1000);
  return b64({ alg: "none", typ: "JWT" }) + "." + b64({ iss: "bot@kulis.test", sub: "bot@kulis.test", aud: "https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit", iat: t, exp: t + 3600, uid }) + "."; };

const A = { uid: "mnAyse00000000000000000000001", n: "mn_ayse", g: "Kadın", s: "yengec", c: "#FF8A65" };
const B = { uid: "mnMert00000000000000000000002", n: "mn_mert", g: "Erkek", s: "akrep", c: "#7CC4FF" };
const CID = [A.uid, B.uid].sort().join("_");
const simdi = () => new Date(), once = dk => new Date(Date.now() - dk * 60e3);
const YASAL = JSON.parse(fs.readFileSync(new URL("../../build/yasal-metinler.json", import.meta.url), "utf8")).surum;
for (const b of [A, B]) {
  const r = await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${P}/accounts`, { method: "POST", headers: OWNER, body: JSON.stringify({ localId: b.uid, email: b.n + "@bot.kulis.test", emailVerified: true, displayName: b.n }) });
  if (!r.ok) throw new Error("hesap açılamadı: " + await r.text());
  await yaz("users/" + b.uid, { n: b.n, c: b.c, s: b.s, g: b.g, age: "25-29", bio: "Ben bir test botuyum.", createdAt: simdi(), lastSeen: simdi() });
  await yaz(`users/${b.uid}/private/info`, { ad: "Bot", soyad: b.n, email: b.n + "@bot.kulis.test", b: { d: 1, m: 7, y: 1998 }, provider: "google" });
  await yaz(`users/${b.uid}/private/onay_${YASAL}`, { surum: YASAL, ts: simdi(), yol: "kayit" });
  await yaz(`users/${b.uid}/anon/onceki`, { ts: once(9999) });// itirafı var: yoksa Mesajlar kilitli (h14-mesaj-kilidi.js)
  await yaz(`users/${b.uid}/private/premium`, { active: true, until: Date.now() + 864e5 * 30, tier: "tam" });
  await yaz("nicks/" + b.n, { uid: b.uid });
}
const sohbetYaz = () => yaz("chats/" + CID, { members: [A.uid, B.uid].sort(), reqBy: A.uid, status: "open", match: false, from: null, last: "selam", lastBy: B.uid, lastAt: once(5), n: 2 });
async function sohbetiKur() {
  await bosalt(`chats/${CID}/messages`); await sohbetYaz();
  await yaz(`chats/${CID}/messages/k0`, { uid: A.uid, t: "merhaba", ts: once(6) });
  await yaz(`chats/${CID}/messages/k1`, { uid: B.uid, t: "selam", ts: once(5) });
  await engelKaldir(); await sil("config/moderation"); await bosalt("errors"); await hizAc();
}
const kisi = b => ({ n: b.n, c: b.c, s: b.s, g: b.g, age: "25-29" });
const itirafYaz = (id, b, t, dk) => yaz("posts/" + id, { uid: b.uid, t, cat: "kimse", r: { bende: 0, saril: 0, yok: 0 }, cm: 0, ts: once(dk), a: kisi(b) });
const yorumSunucuda = async (pid, metin, ms) => { const bit = Date.now() + ms; while (Date.now() < bit) { if ((await liste(`posts/${pid}/comments`)).some(d => (d.fields.t || {}).stringValue === metin)) return true; await new Promise(r => setTimeout(r, 300)); } return false; };
const hizAc = () => yaz(`users/${A.uid}/meta/rl`, { msgAt: once(10) });
const hizKapat = () => yaz(`users/${A.uid}/meta/rl`, { msgAt: new Date(Date.now() + 3600e3) });// sunucu bu kişiden 1 saat mesaj kabul etmez
const engelle = () => yaz(`users/${B.uid}/blocks/${A.uid}`, { ts: simdi() }), engelHaberi = () => yaz(`users/${A.uid}/engelleyen/${B.uid}`, { ts: simdi() });
async function engelKaldir() { await sil(`users/${B.uid}/blocks/${A.uid}`); await sil(`users/${A.uid}/engelleyen/${B.uid}`); }
const kayitlar = async () => (await liste("errors")).map(d => ({ msg: (d.fields.msg || {}).stringValue || "", where: (d.fields.where || {}).stringValue || "" }));
const yorumKaydi = async () => (await kayitlar()).filter(x => x.where === "yorum" || /yorum/.test(x.msg));
const mesajKaydi = async () => (await kayitlar()).filter(x => x.where === "mesaj" || /mesaj/.test(x.msg));

const sunucuda = async (metin, ms) => { const bit = Date.now() + ms; while (Date.now() < bit) { if ((await liste(`chats/${CID}/messages`)).some(d => (d.fields.t || {}).stringValue === metin)) return true; await new Promise(r => setTimeout(r, 400)); } return false; };

const browser = await chromium.launch(), sonuc = [];
const kaydet = (ad, ok, not = "") => { sonuc.push({ ad, ok }); console.log(`${ok ? "✅" : "❌"} ${ad}${not ? " — " + not : ""}`); };
const bekle = async (p, fn, ms = 8000, arg) => { try { await p.waitForFunction(fn, arg, { timeout: ms, polling: 150 }); return true } catch (e) { return false } };
const kayitBekle = async (n, ms = 16000, hangi = mesajKaydi) => { const bit = Date.now() + ms; let l = []; while (Date.now() < bit) { l = await hangi(); if (l.length >= n) return l; await new Promise(r => setTimeout(r, 400)); } return l; };

for (const [cad, cihaz] of [["iphone", devices["iPhone 13"]], ["bilgisayar", { viewport: { width: 1280, height: 800 } }]]) {
  const on = `[${cad}] `, PID = `mnMertItirafi${cad}01`;
  await sohbetiKur(); await itirafYaz(`mnAyseItirafi${cad}01`, A, "Deneme itirafı: her sabah alarmı üç kez erteliyorum.", 20); await itirafYaz(PID, B, "Deneme itirafı: aldığım çiçeği sahibine veremedim.", 10);
  const ctx = await browser.newContext({ ...cihaz, locale: "tr-TR", serviceWorkers: "block", colorScheme: "dark" });
  await ctx.addInitScript(() => { try { localStorage.setItem("kulis_cerez", "0"); localStorage.setItem("arcana_consent", "no"); localStorage.setItem("kulis_push_asked", "true"); localStorage.setItem("kulis_tema", "koyu") } catch (e) {} });
  const p = await ctx.newPage(), sayfaHata = [];
  p.on("pageerror", e => sayfaHata.push(String(e.stack || e).replace(/\s+/g, " ").slice(0, 500)));
  const pencereKapat = () => p.evaluate(() => { try { closeSheet() } catch (e) {} document.querySelectorAll("#ckb,#dsKarsila").forEach(c => c.remove()) });
  const sohbetAc = async () => { await pencereKapat(); await p.evaluate(u => { state.tab = "mesajlar"; render(); openChat(state.chats.findIndex(c => c.u === u)) }, B.uid); await p.waitForSelector("#chat.open #mIn", { timeout: 10000 }); };
  const yazGonder = async metin => { await pencereKapat(); await p.fill("#mIn", metin); await p.evaluate(() => document.querySelector("#mIn").dispatchEvent(new Event("input", { bubbles: true }))); await p.click("#mGo"); };
  const gidemedi = metin => bekle(p, t => [...document.querySelectorAll("#msgs .m.m-hatali")].some(m => m.textContent.includes(t)) && !!document.querySelector(".m-hata-sat [data-mtekrar]") && !!document.querySelector(".m-hata-sat [data-msil]"), 25000, metin);
  // senaryolar arası: gidemeyen mesajları sil, 25 saniyelik "aynı hatayı yazma" beklemesini sıfırla
  const temizle = async () => { await pencereKapat(); await p.evaluate(() => { document.querySelectorAll(".m-hata-sat [data-msil]").forEach(b => b.click()); errLast = 0; ERR_SEEN.clear() }); await hizAc(); await bosalt("errors"); await p.waitForTimeout(500); };
  try {
    await p.goto(SITE + "?emu=1");
    await p.waitForFunction(() => window.KDB && window.__emuGiris, null, { timeout: 20000 });
    await p.evaluate(async t => { const c = await window.__emuGiris(t); await remoteAfterAuth(c.user, "google"); }, anahtar(A.uid));
    await p.waitForFunction(() => typeof state !== "undefined" && state.me && state.chats && state.chats.length > 0 && typeof R !== "undefined" && R.engelleyen, null, { timeout: 25000 });
    await p.waitForTimeout(1000); await sohbetAc();

    // ---- 0) normal mesaj: gider, kayıt düşmez ----
    await yazGonder(`${cad} normal mesaj`);
    kaydet(on + "Normal mesaj sunucuya ulaştı", await sunucuda(`${cad} normal mesaj`, 12000));
    await p.waitForTimeout(6500); kaydet(on + "Normal mesajda panele kayıt düşmüyor", (await mesajKaydi()).length === 0);

    // ---- 1) karşı taraf önceden engellemiş: mesaj gitmez, ekranda "Gönderilemedi" kalır, panele kayıt DÜŞMEZ ----
    await engelle(); await engelHaberi();
    kaydet(on + "Engel haberi sayfaya geldi", await bekle(p, u => R.engelleyen && R.engelleyen.has(u), 10000, B.uid));
    await sohbetAc(); await yazGonder(`${cad} akşam müsait misin`);
    kaydet(on + "Engelden dönen mesaj: ekranda 'Gönderilemedi · Tekrar dene · Sil' duruyor", await gidemedi(`${cad} akşam müsait misin`));
    kaydet(on + "Engelden dönen mesaj: ekranda engellendiği söylenmiyor", !(await p.evaluate(() => /engellemiş|engellendi|engelledi|seni engel/i.test(document.body.innerText))));// sohbetteki "ekran görüntüsünü engelleyemiyoruz" notu sayılmaz
    kaydet(on + "Engelden dönen mesaj sunucuya yazılmamış (karşı tarafa gitmiyor)", !(await sunucuda(`${cad} akşam müsait misin`, 500)));
    await p.waitForTimeout(8000); let k = await mesajKaydi();
    kaydet(on + "Engelden dönen mesaj panele hata diye düşmüyor", k.length === 0, k.map(x => x.msg).join(" | "));
    await p.screenshot({ path: `${EKRAN}/${cad}-engel.png` });

    // ---- 2) tam o sırada engelledi: engel haberi telefona sonradan gelir, yine kayıt düşmez ----
    await temizle(); await engelKaldir(); await bekle(p, () => R.engelleyen && !R.engelleyen.size, 10000);
    await engelle(); await sohbetAc(); await yazGonder(`${cad} yeni engel`);
    kaydet(on + "Yeni engel: mesaj ekranda 'Gönderilemedi' oldu", await gidemedi(`${cad} yeni engel`));
    await p.waitForTimeout(1500); await engelHaberi();
    await p.waitForTimeout(8000); k = await mesajKaydi();
    kaydet(on + "Yeni engel: haber sonradan gelse de panele hata düşmüyor", k.length === 0, k.map(x => x.msg).join(" | "));

    // ---- 3) engel yok, sunucu kabul etmiyor: kayıt düşer, sebebi Türkçe, mesajın metni ve üyenin adı yok ----
    await temizle(); await engelKaldir(); await bekle(p, () => R.engelleyen && !R.engelleyen.size, 10000);
    await hizKapat(); await sohbetAc(); await yazGonder(`${cad} gizli cümlem`);
    await gidemedi(`${cad} gizli cümlem`); k = await kayitBekle(1);
    const m = (k[0] || {}).msg || "";
    kaydet(on + "Gerçekten gitmeyen mesaj panele düşüyor", k.length === 1 && k[0].where === "mesaj", JSON.stringify(k));
    kaydet(on + "Kayıtta ne olduğu ve sebebi Türkçe yazıyor", /^Bir üyenin mesajı gitmedi\. Sebep: \S/.test(m), m);
    kaydet(on + "Kayıtta İngilizce kod yok", !!m && !/permission|denied|invalid|argument|internal|not-found|undefined|null|NaN/i.test(m), m);
    kaydet(on + "Kayıtta mesajın metni, üyenin adı ve kimliği yok", !!m && ![`gizli`, `cümlem`, A.uid, B.uid, A.n, B.n].some(x => m.includes(x)), m);

    // ---- 4) aynı kişide aynı sebep bir daha: panel dolmaz ----
    await p.evaluate(() => { errLast = 0 }); await yaz(`users/${A.uid}/meta/rl`, { msgAt: new Date(Date.now() + 3600e3) });
    await yazGonder(`${cad} ikinci deneme, bu biraz daha uzun`); await gidemedi(`${cad} ikinci deneme`); await p.waitForTimeout(8000);
    kaydet(on + "Aynı kişi aynı sebeple bir daha takılınca ikinci kayıt düşmüyor", (await mesajKaydi()).length === 1, String((await mesajKaydi()).length));

    // ---- 5) telefondaki kelime süzgeci geçirdi, sunucudaki geçirmedi: sebep yazıyor ----
    await temizle(); await yaz("config/moderation", { words: ["zzyasak"], re: "(^|[^a-zçğıöşü0-9])(karpuz)", updatedAt: simdi() });
    kaydet(on + "Kelime listesi sayfaya geldi", await bekle(p, () => R.mod && /karpuz/.test(R.mod.re || ""), 10000));
    await yazGonder(`${cad} bir dilim karpuz`); await gidemedi(`${cad} bir dilim karpuz`); k = await kayitBekle(1);
    kaydet(on + "Sunucudaki kelime süzgecine takılan: sebebi yazıyor", k.length === 1 && /süzgec|süzgeç/.test(k[0].msg) && !/karpuz/.test(k[0].msg), k.map(x => x.msg).join(" | "));
    await sil("config/moderation"); await bekle(p, () => !R.mod, 8000);

    // ---- 6) yazarken karşı taraf sohbeti sildi: sebep yazıyor ----
    await temizle(); await hizKapat(); await sohbetAc(); await yazGonder(`${cad} silinen sohbet`);
    await p.waitForTimeout(1200); await sil("chats/" + CID); k = await kayitBekle(1, 25000);
    kaydet(on + "Sohbet o sırada silindi: sebebi yazıyor", k.length === 1 && /sil/.test(k[0].msg.replace(/^.*Sebep: /, "")), k.map(x => x.msg).join(" | "));

    // ---- 7) öbür sebepler: her kodun Türkçesi var ----
    const s7 = await p.evaluate(u => { if (typeof mesajRedNeden !== "function") return null; const c = { id: "yok", u, srvN: 7 }, d = {}, eski = R.askida, sc = state.chats;
      state.chats = [c]; for (const x of ["permission-denied", "invalid-argument", "not-found", "internal", "failed-precondition", "resource-exhausted"]) d[x] = mesajRedNeden(c, "deneme", null, x);
      R.askida = new Set([u]); d.aski = mesajRedNeden(c, "deneme", null, "permission-denied"); R.askida = eski; state.chats = sc; return d }, B.uid);
    const l7 = Object.values(s7 || {});
    kaydet(on + "Her ret kodunun Türkçe karşılığı var, hiçbiri birbirinin aynısı değil", l7.length === 7 && l7.every(x => typeof x === "string" && x.length > 8 && !/[a-z]+-[a-z]+|undefined|null/.test(x)) && new Set(l7).size === 7, JSON.stringify(s7));
    kaydet(on + "Karşı taraf hesabını askıya aldıysa öyle yazıyor", !!s7 && /askı/.test(s7.aski), s7 && s7.aski);
    // ==== YORUM (27 Aralık 2026, ikinci iş): aynı kural ====
    const yorumAc = async () => { await pencereKapat(); await p.evaluate(id => { try { closeChat() } catch (e) {} state.tab = "akis"; render(); showPost(id) }, PID); await p.waitForSelector("#sheet #cmIn", { timeout: 10000 }); };
    const yorumDoldur = async t => { await p.fill("#cmIn", t); await p.evaluate(() => document.querySelector("#cmIn").dispatchEvent(new Event("input", { bubbles: true }))); };
    const yorumYaz = async t => { await yorumDoldur(t); await p.click("#cmGo"); };
    const yorumHiz = z => yaz(`users/${A.uid}/meta/rl`, { cmAt: z });
    const bildirim = () => p.evaluate(() => (document.querySelector("#toast") || {}).textContent || "");
    await temizle(); await p.evaluate(u => { try { localStorage.setItem("kulis_itiraf_var_" + u, "1") } catch (e) {} }, A.uid);
    kaydet(on + "Yorum: itiraf akışta", await bekle(p, id => !!postBul(id), 15000, PID));

    // ---- Y1) yorum gider; hemen ardından ikincisi (sunucu 8 sn ister) gitmez: üye uyarı görür, panele DÜŞMEZ (31 Aralık 2026, Berk: arıza değil, paneli dolduruyordu) ----
    await yorumAc(); await yorumYaz(`${cad} ilk yorumum`);
    kaydet(on + "Yorum: normal yorum sunucuya ulaştı", await yorumSunucuda(PID, `${cad} ilk yorumum`, 10000)); await bekle(p, () => !document.querySelector("#cmIn").value, 5000);
    await yorumYaz(`${cad} aceleci lafım`); const sonYorum = Date.now(); await bekle(p, () => /yavaş ol/.test((document.querySelector("#toast") || {}).textContent || ""), 6000);
    kaydet(on + "Yorum: hız sınırına takılan ikinci yorum gitmedi", !(await yorumSunucuda(PID, `${cad} aceleci lafım`, 300)));
    kaydet(on + "Yorum: üyenin ekranındaki uyarı aynı (biraz yavaş ol)", /yavaş ol/.test(await bildirim()), await bildirim());
    await p.waitForTimeout(9000); k = await yorumKaydi(); kaydet(on + "Yorum: hız sınırı panele hata diye düşmüyor", k.length === 0, JSON.stringify(k));

    // ---- Y2) yorum yazarken itirafın sahibi engelledi: panele kayıt DÜŞMEZ ----
    await temizle(); await yorumAc(); await p.waitForTimeout(Math.max(0, 11000 - (Date.now() - sonYorum)));
    await yorumDoldur(`${cad} engelden dönen`); await engelle(); await p.click("#cmGo"); await p.waitForTimeout(1500); await engelHaberi(); await p.waitForTimeout(8500); k = await yorumKaydi();
    kaydet(on + "Yorum: engelden dönen gitmedi ve panele hata düşmedi", k.length === 0 && !(await yorumSunucuda(PID, `${cad} engelden dönen`, 300)), k.map(x => x.msg).join(" | "));
    await engelKaldir(); kaydet(on + "Yorum: engel kalkınca itiraf geri geldi", await bekle(p, id => R.engelleyen && !R.engelleyen.size && !!postBul(id), 12000, PID));

    // ---- Y3) sunucu bilinmeyen bir sebeple kabul etmedi; aynı sebep ikinci kez yazılmaz ----
    await temizle(); await yorumHiz(new Date(Date.now() + 3600e3)); await yorumAc(); await yorumYaz(`${cad} saklı düşüncem`); k = await kayitBekle(1, 14000, yorumKaydi);
    kaydet(on + "Yorum: sebebi bilinmeyen de Türkçe düşüyor", k.length === 1 && /^Bir üyenin yorumu gitmedi\. Sebep: belli değil/.test(k[0].msg) && !/saklı|düşüncem|permission/.test(k[0].msg), k.map(x => x.msg).join(" | "));
    await p.evaluate(() => { errLast = 0 }); await yorumHiz(new Date(Date.now() + 3600e3)); await yorumYaz(`${cad} saklı düşüncem, ikinci kez`); await p.waitForTimeout(8000);
    kaydet(on + "Yorum: aynı sebep ikinci kez yazılmıyor", (await yorumKaydi()).length === 1, String((await yorumKaydi()).length));

    // ---- Y4) sunucudaki kelime süzgeci ----
    await temizle(); await yaz("config/moderation", { words: ["zzyasak"], re: "(^|[^a-zçğıöşü0-9])(karpuz)", updatedAt: simdi() }); await bekle(p, () => R.mod && /karpuz/.test(R.mod.re || ""), 10000);
    await yorumAc(); await yorumYaz(`${cad} bir dilim karpuz`); k = await kayitBekle(1, 14000, yorumKaydi);
    kaydet(on + "Yorum: kelime süzgecine takılanın sebebi yazıyor", k.length === 1 && /süzgec|süzgeç/.test(k[0].msg) && !/karpuz/.test(k[0].msg), k.map(x => x.msg).join(" | "));
    await sil("config/moderation"); await bekle(p, () => !R.mod, 8000);

    // ---- Y5) yazarken itiraf silindi ----
    await temizle(); await yorumAc(); await yorumDoldur(`${cad} silinen itiraf`); await sil("posts/" + PID); await p.click("#cmGo", { timeout: 4000 }).catch(() => {}); k = await kayitBekle(1, 14000, yorumKaydi);
    kaydet(on + "Yorum: itiraf o sırada silindiyse öyle yazıyor", k.length === 1 && /itiraf o sırada silinmiş/.test(k[0].msg), k.map(x => x.msg).join(" | "));
    await p.screenshot({ path: `${EKRAN}/${cad}-yorum-son.png` });

    // ==== ANONİM İTİRAF (31 Aralık 2026): itiraf akışa düşmüş, cevabı telefona ulaşmamıştı; üyeye "gönderilemedi" yazdı ====
    // Sunucu işlevi burada taklit edilir: yaz=true ise itirafı gerçek işlev gibi kaydeder; sonra bağlantı kopar ya da "15 dakika" cevabı döner.
    let mod = "kopar", yazsin = true, cagri = 0, sayac = 0;
    await ctx.route(/anonimItiraf/, async r => { if (r.request().method() === "OPTIONS") return r.fulfill({ status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "POST" } });
      cagri++; const { t } = JSON.parse(r.request().postData()).data;
      if (yazsin) { const id = `anon${cad}${++sayac}`; await yaz("posts/" + id, { uid: "anon", anon: true, t: t.trim(), cat: "kimse", r: { bende: 0, saril: 0, yok: 0 }, cm: 0, ts: simdi(), a: { n: "Anonim", g: A.g } }); await yaz(`users/${A.uid}/anon/${id}`, { ts: simdi() }); }
      return mod === "kopar" ? r.abort() : r.fulfill({ status: 429, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify({ error: { status: "RESOURCE_EXHAUSTED", message: "hiz" } }) }); });
    const anonYaz = async t => { await temizle(); await bosalt(`users/${A.uid}/anon`); await p.evaluate(() => { closeSheet(); document.querySelector("#toast").textContent = ""; state.myPosts.length = 0 }); await p.waitForTimeout(500);
      await p.evaluate(() => { state.myPosts.length = 0; showConfess() }); await p.waitForSelector("#cfIn"); await p.fill("#cfIn", t); await p.evaluate(() => { document.querySelector("#cfAnon").checked = true }); await p.locator("#cfGo").scrollIntoViewIfNeeded(); };
    const itirafKaydi = async () => (await kayitlar()).filter(x => x.where === "itiraf"), bas = async () => { await p.click("#cfGo"); await bekle(p, () => /itiraf/i.test(document.querySelector("#toast").textContent), 20000); return bildirim() };
    const kutu = () => p.evaluate(() => { const i = document.querySelector("#sheet #cfIn"); return document.querySelector("#scrim").classList.contains("open") && i ? { yazi: i.value, acik: !document.querySelector("#cfGo").disabled } : null });
    await anonYaz(`${cad} cevabı yolda kalan anonim itiraf`); let b1 = await bas(); await p.waitForTimeout(1500);
    kaydet(on + "Anonim: itiraf düştü, cevabı kayboldu: üyeye akışta diyor", /akışta/.test(b1), b1);
    kaydet(on + "Anonim: pencere kapandı, tek istek gitti, panele hata düşmedi", !(await kutu()) && cagri === 1 && !(await itirafKaydi()).length, JSON.stringify([await kutu(), cagri, await itirafKaydi()]));
    yazsin = false; await anonYaz(`${cad} sunucuya hiç varmayan itiraf`); b1 = await bas(); await p.waitForTimeout(1500); let kt = await kutu();
    kaydet(on + "Anonim: gerçekten gitmediyse gönderilemedi diyor, kod yazmıyor", /gönderilemedi/.test(b1) && !/functions|internal/.test(b1), b1);
    kaydet(on + "Anonim: yazdığı duruyor, yeniden basabiliyor, panele bir kayıt düşüyor", !!kt && /hiç varmayan/.test(kt.yazi) && kt.acik && (await itirafKaydi()).length === 1, JSON.stringify([kt, await itirafKaydi()]));
    mod = "hiz"; yazsin = true; await anonYaz(`${cad} yeniden denenen itiraf`); b1 = await bas(); await p.waitForTimeout(1500);
    kaydet(on + "Anonim: ilk denemesi düşmüş olan yeniden basınca akışta diyor", /akışta/.test(b1) && !(await kutu()), b1);
    yazsin = false; await anonYaz(`${cad} on beş dakika dolmadan yazılan`); await yaz("posts/anonEski" + cad, { uid: "anon", anon: true, t: "başka bir anonim itiraf metni", cat: "kimse", r: { bende: 0, saril: 0, yok: 0 }, cm: 0, ts: once(3), a: { n: "Anonim", g: A.g } }); await yaz(`users/${A.uid}/anon/anonEski${cad}`, { ts: once(3) }); b1 = await bas(); await p.waitForTimeout(1500); kt = await kutu();
    kaydet(on + "Anonim: başka itirafı varsa 15 dakika kuralı aynen söyleniyor", /15 dakika/.test(b1) && !!kt && /dolmadan/.test(kt.yazi), b1);
    await p.screenshot({ path: `${EKRAN}/${cad}-anonim-son.png` });
    kaydet(on + "Sayfada kod hatası yok", !sayfaHata.length, sayfaHata.join(" | "));
  } catch (e) { kaydet(on + "Senaryo yarıda kesildi", false, String(e.message || e).replace(/\s+/g, " ").slice(0, 500)); await p.screenshot({ path: `${EKRAN}/${cad}-HATA.png` }).catch(() => {}); }
  await ctx.close();
}

await browser.close();
const kotu = sonuc.filter(x => !x.ok);
console.log(`\n${sonuc.length - kotu.length}/${sonuc.length} kontrol geçti`);
if (kotu.length) console.log("TUTMAYANLAR:\n" + kotu.map(x => "- " + x.ad).join("\n"));
process.exit(kotu.length ? 1 : 0);
