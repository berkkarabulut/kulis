// Yönetici paneli sayılarını doğrulama (21 Ara 2026). Sadece okur, sadece sayı yazdırır, kişisel bilgi yok.
// Bugün ve dün (Türkiye günü) için: tekil ziyaretçi/huni adımları, yeni üye, giriş hesabı, kod, mesajlaşan.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore();
const G = 864e5;
const gun = t => new Date(t + 3 * 36e5).toISOString().slice(0, 10);
const gunBas = g => new Date(g + "T00:00:00+03:00").getTime();
const ms = x => x && x.toMillis ? x.toMillis() : (typeof x === "number" ? x : 0);
const yon = new Set([...(((await db.doc("config/admins").get()).data() || {}).uids || []), ...(((await db.doc("config/mods").get().catch(() => null))?.data() || {}).uids || [])]);
console.log("ekip (yönetici+moderatör) sayısı:", yon.size);

const us = await db.collection("users").select("createdAt", "lastSeen", "guest", "g").get();
const uyeler = us.docs.map(d => ({ id: d.id, c: ms(d.get("createdAt")), s: ms(d.get("lastSeen")), guest: !!d.get("guest"), g: d.get("g") || "" }));
console.log("users belge sayısı (panelin 'Toplam üye'si bunu sayıyor):", uyeler.length,
  "| misafir işaretli:", uyeler.filter(u => u.guest).length,
  "| createdAt yok:", uyeler.filter(u => !u.c).length,
  "| gerçek üye (misafir değil):", uyeler.filter(u => !u.guest).length,
  "| ekip hariç gerçek üye:", uyeler.filter(u => !u.guest && !yon.has(u.id)).length);
const cins = l => `erkek ${l.filter(u => u.g === "Erkek").length} / kadın ${l.filter(u => u.g === "Kadın").length} / diğer ${l.filter(u => u.g !== "Erkek" && u.g !== "Kadın").length}`;
console.log("cinsiyet (gerçek üye):", cins(uyeler.filter(u => !u.guest)));

const au = [];
let tok;
do { const r = await admin.auth().listUsers(1000, tok); au.push(...r.users); tok = r.pageToken; } while (tok);
console.log("giriş hesabı (Auth) toplam:", au.length, "| profili olmayan:", au.filter(a => !uyeler.some(u => u.id === a.uid)).length);

for (const g of [gun(Date.now() - 2 * G), gun(Date.now() - G), gun(Date.now())]) {
  const b = gunBas(g), e = b + G;
  console.log(`\n========== ${g} ==========`);
  const yeni = uyeler.filter(u => !u.guest && u.c >= b && u.c < e);
  console.log("yeni üye (profil):", yeni.length, "| ekip hariç:", yeni.filter(u => !yon.has(u.id)).length, "|", cins(yeni));
  const girdi = uyeler.filter(u => !u.guest && Math.max(u.s, u.c) >= b && Math.max(u.s, u.c) < e);
  if (g === gun(Date.now())) console.log("bugün siteye giren üye (lastSeen bugün):", girdi.length, "| ekip hariç:", girdi.filter(u => !yon.has(u.id)).length);
  const aYeni = au.filter(a => { const t = Date.parse(a.metadata.creationTime); return t >= b && t < e; });
  console.log("açılan giriş hesabı (Auth):", aYeni.length, "| profili olmayan (yarım kalan):", aYeni.filter(a => !uyeler.some(u => u.id === a.uid)).length,
    "| yöntem:", JSON.stringify(aYeni.reduce((o, a) => { const p = (a.providerData[0] || {}).providerId || "kod"; o[p] = (o[p] || 0) + 1; return o; }, {})));
  const aGiris = au.filter(a => { const t = Date.parse(a.metadata.lastSignInTime || 0); return t >= b && t < e; });
  console.log("o gün oturum açan (Auth lastSignIn):", aGiris.length);
  const d = (await db.doc("istatistik/" + g).get()).data() || {};
  const sayac = Object.keys(d).filter(k => typeof d[k] === "number" && !/^(uye_k_|kw|ac_)/.test(k)).sort();
  console.log("günlük sayaç (ham):", sayac.map(k => `${k}=${d[k]}`).join(" "));
  const t = await db.collection(`istatistik/${g}/tekil`).get();
  const tk = {};
  t.docs.forEach(x => { const id = x.id, i = id.lastIndexOf("_"); const a = id.slice(0, i); if (/^kw\d+$/.test(a)) return; tk[a] = (tk[a] || 0) + 1; });
  console.log("tekil cihaz (adım başına):", Object.keys(tk).sort().map(k => `${k}=${tk[k]}`).join(" "));
  // tekil ziyaretçi: herhangi bir adımda görülen farklı cihaz sayısı
  const cid = new Set(); t.docs.forEach(x => { const id = x.id, i = id.lastIndexOf("_"); const a = id.slice(0, i); if (a === "mk" || /^kw\d+$/.test(a)) return; cid.add(id.slice(i + 1)); });
  console.log("herhangi adımda görülen farklı cihaz:", cid.size);
}
const k = await db.collection("epostaKod").get();
console.log("\nbekleyen e-posta kodu belgesi:", k.size, "| süresi dolmuş:", k.docs.filter(x => (x.data().exp || 0) < Date.now()).length);
