// Akış takılması kimde, hangi cihazda (sadece okur; ad ve kimlik yazmaz)
import admin from "firebase-admin"; admin.initializeApp({ projectId: "kulis-1647d" }); const db = admin.firestore();
const [a, m] = await Promise.all(["admins", "mods"].map(x => db.doc("config/" + x).get())); const ekip = new Set([...(a.data()?.uids || []), ...(m.data()?.uids || [])]), no = new Map();
const s = await db.collection("errors").orderBy("ts", "desc").limit(40).get(); console.log("BEKCI toplam", s.size);
s.docs.forEach(d => { const v = d.data(), u = String(v.ua || ""); if (!no.has(v.uid)) no.set(v.uid, no.size + 1); console.log("BEKCI", v.ts.toDate().toISOString().slice(11, 19), "kişi" + no.get(v.uid), ekip.has(v.uid) ? "EKİP" : "üye", /iPhone|iPad/.test(u) ? "iOS" : /Android/.test(u) ? "Android" : "PC", /KulisApp|; wv\)/.test(u) || (/iPhone|iPad/.test(u) && !/Safari/.test(u)) ? "uygulama" : "tarayıcı", v.where, "|", String(v.msg).replace(/yazar=.*/, "").slice(0, 90)); });
