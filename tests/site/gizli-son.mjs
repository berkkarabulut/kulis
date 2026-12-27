// Son görülmesini kapatan üye (27 Aralık 2026): panelde görünüyor mu, sinyali herkese açık yere sızıyor mu, ayar geç gelince ilk sinyal atlanıyor mu.
// Sahte veriyle, sunucusuz. Elle: HEDEF_URL=http://localhost:8765/ CHROME=/usr/bin/google-chrome node tests/site/gizli-son.mjs
import { chromium } from "playwright";
import { readFileSync } from "node:fs";
const SITE = process.env.HEDEF_URL || "https://kulistr.com/beta/", kaynak = new URL(SITE).origin;
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), sonuc = [];
const k = (ad, ok, not = "") => { sonuc.push(!!ok); console.log(`${ok ? "✅" : "❌"} ${ad}${ok ? "" : " — " + JSON.stringify(not)}`) };
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: "tr-TR", timezoneId: "Europe/Istanbul", serviceWorkers: "block" });
await ctx.route("**/*", r => { const u = r.request().url(); if (/kulis-db/.test(u)) return r.fulfill({ status: 200, contentType: "text/javascript", body: "" }); return u.startsWith(kaynak) || /^(data|blob):/.test(u) ? r.continue() : r.abort() });
const p = await ctx.newPage(); await p.goto(SITE + "?_=" + Date.now(), { waitUntil: "load" });
await p.waitForFunction(() => typeof uyeBirlestir === "function");
// 1) panel listesi
const l = await p.evaluate(() => { const n = Date.now(), H = 36e5;
  R.gizliSon = { giz: n - 6e4, eskiGiz: n - 2 * H }; R.usersEk = [{ id: "ek", createdAt: 5, lastSeen: 5 }, { id: "eskiGiz", createdAt: 4, lastSeen: 4 }];
  const ham = [{ id: "acik", createdAt: 9, lastSeen: n - 1e3 }, { id: "giz", createdAt: 8, lastSeen: 8 }], a = uyeBirlestir(ham), f = i => a.find(x => x.id === i);
  const s1 = { giz: [f("giz").gz, n - f("giz").lastSeen], esk: [f("eskiGiz").gz, n - f("eskiGiz").lastSeen], acik: !!f("acik").gz, ek: !!f("ek").gz, ham: ham[1].lastSeen };
  R.gizliSon = {}; const c = uyeBirlestir(a).find(x => x.id === "giz"); R.gizliSon = null; R.usersEk = []; return { s1, son: !!c.gz, normal: uyeBirlestir(ham) === ham } });
k("Gizli üyenin gerçek giriş saati panele geliyor", l.s1.giz[0] && l.s1.giz[1] < 61e3 + 500, l);
k("Eski listeden gelen gizli üye de doğru", l.s1.esk[0] && Math.abs(l.s1.esk[1] - 72e5) < 1e3, l);
k("Gizli olmayan üye etkilenmiyor, ham veri değişmiyor", !l.s1.acik && !l.s1.ek && l.s1.ham === 8, l);
k("Üye ayarı yeniden açınca 'gizli' yazısı kalkıyor", !l.son, l); k("Yönetici olmayanın listesi hiç değişmiyor", l.normal, l);
// 2) sinyal: kaynaktaki satır sahte sunucuyla çalıştırılır (açılış akışı sunucu ister)
const satir = readFileSync(new URL("../../src/js/38-perde.js", import.meta.url), "utf8").match(/const tch=R\.sinyal=.*?;setTimeout\(tch,4000\);/s)[0];
const cal = async (R, gec) => { const g = []; const K = { touch: () => g.push("acik"), gizliTouch: () => g.push("gizli") }; const hiz = (f, ms) => setTimeout(f, ms / 100);
  new Function("R", "KDB", "setTimeout", satir)(R, K, hiz); if (gec) setTimeout(() => { R.settings = gec; R.settingsOk = true }, 90); await new Promise(r => setTimeout(r, 260)); return g.join() };
let s = await cal({ settingsOk: true, settings: {} }); k("Ayar açıkken sinyal herkesin gördüğü yere gider", s === "acik", s);
s = await cal({ settingsOk: true, settings: { songor: false } }); k("Ayar kapalıyken sinyal sadece yöneticiye gider", s === "gizli", s);
s = await cal({}, {}); k("Ayarlar geç gelince sinyal atlanmıyor, bir kez gidiyor", s === "acik", s);
s = await cal({}, { songor: false }); k("Ayarlar geç gelen gizli üyenin saati herkese açık yere hiç yazılmıyor", s === "gizli", s);
s = await cal({}); k("Ayarlar hiç gelmezse sinyal gönderilmiyor", s === "", s);
console.log(sonuc.every(Boolean) ? "\nGİZLİ SON GÖRÜLME TESTLERİ GEÇTİ" : "\nTUTMADI"); await b.close(); process.exit(sonuc.every(Boolean) ? 0 : 1);
