// Yeni görünümün KENDİ veri koduyla (src/js/gec/yonetim-yeni.html içindeki yukle/top/gunler) gerçek veriden sayı üret,
// aynı anda panelden bağımsız say ve ikisini karşılaştır. Kişisel bilgi yazılmaz, sadece sayılar.
import admin from "firebase-admin"; import vm from "node:vm"; import { readFileSync } from "node:fs";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore(), ms = x => x && x.toMillis ? x.toMillis() : 0;
const html = readFileSync("src/js/gec/yonetim-yeni.html", "utf8");
const js = html.match(/<script>\n\{([\s\S]*?)<\/script>/)[1];
const veri = js.slice(js.indexOf("// ===== Veri"), js.indexOf("// eski panele geçiş"));
const tarih = js.slice(js.indexOf("const AR=["), js.indexOf("let tt;function toast"));
// sitedeki istemci fonksiyonlarının birebir karşılıkları (kulis-db.js)
const users = (await db.collection("users").orderBy("createdAt", "desc").get()).docs.map(d => { const x = d.data(); return { id: d.id, ...x, createdAt: ms(x.createdAt), lastSeen: ms(x.lastSeen) }; });
const ist = (await db.collection("istatistik").get()).docs.map(d => ({ gun: d.id, ...d.data() })).sort((a, b) => b.gun.localeCompare(a.gun)).slice(0, 400);
const arsiv = (await db.collection("astroArsiv").get()).docs.map(d => { const x = d.data(); return { ts: ms(x.ts), cv: x.cevap ? ms(x.cevap.ts) : 0, ek: x.ek ? ms(x.ek.ts) : 0, ekCv: x.ekCevap ? ms(x.ekCevap.ts) : 0 }; });
const owners = ((await db.doc("config/admins").get()).data() || {}).uids || [], mods = ((await db.doc("config/mods").get()).data() || {}).uids || [];
const ctx = { parent: { YP_KOPRU: { R: { owners, mods } }, KDB: { istatistik: async () => ist, tumUyeler: async () => users, astroArsivListe: async () => arsiv } }, Date, Math, JSON, Promise, Set, Object, String, Number, console };
vm.createContext(ctx);
vm.runInContext(veri + "\n" + tarih + "\nthis.__=async()=>{await yukle();const s=a=>({y:top(a,'y'),k:top(a,'k'),e:top(a,'e'),mk:top(a,'mk'),is:top(a,'is'),es:top(a,'es'),as:top(a,'as'),ae:top(a,'ae'),ac:top(a,'ac'),gun:gunler(a).length});return {AKTIF,bugun:s('bugun'),dun:s('dun'),hafta:s('hafta'),ay:s('ay'),ilkGun:GUN[0],sonGun:GUN[GUN.length-1]}}", ctx);
const p = await ctx.__();
// bağımsız sayım (panel kodundan farklı yoldan)
const gun = t => new Date(t + 3 * 36e5).toISOString().slice(0, 10), now = Date.now();
const ekip = new Set([...owners, ...mods]);
const all = (await db.collection("users").get()).docs.filter(d => !d.get("guest") && !d.get("resmi") && !ekip.has(d.id) && d.get("createdAt"));
const bb = Date.parse(gun(now) + "T00:00:00+03:00");
const b = { toplam: all.length };
[1, 3, 7, 30, 365].forEach(n => b["g" + n] = all.filter(d => Math.max(ms(d.get("lastSeen")), ms(d.get("createdAt"))) >= bb - (n - 1) * 864e5).length);
const ARAL = { bugun: [gun(now), gun(now)], dun: [gun(now - 864e5), gun(now - 864e5)], hafta: [gun(now - 6 * 864e5), gun(now)], ay: [gun(now - 29 * 864e5), gun(now)] };
const fark = [];
const kar = (ad, x, y) => { if (x !== y) fark.push(`${ad}: panel ${x}, bağımsız ${y}`); };
for (const k of Object.keys(b)) kar("aktif." + k, p.AKTIF[k], b[k]);
const istM = Object.fromEntries(ist.map(x => [x.gun, x]));
for (const [ad, [a, z]] of Object.entries(ARAL)) {
  const ic = t => { const g = gun(t); return t && g >= a && g <= z; };
  const yeni = all.filter(d => ic(ms(d.get("createdAt"))));
  const o = { y: yeni.length, k: yeni.filter(d => d.get("g") === "Kadın").length, e: yeni.filter(d => d.get("g") === "Erkek").length, mk: 0, is: 0, es: 0 };
  for (const [g, x] of Object.entries(istM)) if (g >= a && g <= z) { o.mk += (x.e_mk || 0) + (x.g_mk || 0); o.is += (x.e_istek || 0) + (x.g_istek || 0); o.es += (x.e_esles || 0) + (x.g_esles || 0); }
  const ar = (await db.collection("astroArsiv").get()).docs.map(d => d.data());
  o.as = ar.filter(x => ic(ms(x.ts))).length; o.ae = ar.filter(x => x.ek && ic(ms(x.ek.ts))).length; o.ac = ar.filter(x => x.cevap && ic(ms(x.cevap.ts))).length + ar.filter(x => x.ekCevap && ic(ms(x.ekCevap.ts))).length;
  for (const k of Object.keys(o)) kar(ad + "." + k, p[ad][k], o[k]);
}
console.log("KOD " + JSON.stringify({ panel: p, bagimsiz: b, fark, tamam: fark.length === 0 }));
