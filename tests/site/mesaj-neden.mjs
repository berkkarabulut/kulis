// Gidemeyen mesajın paneldeki kaydı (27 Aralık 2026, Berk): engelden dönen mesaj hata sayılmaz, gerçekten gitmeyenin sebebi Türkçe yazar.
// Eskiden hepsi "mesaj reddedildi: permission-denied" diye düşüyordu: sebep belli değildi, engellenen birinin yazdığı mesaj da arıza gibi görünüyordu.
// Üyenin ekranı değişmez ("Gönderilemedi · Tekrar dene · Sil"), mesajın metni kayda girmez.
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
const hizAc = () => yaz(`users/${A.uid}/meta/rl`, { msgAt: once(10) });
const hizKapat = () => yaz(`users/${A.uid}/meta/rl`, { msgAt: new Date(Date.now() + 3600e3) });// sunucu bu kişiden 1 saat mesaj kabul etmez
const engelle = () => yaz(`users/${B.uid}/blocks/${A.uid}`, { ts: simdi() }), engelHaberi = () => yaz(`users/${A.uid}/engelleyen/${B.uid}`, { ts: simdi() });
async function engelKaldir() { await sil(`users/${B.uid}/blocks/${A.uid}`); await sil(`users/${A.uid}/engelleyen/${B.uid}`); }
const kayitlar = async () => (await liste("errors")).map(d => ({ msg: (d.fields.msg || {}).stringValue || "", where: (d.fields.where || {}).stringValue || "" }));
const mesajKaydi = async () => (await kayitlar()).filter(x => x.where === "mesaj" || /mesaj/.test(x.msg));

const sunucuda = async (metin, ms) => { const bit = Date.now() + ms; while (Date.now() < bit) { if ((await liste(`chats/${CID}/messages`)).some(d => (d.fields.t || {}).stringValue === metin)) return true; await new Promise(r => setTimeout(r, 400)); } return false; };

const browser = await chromium.launch(), sonuc = [];
const kaydet = (ad, ok, not = "") => { sonuc.push({ ad, ok }); console.log(`${ok ? "✅" : "❌"} ${ad}${not ? " — " + not : ""}`); };
const bekle = async (p, fn, ms = 8000, arg) => { try { await p.waitForFunction(fn, arg, { timeout: ms, polling: 150 }); return true } catch (e) { return false } };
const kayitBekle = async (n, ms = 16000) => { const bit = Date.now() + ms; let l = []; while (Date.now() < bit) { l = await mesajKaydi(); if (l.length >= n) return l; await new Promise(r => setTimeout(r, 400)); } return l; };

for (const [cad, cihaz] of [["iphone", devices["iPhone 13"]], ["bilgisayar", { viewport: { width: 1280, height: 800 } }]]) {
  const on = `[${cad}] `;
  await sohbetiKur();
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
    kaydet(on + "Engelden dönen mesaj: ekranda engellendiği söylenmiyor", !(await p.evaluate(() => /engel/i.test((document.querySelector("#msgs") || {}).textContent || "") || [...document.querySelectorAll(".toast,#toast")].some(x => x.offsetParent && /engel/i.test(x.textContent)))));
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

    // DENEY (sadece bu dalda): BÜYÜK HARFLE yazılan masum kelimeyi sunucu küfür sanıyor mu. Sonuca sunucudan bakılır.
    if (cad === "iphone") {
      await temizle(); const kl = await p.evaluate(() => ({ w: DEFAULT_BANNED, re: sunucuKalip(DEFAULT_BANNED) }));
      await yaz("config/moderation", { words: kl.w, re: kl.re, updatedAt: simdi() });
      console.log("DENEY kalıp sayfaya geldi:", await bekle(p, () => R.mod && (R.mod.re || "").length > 60, 10000), "uzunluk", kl.re.length);
      for (const t of ["trafikte sıkıştım", "TRAFİKTE SIKIŞTIM", "SIKIŞIK YER", "SIKILDIM YA"]) {
        await hizAc(); const tel = await p.evaluate(t => modCheck(t, "mesaj"), t); await yazGonder(t);
        const r = await Promise.race([gidemedi(t).then(x => x ? "SUNUCU REDDETTİ" : "belirsiz"), sunucuda(t, 25000).then(x => x ? "sunucuya yazıldı" : new Promise(() => {}))]);
        console.log(`DENEY "${t}" telefondaki süzgeç: ${tel ? "takıldı" : "geçirdi"} | sonuç: ${r}`); await temizle();
      }
      await sil("config/moderation"); await bekle(p, () => !R.mod, 8000);
    }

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
    kaydet(on + "Sayfada kod hatası yok", !sayfaHata.length, sayfaHata.join(" | "));
  } catch (e) { kaydet(on + "Senaryo yarıda kesildi", false, String(e.message || e).replace(/\s+/g, " ").slice(0, 500)); await p.screenshot({ path: `${EKRAN}/${cad}-HATA.png` }).catch(() => {}); }
  await ctx.close();
}

await browser.close();
const kotu = sonuc.filter(x => !x.ok);
console.log(`\n${sonuc.length - kotu.length}/${sonuc.length} kontrol geçti`);
if (kotu.length) console.log("TUTMAYANLAR:\n" + kotu.map(x => "- " + x.ad).join("\n"));
process.exit(kotu.length ? 1 : 0);
