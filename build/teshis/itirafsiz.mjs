// Yayında itirafı olmayan üyelerden kaçı 1'den fazla mesaj atmış (27 Aralık 2026). Salt okunur, sadece sayı yazdırır, mesajın içeriğini okumaz.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore(), ms = v => v && v.toMillis ? v.toMillis() : (typeof v === "number" ? v : 0);
const [us, ps, ao, ch, dn, bs, ...ek] = await Promise.all([db.collection("users").get(), db.collection("posts").select("uid").get(), db.collection("anonOwners").get(), db.collection("chats").select("members", "status").get(), db.collection("denetim").where("k", "==", "itirafSilK").select("by").get(), db.collection("bans").get(), ...["admins", "mods", "moderators"].map(k => db.doc("config/" + k).get())]);
const ekip = new Set(ek.flatMap(d => d.exists ? d.data().uids || [] : [])), pid = new Set(ps.docs.map(d => d.id)), var_ = new Set(ps.docs.map(d => d.data().uid)), yazmis = new Set([...ao.docs.map(d => d.data().uid), ...dn.docs.map(d => d.data().by)]);
ao.docs.forEach(d => { if (pid.has(d.id)) var_.add(d.data().uid) });
const bans = new Map(bs.docs.map(d => [d.id, d.data()])), banli = id => { const b = bans.get(id); return !!b && !(ms(b.until) && ms(b.until) <= Date.now()) };
const aday = us.docs.filter(u => { const v = u.data(); return !v.guest && !v.askida && !v.resmi && !banli(u.id) && !ekip.has(u.id) && !var_.has(u.id) }).map(u => u.id), A = new Set(aday);
(await db.getAll(...aday.map(u => db.doc(`users/${u}/meta/rl`)))).forEach((d, i) => { if (d.exists && ms(d.data().postAt)) yazmis.add(aday[i]) });
const n = {};
for (const c of ch.docs) for (const u of c.data().members || []) if (A.has(u)) n[u] = (n[u] || 0) + (await c.ref.collection("messages").where("uid", "==", u).count().get()).data().count;
const say = (ad, l) => console.log(`SAYI ${ad}: ${l.length} | hiç mesaj atmamış ${l.filter(u => !n[u]).length} | 1 mesaj ${l.filter(u => n[u] === 1).length} | 1'den fazla ${l.filter(u => n[u] > 1).length}`);
say("yazıp silmiş", aday.filter(u => yazmis.has(u))); say("hiç yazmamış", aday.filter(u => !yazmis.has(u)));
