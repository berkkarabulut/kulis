// Fotoğraflar basılı tutup, sağ tıklayıp ya da sürükleyip kaydedilemiyor mu (26 Aralık 2026).
// iPhone'un kendi menüsü burada görünmez, onu tests/ios/foto.swift gerçek simülatörde dener; burada stilin yerinde olduğuna bakılır.
// Kullanım: HEDEF_URL=http://localhost:8765/ CHROME=/usr/bin/google-chrome node foto-koruma.mjs
import pw from "playwright";
const URL = process.env.HEDEF_URL || "https://kulistr.com/beta/", EKRAN = process.env.EKRAN || "";
const b = await pw.chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME, args: ["--no-sandbox"] } : {});
let hata = 0; const de = (ad, ok, n = "") => { console.log((ok ? "✅ " : "❌ ") + ad + (n && !ok ? " · " + n : "")); if (!ok) hata++; };
const yerel = r => r.request().url().startsWith("data:") || new globalThis.URL(r.request().url()).origin === new globalThis.URL(URL).origin ? r.continue() : r.abort();
for (const [w, h, tema] of [[320, 640, "dark"], [393, 852, "dark"], [393, 852, "light"], [820, 1180, "dark"], [1440, 900, "light"]]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, colorScheme: tema, serviceWorkers: "block", hasTouch: w < 1200, isMobile: w < 1200 }); await c.route("**/*", yerel);
  await c.addInitScript(() => { try { localStorage.setItem("kulis_remote", "0"); localStorage.setItem("kulis_popup_gun", new Date().getFullYear() + "-" + (new Date().getMonth() + 1) + "-" + new Date().getDate()) } catch (e) {} });
  const p = await c.newPage(), er = [], on = `${w}px ${tema}: `; p.on("pageerror", e => er.push(String(e))); await p.goto(URL); await p.waitForTimeout(1200);
  await p.evaluate(() => {
    document.querySelectorAll("#ckb").forEach(e => e.remove());
    state.me = { n: "testci", c: COLORS[1], s: signOf(5, 12), g: "Erkek", age: "25-34", bio: "", b: { d: 12, m: 5, y: 1996 }, ad: "T", soyad: "K", email: "t@o.com", provider: "email" }; save(); $("#onb").hidden = true; render(); seedDemo(); render();
    const v = document.createElement("canvas"); v.width = v.height = 400; const x = v.getContext("2d"); x.fillStyle = "#3a6"; x.fillRect(0, 0, 400, 400); window.FT = v.toDataURL("image/jpeg");
    const k = state.chats[0].u; U[k].realAv = FT; U[k].realBn = FT; state.chats[0].msgs.push({ me: false, kind: "img", src: FT }, { me: false, kind: "vid", src: "x.mp4" });
    window.MN = null; addEventListener("contextmenu", e => { MN = e.defaultPrevented; });
  });
  // gerçek sağ tık: menü engellendi mi
  const sag = async sec => { const e = p.locator(sec).first(); await e.scrollIntoViewIfNeeded(); const k = await e.boundingBox(); await p.evaluate(() => { MN = null }); await p.mouse.click(k.x + k.width / 2, k.y + k.height / 2, { button: "right" }); return p.evaluate(() => MN) };
  const stil = sec => p.evaluate(s => { const e = document.querySelector(s); return { pe: getComputedStyle(e).pointerEvents, sur: getComputedStyle(e).webkitUserDrag } }, sec);
  await p.evaluate(() => showProfile(state.chats[0].u)); await p.waitForTimeout(500);
  de(on + "profil fotoğrafında menü çıkmıyor", await sag("#sheet .kpr .ust .av img") === true);
  const s1 = await stil("#sheet .kpr .ust .av img"); de(on + "profil fotoğrafı dokunmaya ve sürüklemeye kapalı", s1.pe === "none" && s1.sur === "none", JSON.stringify(s1));
  if (EKRAN) await p.screenshot({ path: `${EKRAN}/profil-${w}-${tema}.png` });
  // dokununca büyüyor, ekrana sığıyor, geri/dokunma sadece büyüğü kapatıyor
  { const k = await p.locator("#sheet .kpr .ust > .av").boundingBox(); await p.mouse.click(k.x + 40, k.y + 40); await p.waitForTimeout(350);
    const z = await p.evaluate(() => { const e = document.querySelector(".cf-scrim img"); if (!e) return null; const r = e.getBoundingClientRect(), t = document.elementFromPoint(innerWidth / 2, innerHeight / 2); return { g: r.width, kare: Math.abs(r.width - r.height) < 2, sig: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight, ustte: !!t.closest(".cf-scrim"), foto: e.src === FT } });
    de(on + "profil fotoğrafına dokununca büyüyor", !!z && z.g > 180 && z.kare && z.sig && z.ustte && z.foto, JSON.stringify(z)); if (EKRAN) await p.screenshot({ path: `${EKRAN}/buyuk-${w}-${tema}.png` });
    de(on + "büyümüş profil fotoğrafında menü çıkmıyor", z && await sag(".cf-scrim img") === true); await p.mouse.click(w / 2, h / 2); await p.waitForTimeout(200);
    de(on + "kapatınca profil açık kalıyor", await p.evaluate(() => !document.querySelector(".cf-scrim") && !!document.querySelector("#scrim.open .kpr")));
    de(on + "harfli avatar ve hazır görsel sorunsuz", await p.evaluate(async () => { const k = state.chats[0].u, u = U[k], eski = [u.realAv, u.photo]; u.realAv = null; u.photo = null; showProfile(k); const harf = !document.querySelector(".kpr-buyur"); u.photo = "preset:e1"; showProfile(k); const b = document.querySelector(".kpr-buyur"); b && b.click(); const i = document.querySelector(".cf-scrim img"), ok = harf && !!i && !/^preset:/.test(i.getAttribute("src")); document.querySelectorAll(".cf-scrim").forEach(e => e.remove()); [u.realAv, u.photo] = eski; return ok })); }
  await p.evaluate(() => { closeSheet(); zoomImg(FT) }); await p.waitForTimeout(200);
  de(on + "büyütülen fotoğrafta menü çıkmıyor", await sag(".cf-scrim img") === true);
  de(on + "sürüklenemiyor", await p.evaluate(() => { const e = new DragEvent("dragstart", { bubbles: true, cancelable: true }); document.querySelector(".cf-scrim img").dispatchEvent(e); return e.defaultPrevented }));
  await p.mouse.click(w / 2, h / 2); de(on + "büyütülen fotoğraf dokununca kapanıyor", await p.locator(".cf-scrim").count() === 0);
  await p.evaluate(() => openChat(0)); await p.waitForTimeout(700);
  de(on + "sohbet fotoğrafı dokununca hâlâ büyüyor", await p.evaluate(async () => { document.querySelector("#chatIn .media img").click(); await new Promise(r => setTimeout(r, 150)); const v = !!document.querySelector(".cf-scrim img"); document.querySelectorAll(".cf-scrim").forEach(e => e.remove()); return v }));
  de(on + "sohbet fotoğrafında telefonun menüsü çıkmıyor", await sag("#chatIn .media img") === true);
  de(on + "videoda indirme yok", await p.evaluate(() => { const v = document.querySelector("#chatIn video"); return !!v && v.getAttribute("controlslist").includes("nodownload") }));
  await p.evaluate(() => { document.querySelectorAll(".menu").forEach(e => e.remove()); closeSheet(); closeChat() }); await p.waitForTimeout(400);
  await p.evaluate(() => { state.tab = "akis"; render(); scrollTo(0, 0) }); await p.waitForTimeout(400);
  de(on + "akıştaki avatara dokununca profil açılıyor", await p.evaluate(async () => { const a = [...document.querySelectorAll("#view .who[data-prof] .av img")].find(e => e.closest("[data-prof]").dataset.prof !== "me"); if (!a) return "avatar yok"; a.scrollIntoView({ block: "center" }); await new Promise(r => setTimeout(r, 200)); const k = a.getBoundingClientRect(), t = document.elementFromPoint(k.left + k.width / 2, k.top + k.height / 2); t.click(); await new Promise(r => setTimeout(r, 400)); return document.querySelector("#sheet .kpr") ? true : t.className }) === true);
  await p.evaluate(() => openSheet('<h2>Paylaş</h2><div class="sh-prev"><img src="' + FT + '"></div>')); await p.waitForTimeout(400);
  de(on + "kendi paylaşım görseli kaydedilebiliyor", await sag(".sh-prev img") === false);
  de(on + "sayfa hatası yok", !er.length, er.join(" | ")); await c.close();
}
await b.close(); console.log(hata ? `${hata} sorun` : "Temiz, hepsi geçti"); process.exit(hata ? 1 : 0);
