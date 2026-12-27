// Salt okunur: itiraflar en son ne zaman geldi, aralar normal mi. Sadece saat ve sayı yazar; ad, kimlik, metin YAZMAZ.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d", databaseURL: "https://kulis-1647d-default-rtdb.europe-west1.firebasedatabase.app" });
const db = admin.firestore(), S = Date.now(), DK = 6e4, tr = t => new Date(t + 108e5).toISOString().slice(5, 16).replace("T", " ");
console.log("ARA simdi", tr(S));
const t = (await db.collection("posts").where("ts", ">", new Date(S - 7 * 864e5)).get()).docs.map(d => d.data().ts?.toMillis?.()).filter(Boolean).sort((a, b) => a - b);
console.log("ARA son 3 saatteki itiraf saatleri:", t.filter(x => x > S - 180 * DK).map(x => tr(x).slice(6)).join(" "));
console.log("ARA son itiraftan beri dk", Math.round((S - t[t.length - 1]) / DK));
for (let g = 0; g < 7; g++) { const b = S - g * 864e5, p = t.filter(x => x > b - 180 * DK && x <= b), son = t.filter(x => x > b - 60 * DK && x <= b).length;
  let m = 0; const q = [b - 180 * DK, ...p, b]; for (let i = 1; i < q.length; i++) m = Math.max(m, q[i] - q[i - 1]);
  console.log(`ARA ${tr(b)} oncesi: son 1 saat ${son}, son 3 saat ${p.length}, en uzun ara ${Math.round(m / DK)} dk`); }
const a = Object.values((await admin.database().ref("denetim/akis").orderByChild("ts").startAt(S - 45 * DK).get()).val() || {}), c = {};
a.forEach(x => { const k = String(x.k || "?").slice(0, 20) + (x.ts > S - 20 * DK ? " son20" : " onceki25"); c[k] = (c[k] || 0) + 1; });
console.log("ARA site hareketi son 45 dk", JSON.stringify(c));
process.exit(0);
