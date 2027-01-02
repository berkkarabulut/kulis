// Hikâye kartı ekranın boyu sonradan değişince de alana sığıyor mu (2 Ocak 2027: iPad yan dururken kart "Cevap yaz" kutusunun üstüne biniyordu).
// İzleme ve süsleme; resize olayı gelmeden değişen kenar payı, döndürme, kapandıktan sonra döndürme. Sahte KDB akis-sira.mjs'deki ac()'tan.
// Kullanım: HEDEF_URL=http://localhost:8765/ node --import ./perde-yok.mjs hikaye-boy.mjs (GORUNTU=klasör, MOTOR=webkit)
import pw from "playwright"; import fs from "node:fs";
const { chromium, webkit } = pw, SITE = process.env.HEDEF_URL || "http://localhost:8765/", WK = process.env.MOTOR === "webkit", kod = fs.readFileSync(new URL("./akis-sira.mjs", import.meta.url), "utf8");
const browser = await (WK ? webkit : chromium).launch(process.env.CHROME && !WK ? { executablePath: process.env.CHROME } : {});
const bas = kod.indexOf("async function ac("), ac = new Function("browser", "SITE", `${kod.slice(bas, kod.indexOf("\n}\n", bas) + 2)};return ac`)(browser, SITE);
let hata = 0; const say = (ad, ok, not) => { if (!ok) hata++; console.log(`${ok ? "✅" : "❌"} ${ad}${ok ? "" : " · " + JSON.stringify(not)}`) };
const d = (w, h) => ({ viewport: { width: w, height: h }, isMobile: !WK || undefined, hasTouch: true });
for (const [cad, c] of [["iPad yan", d(1180, 762)], ["iPad dik", d(820, 1180)], ["telefon", d(390, 844)], ["küçük telefon", d(320, 568)], ["bilgisayar", { viewport: { width: 1280, height: 800 } }]]) {
  const { ctx, p } = await ac({ ...c, colorScheme: "dark" }), on = `[${cad}] `, b = t => p.waitForTimeout(t), V = c.viewport; p.setDefaultTimeout(9000);
  const R = a => process.env.GORUNTU && p.screenshot({ path: `${process.env.GORUNTU}/boy-${cad.replace(/ /g, "")}-${a}.png` });
  const olc = k => p.evaluate(k => { const r = document.querySelector("#kareKutu").shadowRoot, q = s => { const z = r.querySelector(k + " " + s).getBoundingClientRect(); return { u: z.top, a: z.bottom, s: z.left, g: z.right, w: z.width, h: z.height } }, s = q(".sta"), a = q(".alan"), i = q(".sti"), alt = q(k === "#izl" ? ".iza" : ".sus-a"); return { s, a, alt, sigdi: s.u >= a.u - 1 && s.a <= a.a + 1 && s.s >= a.s - 1 && s.g <= a.g + 1, altta: s.a <= alt.u + 1 && alt.a <= innerHeight + 1, dolu: Math.abs(s.h - a.h) < 2 || Math.abs(s.w - a.w) < 2, oran: Math.abs(s.h / s.w - 16 / 9) < .02, ic: Math.abs(i.w - s.w) < 1.5 && Math.abs(i.h - s.h) < 1.5 } }, k);
  // yavaş makinede ekran geç çizilir: en çok 4 saniye beklenir, hiç düzelmeyen kart yine kırmızı. 200 ms'den geç düzelen süresiyle yazılır
  const bak = async (ad, k) => { const t0 = Date.now(); let o, ok; do { o = await olc(k); ok = o.sigdi && o.altta && o.dolu && o.oran && o.ic; if (!ok) await b(50) } while (!ok && Date.now() - t0 < 4000); say(on + ad + (ok && Date.now() - t0 > 200 ? ` (${Date.now() - t0} ms)` : ""), ok, o) };
  const pay = (k, u, a) => p.evaluate(([k, u, a]) => { const e = document.querySelector("#kareKutu").shadowRoot.querySelector(k); e.style.paddingTop = u; e.style.paddingBottom = a }, [k, u, a]);
  const kapali = () => p.evaluate(() => document.querySelector("#kareKutu").hidden && !document.documentElement.classList.contains("kr-acik"));
  try {
    await p.evaluate(() => { const A = AVY, kod = A.kodla({ ...A.TABAN, sac: 3 }), fo = { x: 180, yy: 318, k: 1, r: 0 }, o = { poz: 3, ifade: 2, yer: 4, fil: 0, x: 0, y: 0, z: 1, ayna: 0, v: kod }; S.uye[1].av = "preset:" + kod; state.me.photo = "preset:" + kod;
      const t = Date.now(), v = JSON.stringify({ o, fo, zem: 0, cz: [], og: [] }); KDB.kareIs = async is => is === "akis" ? { tk: ["u1"], l: [{ id: "hikA000000001", k: "u1", v, ts: t - 2e6, bitis: t + 6e7 }] } : { ok: 1 }; yay("listenUsers") });
    await p.evaluate(() => krYukle(true)); await p.waitForFunction(() => KR.acik && document.querySelector(".kr-hk"));
    const dondur = async () => { await p.setViewportSize({ width: V.height, height: V.width }); await b(300) }, duz = async () => { await p.setViewportSize(V); await b(300) };
    const izle = async () => { await p.evaluate(() => kareAc("izle", "u1")); await p.waitForSelector("#kareKutu #izl .sta"); await b(250) };
    await izle(); await bak("Açılınca sığıyor", "#izl"); await R("izle");
    await pay("#izl", "24px", "36px"); await b(200); await bak("Kenar payı sonradan gelince sığıyor", "#izl"); await R("pay");
    await pay("#izl", "", ""); await b(200); await bak("Pay kalkınca yeniden dolduruyor", "#izl");
    await p.evaluate(() => document.querySelector("#kareKutu")._geri()); await b(200); await izle(); await dondur(); await bak("Döndürünce sığıyor", "#izl"); await duz(); await bak("Geri döndürünce sığıyor", "#izl");
    await p.evaluate(() => document.querySelector("#kareKutu")._geri()); await b(200); await dondur(); say(on + "Kapandıktan sonra döndürünce ekran kapanmıyor", await kapali()); await duz();
    await p.evaluate(() => kareAc("hikaye")); await p.waitForSelector("#kareKutu #cek"); await b(500); await p.click("#kareKutu #cek"); await p.waitForSelector("#kareKutu #sus .sta"); await b(400);
    await bak("Süsleme sığıyor", "#sus"); await pay("#sus", "24px", "36px"); await b(200); await bak("Süslemede kenar payı sonradan gelince sığıyor", "#sus"); await R("sus"); await pay("#sus", "", ""); await dondur(); await bak("Süslemede döndürünce sığıyor", "#sus"); await duz();
    await p.evaluate(() => document.querySelector("#kareKutu")._geri()); await p.click("#kareKutu [data-e=susv]"); await b(300); say(on + "Süslemeden çıkınca kapanıyor", await kapali()); await dondur(); say(on + "Süslemeden çıkıp döndürünce ekran kapanmıyor", await kapali());
    say(on + "Sayfada hata yok", !p._hata.length, p._hata);
  } catch (e) { say(on + "test yarıda kaldı", false, String(e.stack || e).slice(0, 500)) } finally { await ctx.close() }
}
await browser.close(); console.log(hata ? `❌ ${hata} sorun` : "✅ hepsi temiz"); process.exit(hata ? 1 : 0);
