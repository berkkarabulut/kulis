// Bekleyen mesaj sırası diske hemen iniyor mu? (27 Aralık 2026)
// localStorage diske geç indiği için Android uygulamayı öldürünce sıradaki mesajlar kayboluyordu. Sıra artık IndexedDB'ye de yazılıyor (kulis-kuyruk).
// Burada src/kulis-db.js'in sıra bölümü AYNEN alınır, Firebase'siz çalıştırılır, Chrome "kill -9" ile öldürülüp aynı profille yeniden açılır.
// Emülatör istemez, 20 saniye sürer. Mesajın gerçekten sunucuya vardığını oldurulen-uygulama.mjs dener.
import pw from "playwright"; import fs from "fs"; import http from "http"; import os from "os"; import path from "path"; import { execSync } from "child_process";
const { chromium } = pw, KOK = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../.."), KDB = fs.readFileSync(path.join(process.env.KOD || KOK, "src/kulis-db.js"), "utf8");
const i = KDB.indexOf("const MK = {"), j = KDB.indexOf("function mkGonder("); if (i < 0 || j < i) { console.log("❌ kulis-db.js içinde sıra bölümü bulunamadı"); process.exit(1); }
const SAYFA = `<!doctype html><script type="module">const auth={currentUser:{uid:"u"}},onAuthStateChanged=()=>{},gonderilen=window.gonderilen=[],mesajYaz=()=>{};function mkGonder(is,x){gonderilen.push(x.t);return Promise.resolve()}
${KDB.slice(i, j)}
window.MK=MK;window.mkKaydet=mkKaydet;window.git=()=>mkYenidenGonder();window.MKD=typeof MKD==="undefined"?null:MKD;window.hazir=1</script>`;
const uyu = n => new Promise(r => setTimeout(r, n)), sunucu = http.createServer((q, r) => { r.setHeader("content-type", "text/html; charset=utf-8"); r.end(SAYFA); }).listen(8898);
const D = fs.mkdtempSync(path.join(os.tmpdir(), "kuyruk-")), sonuc = []; let c, p;
const kaydet = (ad, ok, not) => { sonuc.push(ok); console.log(`${ok ? "✅" : "❌"} ${ad} — ${not}`); };
const ac = async () => { c = await chromium.launchPersistentContext(D, { executablePath: process.env.CHROME || undefined, args: ["--no-sandbox"] }); p = c.pages()[0] || await c.newPage(); p.on("pageerror", e => kaydet("sayfa hatası yok", false, String(e))); await p.goto("http://localhost:8898/"); await p.waitForFunction(() => window.hazir); };
const oldur = async () => { try { execSync(`pkill -9 -f "[u]ser-data-dir=${D}"`); } catch (e) {} await uyu(300); await c.close().catch(() => {}); };
const yenile = async () => { await p.reload(); await p.waitForFunction(() => window.hazir); };
const ekle = l => p.evaluate(l => { for (const t of l) { MK.bek.push({ k: "k" + t, cid: "c", t, at: Date.now(), sahip: "u" }); mkKaydet(); } }, l);
const giden = () => p.evaluate(async () => { await new Promise(r => setTimeout(r, 300)); git(); await new Promise(r => setTimeout(r, 200)); return gonderilen.join(","); });
const diskte = () => p.evaluate(() => new Promise((r, n) => { const q = indexedDB.open("kulis-kuyruk", 1); q.onupgradeneeded = () => q.result.createObjectStore("sira"); q.onerror = n; q.onsuccess = () => { const x = q.result.transaction("sira").objectStore("sira").get("bek"); x.onsuccess = () => { q.result.close(); r(((x.result || {}).l || []).map(y => y.t).join(",")); }; }; }));
const ls = (l, z) => p.evaluate(([l, z]) => { localStorage.setItem("kulis_bekleyen", JSON.stringify(l.map(t => ({ k: "k" + t, cid: "c", t, at: Date.now(), sahip: "u" })))); if (z) localStorage.setItem("kulis_bekleyen_z", String(z)); else localStorage.removeItem("kulis_bekleyen_z"); }, [l, z]);

await ac(); await uyu(300); await ekle(["1", "2", "3"]); await uyu(700); await oldur(); await ac();
let g = await giden(); kaydet("3 mesaj yazıldı, 0,7 sn sonra uygulama öldürüldü: üçü de sırayla geri geldi", g === "1,2,3", g);
await p.evaluate(() => { MK.bek = MK.bek.filter(x => x.t !== "2"); mkKaydet(); }); await uyu(400); await oldur(); await ac();
g = await giden(); kaydet("Giden ya da silinen mesaj eski kopyadan geri gelmiyor", g === "1,3", g);
await ls(["9"], Date.now() + 5000); await yenile();
g = await giden(); kaydet("Telefon kaydı (localStorage) daha yeniyse o geçerli", g === "9", g);
await p.evaluate(async () => { (await MKD.db).close(); }); await ekle(["10"]); await uyu(500);
g = await diskte(); kaydet("Disk bağlantısı kopsa da (iPhone arka plan) sıra yeniden diske yazılıyor", /10/.test(g), g);
await p.evaluate(async () => { (await MKD.db).close(); await new Promise(r => { const q = indexedDB.deleteDatabase("kulis-kuyruk"); q.onblocked = q.onsuccess = q.onerror = r; }); }); await ls(["7"], 0); await yenile();
g = await giden(); const g2 = await diskte(); kaydet("Eski sürümden kalan sıra kaybolmuyor, diske de geçiyor", g === "7" && g2 === "7", `giden ${g}, diskte ${g2}`);
await c.addInitScript(() => { const e = IDBObjectStore.prototype.get; IDBObjectStore.prototype.get = function (...a) { const q = e.apply(this, a); if (window.normal) return q; return { set onsuccess(f) { q.onsuccess = x => setTimeout(() => f(x), 900); }, set onerror(f) {}, get result() { return q.result; } }; }; });
await ls([], 1); await yenile(); await ekle(["8"]); await uyu(1500); await p.evaluate(() => { window.normal = 1; });
g = await diskte(); kaydet("Disk daha okunurken yazılan mesaj, diskte bekleyenleri ezmiyor", g === "7,8", g);
await c.addInitScript(() => { Object.defineProperty(window, "indexedDB", { get() { throw new Error("yasak"); } }); });
await ls(["5"], 0); await yenile(); await ekle(["6"]);
g = await giden(); kaydet("IndexedDB hiç yoksa eskisi gibi localStorage'dan çalışıyor", g === "5,6" || g === "5", g);
await oldur(); try { fs.rmSync(D, { recursive: true, force: true }); } catch (e) {} sunucu.close();
const kotu = sonuc.filter(x => !x).length; console.log(`\n${sonuc.length - kotu}/${sonuc.length} geçti`); process.exit(kotu ? 1 : 0);
