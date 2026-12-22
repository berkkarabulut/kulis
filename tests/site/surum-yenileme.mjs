// Site açıkken yeni sürüm çıkarsa (22 Aralık 2026): yönetici paneli yine açılmalı, kayıt olan ya da yazan kişinin sayfası yenilenmemeli.
// Sahte veriyle çalışır. Kullanım: HEDEF_URL=http://127.0.0.1:8765/ node tests/site/surum-yenileme.mjs
import { chromium } from "playwright";
const U = process.env.HEDEF_URL || "http://127.0.0.1:8765/", kok = new URL(U).origin;
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}); let g = 0, k = 0;
const kaydet = (ad, ok, not = "") => { ok ? g++ : k++; console.log(`${ok ? "✅" : "❌"} ${ad}${ok || !not ? "" : " — " + not}`) };
const D = { gec: "ac", yeniVer: false, sayfa: 0, gecIstek: 0 };
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: "tr-TR", serviceWorkers: "block" });
await ctx.route("**/*", async r => { const u = r.request().url();
  if (/kulis-db/.test(u)) return r.fulfill({ status: 200, contentType: "text/javascript", body: "" });
  if (!u.startsWith(kok)) return /^(data|blob):/.test(u) ? r.continue() : r.abort();
  if (/gec-/.test(u)) { D.gecIstek++; if (D.gec === "yok") return r.fulfill({ status: 404, body: "" }); if (D.gec === "bir") { D.gec = "ac"; return r.abort() } }
  if (/[?&]_=/.test(u) && D.yeniVer) return r.fulfill({ status: 200, contentType: "text/html", body: '<meta name="kulis-ver" content="yenisurum1">' });
  if (r.request().isNavigationRequest()) D.sayfa++; return r.continue() });
const p = await ctx.newPage();
const kur = async () => { await p.goto(U, { waitUntil: "load" }); await p.waitForFunction(() => typeof openAdmin === "function" && typeof R !== "undefined"); await p.evaluate(() => {
  window.KDB = new Proxy({ owners: [] }, { get: (o, k) => k === "then" ? undefined : k in o ? o[k] : typeof k === "string" ? () => { const s = Promise.resolve([]), f = () => {}; f.then = s.then.bind(s); f.catch = s.catch.bind(s); f.finally = s.finally.bind(s); return f } : undefined });
  R.admin = true; R.uid = "u1"; R.owners = ["u1"]; R.usersRaw = []; R.bans = new Set(); R.reports = []; state.me = { n: "ben", s: "koc", g: "Erkek", c: "#f80", b: { d: 1, m: 1, y: 1990 }, age: "25-29", bio: "" }; const o = document.querySelector("#onb"); o.hidden = true; document.querySelectorAll("#ckb,.ply-bant").forEach(x => x.remove()) }) };
const yazi = () => p.evaluate(() => document.querySelector("#toast").textContent);
await kur(); D.gec = "bir"; await p.evaluate(() => { openAdmin() }); await p.waitForTimeout(2500);
kaydet("Panel parçası ilk denemede inmezse ikincide iniyor, panel açılıyor", await p.evaluate(() => !!document.querySelector("#adm.open")), await yazi());
await kur(); D.gec = "yok"; await p.evaluate(() => { openAdmin() }); await p.waitForTimeout(2500);
kaydet("Aynı sürümde parça hiç yoksa sayfa yenilenmiyor, sebep yazıyor", /Açılamadı/.test(await yazi()) && p.url() === U, await yazi());
await kur(); D.yeniVer = true; await p.evaluate(() => { document.querySelector("#sheet").innerHTML = ""; openAdmin() }); await p.waitForTimeout(700);
const n0 = D.sayfa; D.gec = "ac"; D.gec = "yok"; await p.waitForTimeout(2600);
kaydet("Yeni sürüm çıkmışsa sayfa kendiliğinden yenileniyor", D.sayfa === n0 + 1, `${n0} → ${D.sayfa} ${await yazi()}`);
kaydet("Yenilenince panelin açılacağı hatırlanıyor", await p.evaluate(() => sessionStorage.getItem("kulis_adm_ac")) === "ana");
const m = f => p.evaluate(f); D.gec = "ac"; await kur();
kaydet("Boşta duran sayfa yenilenebilir", await m(() => oyMesgul()) === false);
kaydet("Kayıt ekranında yenilenmez (takma ad, doğum, kod adımları)", await m(() => { const o = $("#onb"); const l = []; state.me = null; for (const s of [1, 2, 3, 4]) { ob.step = s; ob.provider = "email"; o.hidden = false; drawOnb(); l.push(oyMesgul()) } ob.step = 0; ob.provider = "eposta"; ob.kodRef = "a"; ob.kodBitis = Date.now() + 6e5; drawOnb(); l.push(oyMesgul()); ob.kodRef = null; o.hidden = true; state.me = { n: "ben", s: "koc" }; return l.every(x => x === true) }));
kaydet("Pencerede yazı varken yenilenmez", await m(() => { openSheet('<textarea id="zz"></textarea>'); $("#zz").value = "yarım yazı"; const a = oyMesgul(); $("#zz").value = ""; closeSheet(); return a }) === true);
kaydet("Ses kaydı penceresi açıkken yenilenmez", await m(() => { openSheet('<div class="rec sk"></div>'); const a = oyMesgul(); closeSheet(); return a }) === true);
await b.close(); console.log(`${g}/${g + k} kontrol geçti`); process.exit(k ? 1 : 0);
