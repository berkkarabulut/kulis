// Sohbet kayma testi (20 Aralık 2026): "fotoğraf gelince konuşma yukarı kayıyor" bildirimi.
// Her senaryoda ekran kare kare (her requestAnimationFrame) ölçülür: okunan mesaj yerinden oynadı mı, alttaysan altta kaldın mı,
// fotoğraf yüklenirken balon boyu değişti mi, yeniden çizimde fotoğraf baştan yüklendi mi.
// Sunucu gerekmez: site demo kipinde (kulis_remote=0) açılır, sohbet gerçek çizim koduyla (drawChat) kurulur.
// Fotoğraflar sahte adresten (foto.kulis.test ve firebasestorage) gecikmeli SVG olarak gelir; boyut adresteki ?w=&h= değerinden.
// Kullanım: (cd dist && python3 -m http.server 8765 &) ; node tests/site/sohbet-kayma.mjs
import pw from "playwright";
import fs from "node:fs";
const { chromium, devices } = pw;
const SITE = process.env.SITE || "http://localhost:8765/";
const EKRAN = process.env.EKRAN_DIR || "/tmp/sohbet-kayma";
fs.mkdirSync(EKRAN, { recursive: true });
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const sonuc = [];
const kaydet = (ad, ok, not = "") => { sonuc.push({ ad, ok }); console.log(`${ok ? "✅" : "❌"} ${ad}${not !== "" ? " — " + not : ""}`); };
const CIHAZLAR = [
  ["iphone", devices["iPhone 13"], "koyu"],
  ["dar360", { viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, "acik"],
  ["kucuk320", { viewport: { width: 320, height: 568 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, "koyu"],
  ["ipad", { ...devices["iPad Pro 11 landscape"] }, "koyu"],
  ["ipad-dik", { ...devices["iPad (gen 7)"] }, "acik"],
  ["bilgisayar", { viewport: { width: 1280, height: 800 } }, "acik"],
];
const svg = (w, h, renk) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="100%" height="100%" fill="${renk}"/><circle cx="${w / 2}" cy="${h / 2}" r="${Math.min(w, h) / 4}" fill="#fff" opacity=".5"/></svg>`;
// sunucudaki gerçek adres biçimi (boyut dosya adında: _GxY)
const ST = (ad, w, h, d = 1200) => `https://firebasestorage.googleapis.com/v0/b/kulis-1647d.firebasestorage.app/o/m%2Fu1%2F${ad}_${w}x${h}.jpg?alt=media&token=0a1b-${d}`;
// boyutu adreste olmayan eski fotoğraf
const ESKI = (ad, w, h, d = 900) => `https://foto.kulis.test/${ad}.jpg?w=${w}&h=${h}&d=${d}`;

async function ac(cihaz, tema) {
  const ctx = await browser.newContext({ ...cihaz, locale: "tr-TR", serviceWorkers: "block", colorScheme: tema === "acik" ? "light" : "dark" });
  await ctx.addInitScript(t => { try { localStorage.setItem("kulis_remote", "0"); localStorage.setItem("kulis_cerez", "0"); localStorage.setItem("arcana_consent", "no"); localStorage.setItem("kulis_tema", t === "acik" ? "acik" : "koyu") } catch (e) {} }, tema);
  // gerçek iPhone/iPad'de dokunma noktası 5'tir (Chromium taklidi 1 veriyor)
  if (cihaz.hasTouch) await ctx.addInitScript(() => { try { Object.defineProperty(Navigator.prototype, "maxTouchPoints", { get: () => 5 }) } catch (e) {} });
  const yanit = async (route, w, h, d) => { await new Promise(r => setTimeout(r, d)); await route.fulfill({ status: 200, contentType: "image/svg+xml", headers: { "cache-control": "max-age=3600" }, body: svg(w, h, "#" + ((w * 7 + h * 13) % 0xffffff).toString(16).padStart(6, "8")) }) };
  await ctx.route("https://foto.kulis.test/**", r => { const u = new URL(r.request().url()); return yanit(r, +u.searchParams.get("w"), +u.searchParams.get("h"), +u.searchParams.get("d") || 0) });
  await ctx.route("https://firebasestorage.googleapis.com/**", r => { const u = r.request().url(), m = u.match(/_(\d+)x(\d+)\.jpg/), d = +(u.match(/token=0a1b-(\d+)/) || [0, 0])[1]; return yanit(r, m ? +m[1] : 600, m ? +m[2] : 800, d) });
  await ctx.route(/giphy\.com/, r => yanit(r, 480, 270, 600));
  const p = await ctx.newPage(); p._hata = [];
  p.on("pageerror", e => p._hata.push(String(e).slice(0, 240)));
  await p.goto(SITE);
  await p.waitForFunction(() => typeof drawChat === "function" && typeof U !== "undefined" && Object.keys(U).length > 0, null, { timeout: 20000 });
  await p.waitForTimeout(800);
  await p.evaluate(() => { const ob = document.querySelector("#onb"); if (ob) ob.hidden = true; document.querySelectorAll("#ckb,.cerez,.ck-bant").forEach(x => x.remove());
    state.me = state.me || { n: "test_ben", s: "koc", g: "Erkek", c: "#f80" }; state.premium = true;
    // ölçüm aracı: her karede seçili öğelerin ekrandaki yeri ve alta mesafe
    window.__olc = { kareler: [], calis: false };
    window.__olcBasla = (secici) => { const O = window.__olc; O.kareler = []; O.calis = true; O.secici = secici;
      const adim = () => { if (!O.calis) return; const b = document.querySelector("#msgs");
        if (b) { const bt = b.getBoundingClientRect().top, e = O.secici ? document.querySelector(O.secici) : null;
          O.kareler.push({ t: performance.now(), alt: Math.round(b.scrollHeight - b.scrollTop - b.clientHeight), y: e ? Math.round((e.getBoundingClientRect().top - bt) * 10) / 10 : null, st: b.scrollTop, sh: b.scrollHeight }) }
        requestAnimationFrame(adim) }; requestAnimationFrame(adim) };
    window.__olcBitir = () => { window.__olc.calis = false; return window.__olc.kareler };
  });
  return { ctx, p };
}
// sohbeti kur: n yazı mesajı, istenen yerlere fotoğraf
const kur = (p, ekle = {}) => p.evaluate(ekle => {
  const k = Object.keys(U)[0], msgs = [], t0 = Date.now() - 5e6;
  for (let i = 0; i < 40; i++) {
    if (ekle[i]) msgs.push({ me: i % 2 === 0, kind: "img", src: ekle[i], id: "f" + i, ts: t0 + i * 6e4 });
    else msgs.push({ me: i % 2 === 0, t: `mesaj ${i}: biraz uzunca bir yazı olsun ki iki satıra taşsın ve ekran dolsun`, id: "x" + i, ts: t0 + i * 6e4 });
  }
  closeChat(); state.chats = [{ u: k, id: "c_test", status: "open", msgs, from: null }]; openChat(0);
}, ekle);
const durum = p => p.evaluate(() => { const b = document.querySelector("#msgs"); return { alt: Math.round(b.scrollHeight - b.scrollTop - b.clientHeight), st: b.scrollTop, sh: b.scrollHeight, ch: b.clientHeight } });
// kareler: belirli andan sonra (bas) en büyük oynama
const oynama = (k, bas = 0) => { const y = k.slice(bas).map(x => x.y).filter(v => v !== null); return y.length ? Math.round((Math.max(...y) - Math.min(...y)) * 10) / 10 : 0 };
const enAlt = (k, bas = 0) => Math.max(0, ...k.slice(bas).map(x => x.alt));

for (const [cad, cihaz, tema] of CIHAZLAR) {
  const { ctx, p } = await ac(cihaz, tema), on = `[${cad}] `;
  try {
    // ---- 1) Alttayken karşıdan yeni fotoğraf geliyor (yeni yükleme: boyut adreste) ----
    await kur(p); await p.waitForTimeout(500);
    let d = await durum(p);
    kaydet(on + "Sohbet en altta açılıyor", d.alt <= 2, d.alt);
    await p.evaluate(() => { const s = document.querySelectorAll("#msgs .m[data-mid]"); s[s.length - 1].id = "izle"; __olcBasla("#izle") });
    await p.evaluate(u => { const c = state.chats[openIdx]; c.msgs.push({ me: false, kind: "img", src: u, id: "yeni1", ts: Date.now() }); drawChat() }, ST("yeni1", 900, 1200, 1300));
    await p.waitForTimeout(2200);
    let k = await p.evaluate(() => __olcBitir());
    d = await durum(p);
    kaydet(on + "Alttayken fotoğraf geldi: en altta kaldı", d.alt <= 2 && enAlt(k, 1) <= 2, `son ${d.alt}, en kötü ${enAlt(k, 1)} px`);
    kaydet(on + "Alttayken fotoğraf geldi: yüklenirken konuşma kaymadı", oynama(k, 1) <= 1, `oynama ${oynama(k, 1)} px`);
    let foto = await p.evaluate(() => { const i = document.querySelector('#msgs .m[data-mid="yeni1"] img'); const r = i.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), tam: i.complete && i.naturalWidth > 0 } });
    kaydet(on + "Fotoğraf doğru oranda (3:4) ve yüklendi", foto.tam && Math.abs(foto.w / foto.h - 0.75) < 0.03, JSON.stringify(foto));
    await p.screenshot({ path: `${EKRAN}/${cad}-1-alt-foto.png` });

    // ---- 2) Yukarıda eski mesaj okurken fotoğraf geliyor: okunan yer hiç oynamamalı ----
    await p.evaluate(() => { const b = document.querySelector("#msgs"); b.scrollTop = b.scrollHeight / 3 });
    await p.waitForTimeout(400);
    await p.evaluate(() => { const b = document.querySelector("#msgs"), bt = b.getBoundingClientRect().top; document.querySelectorAll("#izle").forEach(x => x.removeAttribute("id"));
      const e = [...b.querySelectorAll(".m[data-mid]")].find(x => x.getBoundingClientRect().top > bt + 20); e.id = "izle"; __olcBasla("#izle") });
    await p.evaluate(u => { const c = state.chats[openIdx]; c.msgs.push({ me: false, kind: "img", src: u, id: "yeni2", ts: Date.now() }); drawChat() }, ST("yeni2", 1200, 800, 1000));
    await p.waitForTimeout(400);
    // aynı anda bilinmeyen boyutlu eski bir fotoğraf da gelsin (boyut adreste yok)
    await p.evaluate(u => { const c = state.chats[openIdx]; c.msgs.push({ me: false, kind: "img", src: u, id: "yeni3", ts: Date.now() }); drawChat() }, ESKI("yeni3", 700, 1000, 700));
    await p.waitForTimeout(1800);
    k = await p.evaluate(() => __olcBitir());
    kaydet(on + "Yukarıda okurken fotoğraf geldi: okunan mesaj yerinden oynamadı", oynama(k) <= 1, `oynama ${oynama(k)} px`);
    const asagi = await p.evaluate(() => { const d = document.querySelector("#asagiIn"); return d && !d.hidden });
    kaydet(on + "Yukarıdayken 'aşağı in' butonu görünüyor", asagi);

    // ---- 3) Yukarı kaydırırken eski (boyutu bilinmeyen) fotoğraflar yükleniyor ----
    const eskiler = {}; [6, 11, 16, 21, 26].forEach((i, j) => eskiler[i] = ESKI(`eski${cad}${i}`, [800, 1200, 600, 1000, 900][j], [1100, 700, 900, 1000, 1600][j], 500));
    await kur(p, eskiler); await p.waitForTimeout(600);
    let enKotu = 0, adimSay = 0;
    for (let i = 0; i < 14; i++) {
      const a = await p.evaluate(() => { const b = document.querySelector("#msgs"); if (b.scrollTop <= 0) return null; b.scrollTop = Math.max(0, b.scrollTop - 260);
        const bt = b.getBoundingClientRect().top; document.querySelectorAll("#izle").forEach(x => x.removeAttribute("id"));
        const e = [...b.children].find(x => x.getBoundingClientRect().bottom > bt + 30 && x.offsetHeight > 20); if (!e) return null; e.id = "izle"; return Math.round(e.getBoundingClientRect().top - bt) });
      if (a === null) break;
      await p.waitForTimeout(650);
      const s = await p.evaluate(() => { const b = document.querySelector("#msgs"), e = document.querySelector("#izle"); return e ? Math.round(e.getBoundingClientRect().top - b.getBoundingClientRect().top) : null });
      if (s !== null) { enKotu = Math.max(enKotu, Math.abs(s - a)); adimSay++ }
    }
    kaydet(on + "Yukarı kaydırırken eski fotoğraflar yüklendi: okunan yer zıplamadı", adimSay >= 3 && enKotu <= 1, `${adimSay} adım, en kötü ${enKotu} px`);
    const yuklu = await p.evaluate(() => [...document.querySelectorAll("#msgs .m.media img")].filter(i => i.complete && i.naturalWidth).length);
    kaydet(on + "Eski fotoğrafların hepsi yüklendi", yuklu >= 5, yuklu);
    await p.screenshot({ path: `${EKRAN}/${cad}-3-eski-fotolar.png` });

    // ---- 4) Aynı sohbeti tekrar açınca (boyutlar artık biliniyor) en altta açılıyor, sonradan kaymıyor ----
    await p.evaluate(() => closeChat());
    await p.evaluate(() => { const c = state.chats[0]; c.msgs = c.msgs.map(m => m.kind === "img" ? { ...m, src: m.src.replace("&d=500", "&d=600") } : m) });// tarayıcı önbelleğini atla, yine gecikmeli gelsin
    await p.evaluate(() => { openChat(0); const b = document.querySelector("#msgs"); __olcBasla(null) });
    await p.waitForTimeout(1500);
    k = await p.evaluate(() => __olcBitir()); d = await durum(p);
    kaydet(on + "Fotoğraflı sohbet yeniden açılınca en altta, açılırken zıplamadı", d.alt <= 2 && enAlt(k, 1) <= 2, `son ${d.alt}, en kötü ${enAlt(k, 1)}`);

    // ---- 5) Kendi fotoğrafımı gönderiyorum: önizleme (blob) → sunucu adresi. Baştan yüklenmemeli, ekran oynamamalı ----
    await kur(p); await p.waitForTimeout(400);
    await p.evaluate(() => { const s = document.querySelectorAll("#msgs .m[data-mid]"); s[s.length - 1].id = "izle" });
    const blob = await p.evaluate(async () => { const cv = document.createElement("canvas"); cv.width = 1000; cv.height = 1400; const g = cv.getContext("2d"); g.fillStyle = "#3a8"; g.fillRect(0, 0, 1000, 1400);
      const b = await new Promise(r => cv.toBlob(r, "image/jpeg", .8)); const src = URL.createObjectURL(b);
      // ön izlemede görülen fotoğrafın boyutu bilinir (önizleme ekranı bunu kaydeder)
      if (typeof fotoOranKaydet === "function") fotoOranKaydet(src, 1000, 1400);
      __olcBasla("#izle");
      const c = state.chats[openIdx], tmp = { me: true, kind: "img", src, t: "", sending: true }; c.msgs.push(tmp); drawChat(); if (typeof sohbetEnAlta === "function") sohbetEnAlta();
      window.__tmp = tmp; return src });
    await p.waitForTimeout(700);
    await p.evaluate(() => { const i = document.querySelector("#msgs .m.me.media:last-of-type img") || [...document.querySelectorAll("#msgs .m.media img")].pop(); window.__ilkImg = i; });
    // yükleme bitti: sunucu adresi geldi, sohbet sunucudan gelen listeyle yeniden kuruldu (Firestore anlık görüntüsü gibi)
    await p.evaluate(({ url, blob }) => { if (typeof fotoYerelBagla === "function") fotoYerelBagla(url, blob);
      const c = state.chats[openIdx]; c.msgs = c.msgs.filter(x => x !== window.__tmp).map(x => ({ ...x })); c.msgs.push({ me: true, kind: "img", src: url, t: "", id: "benim1", ts: Date.now() }); drawChat() }, { url: ST("benim1", 1000, 1400, 1500), blob });
    await p.waitForTimeout(2200);
    k = await p.evaluate(() => __olcBitir()); d = await durum(p);
    const ayni = await p.evaluate(() => { const i = document.querySelector('#msgs .m[data-mid="benim1"] img'); return { ayni: i === window.__ilkImg, tam: !!i && i.complete && i.naturalWidth > 0, h: i ? Math.round(i.getBoundingClientRect().height) : 0 } });
    kaydet(on + "Kendi fotoğrafım: gönderilince en altta kaldı", d.alt <= 2 && enAlt(k, 2) <= 2, `son ${d.alt}, en kötü ${enAlt(k, 2)}`);
    kaydet(on + "Kendi fotoğrafım: sunucu adresi gelince ekran oynamadı", oynama(k, 2) <= 1, `oynama ${oynama(k, 2)} px`);
    kaydet(on + "Kendi fotoğrafım: baştan yüklenmedi (aynı görsel kaldı)", ayni.ayni && ayni.tam && ayni.h > 100, JSON.stringify(ayni));

    // ---- 6) Yeniden çizimde (tik maviye döndü, mesaj düzenlendi) fotoğraflar baştan yüklenmiyor, ekran oynamıyor ----
    await p.evaluate(() => { window.__imgler = [...document.querySelectorAll("#msgs .m.media img")]; const b = document.querySelector("#msgs"); b.scrollTop = b.scrollHeight / 2 });
    await p.waitForTimeout(300);
    await p.evaluate(() => { const b = document.querySelector("#msgs"), bt = b.getBoundingClientRect().top; document.querySelectorAll("#izle").forEach(x => x.removeAttribute("id"));
      [...b.querySelectorAll(".m[data-mid]")].find(x => x.getBoundingClientRect().top > bt + 10).id = "izle"; __olcBasla("#izle");
      const c = state.chats[openIdx]; c.msgs = c.msgs.map(m => m.kind === "img" ? { ...m, ed: true, tp: { u1: "❤️" } } : { ...m }); drawChat(); setTimeout(() => drawChat(), 120) });
    await p.waitForTimeout(900);
    k = await p.evaluate(() => __olcBitir());
    const kor = await p.evaluate(() => { const s = [...document.querySelectorAll("#msgs .m.media img")]; return { n: s.length, ayni: s.filter(i => window.__imgler.includes(i)).length } });
    kaydet(on + "Yeniden çizimde fotoğraflar baştan yüklenmedi", kor.n > 0 && kor.ayni === kor.n, JSON.stringify(kor));
    kaydet(on + "Yeniden çizimde okunan yer oynamadı", oynama(k) <= 1, `oynama ${oynama(k)} px`);

    // ---- 7) Alttayken GIF geliyor ----
    await p.evaluate(() => { const b = document.querySelector("#msgs"); b.scrollTop = b.scrollHeight });
    await p.waitForTimeout(300);
    await p.evaluate(() => { const c = state.chats[openIdx]; c.msgs.push({ me: false, kind: "gif", g: "testgif", id: "gif1", ts: Date.now() }); drawChat() });
    await p.waitForTimeout(1500); d = await durum(p);
    kaydet(on + "Alttayken GIF geldi: en altta kaldı", d.alt <= 2, d.alt);

    // ---- 8) Yazı kutusu büyüyünce / mesaj gönderince altta kalıyor ----
    await p.evaluate(() => { const t = document.querySelector("#mIn"); t.value = "satır 1\nsatır 2\nsatır 3\nsatır 4"; t.dispatchEvent(new Event("input")) });
    await p.waitForTimeout(400); d = await durum(p);
    kaydet(on + "Yazı kutusu büyüdü: son mesaj görünür, altta", d.alt <= 2, d.alt);
    await p.evaluate(() => document.querySelector("#mGo").click());
    await p.waitForTimeout(500); d = await durum(p);
    kaydet(on + "Mesaj gönderildi: en altta", d.alt <= 2, d.alt);
    await p.waitForTimeout(3500); d = await durum(p);// demo cevabı gelir
    kaydet(on + "Karşıdan cevap geldi: en altta", d.alt <= 2, d.alt);

    // ---- 10) Alttayken boyutu bilinmeyen (eski tip adres) fotoğraf geliyor: yine en altta kalıyor ----
    await kur(p); await p.waitForTimeout(400);
    await p.evaluate(() => __olcBasla(null));
    await p.evaluate(u => { const c = state.chats[openIdx]; c.msgs.push({ me: false, kind: "img", src: u, id: "eskitip", ts: Date.now() }); drawChat() }, ESKI("eskitip" + cad, 1000, 700, 900));
    await p.waitForTimeout(1800); k = await p.evaluate(() => __olcBitir()); d = await durum(p);
    kaydet(on + "Boyutu bilinmeyen fotoğraf alttayken geldi: en altta kaldı", d.alt <= 2 && enAlt(k, 1) <= 2, `son ${d.alt}, en kötü ${enAlt(k, 1)}`);
    const yer = await p.evaluate(() => { const i = document.querySelector('#msgs .m[data-mid="eskitip"] img'), r = i.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), yuk: i.classList.contains("foto-yuk") } });
    kaydet(on + "Yüklenince doğru orana geçti (yer tutucu kalktı)", !yer.yuk && Math.abs(yer.w / yer.h - 1000 / 700) < 0.04, JSON.stringify(yer));

    // ---- 11) Bozuk fotoğraf (adres açılmıyor): yer tutucu kalır, hata yok, en altta ----
    await p.evaluate(() => { const c = state.chats[openIdx]; c.msgs.push({ me: false, kind: "img", src: "https://foto.kulis.test/yok.jpg?w=0&h=0&d=200", id: "bozuk", ts: Date.now() }); drawChat() });
    await p.waitForTimeout(900); d = await durum(p);
    const bz = await p.evaluate(() => { const i = document.querySelector('#msgs .m[data-mid="bozuk"] img'), r = i.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height) } });
    kaydet(on + "Açılmayan fotoğraf: yeri duruyor, sohbet altta", bz.h > 50 && d.alt <= 2, JSON.stringify(bz) + " alt " + d.alt);

    // ---- 12) Klavye açılıp kapanıyor (ekran boyu küçülüp büyüyor) fotoğraf yüklenirken: en altta kalıyor ----
    const vp = p.viewportSize();
    await p.evaluate(u => { const c = state.chats[openIdx]; c.msgs.push({ me: false, kind: "img", src: u, id: "klv", ts: Date.now() }); drawChat() }, ESKI("klv" + cad, 600, 900, 700));
    await p.setViewportSize({ width: vp.width, height: Math.round(vp.height * 0.55) });
    await p.waitForTimeout(1300); d = await durum(p);
    kaydet(on + "Klavye açıkken fotoğraf yüklendi: en altta", d.alt <= 2, d.alt);
    await p.setViewportSize(vp); await p.waitForTimeout(600); d = await durum(p);
    kaydet(on + "Klavye kapandı: en altta", d.alt <= 2, d.alt);

    // ---- 13) Yukarıda okurken üstteki bir mesaj silindi / mesaj eklendi-çıkarıldı: okunan yer oynamıyor ----
    await kur(p, { 8: ESKI("s8" + cad, 800, 600, 100), 30: ESKI("s30" + cad, 600, 800, 100) }); await p.waitForTimeout(800);
    await p.evaluate(() => { const b = document.querySelector("#msgs"); b.scrollTop = b.scrollHeight * 0.45 });
    await p.waitForTimeout(500);
    await p.evaluate(() => { const b = document.querySelector("#msgs"), bt = b.getBoundingClientRect().top; document.querySelectorAll("#izle").forEach(x => x.removeAttribute("id"));
      [...b.querySelectorAll(".m[data-mid]")].find(x => x.getBoundingClientRect().top > bt + 10).id = "izle"; __olcBasla("#izle");
      const c = state.chats[openIdx]; c.msgs = c.msgs.map(m => m.id === "f8" ? { ...m, sil: true } : m.id === "x3" ? { ...m, mod: true } : m); drawChat() });
    await p.waitForTimeout(700); k = await p.evaluate(() => __olcBitir());
    kaydet(on + "Yukarıda fotoğraf silindi: okunan yer oynamadı", oynama(k) <= 1, `oynama ${oynama(k)} px`);

    // ---- 14) Aşağı in butonu: en alta götürüyor, sonra gelen fotoğrafta altta kalıyor ----
    await p.evaluate(() => { const d = document.querySelector("#asagiIn"); d && !d.hidden && d.click() });
    await p.waitForTimeout(900); d = await durum(p);
    kaydet(on + "Aşağı in butonu en alta götürdü", d.alt <= 2, d.alt);
    await p.evaluate(u => { const c = state.chats[openIdx]; c.msgs.push({ me: false, kind: "img", src: u, id: "son2", ts: Date.now() }); drawChat() }, ST("son2" + cad, 700, 1000, 600));
    await p.waitForTimeout(1200); d = await durum(p);
    kaydet(on + "Sonra gelen fotoğrafta en altta", d.alt <= 2, d.alt);

    // ---- 15) Fare tekerleği / parmakla yukarı kaydırırken fotoğraf yükleniyor: en alta geri çekilmiyor ----
    {// başsız tarayıcıda dokunmatik kaydırma hareketi çalışmıyor: telefon boylarında da tekerlek kullanılır
      await kur(p, { 33: ESKI("tk33" + cad, 900, 1200, 400), 35: ESKI("tk35" + cad, 900, 600, 450), 37: ESKI("tk37" + cad, 700, 1000, 500) }); await p.waitForTimeout(150);
      const box = await p.evaluate(() => { const r = document.querySelector("#msgs").getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } });
      await p.mouse.move(box.x, box.y);
      let geri = 0, onceki = null;
      for (let i = 0; i < 12; i++) { await p.mouse.wheel(0, -120); await p.waitForTimeout(90); const a = (await durum(p)).alt; if (onceki !== null && a < onceki - 5) geri++; onceki = a }
      await p.waitForTimeout(900); const a2 = (await durum(p)).alt;
      kaydet(on + "Tekerlekle yukarı çıkarken fotoğraflar yüklendi: en alta geri çekmedi", geri === 0 && a2 >= onceki - 5 && a2 > 300, `geri ${geri}, alt ${onceki}→${a2}`);
    }
    // ---- 16) Emoji: tablette ve bilgisayarda Kulis'in emoji butonu var, telefonda yok; dokununca/tıklayınca emoji kutuya düşüyor ----
    await kur(p); await p.waitForTimeout(300);
    const emo = await p.evaluate(() => ({ b: !!document.querySelector("#emoB"), tp: navigator.maxTouchPoints, sw: Math.min(screen.width, screen.height) }));
    const olmali = cad.startsWith("ipad") || cad === "bilgisayar";
    kaydet(on + `Emoji butonu ${olmali ? "var" : "yok (telefon klavyesi kullanılır)"}`, emo.b === olmali, JSON.stringify(emo));
    if (emo.b) {
      await p.click("#mIn"); await p.keyboard.type("selam ");
      await p.click("#emoB"); await p.waitForTimeout(200);
      const btn = await p.$('#emoPanel [data-emo="😂"]');
      if (cihaz.hasTouch) await btn.tap(); else await btn.click();
      await p.waitForTimeout(150);
      const btn2 = await p.$('#emoPanel [data-emo="❤️"]');
      if (btn2) { if (cihaz.hasTouch) await btn2.tap(); else await btn2.click() }
      await p.waitForTimeout(150);
      const v = await p.evaluate(() => ({ v: document.querySelector("#mIn").value, odak: document.activeElement && document.activeElement.id, gon: !document.querySelector("#mGo").disabled }));
      kaydet(on + "Emoji panelinden seçilen emojiler kutuya düştü, yazı korunuyor, Gönder açık", v.v === "selam 😂❤️" && v.gon, JSON.stringify(v));
      await p.keyboard.type(" naber");
      kaydet(on + "Emojiden sonra yazmaya devam edilebiliyor", await p.evaluate(() => document.querySelector("#mIn").value) === "selam 😂❤️ naber");
      await p.screenshot({ path: `${EKRAN}/${cad}-emoji.png` });
      await p.evaluate(() => { document.querySelector("#mIn").value = ""; document.querySelector("#mIn").dispatchEvent(new Event("input")); typeof emojiKapat === "function" && emojiKapat() });
    }
    // klavyenin kendi emojisi (iPad/iPhone emoji tuşu) kutuya düşüyor
    await p.click("#mIn"); await p.keyboard.insertText("😘");
    kaydet(on + "Klavyeden gelen emoji kutuya düştü", await p.evaluate(() => document.querySelector("#mIn").value) === "😘");
    await p.evaluate(() => { document.querySelector("#mIn").value = ""; document.querySelector("#mIn").dispatchEvent(new Event("input")) });

    // ---- 9) Görünüm: taşma yok, fotoğraf balonları ekrana sığıyor ----
    const tas = await p.evaluate(() => { const b = document.querySelector("#msgs"), br = b.getBoundingClientRect();
      return { yatay: document.documentElement.scrollWidth - innerWidth, kutu: b.scrollWidth - b.clientWidth, foto: [...b.querySelectorAll(".m.media")].filter(m => { const r = m.getBoundingClientRect(); return r.right > br.right + 1 || r.left < br.left - 1 }).length } });
    kaydet(on + "Taşma yok (sayfa, mesaj alanı, fotoğraf balonları)", tas.yatay <= 1 && tas.kutu <= 1 && tas.foto === 0, JSON.stringify(tas));
    await p.evaluate(() => { const b = document.querySelector("#msgs"); b.scrollTop = b.scrollHeight });
    await p.waitForTimeout(300);
    await p.screenshot({ path: `${EKRAN}/${cad}-9-son.png` });
    kaydet(on + "Sayfada JavaScript hatası yok", p._hata.length === 0, p._hata.join(" | "));
  } catch (e) { kaydet(on + "senaryo hatası", false, String(e).slice(0, 300)); }
  await ctx.close();
}
await browser.close();
const bas = sonuc.filter(x => !x.ok).length;
console.log(`\n${sonuc.length - bas}/${sonuc.length} geçti`);
process.exit(bas ? 1 : 0);
