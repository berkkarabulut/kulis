// Apple App Review girişi (21 Aralık 2026). Meta için kurulan inceleme girişinin (incelemeGiris/ayar, bkz. inceleme-kur.mjs)
// aynısı: tek hesap + sabit 6 haneli kod. Fark: kod kimseye mail atılmaz, sadece verilen dosyaya yazılır ve
// appstore-magaza.yml onu doğrudan App Store Connect'teki "App Review Information" alanına koyar. Ekrana/kayda yazılmaz.
// Kullanım: node apple-inceleme.mjs <kod_dosyasi>
import admin from "firebase-admin";
import crypto from "crypto";
import fs from "fs";
const HESAP = "kulistrinfo@gmail.com";
const GUN = 60;              // inceleme + olası ret/tekrar gönderim için
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore();
const ozet = s => crypto.createHash("sha256").update(String(s)).digest("hex");

const au = await admin.auth().getUserByEmail(HESAP).catch(() => null);
const [a, m1, m2] = await Promise.all(["admins", "mods", "moderators"].map(d => db.doc("config/" + d).get()));
const liste = d => (d.exists && d.data().uids) || [];
if (au && [a, m1, m2].some(d => liste(d).includes(au.uid))) {
  console.log("DUR: inceleme hesabı yönetici/moderatör, sabit kodla girilemez");
  process.exit(1);
}
let profil = null, itiraf = 0;
if (au) {
  const p = await db.doc(`users/${au.uid}`).get();
  profil = p.exists ? (p.data().n || "(takma ad yok)") : null;
  itiraf = (await db.collection("posts").where("uid", "==", au.uid).count().get()).data().count;
}
console.log("inceleme hesabı:", HESAP, "| hesap var:", !!au, "| profil:", profil ? "var" : "yok", "| itiraf:", itiraf);

const kod = String(crypto.randomInt(100000, 1e6)), tuz = crypto.randomBytes(16).toString("hex");
const bitis = Date.now() + GUN * 864e5;
await db.doc("incelemeGiris/ayar").set({ acik: true, email: HESAP, h: ozet(tuz + ":" + kod), tuz, bitis, yanlis: 0, girisSay: 0, kuruldu: Date.now(), icin: "apple" });
fs.writeFileSync(process.argv[2], kod, { mode: 0o600 });
console.log("İnceleme girişi açık, bitiş:", new Date(bitis).toISOString().slice(0, 10));
