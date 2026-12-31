// Bir kerelik (Berk, 27 Aralık 2026 23:31 "kilidi direkt canlıya al"): kilit gelmeden önce itirafını silmiş, yayında itirafı kalmamış üyeleri kilide alır.
// 31 Aralık 2026: hiç yazmamış (ya da hesabını silip dönmüş, o günden beri yazmamış) üyeler de hic:true ile _liste.y'ye alınır; ilk çalıştırma bu kısmı açar.
// Sonrasını functions/itiraf-durum.js yürütür. Yeniden çalıştırmak zararsız: herkesi baştan sayar, itirafı olanın kilidini kaldırır. Kimlik yazdırmaz.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore(), FV = admin.firestore.FieldValue, ms = v => v && v.toMillis ? v.toMillis() : (typeof v === "number" ? v : 0), LISTE = db.doc("itirafDurum/_liste");
const [us, ps, ao, dn, bs, dur, ...ek] = await Promise.all([db.collection("users").get(), db.collection("posts").select("uid").get(), db.collection("anonOwners").get(), db.collection("denetim").where("k", "==", "itirafSilK").select("by", "ts").get(), db.collection("bans").get(), db.collection("itirafDurum").select().get(), ...["admins", "mods", "moderators"].map(k => db.doc("config/" + k).get())]);
const ekip = new Set(ek.flatMap(d => d.exists ? d.data().uids || [] : [])), pid = new Set(ps.docs.map(d => d.id)), var_ = new Set(ps.docs.map(d => d.data().uid)), yazmis = new Set([...ao.docs.map(d => d.data().uid), ...dn.docs.map(d => d.data().by)]);
ao.docs.forEach(d => { if (pid.has(d.id)) var_.add(d.data().uid) });
const aday = us.docs.filter(u => { const v = u.data(); return !v.guest && !v.resmi && !ekip.has(u.id) && !var_.has(u.id) }).map(u => u.id);
if (aday.length) (await db.getAll(...aday.map(u => db.doc(`users/${u}/meta/rl`)))).forEach((d, i) => { if (d.exists && ms(d.data().postAt)) yazmis.add(aday[i]) });
const acilis = new Map(us.docs.map(u => [u.id, ms(u.get("createdAt"))])), son1 = new Map(); // hesabını silip dönen: eski izi yeni üyeliğinden önce
aday.forEach(u => son1.set(u, 0)); if (aday.length) (await db.getAll(...aday.map(u => db.doc(`users/${u}/meta/rl`)))).forEach((d, i) => son1.set(aday[i], d.exists ? ms(d.get("postAt")) : 0));
const donmus = u => yazmis.has(u) && son1.get(u) > 0 && acilis.get(u) > son1.get(u) && !dn.docs.some(d => d.data().by === u && ms(d.data().ts) > acilis.get(u));
const kime = aday.filter(u => yazmis.has(u) && !donmus(u)), hicler = aday.filter(u => !yazmis.has(u) || donmus(u)), onceki = dur.docs.map(d => d.id).filter(x => x !== "_liste");
if (kime.length > 60) throw new Error("beklenenden çok kişi: " + kime.length);
if (!(await LISTE.get()).exists) await LISTE.create({ l: {} }); // DİKKAT: set({ l: {} }, { merge: true }) dolu listeyi siler (28 Aralık 2026'da öyle oldu)
if (!(await LISTE.get()).get("y")) await LISTE.update({ y: {} });
let kilit = 0, acil = 0, hic = 0;
// her kişi işlem içinde yeniden sayılır: bu sırada itiraf yazan kilitlenmez
for (const u of new Set([...kime, ...hicler, ...onceki])) await db.runTransaction(async tx => {
  const r = db.doc(`itirafDurum/${u}`), [us1, adli, an, simdi] = await Promise.all([tx.get(db.doc(`users/${u}`)), tx.get(db.collection("posts").where("uid", "==", u).limit(1)), tx.get(db.collection("anonOwners").where("uid", "==", u).select()), tx.get(r)]);
  let v = !adli.empty; for (let i = 0; i < an.docs.length && !v; i += 100) v = (await tx.getAll(...an.docs.slice(i, i + 100).map(d => db.doc("posts/" + d.id)))).some(d => d.exists);
  const olsun = us1.exists && !ekip.has(u) && !v; // askıdaki de kilitli kalır: dönünce itirafsız yazamasın (itirafı geri gelirse sunucu açar)
  if (olsun && (simdi.exists ? simdi.get("hic") : hicler.includes(u))) { if (!simdi.exists) tx.set(r, { ts: FV.serverTimestamp(), hic: true }); tx.set(LISTE, { y: { [u]: true } }, { merge: true }); return simdi.exists ? 0 : 3; }
  if (olsun) { if (!simdi.exists) tx.set(r, { ts: FV.serverTimestamp() }); tx.set(LISTE, { l: { [u]: true } }, { merge: true }); return simdi.exists ? 0 : 1; }
  if (!olsun && simdi.exists) { tx.delete(r); tx.set(LISTE, { l: { [u]: FV.delete() }, y: { [u]: FV.delete() } }, { merge: true }); return 2; } return 0;
}).then(s => { if (s === 1) kilit++; if (s === 2) acil++; if (s === 3) hic++ });
const sl = await LISTE.get(), yl = Object.keys(sl.get("y") || {}), son = [...Object.keys(sl.get("l") || {}), ...yl], belge = (await db.collection("itirafDurum").select().get()).docs.map(d => d.id).filter(x => x !== "_liste");
if (son.length !== belge.length) { console.log("SAYI LİSTE İLE BELGELER TUTMUYOR", son.length, belge.length); process.exitCode = 1; }
console.log(`SAYI yeni kilitlenen ${kilit} | hiç yazmamış olarak yeni kilitlenen ${hic}, toplam ${yl.length} | kilidi kalkan ${acil} | listede toplam ${son.length} | belge ${belge.length} | itirafı olduğu hâlde kilitli ${son.filter(u => var_.has(u)).length} | askıda kilitli ${us.docs.filter(u => u.get("askida") && son.includes(u.id)).length} | ekipten kilitli ${son.filter(u => ekip.has(u)).length}`);
