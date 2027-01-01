// Bir kerelik (1 Ocak 2027): kayıtlı telefonların hangi hesapta olduğunu cihazSahip'e yazar. Aynı telefon iki hesapta duruyorsa en son yenilenen kalır,
// öbürü silinir ve iPhone'un simgesine doğru sayı yazılır. Tekrar koşması zararsız. Sadece sayı yazdırır; kimlik ve anahtar yazmaz.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore(), FV = admin.firestore.FieldValue, m = new Map();
const an = d => { const t = d.get("ts"); return t && t.toMillis ? t.toMillis() : 0; };
for (const u of await db.collection("users").listDocuments()) for (const d of (await u.collection("push").get()).docs) { if (!m.has(d.id)) m.set(d.id, []); m.get(d.id).push({ uid: u.id, d }); }
let yazildi = 0, silindi = 0, simge = 0, hata = 0;
for (const [token, l] of m) {
  l.sort((a, b) => an(b.d) - an(a.d)); const s = l[0];
  try { await db.doc(`cihazSahip/${token}`).set({ uid: s.uid, ts: FV.serverTimestamp() }); yazildi++; } catch (e) { hata++; continue; }
  for (const x of l.slice(1)) { await x.d.ref.delete(); silindi++; }
  const ua = String(s.d.get("ua") || "");
  if (l.length > 1 && ua.startsWith("kulis-app") && !/Android/i.test(ua)) {
    const r = await db.doc(`users/${s.uid}/senkron/rozet`).get(), n = r.exists ? Number(r.get("n")) || 0 : 0;
    try { await admin.messaging().send({ token, apns: { headers: { "apns-push-type": "alert", "apns-priority": "5", "apns-collapse-id": "rozet" }, payload: { aps: { badge: n } } } }); simge++; console.log("simgeye yazılan sayı", n); } catch (e) { console.log("simge gitmedi", e.code); }
  }
}
console.log("cihaz", m.size, "| sahibi yazıldı", yazildi, "| fazla kayıt silindi", silindi, "| simge düzeltildi", simge, "| hata", hata);
process.exit(hata ? 1 : 0);
