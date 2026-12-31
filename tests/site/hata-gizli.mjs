// Hata kaydına ve teşhis çıktılarına üye bilgisi yazılmaz (28 Aralık 2026, Berk). Teşhisler GitHub'da koşuyor, kayıtlarını herkes açabiliyor.
// 1) Sunucu itirafı geri çevirince panele düşen kayıtta takma ad, burç, cinsiyet, yaş ve itirafın metni yok; sebep kodu ve uzunluk duruyor, üyenin ekranı aynı.
// 2) Telefonda açık kalan eski sürüm bu bilgileri bir süre daha gönderebilir: hata metnini yazdıran teşhisler (hata-denetim, hata, izle, ses) onları ayıklar.
// Sunucu gerekmez: sitenin açılışı itiraf-uyari.mjs'ten okunur (sahte KDB), teşhisler sahte firebase-admin ile koşar.
// Kullanım: HEDEF_URL=http://localhost:8765/ node tests/site/hata-gizli.mjs
import fs from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import pw from "playwright";
const { chromium, devices } = pw;
const SITE = process.env.HEDEF_URL || process.env.SITE || "http://localhost:8765/";
const sonuc = [];
const kaydet = (ad, ok, not = "") => { sonuc.push({ ad, ok }); console.log(`${ok ? "✅" : "❌"} ${ad}${not !== "" ? " — " + not : ""}`); };

// ---- 1) sitede: geri çevrilen itirafın kaydı ----
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const U = fs.readFileSync(new URL("./itiraf-uyari.mjs", import.meta.url), "utf8"), bas = U.indexOf("async function ac(cihaz)"), son = U.indexOf("// ölçü sitenin kendi yazı tipiyle", bas);
if (bas < 0 || son < 0) { console.log("❌ itiraf-uyari.mjs içinde ac() bulunamadı"); process.exit(1) }
const ac = new Function("browser", "SITE", U.slice(bas, son) + ";return ac")(browser, SITE);
const METIN = "Üç yıldır aynı otobüste gördüğüm birine selam veremedim.";
for (const [cad, cihaz] of [["iphone", devices["iPhone 13"]], ["bilgisayar", { viewport: { width: 1280, height: 800 } }]]) {
  const { ctx, p } = await ac(cihaz), on = `[${cad}] `;
  // sunucu iki denemeyi de geri çevirir; panele giden kayıt burada tutulur
  const yazar = await p.evaluate(() => { window.KAYIT = []; const ret = kod => async () => { throw Object.assign(new Error("ret"), { code: kod }) };
    KDB.logError = (m, w) => { KAYIT.push({ m: String(m), w }) }; KDB.sonItirafMs = async () => 0; KDB.addPost = ret("permission-denied"); KDB.anonPost = ret("functions/internal"); state.myPosts.length = 0; return authorSnap() });
  const bilgi = [yazar.n, yazar.s, yazar.g, yazar.age, yazar.c].filter(Boolean), sizan = m => bilgi.filter(x => m.includes(x));
  const gonder = async anonim => { await p.evaluate(() => { closeSheet(); KAYIT.length = 0; ERR_SEEN.clear(); errLast = 0 }); await p.waitForTimeout(400); await p.evaluate(() => showConfess()); await p.waitForTimeout(500);
    await p.fill("#cfIn", METIN); if (anonim) await p.evaluate(() => { document.querySelector("#cfAnon").checked = true }); await p.locator("#cfGo").scrollIntoViewIfNeeded(); await p.click("#cfGo");
    await p.waitForFunction(() => KAYIT.length > 0, null, { timeout: 8000 }).catch(() => {}); return p.evaluate(() => ({ k: KAYIT, yazi: (document.querySelector("#cfIn") || {}).value, basilir: !(document.querySelector("#cfGo") || { disabled: true }).disabled, bildirim: (document.querySelector("#toast") || {}).textContent || "" })) };
  let d = await gonder(false), m = (d.k[0] || {}).m || "";
  kaydet(on + "Üyenin bilgisi okundu (deneme boşa geçmesin)", bilgi.length === 5, JSON.stringify(bilgi));
  kaydet(on + "Geri çevrilen itiraf panele bir kez düşüyor, türü itiraf", d.k.length === 1 && d.k[0].w === "itiraf", JSON.stringify(d.k));
  kaydet(on + "Kayıtta takma ad, burç, cinsiyet ve yaş yok", !!m && !sizan(m).length, sizan(m).join(", "));
  kaydet(on + "Kayıtta itirafın metni yok", !!m && !/otobüs|selam/.test(m));
  kaydet(on + "Kayıtta sebep kodu ve uzunluk duruyor", m.includes("permission-denied") && m.includes("uzunluk=" + METIN.length), m);
  kaydet(on + "Üyenin ekranı aynı: uyarı çıkıyor, yazdığı duruyor, yeniden basabiliyor", /gönderilemedi/.test(d.bildirim) && d.yazi === METIN && d.basilir, JSON.stringify([d.bildirim, d.yazi, d.basilir]));
  d = await gonder(true); m = (d.k[0] || {}).m || "";
  kaydet(on + "Anonim itirafın kaydında da üye bilgisi ve metin yok", /anonim/.test(m) && !sizan(m).length && !/otobüs|selam/.test(m), m);
  kaydet(on + "Sayfa hatası yok", !p._hata.length, p._hata.join(" | ")); await ctx.close();
}
await browser.close();

// ---- 2) teşhislerde: eski sürümden gelen kayıt ----
const ESKI = { n: "sessizlimon", c: "#FF8A65", s: "yengec", g: "Kadın", age: "25-29", av: null };// uydurma üye; adında "ses" geçiyor ki ses teşhisi de bu kaydı seçsin
const url = s => "data:text/javascript," + encodeURIComponent(s);
const sahte = url(`const T = { fromMillis: t => ({ toMillis: () => t, toDate: () => new Date(t) }) };
const kayit = { uid: "uydurmaUye00000000000000001", where: "itiraf", v: "deneme", ts: T.fromMillis(Date.now() - 6e4), ua: "Mozilla/5.0 (Linux; Android 14; SM-A045F; wv)", msg: ${JSON.stringify("itiraf reddedildi: permission-denied uzunluk=120 kat=kimse son=yok yazar=" + JSON.stringify(ESKI))} };
const kol = ad => { const s = {}; for (const f of ["where", "orderBy", "limit", "select"]) s[f] = () => s; s.count = () => ({ get: async () => ({ data: () => ({ count: 0 }) }) });
  s.get = async () => { const docs = ad === "errors" ? [{ id: "k1", data: () => kayit, get: k => kayit[k] }] : []; return { docs, size: docs.length } }; return s };
export default { initializeApp() {}, firestore: Object.assign(() => ({ collection: kol }), { Timestamp: T }), database: () => ({ ref: () => ({ get: async () => ({ val: () => null }) }) }) };`);
const kanca = url(`import { register } from "node:module"; register(${JSON.stringify(url(`export const resolve = (ad, c, sonra) => ad === "firebase-admin" ? { url: ${JSON.stringify(sahte)}, shortCircuit: true } : sonra(ad, c);`))});`);
for (const ad of ["hata-denetim", "hata", "izle", "ses"]) {
  // PATH boş: izle.mjs sunucu kayıtları için gcloud çağırır, burada gerçek sunucuya hiç gidilmez
  const r = spawnSync(process.execPath, ["--import", kanca, fileURLToPath(new URL(`../../build/teshis/${ad}.mjs`, import.meta.url))], { encoding: "utf8", timeout: 6e4, env: { ...process.env, PATH: "/yok" } }), c = r.stdout + r.stderr;
  kaydet(`[${ad}] Çalıştı, kaydı okudu`, ad === "ses" ? /SES TOPLAM/.test(c) : /itiraf reddedildi: permission-denied uzunluk=120/.test(r.stdout), c.replace(/\s+/g, " ").slice(0, 200));
  const cikan = [...Object.values(ESKI).filter(Boolean), "yazar="].filter(x => c.includes(x)); kaydet(`[${ad}] Çıktıda üye bilgisi yok`, !cikan.length, cikan.join(", "));
}
const kotu = sonuc.filter(x => !x.ok); console.log(kotu.length ? `${kotu.length} SORUN` : `HEPSİ TEMİZ (${sonuc.length})`); process.exit(kotu.length ? 1 : 0);
