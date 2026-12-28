// Salt okunur: kaç yönetici, kaç moderatör var. Ad ve kimlik yazdırmaz.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" }); const db = admin.firestore();
const [a, m, d] = await Promise.all(["admins", "mods", "moderators"].map(async x => { const s = await db.doc("config/" + x).get(); return (s.exists && s.get("uids")) || []; }));
console.log("SAYI yönetici", new Set([...a, ...m]).size, "(sahip", a.length + ", yönetici", m.length + ") moderatör", d.length);
