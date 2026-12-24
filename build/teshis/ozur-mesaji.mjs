// Tek seferlik (24 Aralık 2026, Berk onayladı): sabahki filtre hatasında itirafı reddedilen iki üyeye Kulis Ekibi mesajı.
// Takma adlar burada açık yazılmaz (özet değerle bulunur). Aynı mesaj iki kez gitmez. Bekleyen destek talebi olan üyeye yazmaz (talebi cevaplanmış gösterirdi).
import admin from "firebase-admin"; import crypto from "node:crypto";
admin.initializeApp({ projectId: "kulis-1647d" }); const db = admin.firestore(), FV = admin.firestore.FieldValue;
const HEDEF = ["0a1819d0c0c2c8467ec97a3e9a16645b7a5a76bc40810ddbfebf6c5f0694aa8c","334b1fd41f3ead3f63de64aa6b0f1266371258aae35913dc0d431a26077d57ba"], T = "Merhaba, bu sabah itirafını paylaşamadın, sorun bizdeydi. Düzelttik, şimdi tekrar yazabilirsin. Kusura bakma.";
const sahip = (await db.doc("config/admins").get()).get("uids")[0], ozet = s => crypto.createHash("sha256").update(String(s)).digest("hex");
const us = await db.collection("users").select("n").get();
for (const [i, h] of HEDEF.entries()) {
  const l = us.docs.filter(d => ozet(d.get("n")) === h); if (l.length !== 1) { console.log("OZUR", i + 1, "üye bulunamadı ya da birden çok:", l.length); continue; }
  const uid = l[0].id, th = db.doc("ekip/" + uid), m = th.collection("m").doc("ozur-20261224");
  const son = await db.collection("posts").where("uid", "==", uid).get(), yeni = son.docs.some(d => d.get("ts") && d.get("ts").toMillis() > Date.parse("2026-12-24T07:31:00Z"));
  const r = await db.runTransaction(async tx => {
    const [t, v] = [await tx.get(th), await tx.get(m)]; if (v.exists) return "zaten gitmiş"; if (t.exists && t.get("durum") === "bekl") return "bekleyen destek talebi var, yazılmadı";
    tx.set(m, { from: sahip, staff: true, role: "Yönetici", t: T, ts: FV.serverTimestamp() });
    tx.set(th, { uid, last: T.slice(0, 120), lastAt: FV.serverTimestamp(), lastBy: sahip, lastStaff: true, staffUnread: false, userUnread: true }, { merge: true }); return "gönderildi"; });
  const p = await db.collection("users/" + uid + "/push").get();
  console.log("OZUR", i + 1, r, "| kayıt var:", (await m.get()).exists, "| bildirim alan cihaz:", p.size, "| düzelmeden sonra itiraf atmış:", yeni);
}
