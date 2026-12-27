// İtiraf yazıp silen üyeler (27 Aralık 2026): kaç kişi, kaçı mesajlaşıyor. Salt okunur, sadece sayı yazdırır.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore(), ms = v => v && v.toMillis ? v.toMillis() : 0, HF = Date.now() - 7 * 864e5;
const [us, ps, ao, ch, dn, ...ek] = await Promise.all([db.collection("users").get(), db.collection("posts").select("uid").get(), db.collection("anonOwners").get(), db.collection("chats").select("members", "lastBy", "lastAt", "status", "reqBy").get(),
  db.collection("denetim").where("k", "==", "itirafSilK").select("by").get(), ...["admins", "mods", "moderators"].map(k => db.doc("config/" + k).get())]);
const ekip = new Set(ek.flatMap(d => d.exists ? d.data().uids || [] : [])), pid = new Set(ps.docs.map(d => d.id)), var_ = new Set(ps.docs.map(d => d.data().uid));
ao.docs.forEach(d => { if (pid.has(d.id)) var_.add(d.data().uid); });
const yazmis = new Set([...ao.docs.map(d => d.data().uid), ...dn.docs.map(d => d.data().by)]);
const uye = us.docs.filter(d => !d.data().guest && !ekip.has(d.id)).map(d => d.id);
const rl = uye.length ? await db.getAll(...uye.map(u => db.doc(`users/${u}/meta/rl`))) : [];
rl.forEach((d, i) => { if (d.exists && ms(d.data().postAt)) yazmis.add(uye[i]); });
const yazan7 = new Set(), acik = {}, bas = new Set();
ch.docs.forEach(d => { const c = d.data(); if (c.lastBy && ms(c.lastAt) > HF) yazan7.add(c.lastBy); if (c.status === "open") (c.members || []).forEach(u => acik[u] = (acik[u] || 0) + 1); if (c.reqBy) bas.add(c.reqBy); });
const say = (ad, l) => console.log(`SAYI ${ad}: ${l.length} | açık sohbeti olan ${l.filter(u => acik[u]).length} | sohbet başlatmış ${l.filter(u => bas.has(u)).length} | son 7 günde mesajı sohbette son mesaj olan ${l.filter(u => yazan7.has(u)).length} | toplam açık sohbet ${l.reduce((a, u) => a + (acik[u] || 0), 0)}`);
say("bütün üyeler", uye);
say("yayında itirafı olan", uye.filter(u => var_.has(u)));
say("yazmış ama hepsi silinmiş", uye.filter(u => !var_.has(u) && yazmis.has(u)));
say("hiç yazmamış", uye.filter(u => !var_.has(u) && !yazmis.has(u)));
