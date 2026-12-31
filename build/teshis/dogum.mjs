// Salt okunur: önümüzdeki günlerde kaç üyenin doğum günü var. Ad, kimlik ve doğum tarihi yazmaz, sadece sayı.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore(), us = (await db.collection("users").select("guest", "resmi", "askida").get()).docs.filter(d => !d.get("guest") && !d.get("resmi") && !d.get("askida")), B = [];
for (let i = 0; i < us.length; i += 300) (await db.getAll(...us.slice(i, i + 300).map(d => d.ref.collection("private").doc("info")), { fieldMask: ["b"] })).forEach(x => { const b = x.get("b"); if (b && b.d && b.m) B.push(b); });
const say = (d, m) => B.filter(b => +b.d === d && +b.m === m).length, g0 = Date.now() + 3 * 36e5;
console.log("DOGUM üye", us.length, "| tarihi olan", B.length);
for (let i = 0; i < 8; i++) { const x = new Date(g0 + i * 864e5); console.log("DOGUM", x.getUTCDate() + "." + (x.getUTCMonth() + 1), "|", say(x.getUTCDate(), x.getUTCMonth() + 1), "kişi"); }
console.log("DOGUM 1.1 toplam", say(1, 1), "| 12.3 toplam", say(12, 3), "| 12.3.1997 (çarkın hazır tarihi)", B.filter(b => +b.d === 12 && +b.m === 3 && +b.y === 1997).length);
