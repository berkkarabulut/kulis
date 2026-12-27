// Mavi tik sağlığı: cevap yazan kişi, cevapladığı mesajı "gördü" diye yazmış mı? Sadece sayı basar, mesaj metnine bakmaz.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore(), gun = t => new Date(t + 3 * 36e5).toISOString().slice(5, 10), ms = x => x && x.toMillis ? x.toMillis() : +x || 0;
const S = (await db.collectionGroup("settings").get()).docs, kapali = new Set(S.filter(d => d.data().okundu === false).map(d => d.ref.parent.parent.id));
console.log("OKUNDU BİLGİSİ KAPALI ÜYE:", kapali.size);
const C = (await db.collection("chats").where("lastAt", ">=", new Date(Date.now() - 6 * 864e5)).get()).docs.filter(d => d.data().status === "open");
const T = {}, saat = {};
for (const c of C) {
  const x = c.data(), m = (await c.ref.collection("messages").orderBy("ts", "desc").limit(60).select("uid", "ts").get()).docs.map(d => d.data()).filter(a => a.ts && a.uid).reverse();
  for (const u of x.members || []) {
    // u'nun son cevabı ve ondan hemen önce karşıdan gelen son mesaj
    let i = m.length - 1; while (i >= 0 && m[i].uid !== u) i--; let j = i; while (j >= 0 && m[j].uid === u) j--;
    if (i < 0 || j < 0) continue;
    const g = gun(ms(m[i].ts)), r = T[g] = T[g] || { cevap: 0, gorduYazili: 0, ayarKapali: 0, hicYok: 0, saatGeri5dk: 0, eskide: 0 }, s = (x.seen || {})[u] || 0;
    r.cevap++;
    if (s >= ms(m[j].ts)) r.gorduYazili++;
    else if (kapali.has(u)) r.ayarKapali++;
    else if (!s) r.hicYok++;
    else if (ms(m[j].ts) - s < 3e5) r.saatGeri5dk++; else r.eskide++;
  }
}
console.log("SOHBET:", C.length); Object.keys(T).sort().forEach(g => console.log("TIK", g, JSON.stringify(T[g])));
