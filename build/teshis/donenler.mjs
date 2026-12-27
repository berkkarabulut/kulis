// Hesabını silip ya da askıya alıp geri gelen var mı (sadece sayı, kişisel bilgi yazdırmaz, hiçbir şeyi değiştirmez).
// Kaynaklar: askida (şu an kapalı), ayrilis (silerken ne seçti), silinenler (kalıcı silinen) ve sunucu günlüğü (son 30 gün hesapAskiya/hesapAc).
import admin from "firebase-admin";
import { execFileSync } from "node:child_process";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore();
const ms = v => (v && v.toMillis ? v.toMillis() : typeof v === "number" ? v : 0);
const gun = t => (t ? new Date(t + 3 * 3600e3).toISOString().slice(0, 10) : "?");
const [us, ask, ay, sil, yonD] = await Promise.all([
  db.collection("users").get(), db.collection("askida").get(), db.collection("ayrilis").get(), db.collection("silinenler").get(), db.doc("config/admins").get()]);
const U = new Map(us.docs.map(d => [d.id, d.data()])), yon = new Set((yonD.data() || {}).uids || []);
const ekip = id => yon.has(id) || !!(U.get(id) || {}).resmi;

// 1) dondurma: sunucu günlüğü
let kay = [];
try {
  kay = JSON.parse(execFileSync("gcloud", ["logging", "read",
    'resource.type="cloud_run_revision" AND (resource.labels.service_name="hesapaskiya" OR resource.labels.service_name="hesapac") AND (jsonPayload.message="hesapAskiya" OR jsonPayload.message="hesapAc")',
    "--project", "kulis-1647d", "--freshness=30d", "--limit", "5000", "--format=json"], { maxBuffer: 1 << 28 }).toString())
    .map(x => ({ t: Date.parse(x.timestamp), ne: x.jsonPayload.message, uid: x.jsonPayload.uid })).filter(x => x.uid).sort((a, b) => a.t - b.t);
} catch (e) { console.log("günlük okunamadı:", String(e.message).slice(0, 200)); }
const kisi = new Map();
for (const k of kay) { if (!kisi.has(k.uid)) kisi.set(k.uid, []); kisi.get(k.uid).push(k); }
const s = { donduran: 0, donen: 0, acikDuran: 0, halaKapali: 0, sonraSilinen: 0, ekip: 0 }, sure = [];
for (const [id, l] of kisi) {
  if (ekip(id)) { s.ekip++; continue; }
  if (l.some(x => x.ne === "hesapAskiya")) s.donduran++;
  const ac = l.filter(x => x.ne === "hesapAc");
  if (ac.length) {
    s.donen++;
    for (const a of ac) { const o = l.filter(x => x.ne === "hesapAskiya" && x.t < a.t).pop(); sure.push(`${gun(a.t)} (${o ? ((a.t - o.t) / 3600e3).toFixed(1) + " saat sonra" : "öncesi kayıtta yok"})`); }
  }
  const u = U.get(id);
  if (!u) s.sonraSilinen++; else if (u.askida) s.halaKapali++; else s.acikDuran++;
}
console.log("DONDURMA ilk kayıt:", kay[0] ? gun(kay[0].t) : "yok", JSON.stringify(s));
for (const x of sure) console.log("DONUS dondurma", x);
console.log("SU AN askıda:", ask.docs.filter(d => !ekip(d.id)).length, "ekip:", ask.docs.filter(d => ekip(d.id)).length);

// 2) silerken seçilenler
const t = {};
for (const d of ay.docs) { const k = `${d.get("tur")}${d.get("don") ? "+dondu" : ""}${ekip(d.id) ? " (ekip)" : ""}`; t[k] = (t[k] || 0) + 1; }
console.log("AYRILIS", JSON.stringify(t));

// 3) kalıcı silinenlerden aynı girişle yeniden üye olan
const r = { kendisi: 0, yonetici: 0, kendisiDonen: 0, yoneticiDonen: 0, misafir: 0, ekip: 0 };
for (const d of sil.docs) {
  const k = d.get("kim") === "yonetici" ? "yonetici" : "kendisi"; r[k]++;
  const u = U.get(d.id); if (!u) continue;
  if (u.guest) { r.misafir++; continue; }
  if (ekip(d.id)) { r.ekip++; continue; }
  r[k + "Donen"]++;
  const son = ms(u.lastSeen);
  console.log("DONUS silme", k, "silme:", gun(ms(d.get("ts"))), "yeniden üye:", gun(ms(u.createdAt)), "son görülme:", gun(son), u.askida ? "askıda" : "");
}
console.log("SILINENLER", JSON.stringify(r));
// 4) girişi duran ama profili olmayan silinmişler (dönüp kaydı bitirmemiş olabilir)
let giris = 0, sonradan = 0;
for (const d of sil.docs) {
  if (U.has(d.id)) continue;
  const a = await admin.auth().getUser(d.id).catch(() => null); if (!a) continue;
  giris++; if (Date.parse(a.metadata.lastSignInTime || 0) > ms(d.get("ts")) + 60e3) sonradan++;
}
console.log("PROFILSIZ girişi duran:", giris, "silmeden sonra giriş yapmış ama kaydı bitirmemiş:", sonradan);
// 5) dönenlerin adım adım durumu + silme ekranından geçip kaydı kalanlar
for (const [id, l] of kisi) if (!ekip(id) && l.some(x => x.ne === "hesapAc")) {
  const u = U.get(id), z = sil.docs.find(d => d.id === id);
  console.log("ADIM", l.map(x => `${x.ne} ${new Date(x.t + 3 * 3600e3).toISOString().slice(5, 16)}`).join(" > "), "| şimdi:", !u ? "hesap yok" : u.askida ? "askıda" : "açık", z ? "kalıcı silme " + new Date(ms(z.get("ts")) + 3 * 3600e3).toISOString().slice(5, 16) : "");
}
for (const d of ay.docs) if (d.get("tur") === "sil") { const u = U.get(d.id), t0 = ms(d.get("ts")); console.log("SIL-KAYDI", new Date(t0 + 3 * 3600e3).toISOString().slice(5, 16), "hesap:", !u ? "yok" : u.askida ? "askıda" : "açık", "kayıttan sonra görülmüş:", !!u && ms(u.lastSeen) > t0 + 60e3, "silinenlerde:", sil.docs.some(x => x.id === d.id)); }
for (const d of sil.docs) { const u = U.get(d.id); if (u && !u.guest && !ekip(d.id)) console.log("ARA", Math.round((ms(u.createdAt) - ms(d.get("ts"))) / 6e4), "dk sonra yeniden üye, şu an", u.askida ? "askıda" : "açık"); }
