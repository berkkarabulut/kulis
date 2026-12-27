// Tek seferlik, sadece okur: Reels bildirimi gitti mi (sadece toplam yazar).
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore(), d = await db.doc("tanitim/_reels20261224").get();
console.log("BEKLEYEN reels kaydı", d.exists, d.exists ? new Date(d.data().ts + 108e5).toISOString().slice(0, 16) : "", "gitti", d.data()?.gitti ?? "-");
