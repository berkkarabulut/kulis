// Güvenlik denetimi için durum okuma (kişisel bilgi yazdırmaz, hiçbir şeyi değiştirmez)
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore();
const inc = await db.doc("incelemeGiris/ayar").get();
if (inc.exists) { const v = inc.data(); console.log("INCELEME acik:", v.acik, "| bitis:", v.bitis ? new Date(v.bitis).toISOString() : "-", "| girisSay:", v.girisSay || 0, "| yanlis:", v.yanlis || 0); } else console.log("INCELEME yok");
const ack = await db.doc("config/appcheck").get(); console.log("APPCHECK zorla:", ack.exists ? ack.data().zorla : "belge yok");
const adm = await db.doc("config/admins").get(), mods = await db.doc("config/mods").get(), mo = await db.doc("config/moderators").get();
console.log("ROLLER sahip:", (adm.data()?.uids || []).length, "| yönetici:", (mods.data()?.uids || []).length, "| moderatör:", (mo.data()?.uids || []).length);
const ek = await db.collection("epostaKod").get(); let eski = 0; ek.docs.forEach(d => { const t = d.get("ts"); if (t && Date.now() - t.toMillis() > 7 * 864e5) eski++; });
console.log("EPOSTAKOD toplam:", ek.size, "| 7 günden eski:", eski);
const er = await db.collection("errors").count().get(); console.log("ERRORS kayıt:", er.data().count);
const au = []; let s; do { const r = await admin.auth().listUsers(1000, s); s = r.pageToken; au.push(...r.users); } while (s);
console.log("AUTH toplam:", au.length, "| e-postası doğrulanmamış:", au.filter(u => !u.emailVerified).length, "| anonim/e-postasız:", au.filter(u => !u.email).length, "| devre dışı:", au.filter(u => u.disabled).length);
