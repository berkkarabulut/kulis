// Hazır avatarlar: kimlikler sunucu kuralına uyuyor mu, her biri gerçekten çiziliyor mu, adresleri makul boyda mı, seçip kaydedince duruyor mu.
// Kullanım: HEDEF_URL=http://localhost:8765/ CHROME=/usr/bin/google-chrome node avatar.mjs
import pw from "playwright";
const URL = process.env.HEDEF_URL || "https://kulistr.com/beta/";
const b = await pw.chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
let hata = 0; const de = (ad, ok, n = "") => { console.log((ok ? "✅ " : "❌ ") + ad + (n ? " · " + n : "")); if (!ok) hata++; };
const yerel = r => r.request().url().startsWith("data:") || new globalThis.URL(r.request().url()).origin === new globalThis.URL(URL).origin ? r.continue() : r.abort();
for (const [w, h, tema] of [[320, 640, "dark"], [393, 852, "light"], [820, 1180, "dark"], [1280, 860, "light"]]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, colorScheme: tema, serviceWorkers: "block" }); await c.route("**/*", yerel);
  await c.addInitScript(() => { try { localStorage.setItem("kulis_remote", "0") } catch (e) {} });
  const p = await c.newPage(), er = []; p.on("pageerror", e => er.push(String(e))); await p.goto(URL); await p.waitForTimeout(1200);
  if (w === 320) {
    const r = await p.evaluate(async () => { const l = [];
      for (const a of AVATARS) { const u = presetURI("preset:" + a.id), i = new Image(); const ok = await new Promise(y => { i.onload = () => y(1); i.onerror = () => y(0); i.src = u });
        let renk = 0; if (ok) { const k = document.createElement("canvas"); k.width = k.height = 40; const x = k.getContext("2d"); x.drawImage(i, 0, 0, 40, 40); renk = new Set(new Uint32Array(x.getImageData(0, 0, 40, 40).data.buffer)).size }
        l.push({ id: a.id, g: a.g || "", ok, renk, boy: u.length, xml: !new DOMParser().parseFromString(decodeURIComponent(u.slice(u.indexOf(",") + 1)), "image/svg+xml").querySelector("parsererror") }) } return l });
    de("16 kadın, 16 erkek, simge yok", r.length === 32 && r.filter(a => a.g === "Kadın").length === 16 && r.filter(a => a.g === "Erkek").length === 16);
    de("kimlikler tekil ve kurala uygun", new Set(r.map(a => a.id)).size === r.length && r.every(a => /^[a-z0-9]{1,8}$/.test(a.id)));
    de("eski kimlikler duruyor", ["k1","k2","k3","k4","k5","k6","e1","e2","e3","e4","e5","e6"].every(i => r.some(a => a.id === i)));
    de("hepsi çiziliyor", r.every(a => a.ok && a.xml && (!a.g || a.renk > 100)), r.filter(a => !a.ok || !a.xml || (a.g && a.renk <= 100)).map(a => a.id).join());
    // 24 Aralık ölçümü: 16 bin karakterle, 6 kat yavaşlatılmış işlemcide 120 avatar 0,2 saniyede çiziliyor
    de("adres boyu", r.every(a => a.boy < 18000), "en uzun " + Math.max(...r.map(a => a.boy)));
  }
  // Kaydında kaldırılmış simge duran üye: hiçbir yerde kırık resim yok, baş harf kutusu var, kaydı sunucuda değişmiyor
  const sm = await p.evaluate(() => {
    const bas = { n: "eskisimge", c: COLORS[1], s: signOf(5, 12), g: "Kadın", age: "25-34", bio: "" };
    const me = meFrom({ ...bas, av: "preset:a1", banner: "preset:b1" }, null), al = [];
    putUser("simgeli1", { ...bas, av: "preset:a10" }); al.push(["üye", av("simgeli1", 36), av("simgeli1", 76)]);
    state.me = { ...me, photo: "preset:a4" }; al.push(["ben, eski önbellek", av("me", 40), av("me", 76)]);
    state.me = me; al.push(["ben", av("me", 40), av("me", 76)]);
    al.push(["alkış sırası", sahneSiraAv({ n: "x", c: bas.c, s: bas.s, av: "preset:a3" })]);
    const sn = authorSnap();
    return { kirik: al.filter(([, ...h]) => h.some(t => /<img/.test(t) || !/harfli/.test(t))).map(x => x[0]), foto: me.photo || null, kapak: me.banner, sn: sn.av, insan: /<img/.test((putUser("insanli1", { ...bas, av: "preset:k12" }), av("insanli1", 36))) } });
  de(`${w}px: simgeli eski üye baş harfle görünüyor`, !sm.kirik.length && sm.foto === null && sm.kapak === "preset:b1" && sm.sn === null && sm.insan, JSON.stringify(sm));
  for (const [g, k] of [["Kadın", "k"], ["Erkek", "e"]]) {
    await p.evaluate(([g, k]) => { state.me = { n: "testci", c: COLORS[1], s: signOf(5, 12), g, age: "25-34", bio: "", b: { d: 12, m: 5, y: 1996 }, ad: "T", soyad: "K", email: "t@o.com", provider: "email", photo: "preset:" + k + "1" }; save(); const o = document.querySelector("#onb"); if (o) o.hidden = true; render(); showEditProfile() }, [g, k]);
    await p.waitForTimeout(500);
    const s = await p.evaluate(() => { const l = [...document.querySelectorAll("#secPhoto [data-av]")], sh = document.querySelector("#secPhoto").getBoundingClientRect(); const R = l.map(e => e.getBoundingClientRect());
      return { n: l.length, sec: l.filter(e => e.getAttribute("aria-pressed") === "true").length, tas: R.some(r => r.left < sh.left - 3 || r.right > sh.right + 3), ust: R.some((a, i) => R.some((b, j) => j > i && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1)), kucuk: R.some(r => r.width < 44), yat: document.documentElement.scrollWidth - innerWidth, sekme: document.querySelectorAll("#secPhoto [data-avt]").length } });
    de(`${w}px ${tema} ${g}: ızgara düzgün`, s.n === 16 && s.sec === 1 && !s.tas && !s.ust && !s.kucuk && s.yat <= 0 && s.sekme === 0, JSON.stringify(s));
    await p.click(`[data-av="preset:${k}12"]`); await p.click("#sv"); await p.waitForTimeout(300);
    de(`${w}px ${g}: seçim kaydedildi`, await p.evaluate(k => state.me.photo === "preset:" + k + "12" && JSON.parse(localStorage.getItem("itiraf_me") || "{}").photo === "preset:" + k + "12", k));
  }
  de(`${w}px: sayfa hatası yok`, !er.length, er.join(" | ")); await c.close();
}
await b.close(); console.log(hata ? `${hata} sorun` : "Temiz"); process.exit(hata ? 1 : 0);
