// Yeni yönetim görünümünün sayılarını panelden bağımsız say (21 Ara 2026): sadece sayı, kişisel bilgi yok.
// Bugün, Dün, Son 7 gün (bugün dahil) için: yeni üye (k/e), aktif üye, toplam, mesajlaşan/istek/eşleşme, astrolog soru/ek/cevap, misafir/kayıt tekil sayıları.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore();
const ms = x => x && x.toMillis ? x.toMillis() : 0;
const gun = t => new Date(t + 3 * 36e5).toISOString().slice(0, 10);
const gunBas = g => Date.parse(g + "T00:00:00+03:00");
const now = Date.now(), bugun = gun(now), dun = gun(now - 864e5);
const ekip = new Set([...(((await db.doc("config/admins").get()).data() || {}).uids || []), ...(((await db.doc("config/mods").get()).data() || {}).uids || [])]);
const us = (await db.collection("users").select("createdAt", "lastSeen", "guest", "g").get()).docs.filter(d => !d.get("guest"));
const uye = us.filter(d => !ekip.has(d.id));
const ARAL = { bugun: [bugun, bugun], dun: [dun, dun], hafta: [gun(now - 6 * 864e5), bugun] };
const out = { saat: new Date(now).toISOString(), toplam: uye.length, toplamEkipDahil: us.length, ekip: ekip.size, yokCreatedAt: us.filter(d => !d.get("createdAt")).length };
const bb = gunBas(bugun), son = uye.map(d => Math.max(ms(d.get("lastSeen")), ms(d.get("createdAt"))));
out.aktif = Object.fromEntries([1, 3, 7, 30, 365].map(n => ["g" + n, son.filter(t => t >= bb - (n - 1) * 864e5).length]));
const ist = Object.fromEntries((await db.collection("istatistik").get()).docs.filter(d => /^\d{4}-/.test(d.id)).map(d => [d.id, d.data()]));
const ar = (await db.collection("astroArsiv").get()).docs.map(d => d.data());
for (const [ad, [a, b]] of Object.entries(ARAL)) {
  const ic = t => { const g = gun(t); return t && g >= a && g <= b; };
  const yeni = uye.filter(d => ic(ms(d.get("createdAt"))));
  const o = { yeni: yeni.length, k: yeni.filter(d => d.get("g") === "Kadın").length, e: yeni.filter(d => d.get("g") === "Erkek").length };
  let mk = 0, is = 0, es = 0; for (const [g, x] of Object.entries(ist)) if (g >= a && g <= b) { mk += (x.e_mk || 0) + (x.g_mk || 0); is += (x.e_istek || 0) + (x.g_istek || 0); es += (x.e_esles || 0) + (x.g_esles || 0); }
  Object.assign(o, { mk, is, es });
  o.as = ar.filter(x => ic(ms(x.ts))).length; o.ae = ar.filter(x => x.ek && ic(ms(x.ek.ts))).length;
  o.ac = ar.filter(x => x.cevap && ic(ms(x.cevap.ts))).length + ar.filter(x => x.ekCevap && ic(ms(x.ekCevap.ts))).length;
  // tekil sayımlar: bu aralıkta her cihaz bir kez (huniHesap ile aynı kural)
  const alanlar = ["misafir", "kayitAc", "kodIste", "kodGirdi", "gTik", "gOk", "uygKurulum"], kume = Object.fromEntries(alanlar.map(x => [x, new Set()]));
  for (let t = gunBas(a); gun(t) <= b; t += 864e5) { const g = gun(t); const tk = await db.collection(`istatistik/${g}/tekil`).get();
    tk.docs.forEach(d => { const i = d.id.indexOf("_"), al = d.id.slice(0, i); if (kume[al]) kume[al].add(d.id.slice(i + 1)); });
    const oz = await db.doc(`istatistik/${g}/ozet/cid`).get().catch(() => null); if (oz && oz.exists) { const x = oz.data(); for (const al of alanlar) if (x[al]) Object.keys(x[al]).forEach(c => kume[al].add(c)); } }
  for (const al of alanlar) o[al] = kume[al].size;
  out[ad] = o;
}
// bekleyenler
out.sikayetBekleyen = (await db.collection("reports").where("status", "==", "bekliyor").get()).size;
out.astroBekleyen = (await db.collection("astro").where("durum", "==", "bekl").get()).size;
out.rozetBekleyen = (await db.collection("dogrulama").where("durum", "==", "bekliyor").get()).size;
console.log("DOGRULA " + JSON.stringify(out));
