// Bir kerelik (Berk, 27 Aralık 2026 23:31 "kilidi direkt canlıya al"): kilit gelmeden önce itirafını silmiş, yayında itirafı kalmamış üyeleri kilide alır.
// Sonrasını functions/itiraf-durum.js yürütür. Yeniden çalıştırmak zararsız: herkesi baştan sayar, itirafı olanın kilidini kaldırır. Kimlik yazdırmaz.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore(), FV = admin.firestore.FieldValue, ms = v => v && v.toMillis ? v.toMillis() : (typeof v === "number" ? v : 0), LISTE = db.doc("itirafDurum/_liste");
const [us, ps, ao, dn, bs, dur, ...ek] = await Promise.all([db.collection("users").get(), db.collection("posts").select("uid").get(), db.collection("anonOwners").get(), db.collection("denetim").where("k", "==", "itirafSilK").select("by").get(), db.collection("bans").get(), db.collection("itirafDurum").select().get(), ...["admins", "mods", "moderators"].map(k => db.doc("config/" + k).get())]);
const ekip = new Set(ek.flatMap(d => d.exists ? d.data().uids || [] : [])), pid = new Set(ps.docs.map(d => d.id)), var_ = new Set(ps.docs.map(d => d.data().uid)), yazmis = new Set([...ao.docs.map(d => d.data().uid), ...dn.docs.map(d => d.data().by)]);
ao.docs.forEach(d => { if (pid.has(d.id)) var_.add(d.data().uid) });
const aday = us.docs.filter(u => { const v = u.data(); return !v.guest && !v.askida && !v.resmi && !ekip.has(u.id) && !var_.has(u.id) }).map(u => u.id);
if (aday.length) (await db.getAll(...aday.map(u => db.doc(`users/${u}/meta/rl`)))).forEach((d, i) => { if (d.exists && ms(d.data().postAt)) yazmis.add(aday[i]) });
const kime = aday.filter(u => yazmis.has(u)), onceki = dur.docs.map(d => d.id).filter(x => x !== "_liste");
if (kime.length > 60) throw new Error("beklenenden çok kişi: " + kime.length);
if (!(await LISTE.get()).exists) await LISTE.create({ l: {} }); // DİKKAT: set({ l: {} }, { merge: true }) dolu listeyi siler (28 Aralık 2026'da öyle oldu)
let kilit = 0, acil = 0;
// her kişi işlem içinde yeniden sayılır: bu sırada itiraf yazan kilitlenmez
for (const u of new Set([...kime, ...onceki])) await db.runTransaction(async tx => {
  const r = db.doc(`itirafDurum/${u}`), [us1, adli, an, simdi] = await Promise.all([tx.get(db.doc(`users/${u}`)), tx.get(db.collection("posts").where("uid", "==", u).limit(1)), tx.get(db.collection("anonOwners").where("uid", "==", u).select()), tx.get(r)]);
  let v = !adli.empty; for (let i = 0; i < an.docs.length && !v; i += 100) v = (await tx.getAll(...an.docs.slice(i, i + 100).map(d => db.doc("posts/" + d.id)))).some(d => d.exists);
  const olsun = us1.exists && !us1.get("askida") && !ekip.has(u) && !v;
  if (olsun) { if (!simdi.exists) tx.set(r, { ts: FV.serverTimestamp() }); tx.set(LISTE, { l: { [u]: true } }, { merge: true }); return simdi.exists ? 0 : 1; }
  if (!olsun && simdi.exists) { tx.delete(r); tx.set(LISTE, { l: { [u]: FV.delete() } }, { merge: true }); return 2; } return 0;
}).then(s => { if (s === 1) kilit++; if (s === 2) acil++ });
const son = Object.keys((await LISTE.get()).get("l") || {}), belge = (await db.collection("itirafDurum").select().get()).docs.map(d => d.id).filter(x => x !== "_liste");
if (son.length !== belge.length) { console.log("SAYI LİSTE İLE BELGELER TUTMUYOR", son.length, belge.length); process.exitCode = 1; }
console.log(`SAYI yeni kilitlenen ${kilit} | kilidi kalkan ${acil} | listede toplam ${son.length} | belge ${belge.length} | itirafı olduğu hâlde kilitli ${son.filter(u => var_.has(u)).length} | ekipten kilitli ${son.filter(u => ekip.has(u)).length}`);
