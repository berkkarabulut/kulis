// Bugün kaydolanlar hangi yolla girdi: sadece sayı, kişi bilgisi yok.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore(), S = 36e5, tr = t => new Date(t + 3 * S), simdi = Date.now();
const bas = new Date(tr(simdi).toISOString().slice(0, 10) + "T00:00:00+03:00").getTime();
const us = (await db.collection("users").where("createdAt", ">=", new Date(bas)).get()).docs.filter(d => !d.get("guest"));
const say = {}; let sonE = 0, sonG = 0, sonA = 0;
for (const u of us) {
  const t = u.get("createdAt").toMillis(), a = await admin.auth().getUser(u.id).catch(() => null);
  const p = !a ? "hesapYok" : a.providerData.some(x => x.providerId === "google.com") ? "google" : a.providerData.some(x => x.providerId === "apple.com") ? "apple" : "eposta";
  const z = t >= bas + 19.7 * S ? "19:42 sonrası" : "öncesi"; (say[z] ||= {})[p] = (say[z][p] || 0) + 1;
  if (p === "eposta") sonE = Math.max(sonE, t); if (p === "google") sonG = Math.max(sonG, t); if (p === "apple") sonA = Math.max(sonA, t);
}
const s = t => t ? tr(t).toISOString().slice(11, 16) : "-";
console.log("R yöntem", JSON.stringify(say), "son e-posta", s(sonE), "son google", s(sonG), "son apple", s(sonA));
