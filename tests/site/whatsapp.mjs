// WhatsApp benzeri sohbet ekleri uçtan uca testi (Aralık 2026):
// liste: tepki önizlemesi, saat, okunmamış sayısı, tik, "yazıyor…", taslak
// sohbet: tikler (canlı maviye dönme), okunmamış ayracı, aşağı in düğmesi (+ yeni mesaj sayısı), alıntıya dokununca mesaja gitme,
// tıklanabilir bağlantılar, bilgisayarda emoji paneli.
// Firebase emülatörlerinde (gerçeğiyle aynı güvenlik kuralları), iki gerçek kullanıcıyla ve 3 ekran boyutunda; canlı veriye dokunmaz.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,database --project kulis-1647d "node tests/site/whatsapp.mjs"
import pw from "playwright";
import fs from "node:fs";
const { chromium, devices } = pw;
const SITE = process.env.SITE || "http://localhost:8765/";
const EKRAN = process.env.EKRAN_DIR || "whatsapp-ekran";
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

const A = { uid: "waAyse00000000000000000000001", n: "wa_ayse", g: "Kadın", s: "yengec", c: "#FF8A65" };
const B = { uid: "waMert00000000000000000000002", n: "wa_mert", g: "Erkek", s: "akrep", c: "#7CC4FF" };
const C = { uid: "waCan000000000000000000000003", n: "wa_can", g: "Erkek", s: "koc", c: "#9CCC65" };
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
// 30 mesajlık sohbet: son 3 mesaj Mert'ten, okunmamış. Mert, Ayşe'nin 15 dakika öncesine kadarki mesajlarını görmüş.
const MSJ = [];
for (let i = 0; i < 25; i++) MSJ.push({ id: "w" + String(i).padStart(2, "0"), uid: i % 2 ? B.uid : A.uid, t: `eski mesaj ${i} biraz uzunca bir yazı olsun ki ekran dolsun`, ts: once(120 - i * 3) });
MSJ[5] = { id: "w05", uid: B.uid, t: "Bu ilk mesaj, alıntılanacak", ts: once(105) };
MSJ[20] = { id: "w20", uid: A.uid, t: "buna cevap", ts: once(60), re: { id: "w05", t: "Bu ilk mesaj, alıntılanacak", u: B.uid } };
MSJ.push({ id: "w25", uid: A.uid, t: "bağlantı: https://kulistr.com/beta, bir de www.ornek.com.", ts: once(20) });
MSJ.push({ id: "w26", uid: A.uid, t: "son benim mesajım", ts: once(10) });
MSJ.push({ id: "w27", uid: B.uid, t: "okunmamış bir", ts: once(3) });
MSJ.push({ id: "w28", uid: B.uid, t: "okunmamış iki", ts: once(2) });
MSJ.push({ id: "w29", uid: B.uid, t: "Bilmiyorumm", ts: once(1) });
async function sohbetiKur() {
  await yaz("chats/" + CID, { members: [A.uid, B.uid].sort(), reqBy: A.uid, status: "open", match: false, from: null, last: "Bilmiyorumm", lastBy: B.uid, lastAt: once(1), n: MSJ.length, seen: { [B.uid]: once(15).getTime() } });
  for (const m of MSJ) { const { id, ...d } = m; await yaz(`chats/${CID}/messages/${id}`, d); }
  await yaz(`users/${A.uid}/notifs/dm_${CID}`, { from: B.uid, type: "dm", srv: true, n: 3, text: "3 yeni mesaj", go: { chat: B.uid }, ts: once(1), read: false });
}
await sohbetiKur();
await yaz("chats/" + CID2, { members: [A.uid, C.uid].sort(), reqBy: C.uid, status: "open", match: false, from: null, last: "naber", lastBy: A.uid, lastAt: once(60 * 24 * 2), n: 1, seen: { [C.uid]: Date.now() } });
await yaz(`chats/${CID2}/messages/k1`, { uid: A.uid, t: "naber", ts: once(60 * 24 * 2) });
console.log("Hazırlık tamam");

const browser = await chromium.launch();
const sonuc = [];
const kaydet = (ad, ok, not = "") => { sonuc.push({ ad, ok }); console.log(`${ok ? "✅" : "❌"} ${ad}${not ? " — " + not : ""}`); };
async function ac(b, cihaz, tema) {
  const ctx = await browser.newContext({ ...cihaz, locale: "tr-TR", serviceWorkers: "block", colorScheme: tema === "acik" ? "light" : "dark" });
  await ctx.addInitScript(t => { try { localStorage.setItem("kulis_cerez", "0"); localStorage.setItem("arcana_consent", "no"); localStorage.setItem("kulis_tema", t === "acik" ? "acik" : "koyu") } catch (e) {} }, tema);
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
const liste = p => p.evaluate(() => { closeChat(); closeSheet(); state.tab = "mesajlar"; render(); window.scrollTo(0, 0) });
const sohbetAc = (p, uid) => p.evaluate(u => { closeSheet(); state.tab = "mesajlar"; render(); const i = state.chats.findIndex(c => c.u === u); openChat(i) }, uid);
const satir = (p, uid) => p.evaluate(u => { const i = state.chats.findIndex(c => c.u === u); const r = document.querySelector(`.row[data-chat="${i}"]`);
  if (!r) return null; const d = r.querySelector(".t>div");
  return { on: d.textContent, html: d.innerHTML, saat: (r.querySelector(".sl-saat") || {}).textContent || "", saatYeni: !!r.querySelector(".sl-saat.yeni"), say: (r.querySelector(".sl-say") || {}).textContent || "",
    kalin: r.classList.contains("sl-okunmamis"), tik: !!d.querySelector(".tik"), okundu: !!d.querySelector(".tik.okundu"), dot: !!r.querySelector(".dot:not([hidden])"),
    tasma: (() => { const rr = r.getBoundingClientRect(); return [...r.querySelectorAll("*")].some(x => { const b = x.getBoundingClientRect(); return b.width && b.right > rr.right + 1 }) })() } }, uid);
const foto = async (p, ad) => { await p.waitForTimeout(350); await p.screenshot({ path: `${EKRAN}/${ad}.png` });
  if (process.env.EKRAN_LOG) { const b = await p.screenshot({ type: "jpeg", quality: 50, scale: "css" }); EKRANLAR.push(`EKRAN ${ad} ${b.toString("base64")}`); } };
const EKRANLAR = [];// görüntüler en sonda yazılır (günlük kesilirse sonuçlar kaybolmasın)
const CIHAZLAR = [["iphone", devices["iPhone 13"], "koyu"], ["dar360", { viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, "acik"], ["bilgisayar", { viewport: { width: 1280, height: 800 } }, "koyu"], ["bilgisayar-acik", { viewport: { width: 1280, height: 800 } }, "acik"]];
const saatDeseni = /^\d{2}:\d{2}$/;

// ================= 1) Ayşe: her cihazda görünüm ve tek kişilik senaryolar =================
for (const [cad, cihaz, tema] of CIHAZLAR) {
  await sohbetiKur();// her cihazda sohbet başa döner (okunmamış 3 mesaj)
  const { ctx, p } = await ac(A, cihaz, tema), on = `[${cad}] `, pc = cad.startsWith("bilgisayar");
  try {
  await liste(p);
  await bekle(p, u => { const i = state.chats.findIndex(c => c.u === u); return i >= 0 && !!document.querySelector(`.row[data-chat="${i}"] .sl-say`) }, 10000, B.uid);
  let s = await satir(p, B.uid);
  kaydet(on + "Liste: Mert satırında saat var (SS:DD)", !!s && saatDeseni.test(s.saat), s && s.saat);
  kaydet(on + "Liste: okunmamış sayısı 3", !!s && s.say === "3", s && s.say);
  kaydet(on + "Liste: okunmamış satır kalın, saat renkli, nokta yerine sayı", !!s && s.kalin && s.saatYeni && !s.dot);
  kaydet(on + "Liste: son mesaj karşıdan geldiği için tik yok, önizleme 'Bilmiyorumm'", !!s && !s.tik && s.on.trim() === "Bilmiyorumm", s && s.on);
  kaydet(on + "Liste: Mert satırında taşma yok", !!s && !s.tasma);
  let c2 = await satir(p, C.uid);
  kaydet(on + "Liste: kendi son mesajımda 'Sen:' yerine mavi ✓✓ (okundu)", !!c2 && c2.okundu && c2.on.trim() === "naber" && !/Sen:/.test(c2.on), c2 && c2.on);
  kaydet(on + "Liste: 2 gün önceki sohbette saat yerine gün adı", !!c2 && /^[A-ZÇĞİÖŞÜ][a-zçğıöşü]+$/.test(c2.saat), c2 && c2.saat);
  kaydet(on + "Liste: okunmuş sohbette sayı yok, kalın değil", !!c2 && !c2.say && !c2.kalin);
  kaydet(on + "Liste: yatay taşma yok", (await tasma(p)) <= 2);
  await foto(p, cad + "-1-liste");

  // sohbeti aç: okunmamış ayracı
  await sohbetAc(p, B.uid);
  await p.waitForSelector("#chat.open #mIn", { timeout: 10000 });
  await bekle(p, () => document.querySelectorAll("#msgs .m[data-mid]").length >= 25, 10000);
  let ok = await bekle(p, () => !!document.querySelector("#okyAyrac"), 6000);
  const ay = await p.evaluate(() => { const a = document.querySelector("#okyAyrac"), b = document.querySelector("#msgs"); if (!a) return null;
    let n = a.nextElementSibling; while (n && !n.dataset.mid) n = n.nextElementSibling;
    const ar = a.getBoundingClientRect(), br = b.getBoundingClientRect();
    return { yazi: a.textContent, sonraki: n && n.dataset.mid, gorunur: ar.top >= br.top - 2 && ar.bottom <= br.bottom + 2, adet: document.querySelectorAll(".oky-ayrac").length } });
  kaydet(on + "Sohbet: '3 okunmamış mesaj' ayracı var", ok && ay && ay.yazi === "3 okunmamış mesaj" && ay.adet === 1, JSON.stringify(ay));
  kaydet(on + "Sohbet: ayraç ilk okunmamış mesajın hemen önünde", !!ay && ay.sonraki === "w27", ay && ay.sonraki);
  kaydet(on + "Sohbet: açılınca ayraç ekranda görünüyor", !!ay && ay.gorunur);
  await foto(p, cad + "-2-ayrac");
  // bildirim okundu oldu mu (sayı sıfırlanacak)
  let okundu = false;
  for (let i = 0; i < 20 && !okundu; i++) { const n = await oku(`users/${A.uid}/notifs/dm_${CID}`); okundu = !!(n && n.read && n.read.booleanValue); if (!okundu) await p.waitForTimeout(300); }
  kaydet(on + "Sohbet açılınca mesaj bildirimi okundu oldu", okundu);

  // tikler
  const tk = await p.evaluate(() => { const f = id => { const t = document.querySelector(`#msgs .m[data-mid="${id}"] .tik`); return t ? (t.classList.contains("okundu") ? "okundu" : "gonderildi") : "yok" };
    return { w20: f("w20"), w26: f("w26"), w27: f("w27"), gorulduYazisi: !!(document.querySelector("#sdSeen") && getComputedStyle(document.querySelector("#sdSeen")).display !== "none"),
      saatIcinde: !!document.querySelector('#msgs .m[data-mid="w26"] .m-st .tik') } });
  kaydet(on + "Tik: Mert'in gördüğü eski mesajımda mavi ✓✓", tk.w20 === "okundu", tk.w20);
  kaydet(on + "Tik: henüz görülmeyen mesajımda tek ✓", tk.w26 === "gonderildi", tk.w26);
  kaydet(on + "Tik: karşıdan gelen mesajda tik yok", tk.w27 === "yok", tk.w27);
  kaydet(on + "Tik: saatin yanında duruyor, eski 'Görüldü' yazısı yok", tk.saatIcinde && !tk.gorulduYazisi);

  // bağlantılar
  const bg = await p.evaluate(() => [...document.querySelectorAll('#msgs .m[data-mid="w25"] a.m-link')].map(a => ({ href: a.getAttribute("href"), yazi: a.textContent, hedef: a.target, rel: a.rel })));
  const metin = await p.evaluate(() => (document.querySelector('#msgs .m[data-mid="w25"]') || {}).textContent || "");
  kaydet(on + "Bağlantı: https adresi tıklanabilir, sondaki virgül dışarıda", bg.length === 2 && bg[0].href === "https://kulistr.com/beta" && bg[0].yazi === "https://kulistr.com/beta", JSON.stringify(bg));
  kaydet(on + "Bağlantı: www adresi https ile açılıyor, sondaki nokta dışarıda", bg.length === 2 && bg[1].href === "https://www.ornek.com" && bg[1].yazi === "www.ornek.com", JSON.stringify(bg[1]));
  kaydet(on + "Bağlantı: yeni sekmede ve güvenli (noopener)", bg.length === 2 && bg.every(x => x.hedef === "_blank" && /noopener/.test(x.rel)));
  kaydet(on + "Bağlantı: mesaj metni bozulmadı", /bağlantı: https:\/\/kulistr\.com\/beta, bir de www\.ornek\.com\./.test(metin), metin);

  // alıntıya dokun → o mesaja git
  await p.evaluate(() => { const b = document.querySelector("#msgs"); b.scrollTop = b.scrollHeight });
  await p.waitForTimeout(300);
  await p.evaluate(() => document.querySelector('#msgs .m[data-mid="w20"]').scrollIntoView({ block: "center" }));
  await p.waitForTimeout(300);
  await p.click('#msgs .m[data-mid="w20"] .m-re');
  ok = await bekle(p, () => { const h = document.querySelector('#msgs .m[data-mid="w05"]'), b = document.querySelector("#msgs"); if (!h) return false;
    const r = h.getBoundingClientRect(), br = b.getBoundingClientRect(); return h.classList.contains("parla") && r.top >= br.top - 2 && r.bottom <= br.bottom + 2 }, 4000);
  kaydet(on + "Alıntıya dokununca alıntılanan mesaja gidip parlıyor", ok);
  kaydet(on + "Alıntıya dokununca mesaj menüsü açılmadı", !(await p.evaluate(() => document.querySelector("#scrim").classList.contains("open"))));
  await foto(p, cad + "-3-alinti-parla");

  // aşağı in düğmesi
  await p.evaluate(() => { const b = document.querySelector("#msgs"); b.scrollTop = 0; b.dispatchEvent(new Event("scroll")) });
  ok = await bekle(p, () => { const d = document.querySelector("#asagiIn"); return d && !d.hidden && getComputedStyle(d).display !== "none" }, 3000);
  const dk = await p.evaluate(() => { const d = document.querySelector("#asagiIn"), c = document.querySelector("#chatIn>.composer"); if (!d) return null; const r = d.getBoundingClientRect(), cr = c.getBoundingClientRect();
    return { ustunde: r.bottom <= cr.top + 1, sagda: r.right <= innerWidth && r.right > innerWidth / 2, boy: Math.round(r.width) } });
  kaydet(on + "Yukarı kayınca 'aşağı in' düğmesi çıkıyor (yazı kutusunun üstünde, sağda)", ok && dk && dk.ustunde && dk.sagda, JSON.stringify(dk));
  await foto(p, cad + "-4-asagi-in");
  await p.click("#asagiIn");
  ok = await bekle(p, () => { const b = document.querySelector("#msgs"); return b.scrollHeight - b.scrollTop - b.clientHeight < 30 && document.querySelector("#asagiIn").hidden }, 4000);
  kaydet(on + "'Aşağı in'e basınca en alta iniyor, düğme kayboluyor", ok);

  // emoji paneli: sadece bilgisayarda
  const emoB = await p.$("#emoB");
  if (pc) {
    kaydet(on + "Bilgisayarda emoji düğmesi var", !!emoB);
    if (emoB) {
      await p.click("#mIn"); await p.fill("#mIn", "selam ");
      await p.click("#emoB");
      kaydet(on + "Emoji paneli açılıyor", !!(await p.$("#emoPanel")));
      await foto(p, cad + "-5-emoji-paneli");
      const pr = await p.evaluate(() => { const e = document.querySelector("#emoPanel").getBoundingClientRect(); return e.left >= 0 && e.right <= innerWidth && e.top >= 0 });
      kaydet(on + "Emoji paneli ekrana sığıyor", pr);
      await p.click('#emoPanel [data-emo="😂"]');
      const v = await p.evaluate(() => [document.querySelector("#mIn").value, document.activeElement && document.activeElement.id, !document.querySelector("#mGo").disabled, !!document.querySelector("#emoPanel")]);
      kaydet(on + "Emojiye basınca imlecin yerine ekleniyor, kutu odakta, Gönder açık, panel açık kalıyor", v[0] === "selam 😂" && v[1] === "mIn" && v[2] && v[3], JSON.stringify(v));
      await p.keyboard.press("Escape");
      kaydet(on + "Esc paneli kapatıyor, sohbet açık kalıyor", !(await p.$("#emoPanel")) && await p.evaluate(() => document.querySelector("#chat").classList.contains("open")));
      await p.click("#emoB"); await p.mouse.click(5, 5);
      kaydet(on + "Panelin dışına tıklayınca kapanıyor", !(await p.$("#emoPanel")));
      await p.fill("#mIn", "");
    }
  } else kaydet(on + "Telefonda emoji düğmesi yok (klavyede var)", !emoB);

  // taslak
  await p.click("#mIn"); await p.type("#mIn", "taslak deneme", { delay: 15 });
  await p.waitForTimeout(500);
  await liste(p); await p.waitForTimeout(400);
  s = await satir(p, B.uid);
  kaydet(on + "Taslak: listede 'Taslak: taslak deneme'", !!s && /^Taslak:\s*taslak deneme$/.test(s.on.trim()), s && s.on);
  kaydet(on + "Taslak: sohbet açılınca okunmamış sayısı kalktı", !!s && !s.say && !s.kalin, JSON.stringify(s && [s.say, s.kalin]));
  await foto(p, cad + "-6-taslak");
  await sohbetAc(p, B.uid); await p.waitForSelector("#chat.open #mIn");
  await bekle(p, () => document.querySelectorAll("#msgs .m[data-mid]").length >= 25, 8000);
  kaydet(on + "Taslak: sohbete dönünce yazı kutusunda duruyor, Gönder açık", await bekle(p, () => document.querySelector("#mIn").value === "taslak deneme" && !document.querySelector("#mGo").disabled, 3000));
  kaydet(on + "Sohbete ikinci girişte okunmamış ayracı yok", !(await p.$("#okyAyrac")));
  await p.fill("#mIn", ""); await p.waitForTimeout(200);
  await liste(p); await p.waitForTimeout(300);
  s = await satir(p, B.uid);
  kaydet(on + "Taslak: yazı silinince taslak da kalkıyor", !!s && !/Taslak/.test(s.on), s && s.on);
  kaydet(on + "Sayfada hata yok", !p._hata.length, p._hata.join(" | "));
  } catch (e) { kaydet(on + "Senaryo yarıda kesildi", false, String(e.message || e).replace(/\s+/g, " ").slice(0, 500)); await foto(p, cad + "-HATA").catch(() => {}); }
  await ctx.close();
}

// ================= 2) İki kişi canlı: Ayşe bilgisayarda, Mert telefonda =================
await sohbetiKur();
{
  const a = await ac(A, { viewport: { width: 1280, height: 800 } }, "koyu"), b = await ac(B, devices["iPhone 13"], "koyu");
  const pa = a.p, pb = b.p;
  try {
  // tepki önizlemesi
  await sohbetAc(pa, B.uid); await pa.waitForSelector("#chat.open #mIn");
  await bekle(pa, () => !!document.querySelector('#msgs .m[data-mid="w29"]'), 10000);
  await pa.evaluate(() => mesajMenu(document.querySelector('#msgs .m[data-mid="w29"]')));
  await pa.click('#sheet [data-tpe="😮"]');
  let ltp = null;
  for (let i = 0; i < 25 && !ltp; i++) { const f = await oku("chats/" + CID); ltp = f && f.ltp && f.ltp.mapValue.fields; if (!ltp) await pa.waitForTimeout(300); }
  kaydet("Tepki: sohbet belgesine son tepki yazıldı (kendi adıma, doğru mesaj)", !!ltp && ltp.by.stringValue === A.uid && ltp.e.stringValue === "😮" && ltp.mid.stringValue === "w29" && ltp.t.stringValue === "Bilmiyorumm", JSON.stringify(ltp));
  await liste(pa);
  let ok = await bekle(pa, u => { const i = state.chats.findIndex(c => c.u === u); const r = document.querySelector(`.row[data-chat="${i}"] .t>div`); return r && r.textContent.trim() === "“Bilmiyorumm” mesajına 😮 tepki verdin" }, 6000, B.uid);
  kaydet("Tepki: Ayşe'nin listesinde '“Bilmiyorumm” mesajına 😮 tepki verdin'", ok, (await satir(pa, B.uid) || {}).on);
  await foto(pa, "canli-1-tepki-ayse");
  await liste(pb);
  ok = await bekle(pb, u => { const i = state.chats.findIndex(c => c.u === u); const r = document.querySelector(`.row[data-chat="${i}"] .t>div`); return r && r.textContent.trim() === "“Bilmiyorumm” mesajına 😮 tepki verdi" }, 8000, A.uid);
  kaydet("Tepki: Mert'in listesinde '… 😮 tepki verdi'", ok, (await satir(pb, A.uid) || {}).on);
  await foto(pb, "canli-2-tepki-mert");
  // tepkiyi kaldır → önizleme kalkar
  await sohbetAc(pa, B.uid); await pa.waitForSelector("#chat.open #mIn");
  await pa.evaluate(() => mesajMenu(document.querySelector('#msgs .m[data-mid="w29"]')));
  await pa.click('#sheet [data-tpe="😮"]');
  let silindi = false;
  for (let i = 0; i < 25 && !silindi; i++) { const f = await oku("chats/" + CID); silindi = !!f && !f.ltp; if (!silindi) await pa.waitForTimeout(300); }
  kaydet("Tepki kaldırılınca sohbet belgesindeki önizleme silindi", silindi);
  await liste(pa);
  ok = await bekle(pa, u => { const i = state.chats.findIndex(c => c.u === u); const r = document.querySelector(`.row[data-chat="${i}"] .t>div`); return r && r.textContent.trim() === "Bilmiyorumm" }, 6000, B.uid);
  kaydet("Tepki kaldırılınca liste yine son mesajı gösteriyor", ok, (await satir(pa, B.uid) || {}).on);

  // canlı tik: Ayşe yazar → tek tik; Mert sohbeti açar → mavi çift tik
  await sohbetAc(pa, B.uid); await pa.waitForSelector("#chat.open #mIn");
  await pa.fill("#mIn", "canlı tik testi"); await pa.click("#mGo");
  ok = await bekle(pa, () => { const m = [...document.querySelectorAll("#msgs .m[data-mid]")].find(x => /canlı tik testi/.test(x.textContent)); return m && m.querySelector(".tik") && !m.querySelector(".tik.okundu") }, 8000);
  kaydet("Canlı: gönderilen mesajda tek ✓", ok);
  await liste(pb); await sohbetAc(pb, A.uid); await pb.waitForSelector("#chat.open #mIn");
  ok = await bekle(pa, () => { const m = [...document.querySelectorAll("#msgs .m[data-mid]")].find(x => /canlı tik testi/.test(x.textContent)); return m && m.querySelector(".tik.okundu") }, 10000);
  kaydet("Canlı: Mert sohbeti açınca Ayşe'deki tik sayfa yenilenmeden mavi ✓✓ oldu", ok);
  await foto(pa, "canli-3-mavi-tik");

  // aşağı in düğmesinde yeni mesaj sayısı
  // gerçek kullanıcı gibi fare tekerleğiyle yukarı kay
  { const r = await pa.evaluate(() => { const b = document.querySelector("#msgs").getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 } });
    await pa.mouse.move(r.x, r.y); for (let i = 0; i < 12; i++) { await pa.mouse.wheel(0, -400); await pa.waitForTimeout(60) } }
  await pa.waitForTimeout(700);
  console.log("teşhis: yukarıda mı", await pa.evaluate(() => { const b = document.querySelector("#msgs"); return { ust: b.scrollTop, kilit: b._kilit, prog: b._prog, dugme: !document.querySelector("#asagiIn").hidden } }));
  await pb.fill("#mIn", "yeni mesaj gelsin"); await pb.click("#mGo");
  ok = await bekle(pa, () => { const s = document.querySelector("#asagiIn .asagi-say"); return s && !s.hidden && s.textContent === "1" }, 10000);
  kaydet("Canlı: yukarıdayken gelen mesaj 'aşağı in' düğmesinde 1 olarak sayılıyor", ok, await pa.evaluate(() => { const s = document.querySelector("#asagiIn .asagi-say"); return s ? s.textContent + (s.hidden ? " (gizli)" : "") : "yok" }));
  kaydet("Canlı: yukarıda okurken yeni mesaj gelince ekran aşağı zıplamadı", await pa.evaluate(() => document.querySelector("#msgs").scrollTop < 50), JSON.stringify(await pa.evaluate(() => { const b = document.querySelector("#msgs"); return { ust: b.scrollTop, kilit: b._kilit } })));
  await foto(pa, "canli-4-yeni-mesaj-sayisi");
  await pa.click("#asagiIn");
  ok = await bekle(pa, () => { const b = document.querySelector("#msgs"); return b.scrollHeight - b.scrollTop - b.clientHeight < 30 && document.querySelector("#asagiIn").hidden }, 4000);
  kaydet("Canlı: aşağı inince sayı sıfırlanıyor", ok && await pa.evaluate(() => document.querySelector("#asagiIn .asagi-say").hidden));

  // listede "yazıyor…"
  await liste(pa); await pa.waitForTimeout(800);
  await pb.click("#mIn"); await pb.type("#mIn", "yazıyorum bak", { delay: 40 });
  ok = await bekle(pa, u => { const i = state.chats.findIndex(c => c.u === u); const r = document.querySelector(`.row[data-chat="${i}"] .t>div`); return r && r.textContent.trim() === "yazıyor…" }, 10000, B.uid);
  kaydet("Canlı: Mert yazarken Ayşe'nin listesinde 'yazıyor…'", ok, (await satir(pa, B.uid) || {}).on);
  await foto(pa, "canli-5-yaziyor");
  await pb.fill("#mIn", ""); await pb.evaluate(() => document.querySelector("#mIn").dispatchEvent(new Event("input")));
  ok = await bekle(pa, u => { const i = state.chats.findIndex(c => c.u === u); const r = document.querySelector(`.row[data-chat="${i}"] .t>div`); return r && !/yazıyor/.test(r.textContent) }, 10000, B.uid);
  kaydet("Canlı: Mert yazmayı bırakınca 'yazıyor…' kalkıyor", ok, (await satir(pa, B.uid) || {}).on);
  // okundu bilgisi kapalı: gri ✓✓ (tek tik "daha okumadı" demek, mavi "okudu" demek)
  const sonTik = (p, metin) => p.evaluate(x => { const m = [...document.querySelectorAll("#msgs .m[data-mid]")].reverse().find(e => e.textContent.includes(x)), t = m && m.querySelector(".tik"); return t ? (t.classList.contains("okundu") ? "mavi" : t.classList.contains("gri") ? "gri" : "tek") + (t.querySelectorAll("path").length) + "|" + t.getAttribute("aria-label") : "yok" }, metin);
  const tikOl = async (p, metin, ne, ms = 9000) => { let s = ""; for (let i = 0; i < ms / 250; i++) { s = await sonTik(p, metin); if (s.startsWith(ne)) return [true, s]; await p.waitForTimeout(250); } return [false, s]; };
  const gonder = async (p, t) => { await p.fill("#mIn", t); await p.click("#mGo"); };
  await pb.evaluate(() => { closeChat(); return KDB.saveSettings({ okundu: false }) });
  await bekle(pb, () => (R.settings || {}).okundu === false, 6000);
  // liste: sohbete hiç girmeden, ayar sunucudan okununca gri olmalı
  await pa.evaluate(() => { SD.st = {}; LO.at = {}; closeChat() }); await liste(pa);
  ok = await bekle(pa, u => { const i = state.chats.findIndex(c => c.u === u); return !!document.querySelector(`.row[data-chat="${i}"]`) }, 6000, B.uid);
  await sohbetAc(pa, B.uid); await pa.waitForSelector("#chat.open #mIn"); await pa.evaluate(() => { SD.lsAt = {} });
  await gonder(pa, "gri tik testi");
  let g = await tikOl(pa, "gri tik testi", "gri2"); kaydet("Gri tik: karşı taraf okundu bilgisini kapattıysa gri ✓✓", g[0], g[1]);
  g = await tikOl(pa, "canlı tik testi", "mavi2", 1000); kaydet("Gri tik: ayar kapanmadan önce okunmuş mesaj mavi kalıyor", g[0], g[1]);
  await foto(pa, "gri-1-sohbet");
  // iki temada da gri ve mavi çift tik renkten ayırt edilmeli (açık temada mavi, açık yeşile benziyordu)
  for (const tema of ["dark", "light"]) {
    const fark = await pa.evaluate(async t => { const h = document.documentElement, eski = h.dataset.theme; h.dataset.theme = t; await new Promise(r => setTimeout(r, 400));
      const renk = s => { const c = getComputedStyle(document.querySelector(s)).color.match(/[\d.]+/g).map(Number); return c.slice(0, 3) };
      const m = renk("#msgs .m.me .tik.okundu"), g = renk("#msgs .m.me .tik.gri"); if (eski) h.dataset.theme = eski; else delete h.dataset.theme;
      return { fark: Math.round(Math.hypot(m[0] - g[0], m[1] - g[1], m[2] - g[2])), m, g } }, tema);
    kaydet(`Gri tik: ${tema === "dark" ? "koyu" : "açık"} temada mavi ile gri ayırt ediliyor`, fark.fark > 120 && fark.m[2] > fark.m[0] + 40, JSON.stringify(fark));
  }
  await sohbetAc(pb, A.uid); await pb.waitForSelector("#chat.open #mIn"); await pb.waitForTimeout(4000);
  g = await tikOl(pa, "gri tik testi", "gri2", 1000); kaydet("Gri tik: karşı taraf sohbeti açınca da gri kalıyor (okuduğu belli olmuyor)", g[0], g[1]);
  await pa.evaluate(() => { localStorage.removeItem("kulis_okundu_kapali"); OKK = null; SD.st = {}; LO.at = {} }); await liste(pa);
  const listeTik = () => pa.evaluate(u => { const i = state.chats.findIndex(c => c.u === u), t = document.querySelector(`.row[data-chat="${i}"] .t>div .tik`); return t ? t.className + t.querySelectorAll("path").length : "yok" }, B.uid);
  let lt = ""; for (let i = 0; i < 30 && lt !== "tik gri2"; i++) { lt = await listeTik(); await pa.waitForTimeout(250); }
  kaydet("Gri tik: listede de gri ✓✓ (sohbete girmeden)", lt === "tik gri2", lt); await foto(pa, "gri-2-liste");
  // Mert geri açar ve sohbete bakar → mavi (Mert son gördüğü mesajdan yeni bir mesaja bakar)
  await pb.evaluate(() => { closeChat(); return KDB.saveSettings({ okundu: true }) }); await bekle(pb, () => (R.settings || {}).okundu === true, 6000);
  await sohbetAc(pa, B.uid); await pa.waitForSelector("#chat.open #mIn"); await pa.evaluate(() => { SD.lsAt = {} });
  await gonder(pa, "ayar açıldı testi");
  g = await tikOl(pa, "ayar açıldı testi", "tek1"); kaydet("Gri tik: ayar geri açılınca okunmamış mesaj yine tek ✓", g[0], g[1]);
  await sohbetAc(pb, A.uid); await pb.waitForSelector("#chat.open #mIn");
  g = await tikOl(pa, "ayar açıldı testi", "mavi2", 12000); kaydet("Gri tik: ayar açıkken okununca mavi ✓✓", g[0], g[1]);
  // kendi ayarın kapalıysa: karşılıklı, hepsi gri
  await pa.evaluate(() => KDB.saveSettings({ okundu: false }));
  g = await tikOl(pa, "ayar açıldı testi", "gri2"); kaydet("Gri tik: kendi okundu bilgini kapatınca okunanlar da gri ✓✓", g[0], g[1]);
  await pa.evaluate(() => KDB.saveSettings({ okundu: true }));
  g = await tikOl(pa, "ayar açıldı testi", "mavi2"); kaydet("Gri tik: kendi ayarını açınca mavi geri geliyor", g[0], g[1]);
  kaydet("Canlı: Ayşe'nin sayfasında hata yok", !pa._hata.length, pa._hata.join(" | "));
  kaydet("Canlı: Mert'in sayfasında hata yok", !pb._hata.length, pb._hata.join(" | "));
  } catch (e) { kaydet("Canlı senaryo yarıda kesildi", false, String(e.message || e).replace(/\s+/g, " ").slice(0, 500)); await foto(pa, "canli-HATA-ayse").catch(() => {}); await foto(pb, "canli-HATA-mert").catch(() => {}); }
  await a.ctx.close(); await b.ctx.close();
}
await browser.close();
const kotu = sonuc.filter(x => !x.ok);
console.log(`\n${sonuc.length - kotu.length}/${sonuc.length} kontrol geçti`);
if (kotu.length) console.log("TUTMAYANLAR:\n" + kotu.map(x => "- " + x.ad).join("\n"));
// process.exit büyük çıktıyı yarıda kesmesin: her satırın yazılmasını bekle
for (const e of EKRANLAR) await new Promise(r => process.stdout.write(e + "\n", r));
process.exit(kotu.length ? 1 : 0);
