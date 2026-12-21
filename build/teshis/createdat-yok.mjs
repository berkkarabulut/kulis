// createdAt alanı olmayan üye belgeleri: sadece alan adları ve misafir/ekip durumu (kişisel bilgi yok)
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore();
const ekip = new Set([...(((await db.doc("config/admins").get()).data() || {}).uids || []), ...(((await db.doc("config/mods").get()).data() || {}).uids || [])]);
const us = await db.collection("users").get();
const yok = us.docs.filter(d => !d.get("createdAt"));
const misafir = us.docs.filter(d => d.get("guest")).length;
console.log("CYOK " + JSON.stringify({ toplamBelge: us.size, misafir, yok: yok.map(d => ({ alanlar: Object.keys(d.data()).sort(), guest: !!d.get("guest"), ekip: ekip.has(d.id), ls: !!d.get("lastSeen"), priv: null })) }));
