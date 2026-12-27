// Bir kerelik (Berk, 27 Aralık 2026 23:23 "ok"): itiraf yazmış ama yayında itirafı kalmamış üyelere uyarı bildirimi. Dokununca itiraf yazma ekranı açılır (go.confess).
// tanitim/_itirafsiz20261227 kilidi yüzünden ikinci kez çalışırsa göndermez. Kimlik yazdırmaz, sadece sayı.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore(), FV = admin.firestore.FieldValue, ms = v => v && v.toMillis ? v.toMillis() : (typeof v === "number" ? v : 0);
const BASLIK = "Yayında itirafınız kalmadı", METIN = "Paylaştığınız itirafın silindiğini gördük. Kısa sürede yeni bir itiraf yazmazsanız Mesajlar ekranınız kapanacak. Sohbetleriniz silinmez, itiraf yazınca geri açılır.";
if (METIN.length > 180) throw new Error("metin uzun");
const [us, ps, ao, dn, bs, ...ek] = await Promise.all([db.collection("users").get(), db.collection("posts").select("uid").get(), db.collection("anonOwners").get(), db.collection("denetim").where("k", "==", "itirafSilK").select("by").get(), db.collection("bans").get(), ...["admins", "mods", "moderators"].map(k => db.doc("config/" + k).get())]);
const ekip = new Set(ek.flatMap(d => d.exists ? d.data().uids || [] : [])), pid = new Set(ps.docs.map(d => d.id)), var_ = new Set(ps.docs.map(d => d.data().uid)), yazmis = new Set([...ao.docs.map(d => d.data().uid), ...dn.docs.map(d => d.data().by)]);
ao.docs.forEach(d => { if (pid.has(d.id)) var_.add(d.data().uid) });
const bans = new Map(bs.docs.map(d => [d.id, d.data()])), banli = id => { const b = bans.get(id); return !!b && !(ms(b.until) && ms(b.until) <= Date.now()) };
const aday = us.docs.filter(u => { const v = u.data(); return !v.guest && !v.askida && !v.resmi && !banli(u.id) && !ekip.has(u.id) && !var_.has(u.id) }).map(u => u.id);
(await db.getAll(...aday.map(u => db.doc(`users/${u}/meta/rl`)))).forEach((d, i) => { if (d.exists && ms(d.data().postAt)) yazmis.add(aday[i]) });
const kime = aday.filter(u => yazmis.has(u));
if (!kime.length || kime.length > 45) throw new Error("beklenmeyen sayı: " + kime.length);
try { await db.doc("tanitim/_itirafsiz20261227").create({ ts: Date.now(), kisi: kime.length }) } catch (e) { console.log("SAYI zaten gitmiş, gönderilmedi"); process.exit(0) }
const dRef = db.collection("duyurular").doc(); await dRef.set({ metin: METIN, kanal: "bildirim", by: "sistem", kisi: kime.length, hedef: "itirafsiz", hedefN: `Yayında itirafı kalmayanlar (${kime.length})`, ts: FV.serverTimestamp() });
let gitti = 0, hata = 0, tel = 0;
for (const u of kime) try { await db.collection(`users/${u}/notifs`).add({ type: "duyuru", bas: BASLIK, text: METIN, go: { confess: 1 }, did: dRef.id, ts: FV.serverTimestamp(), read: false }); gitti++; if (!(await db.collection(`users/${u}/push`).limit(1).get()).empty) tel++ } catch (e) { hata++ }
await dRef.update({ kisi: gitti });
console.log("SAYI gitti", gitti, "| telefon bildirimi açık", tel, "| hata", hata);
await new Promise(r => setTimeout(r, 15000));
