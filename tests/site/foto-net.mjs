// Net profil fotoğrafı (31 Aralık 2026, "çözünürlükleri çok düşük oluyor, uzaklaştırmak da olmuyor").
// Kural: fotoğraf 800 piksele kadar saklanır, kırpma ekranında tamamı görünene kadar uzaklaşır, büyütünce iki parmakla yakınlaşır,
// listelerde küçük kopya kullanılır. Kullanım: HEDEF_URL=http://localhost:8765/ CHROME=/usr/bin/google-chrome node foto-net.mjs
import pw from "playwright";
const URL = process.env.HEDEF_URL || "https://kulistr.com/beta/", EKRAN = process.env.EKRAN || "", MOTOR = process.env.MOTOR || "chromium";
const b = await pw[MOTOR].launch(process.env.CHROME && MOTOR === "chromium" ? { executablePath: process.env.CHROME, args: ["--no-sandbox"] } : {});
let hata = 0; const de = (ad, ok, n = "") => { console.log((ok ? "✅ " : "❌ ") + ad + (!ok ? " · " + JSON.stringify(n) : "")); if (!ok) hata++; };
const yerel = r => r.request().url().startsWith("data:") || new globalThis.URL(r.request().url()).origin === new globalThis.URL(URL).origin ? r.continue() : r.abort();
for (const [w, h, tema] of [[320, 568, "dark"], [360, 740, "light"], [393, 852, "dark"], [740, 360, "dark"], [820, 1180, "dark"], [1440, 900, "light"]]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, colorScheme: tema, serviceWorkers: "block", hasTouch: w < 1200, isMobile: w < 1200 }); await c.route("**/*", yerel);
  await c.addInitScript(() => { try { localStorage.setItem("kulis_remote", "0"); localStorage.setItem("kulis_popup_gun", new Date().getFullYear() + "-" + (new Date().getMonth() + 1) + "-" + new Date().getDate()) } catch (e) {} });
  const p = await c.newPage(), er = [], on = `${w}x${h} ${tema}: `; p.on("pageerror", e => er.push(String(e))); await p.goto(URL); await p.waitForTimeout(1200);
  await p.evaluate(() => {
    document.querySelectorAll("#ckb").forEach(e => e.remove());
    state.me = { n: "testci", c: COLORS[1], s: signOf(5, 12), g: "Erkek", age: "25-34", bio: "", b: { d: 12, m: 5, y: 1996 }, ad: "T", soyad: "K", email: "t@o.com", provider: "email" }; save(); $("#onb").hidden = true; render(); seedDemo(); render();
    // yapma fotoğraf: üstü kırmızı, altı mavi, ortada ince çizgiler (netlik ölçülür)
    window.yap = async (gw, gh, gurultu) => { const v = document.createElement("canvas"); v.width = gw; v.height = gh; const x = v.getContext("2d"); x.fillStyle = "#4a7"; x.fillRect(0, 0, gw, gh); x.fillStyle = "#f00"; x.fillRect(0, 0, gw, gh * .08); x.fillStyle = "#00f"; x.fillRect(0, gh * .92, gw, gh);
      if (gurultu) { const q = x.getImageData(0, 0, gw, gh); for (let i = 0; i < q.data.length; i++) if (i % 4 < 3) q.data[i] = Math.random() * 255; x.putImageData(q, 0, 0) }
      const i = new Image(); i.src = v.toDataURL("image/jpeg", .95); await i.decode(); return i };
    window.ac = async (gw, gh, tur, gur) => { window.CIK = null; openCropper(await yap(gw, gh, gur), tur, d => { CIK = d }) };
    window.bak = async () => { const i = new Image(); i.src = CIK; await i.decode(); const v = document.createElement("canvas"); v.width = i.naturalWidth; v.height = i.naturalHeight; const x = v.getContext("2d"); x.drawImage(i, 0, 0); const r = (a, b) => [...x.getImageData(v.width * a | 0, v.height * b | 0, 1, 1).data].slice(0, 3); return { w: v.width, h: v.height, boy: CIK.length, ust: r(.5, .02), alt: r(.5, .98), sol: r(.02, .5) } };
    window.kir = q => q[0] > 180 && q[2] < 90; window.mav = q => q[2] > 180 && q[0] < 90;
  });
  const uygula = async () => { await p.evaluate(() => document.querySelector("#crY").click()); return p.evaluate(() => bak()) };
  const cek = v => p.evaluate(v => { const z = document.querySelector("#zm"); z.value = v; z.oninput() }, v);
  await p.evaluate(() => ac(3000, 4000, "photo")); await p.waitForTimeout(200);
  de(on + "Uygula butonu ulaşılabilir", await p.evaluate(() => { const y = document.querySelector("#crY"); y.scrollIntoView({ block: "nearest" }); const r = y.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 1 && r.right <= innerWidth }));
  let r = await uygula(); de(on + "normal çekim 800 piksel saklanıyor", r.w === 800 && r.h === 800 && r.boy < 6e5, r);
  await p.evaluate(() => ac(3000, 4000, "photo")); await cek(0); await p.waitForTimeout(150); if (EKRAN) await p.screenshot({ path: `${EKRAN}/kirp-uzak-${w}.png` });
  r = await uygula(); const k = await p.evaluate(r => ({ ust: kir(r.ust), alt: mav(r.alt), sol: r.sol.some(v => v > 25) }), r); de(on + "uzaklaşınca fotoğrafın tamamı giriyor, kenar siyah kalmıyor", k.ust && k.alt && k.sol && r.w === 800, { r, k });
  await p.evaluate(() => ac(4000, 1000, "photo")); await cek(0); r = await uygula(); de(on + "çok geniş fotoğraf da uzaklaşıyor", r.w === 800, r);
  await p.evaluate(() => ac(400, 400, "photo")); de(on + "kare fotoğrafta uzaklaşacak yer yok", await p.evaluate(() => document.querySelector("#zm").min === "1")); r = await uygula(); de(on + "küçük fotoğraf boşuna şişmiyor", r.w === 400, r);
  await p.evaluate(() => ac(120, 90, "photo")); r = await uygula(); de(on + "çok küçük fotoğraf 320 oluyor", r.w === 320, r);
  await p.evaluate(() => ac(2000, 2000, "photo", true)); r = await uygula(); de(on + "çok detaylı fotoğraf sunucu sınırının altında", r.w === 800 && r.boy < 14e5, r.boy);
  await p.evaluate(() => ac(3000, 4000, "banner")); de(on + "kapak eskisi gibi: uzağı çerçeveyi dolduruyor", await p.evaluate(() => document.querySelector("#zm").min === "1")); r = await uygula(); de(on + "kapak boyu aynı", r.w === 900 && r.h === 300, r);
  // iki boy: listede küçük, büyütünce asıl
  r = await p.evaluate(async () => { const i = await yap(800, 800, true), v = document.createElement("canvas"); v.width = v.height = 800; v.getContext("2d").drawImage(i, 0, 0); window.BYK = v.toDataURL("image/jpeg", .85); const d = await fotoIkiBoy({ av: BYK, banner: "x" }), k = new Image(); k.src = d.av; await k.decode(); const ufak = { av: "data:image/jpeg;base64,abc" };
    const u = state.chats[0].u; setReal(u, d); return { asil: d.avB === BYK, kucuk: k.naturalWidth, kapak: d.banner, eski: (await fotoIkiBoy(ufak)) === ufak, bos: (await fotoIkiBoy({})).av === undefined, bozuk: (await fotoIkiBoy({ av: "data:image/jpeg;base64," + "A".repeat(8e4) })).avB === undefined, liste: U[u].realAv === d.av } });
  de(on + "listede küçük kopya, asıl duruyor, eski ve bozuk fotoğraf olduğu gibi", r.asil && r.kucuk === 384 && r.kapak === "x" && r.eski && r.bos && r.bozuk && r.liste, r);
  await p.evaluate(() => showProfile(state.chats[0].u)); await p.waitForTimeout(500);
  await p.evaluate(() => document.querySelector("#sheet .kpr-buyur").click()); await p.waitForTimeout(300);
  const olc = () => p.evaluate(() => { const i = document.querySelector(".cf-scrim img"); if (!i) return null; const q = i.getBoundingClientRect(); return { asil: i.src === window.BYK, g: q.width, sig: q.left >= 0 && q.right <= innerWidth && q.top >= 0 && q.bottom <= innerHeight, orta: Math.abs(q.left + q.width / 2 - innerWidth / 2) < 2 } });
  const o1 = await olc(); de(on + "dokununca büyük hâli açılıyor, ekrana sığıyor", !!o1 && o1.asil && o1.sig && o1.orta && o1.g >= Math.min(w - 34, h * .74, 558), o1); if (EKRAN) await p.screenshot({ path: `${EKRAN}/buyuk-${w}.png` });
  const olay = (t, id, x, y) => p.evaluate(([t, id, x, y]) => document.querySelector(".cf-scrim").dispatchEvent(new PointerEvent(t, { bubbles: true, pointerId: id, clientX: x, clientY: y, button: t === "pointermove" ? -1 : 0 })), [t, id, x, y]);
  const cx = w / 2, cy = h / 2; await olay("pointerdown", 1, cx - 40, cy); await olay("pointerdown", 2, cx + 40, cy); await olay("pointermove", 1, cx - 100, cy); await olay("pointermove", 2, cx + 100, cy);
  const o2 = await olc(); de(on + "iki parmakla yakınlaşıyor", o2 && o2.g > o1.g * 2.3 && o2.g < o1.g * 2.7, o2);
  await olay("pointermove", 1, cx - 45, cy); await olay("pointermove", 2, cx + 45, cy); const o3 = await olc(); de(on + "iki parmakla uzaklaşıyor", o3 && o3.g < o2.g * .6, o3);
  await olay("pointermove", 1, cx - 5, cy); await olay("pointermove", 2, cx + 5, cy); await olay("pointerup", 1, cx, cy); await olay("pointerup", 2, cx, cy); const o4 = await olc(); de(on + "kendi boyundan küçülmüyor, ortada duruyor", o4 && Math.abs(o4.g - o1.g) < 1 && o4.orta, o4);
  // gerçek fareyle: tekerlek yakınlaştırır, sürüklemek kapatmaz, dokunmak kapatır
  if (w >= 1200) { await p.mouse.move(cx, cy); await p.mouse.wheel(0, -100); await p.mouse.wheel(0, -100); await p.mouse.wheel(0, -100); await p.waitForTimeout(150); const o5 = await olc(); await p.mouse.down(); await p.mouse.move(cx + 60, cy + 30, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(100); de(on + "tekerlek yakınlaştırıyor, sürüklemek kapatmıyor", o5.g > o1.g * 1.2 && !!(await olc()), o5) }
  await p.waitForTimeout(500); await p.mouse.click(cx, cy); await p.waitForTimeout(200); de(on + "tek dokunuş kapatıyor, profil açık kalıyor", !(await olc()) && await p.evaluate(() => !!document.querySelector("#scrim.open .kpr")));
  await p.evaluate(() => { setReal(state.chats[0].u, null); zoomImg(presetURI("preset:e1"), true) }); await p.waitForTimeout(150); de(on + "hazır avatar da büyüyor, geri tuşu yolu kapatıyor", await p.evaluate(() => { const v = !!document.querySelector(".cf-scrim img"); ustKapat("geri"); return v && !document.querySelector(".cf-scrim") }));
  de(on + "sayfa hatası yok", !er.length, er); await c.close();
}
await b.close(); console.log(hata ? `${hata} sorun` : "Temiz, hepsi geçti"); process.exit(hata ? 1 : 0);
