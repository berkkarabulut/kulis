// Üyelerde "bildirim açık / kapalı" (26 Aralık 2026): cevap gelmeyince panel herkesi "kapalı" gösteriyordu, panel açıkken üye olan da kapalı çıkıyordu.
// Eski panel, V1, V2 ve üye kartı; cevap geliyor / bir kez kopuyor / hiç gelmiyor / boş geliyor. Sahte veri, sunucuya bağlanmaz.
// Elle: HEDEF_URL=http://localhost:8765/ CHROME=/usr/bin/google-chrome node tests/site/panel-bildirim.mjs
import { chromium } from "playwright";
const SITE = process.env.HEDEF_URL || "https://kulistr.com/beta/", kaynak = new URL(SITE).origin, EKRAN = process.env.EKRAN_DIR;
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}); let kalan = 0;
const k = (ad, ok, not = "") => { console.log(`${ok ? "✅" : "❌"} ${ad}${ok ? "" : " — " + JSON.stringify(not)}`); if (!ok) kalan++ };
async function ac(vp, mod) {
  const ctx = await b.newContext({ viewport: vp, locale: "tr-TR", timezoneId: "Europe/Istanbul", serviceWorkers: "block" });
  await ctx.route("**/*", r => { const u = r.request().url(); if (/kulis-db/.test(u)) return r.fulfill({ status: 200, contentType: "text/javascript", body: "" }); return u.startsWith(kaynak) || /^(data|blob):/.test(u) ? r.continue() : r.abort() });
  const p = await ctx.newPage(); p.hata = []; p.on("pageerror", e => { if (!/dynamically imported/.test(String(e))) p.hata.push(String(e.stack || e).slice(0, 250)) });
  await p.goto(SITE + "?_=" + Date.now(), { waitUntil: "load" }); await p.waitForFunction(() => typeof openAdminRemote === "function" && typeof R !== "undefined");
  await p.evaluate(async mod => {
    const n = Date.now(), US = Array.from({ length: 40 }, (_, i) => ({ id: "u" + i, n: "uye" + i, g: i % 2 ? "Kadın" : "Erkek", s: Object.keys(Z)[i % 12], age: "25-29", c: "#7CC4FF", createdAt: n - (i + 1) * 36e5, lastSeen: n - i * 6e5 }));
    window.MOD = mod; window.CAGRI = 0; window.US = US;
    window.KDB = new Proxy({ owners: ["u0"], uid: "u0", tumUyeler: async () => window.US, uyeSayisi: async () => window.US.length, istatistik: async () => [], adminMesajSayilari: async () => ({}), adminPrivate: async () => ({ ad: "Ayşe", soyad: "Yılmaz" }), huniHesap: async () => ({ say: {}, uye: { kaynak: {} }, yaklasik: [] }),
      adminBildirimDurum: async () => { CAGRI++; if (MOD === "yok" || (MOD === "kopuk" && CAGRI === 1)) throw Object.assign(new Error("internal"), { code: "functions/internal" }); if (MOD === "bos") return {};
        return Object.fromEntries(window.US.map((u, i) => [u.id, { acik: i % 4 === 0, cihaz: i % 4 === 0 ? ["Android"] : [] }])) } },
      { get: (o, a) => a === "then" ? undefined : a in o ? o[a] : typeof a === "string" ? () => { const s = Promise.resolve([]), f = () => {}; f.then = s.then.bind(s); f.catch = s.catch.bind(s); f.finally = s.finally.bind(s); return f } : undefined, set: (o, a, v) => (o[a] = v, true) });
    R.admin = true; R.uid = "u0"; R.owners = ["u0"]; R.mods = []; R.usersRaw = US; US.forEach(u => putUser(u.id, u)); R.bans = new Set(); R.reports = [];
    const o = document.querySelector("#onb"); if (o) o.hidden = true; document.querySelectorAll("#ckb,.ply-bant").forEach(x => x.remove());
    await openAdminRemote(); for (let i = 0; i < 40 && !document.querySelector("#adm.open"); i++) await new Promise(r => setTimeout(r, 150));
    ADM.tab = "uye"; ADM.f = "hepsi"; openAdminRemote();
  }, mod);
  return p;
}
const oku = p => p.evaluate(() => { const c = a => { const x = document.querySelector(`#adm [data-auf="${a}"] span`); return x && x.textContent }; return { acik: c("bdacik"), kapali: c("bdkapali"), zil: [...document.querySelectorAll("#adm .au-bd")].map(x => x.textContent).reduce((o, t) => (o[t] = (o[t] || 0) + 1, o), {}), cagri: CAGRI } });
const cerceve = async p => { for (let i = 0; i < 60; i++) { const f = p.frames().find(x => x !== p.mainFrame() && x.parentFrame() === p.mainFrame()); if (f && await f.evaluate(() => !!document.querySelector("#sh") && document.body.innerText.length > 80).catch(() => 0)) { await p.waitForTimeout(700); return f } await p.waitForTimeout(150) } return null };
for (const vp of [{ width: 360, height: 740 }, { width: 820, height: 1180 }, { width: 1280, height: 800 }]) {
  const E = vp.width + "px";
  let p = await ac(vp, "iyi"); await p.waitForTimeout(700); let r = await oku(p);
  k(`${E}: cevap gelince 10 açık, 30 kapalı`, r.acik === "10" && r.kapali === "30" && r.zil["🔔"] === 10 && r.zil["🔕"] === 30 && r.cagri === 1, r);
  // panel açıkken yeni üye geliyor
  r = await p.evaluate(async () => { R.bdAt = Date.now() - 6e4; const u = { ...US[1], id: "yeni1", n: "yenigelen", createdAt: Date.now() - 1e3, lastSeen: Date.now() }; window.US = [...US, u]; R.usersRaw = [...R.usersRaw, u]; if (R.usersEk) R.usersEk = [...R.usersEk, u]; putUser(u.id, u); const eski = bdVar("yeni1"); openAdminRemote(); const hemen = document.querySelector('[data-au="yeni1"] .au-bd'); await new Promise(r => setTimeout(r, 600)); return { eski, hemen: !!hemen, sonra: (document.querySelector('[data-au="yeni1"] .au-bd') || {}).textContent, cagri: CAGRI } });
  k(`${E}: panel açıkken üye olan "kapalı" sayılmadan bilgisi tazelenir`, r.eski === null && !r.hemen && r.sonra === "🔔" && r.cagri === 2, r);
  k(`${E}: sayfa hatası yok`, !p.hata.length, p.hata); if (EKRAN) await p.screenshot({ path: `${EKRAN}/iyi-${vp.width}.png` }); await p.context().close();

  p = await ac(vp, "kopuk"); await p.waitForTimeout(800); r = await oku(p);
  k(`${E}: istek kopunca kimse "kapalı" görünmez`, r.kapali === "…" && r.acik === "…" && !r.zil["🔕"], r);
  await p.waitForTimeout(3000); r = await oku(p); k(`${E}: kendisi yeniden sorar, doğru sayı gelir`, r.acik === "10" && r.kapali === "30" && r.cagri === 2, r); await p.context().close();

  for (const mod of vp.width === 820 ? ["yok", "bos"] : ["yok"]) {
    p = await ac(vp, mod); await p.waitForTimeout(6200); r = await oku(p);
    k(`${E}: cevap hiç gelmezse (${mod}) "?" yazar, zil çıkmaz`, r.acik === "?" && r.kapali === "?" && !Object.keys(r.zil).length && r.cagri === 3, r);
    r = await p.evaluate(async () => { document.querySelector('[data-auf="bdkapali"]').click(); await new Promise(r => setTimeout(r, 300)); return { t: document.querySelector("#adm .au-list").innerText.trim(), cagri: CAGRI } });
    k(`${E}: süzgeçte neden boş olduğu yazar, sunucu soru yağmuruna tutulmaz`, /yeniden deneniyor/.test(r.t) && r.cagri === 3, r);
    if (EKRAN) await p.screenshot({ path: `${EKRAN}/${mod}-${vp.width}.png` });
    await p.evaluate(() => { MOD = "iyi" }); await p.waitForTimeout(31500); r = await oku(p);
    k(`${E}: bağlantı düzelince 30 saniyede kendi toparlar`, r.acik === "10" && r.kapali === "30" && r.zil["🔕"] === 30, r); await p.context().close();
  }
  // yeni görünümler
  for (const [ad, mod] of [["V1", "iyi"], ["V1", "yok"], ["V2", "iyi"], ["V2", "yok"]]) {
    p = await ac(vp, mod); await p.evaluate(a => yeniPanelAc(a), ad === "V2" ? "2" : "1"); const f = await cerceve(p);
    if (!f) { k(`${E} ${ad} ${mod}: panel açıldı`, false); continue }
    const s = id => f.evaluate(async id => { const d = document.createElement("button"); d.dataset.uye = id; document.body.append(d); d.click(); d.remove(); await new Promise(r => setTimeout(r, 700)); return (document.querySelector("#sh").textContent.match(/Telefon bildirimi(Açık|Kapalı|Alınamadı|Yükleniyor)/) || [])[1] }, id);
    if (mod === "yok") { await s("u4"); await p.waitForTimeout(6500) }
    const a = await s("u4"), c = await s("u5");
    k(`${E} ${ad} ${mod}: üye kartı ${mod === "iyi" ? "Açık ve Kapalı'yı doğru yazar" : "Kapalı demez"}`, mod === "iyi" ? a === "Açık" && c === "Kapalı" : a === "Alınamadı" && c === "Alınamadı", { a, c });
    k(`${E} ${ad} ${mod}: sayfa hatası yok`, !p.hata.length, p.hata); await p.context().close();
  }
}
await b.close(); console.log(kalan ? `\n❌ ${kalan} sorun` : "\n✅ Hepsi geçti"); process.exit(kalan ? 1 : 0);
