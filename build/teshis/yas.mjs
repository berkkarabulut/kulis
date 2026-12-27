// Salt okunur: üyelerin yaş ortalaması, ortancası ve yaş grupları (kadın ve erkek ayrı). Ad, kimlik ve doğum tarihi yazmaz, sadece sayı.
// Misafir, resmi hesap ve ekip sayılmaz. Kayıtta tarih çarkı 12 Mart 1997'de hazır gelir (src/js/32-kayit.js), ona dokunmadan geçenler ayrıca sayılır.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore(), n0 = new Date(Date.now() + 3 * 36e5), HAFTA = Date.now() - 7 * 864e5;
const ms = v => (v && v.toMillis ? v.toMillis() : typeof v === "number" ? v : 0);
// functions/index.js içindeki yasHesap ile aynı hesap (Türkiye saati)
const yas = b => {
  if (!b || !b.y) return null;
  const m = Number(b.m) || 1, d = Number(b.d) || 1, a = n0.getUTCFullYear() - Number(b.y) - (n0.getUTCMonth() + 1 < m || (n0.getUTCMonth() + 1 === m && n0.getUTCDate() < d) ? 1 : 0);
  return Number.isFinite(a) ? a : null;
};
const ekip = new Set();
for (const p of ["admins", "mods", "moderators"]) ((await db.doc("config/" + p).get()).get("uids") || []).forEach(u => ekip.add(u));
const us = (await db.collection("users").select("g", "guest", "resmi", "createdAt", "lastSeen").get()).docs.filter(d => !d.get("guest") && !d.get("resmi") && d.get("createdAt") && !ekip.has(d.id));
const L = [];
for (let i = 0; i < us.length; i += 300) {
  const p = us.slice(i, i + 300), r = await db.getAll(...p.map(d => d.ref.collection("private").doc("info")), { fieldMask: ["b"] });
  r.forEach((x, j) => { const b = x.get("b"); L.push({ g: p[j].get("g"), son: ms(p[j].get("lastSeen")), y: yas(b), yil: b ? +b.y : 0, hazir: !!b && +b.d === 12 && +b.m === 3 && +b.y === 1997 }); });
}
const GR = [[0, 17], [18, 20], [21, 24], [25, 29], [30, 34], [35, 39], [40, 49], [50, 200]], V = L.filter(x => x.y != null);
const yaz = (ad, l) => {
  if (!l.length) return console.log("YAS", ad, "kimse yok");
  const s = l.map(x => x.y).sort((a, b) => a - b), o = s.reduce((a, b) => a + b, 0) / s.length, k = s.length >> 1, med = s.length % 2 ? s[k] : (s[k - 1] + s[k]) / 2;
  console.log("YAS", ad, "| kişi", s.length, "| ortalama", o.toFixed(1), "| ortanca", med, "|", GR.map(([a, b]) => `${a}-${b}: ${s.filter(y => y >= a && y <= b).length}`).join(", "));
};
console.log("YAS üye", L.length, "| doğum tarihi olan", V.length, "| çarka dokunmayan (12.3.1997)", V.filter(x => x.hazir).length, "| doğum yılı 1995-1999:", [1995, 1996, 1997, 1998, 1999].map(y => V.filter(x => x.yil === y).length).join(" "));
for (const [ek, f] of [["", () => true], [" (çarka dokunmayanlar hariç)", x => !x.hazir]]) {
  const A = V.filter(f);
  yaz("hepsi" + ek, A); yaz("kadın" + ek, A.filter(x => x.g === "Kadın")); yaz("erkek" + ek, A.filter(x => x.g === "Erkek")); yaz("son 7 gün giren" + ek, A.filter(x => x.son >= HAFTA));
}
