// Bir kerelik (Berk, 27 Aralık 2026 23:28 "ok"): yayında itirafı olmayan ve 1'den fazla mesaj atmış üyelere uyarı bildirimi. Dokununca itiraf yazma ekranı açılır.
// tanitim/_itirafsiz20261227 kilidi yüzünden ikinci kez çalışırsa göndermez. Kimlik yazdırmaz, mesajın içeriğini okumaz.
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
const FV = admin.firestore.FieldValue, kime = aday.filter(u => n[u] > 1), T = {
  silen: ["Yayında itirafınız kalmadı", "Paylaştığınız itirafın silindiğini gördük. Kısa sürede yeni bir itiraf yazmazsanız Mesajlar ekranınız kapanacak. Sohbetleriniz silinmez, itiraf yazınca geri açılır."],
  yok: ["Henüz itirafınız yok", "Kulis'te mesajlaşmak için yayında bir itirafınız olmalı. Kısa sürede yazmazsanız Mesajlar ekranınız kapanacak. Sohbetleriniz silinmez, itiraf yazınca geri açılır."] };
for (const [, m] of Object.values(T)) if (m.length > 180) throw new Error("metin uzun " + m.length);
if (!kime.length || kime.length > 10) throw new Error("beklenmeyen sayı: " + kime.length);
try { await db.doc("tanitim/_itirafsiz20261227").create({ ts: Date.now(), kisi: kime.length }) } catch (e) { console.log("SAYI zaten gitmiş, gönderilmedi"); process.exit(0) }
for (const [k, [bas, metin]] of Object.entries(T)) {
  const l = kime.filter(u => yazmis.has(u) === (k === "silen")); if (!l.length) continue;
  const dRef = db.collection("duyurular").doc(); await dRef.set({ metin, kanal: "bildirim", by: "sistem", kisi: l.length, hedef: "itirafsiz", hedefN: `${k === "silen" ? "İtirafını silip mesajlaşanlar" : "İtiraf yazmadan mesajlaşanlar"} (${l.length})`, ts: FV.serverTimestamp() });
  let gitti = 0, hata = 0, tel = 0;
  for (const u of l) try { await db.collection(`users/${u}/notifs`).add({ type: "duyuru", bas, text: metin, go: { confess: 1 }, did: dRef.id, ts: FV.serverTimestamp(), read: false }); gitti++; if (!(await db.collection(`users/${u}/push`).limit(1).get()).empty) tel++ } catch (e) { hata++ }
  await dRef.update({ kisi: gitti });
  console.log(`SAYI ${k}: gitti ${gitti} | telefon bildirimi açık ${tel} | hata ${hata}`);
}
