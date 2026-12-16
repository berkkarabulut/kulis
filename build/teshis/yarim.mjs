// Kayıt yarım kalanlar (sadece sayı, kişisel bilgi yazdırmaz):
// A) Kodu girip hesabı açılmış ama profil (users/{uid}) oluşturmamış olanlar
// B) Kod isteyip hiç girmemiş (hesabı hiç açılmamış) olanlar
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore();
const gun = ms => new Date(ms + 3 * 3600e3).toISOString().slice(0, 10);
const sinir = Date.now() - 14 * 864e5;
const A = {}; let aT = 0, sayfa;
do {
  const r = await admin.auth().listUsers(1000, sayfa); sayfa = r.pageToken;
  for (const u of r.users) {
    const c = Date.parse(u.metadata.creationTime); if (!(c > sinir) || !u.email) continue;
    const p = await db.doc(`users/${u.uid}`).get();
    if (!p.exists) { aT++; A[gun(c)] = (A[gun(c)] || 0) + 1; }
  }
} while (sayfa);
console.log("A) kodu girip profili tamamlamayan (son 14 gün):", aT, JSON.stringify(A));
const k = await db.collection("epostaKod").get(); const B = {}; let bT = 0, bekle = 0;
for (const d of k.docs) {
  const v = d.data(); if (!v.email) continue;
  const var0 = await admin.auth().getUserByEmail(v.email).catch(() => null);
  if (var0) continue;
  const t = v.ts && v.ts.toMillis ? v.ts.toMillis() : 0;
  if (v.exp > Date.now()) { bekle++; continue; }
  bT++; B[gun(t)] = (B[gun(t)] || 0) + 1;
}
console.log("B) kod isteyip hiç girmeyen, hesabı yok:", bT, JSON.stringify(B), "| şu an süresi dolmamış:", bekle, "| epostaKod toplam:", k.size);
const h = await db.collection("hatirlatma").get(); const ht = {};
h.docs.forEach(d => { const t = d.get("tur") || "?"; ht[t] = (ht[t] || 0) + 1; });
console.log("C) hatırlatma gönderilen:", h.size, JSON.stringify(ht));
