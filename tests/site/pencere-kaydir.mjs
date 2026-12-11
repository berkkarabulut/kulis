// Alttan açılan pencereyi parmakla aşağı çekip kapatma testi (80-alt-pencere-kaydir.js).
// Gerçek dokunmatik olaylarıyla (CDP Input.dispatchTouchEvent) telefon boyutlarında ve fareyle bilgisayarda dener. Demo modunda, sunucu gerekmez.
// Kullanım: HEDEF_URL=http://localhost:8765/ CHROME=/usr/bin/google-chrome node tests/site/pencere-kaydir.mjs
import pw from "playwright";
import fs from "node:fs";
const URL = process.env.HEDEF_URL || "http://localhost:8765/", EKRAN = process.env.EKRAN_DIR || "pencere-ekran";
fs.mkdirSync(EKRAN, { recursive: true });
const b = await pw.chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const sonuc = []; const kaydet = (ad, ok, not = "") => { sonuc.push(ok); console.log(`${ok ? "✅" : "❌"} ${ad}${not ? " — " + not : ""}`); };
async function ac(vp, dokunmatik) {
  const c = await b.newContext({ viewport: vp, deviceScaleFactor: 2, isMobile: dokunmatik, hasTouch: dokunmatik, colorScheme: "dark", serviceWorkers: "block" });
  await c.addInitScript(() => { localStorage.setItem("kulis_remote", "0"); localStorage.setItem("kulis_cerez", "0") });
  const p = await c.newPage(); p._h = []; p.on("pageerror", e => p._h.push(String(e)));
  await p.goto(URL); await p.waitForTimeout(1200);
  await p.evaluate(() => { state.me = { n: "deneme", c: COLORS[1], s: signOf(5, 12), g: "Kadın", age: "25-34", bio: "", b: { d: 12, m: 5, y: 1996 }, ad: "T", soyad: "K", email: "t@o.com", provider: "email" }; save(); document.querySelector("#onb").hidden = true; seedDemo(); state.tab = "akis"; render(); document.querySelector("#ckb")?.remove(); document.getElementById("karTuval")?.remove() });
  p._cdp = await c.newCDPSession(p); return { c, p };
}
const uzunIcerik = `<div class="sheet-head"><h2>Deneme penceresi</h2></div>${Array.from({ length: 40 }, (_, i) => `<p style="margin:10px 0">Satır ${i + 1}</p>`).join("")}<textarea id="tYazi" style="width:100%;height:80px"></textarea><div id="yatay" style="overflow-x:auto;white-space:nowrap"><span style="display:inline-block;width:900px">yatay</span></div>`;
const kisaIcerik = `<div class="sheet-head"><h2>Hikâyede paylaş</h2></div><div style="height:380px;border-radius:20px;background:#223"></div><button class="btn wide">Paylaş</button>`;
const acik = p => p.evaluate(() => document.querySelector("#scrim").classList.contains("open"));
const tr = p => p.evaluate(() => document.querySelector("#sheet").style.transform);
// parmakla çek: (x,y)'den dy kadar, adım sayısı ve adım arası ms (yavaş/hızlı)
async function cek(p, x, y, dy, adim = 12, ara = 16, birak = true, dx = 0) {
  await p._cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
  for (let i = 1; i <= adim; i++) { await p._cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: x + dx * i / adim, y: y + dy * i / adim }] }); await p.waitForTimeout(ara); }
  if (birak) await p._cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
}
const kutu = p => p.evaluate(() => { const r = document.querySelector("#sheet").getBoundingClientRect(); return { x: r.left + r.width / 2, top: r.top, h: r.height } });

for (const [ad, vp] of [["iphone", { width: 390, height: 844 }], ["dar360", { width: 360, height: 740 }]]) {
  const { c, p } = await ac(vp, true), on = `[${ad}] `;
  // 1) Az çekip bırakınca yerine dönüyor
  await p.evaluate(h => openSheet(h), kisaIcerik); await p.waitForTimeout(400);
  let k = await kutu(p);
  await cek(p, k.x, k.top + 120, 70, 10, 30);
  await p.waitForTimeout(450);
  kaydet(on + "Az çekip yavaşça bırakınca kapanmıyor, yerine dönüyor", await acik(p) && (await tr(p)) === "");
  // 2) Çekerken parmağı takip ediyor ve kendiliğinden kapanmıyor (bırakmadan)
  await cek(p, k.x, k.top + 120, 300, 15, 30, false);
  const ortada = await p.evaluate(() => ({ t: document.querySelector("#sheet").style.transform, acik: document.querySelector("#scrim").classList.contains("open"), bg: document.querySelector("#scrim").style.backgroundColor }));
  kaydet(on + "Çekerken pencere parmakla birlikte iniyor (300 px)", /translate3d\(0px, 300px/.test(ortada.t), ortada.t);
  kaydet(on + "Çekerken kendiliğinden kapanmıyor", ortada.acik);
  kaydet(on + "Çektikçe arkadaki karartma açılıyor", /rgba/.test(ortada.bg), ortada.bg);
  await p.screenshot({ path: `${EKRAN}/${ad}-cekerken.png` });
  // geri yukarı götürüp bırakınca yine açık kalıyor
  await p._cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: k.x, y: k.top + 150 }] }); await p.waitForTimeout(30);
  await p._cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: k.x, y: k.top + 140 }] }); await p.waitForTimeout(150);
  await p._cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await p.waitForTimeout(450);
  kaydet(on + "Aşağı çekip geri yukarı getirip bırakınca açık kalıyor", await acik(p) && (await tr(p)) === "");
  // 3) Çok çekince kapanıyor
  await cek(p, k.x, k.top + 120, 380, 15, 30); await p.waitForTimeout(500);
  kaydet(on + "Yeterince çekip bırakınca kapanıyor", !(await acik(p)));
  // 4) Hızlıca fırlatınca kapanıyor
  await p.evaluate(h => openSheet(h), kisaIcerik); await p.waitForTimeout(400);
  kaydet(on + "Yeniden açılınca pencere düzgün (eski kaydırma izi yok)", (await tr(p)) === "" && await acik(p));
  k = await kutu(p); await cek(p, k.x, k.top + 120, 90, 4, 0); await p.waitForTimeout(500);
  kaydet(on + "Kısa ama hızlı fırlatınca kapanıyor", !(await acik(p)));
  // 5) Uzun içerik: içerik kaydırılmışken ortadan aşağı çekmek içeriği kaydırır, pencereyi indirmez
  await p.evaluate(h => openSheet(h), uzunIcerik); await p.waitForTimeout(400);
  await p.evaluate(() => document.querySelector("#sheet").scrollTop = 600);
  k = await kutu(p); await cek(p, k.x, k.top + 300, 200, 12, 25, false);
  const s5 = await p.evaluate(() => ({ t: document.querySelector("#sheet").style.transform, st: document.querySelector("#sheet").scrollTop }));
  await p._cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await p.waitForTimeout(450);
  kaydet(on + "İçerik aşağıdayken çekince önce içerik kayıyor, pencere inmiyor", s5.t === "" && s5.st < 600 && await acik(p), JSON.stringify(s5));
  // 6) İçerik aşağıdayken başlıktan (tutamaçtan) çekince pencere iniyor
  await p.evaluate(() => document.querySelector("#sheet").scrollTop = 600);
  k = await kutu(p); await cek(p, k.x, k.top + 14, 380, 15, 30); await p.waitForTimeout(500);
  kaydet(on + "İçerik aşağıdayken tutamaçtan çekince kapanıyor", !(await acik(p)));
  // 7) Yazı kutusunda ve yatay kaydırmada devreye girmiyor
  await p.evaluate(h => openSheet(h), uzunIcerik); await p.waitForTimeout(400);
  const ta = await p.evaluate(() => { const s = document.querySelector("#sheet"); s.scrollTop = 0; const t = document.querySelector("#tYazi"); s.scrollTop = t.offsetTop - 200; const r = t.getBoundingClientRect(); return { x: r.left + 40, y: r.top + 20, st: s.scrollTop } });
  await p.evaluate(() => document.querySelector("#sheet").scrollTop = 0);
  await p.evaluate(() => { const s = document.querySelector("#sheet"); const t = document.querySelector("#tYazi"); t.style.position = "fixed"; t.style.top = "40%"; t.style.left = "20px"; t.style.width = "200px"; t.style.zIndex = 60 });
  const tr7 = await p.evaluate(() => { const r = document.querySelector("#tYazi").getBoundingClientRect(); return { x: r.left + 40, y: r.top + 20 } });
  await cek(p, tr7.x, tr7.y, 300, 12, 25); await p.waitForTimeout(400);
  kaydet(on + "Yazı kutusunda aşağı çekmek pencereyi kapatmıyor", await acik(p));
  await p.evaluate(() => { const t = document.querySelector("#tYazi"); t.style.cssText = "width:100%;height:80px" });
  // yana kaydırma: penceredeki yatay kaydırılan alanda (tarayıcının kendi "geri" hareketi sayfa kenarında ayrıca çalışır, o bizim değil)
  const yt = await p.evaluate(() => { const s = document.querySelector("#sheet"), y = document.querySelector("#yatay"); s.scrollTop = y.offsetTop - 300; const r = y.getBoundingClientRect(); return { x: r.left + r.width - 40, y: r.top + r.height / 2 } });
  await cek(p, yt.x, yt.y, 30, 12, 20, true, -220); await p.waitForTimeout(400);
  { const d = { acik: await acik(p), t: await tr(p) }; kaydet(on + "Yana kaydırma pencereyi oynatmıyor", d.acik && d.t === "", JSON.stringify(d)); }
  // 8) Kapanmayı engelleyen pencere (kaydedilmemiş yazı): çekince uyarı çıkar ve pencere yerine döner
  await p.evaluate(h => { openSheet(h); sheetGuard = () => { window.__uyari = (window.__uyari || 0) + 1; return true } }, kisaIcerik); await p.waitForTimeout(400);
  k = await kutu(p); await cek(p, k.x, k.top + 120, 380, 15, 30); await p.waitForTimeout(800);
  kaydet(on + "Kapanmayı engelleyen pencerede uyarı çalışıyor ve pencere yerine dönüyor", await acik(p) && (await tr(p)) === "" && (await p.evaluate(() => window.__uyari)) === 1);
  await p.evaluate(() => { sheetGuard = null; closeSheet() });
  // 9) Gerçek pencereler: itiraf yorumları ve hikâyede paylaş
  await p.evaluate(() => { const id = allPosts()[0].id; showPost(id) }); await p.waitForTimeout(500);
  k = await kutu(p); await cek(p, k.x, k.top + 20, 420, 15, 30); await p.waitForTimeout(500);
  kaydet(on + "Yorumlar penceresi kaydırarak kapanıyor", !(await acik(p)));
  // gerçek "Hikâyede paylaş" penceresi: itirafın paylaş düğmesine dokunarak
  await p.evaluate(() => { closeSheet(); state.tab = "akis"; render(); window.scrollTo(0, 0) }); await p.waitForTimeout(300);
  await p.tap("#view [data-share]"); await p.waitForTimeout(1500);
  kaydet(on + "Hikâyede paylaş penceresi açıldı", await p.evaluate(() => /Hikâyede paylaş/.test(document.querySelector("#sheet").textContent)) && await acik(p));
  k = await kutu(p); await cek(p, k.x, k.top + 140, 70, 10, 30); await p.waitForTimeout(450);
  kaydet(on + "Hikâyede paylaş: görselin üstünden az çekince yerine dönüyor", await acik(p) && (await tr(p)) === "");
  await cek(p, k.x, k.top + 140, 420, 15, 30); await p.waitForTimeout(500);
  kaydet(on + "Hikâyede paylaş: görselin üstünden çekince kapanıyor", !(await acik(p)));
  // 10) Misafir kayıt penceresi
  await p.evaluate(() => { const g = document.createElement("div"); g.id = "msfDuvar"; g.innerHTML = `<div class="msf-kart"><button class="ib msf-x">x</button><h2>Kulis'e katıl</h2><p style="height:300px">…</p></div>`; document.body.appendChild(g); g.querySelector(".msf-x").onclick = () => g.remove() });
  const m = await p.evaluate(() => { const r = document.querySelector(".msf-kart").getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + 60 } });
  await cek(p, m.x, m.y, 60, 10, 30); await p.waitForTimeout(450);
  kaydet(on + "Misafir penceresi az çekince yerine dönüyor", await p.evaluate(() => !!document.querySelector("#msfDuvar") && document.querySelector(".msf-kart").style.transform === ""));
  await cek(p, m.x, m.y, 350, 15, 30); await p.waitForTimeout(500);
  kaydet(on + "Misafir penceresi kaydırarak kapanıyor", await p.evaluate(() => !document.querySelector("#msfDuvar")));
  // sonra akış hâlâ kaydırılabiliyor (dokunma kilitlenmedi)
  const y0 = await p.evaluate(() => scrollY); await cek(p, 200, 600, -300, 10, 20); await p.waitForTimeout(400);
  kaydet(on + "Pencere kapandıktan sonra sayfa normal kayıyor", (await p.evaluate(() => scrollY)) > y0, String(await p.evaluate(() => scrollY)));
  kaydet(on + "Sayfada hata yok", !p._h.length, p._h.join(" | "));
  await c.close();
}
// Bilgisayar: fareyle tutamaçtan çekme; içerikteki tıklamalar bozulmuyor
{
  const { c, p } = await ac({ width: 1280, height: 800 }, false);
  await p.evaluate(h => openSheet(h + '<button id="tikla" onclick="window.__t=1">Tıkla</button>'), kisaIcerik); await p.waitForTimeout(400);
  await p.click("#tikla"); kaydet("[bilgisayar] Penceredeki düğmeye tıklama çalışıyor", (await p.evaluate(() => window.__t)) === 1 && await acik(p));
  const k = await kutu(p);
  await p.mouse.move(k.x, k.top + 10); await p.mouse.down(); for (let i = 1; i <= 15; i++) { await p.mouse.move(k.x, k.top + 10 + i * 25); await p.waitForTimeout(25); } await p.mouse.up(); await p.waitForTimeout(500);
  kaydet("[bilgisayar] Fareyle tutamaçtan aşağı çekince kapanıyor", !(await acik(p)));
  await p.evaluate(h => openSheet(h), kisaIcerik); await p.waitForTimeout(300);
  await p.click(".sh-kapat"); await p.waitForTimeout(300);
  kaydet("[bilgisayar] Çarpı düğmesi hâlâ çalışıyor", !(await acik(p)));
  kaydet("[bilgisayar] Sayfada hata yok", !p._h.length, p._h.join(" | "));
  await c.close();
}
await b.close();
const kotu = sonuc.filter(x => !x).length; console.log(`\n${sonuc.length - kotu}/${sonuc.length} kontrol geçti`); process.exit(kotu ? 1 : 0);
