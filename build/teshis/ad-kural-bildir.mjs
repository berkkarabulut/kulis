// Bir kerelik (Berk, 27 Aralık 2026 22:20): takma adı yeni kurala uymayan üyelere (4 ve üstü rakam ya da sadece rakam) ad değiştirme bildirimi.
// tanitim/_adkural20261227 kilidi yüzünden ikinci kez çalışırsa göndermez. Ad yazdırmaz, sadece sayı. Dokununca Profili düzenle açılır (go.ad, 59-bildirim-git.js).
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore(), FV = admin.firestore.FieldValue, ms = v => v && v.toMillis ? v.toMillis() : (typeof v === "number" ? v : 0);
const BASLIK = "Takma adınız hakkında", METIN = "Takma adınız kurallarımıza uymuyor. Adda en fazla 3 rakam olabilir, sadece rakamdan ad olmaz. Profilim > Düzenle'den değiştirmenizi rica ederiz.";
if (METIN.length > 180) throw new Error("metin uzun");
const us = (await db.collection("users").get()).docs, bans = new Map((await db.collection("bans").get()).docs.map(d => [d.id, d.data()]));
const banli = id => { const b = bans.get(id); return !!b && !(ms(b.until) && ms(b.until) <= Date.now()) };
const uymaz = n => /^[0-9._-]*[0-9][0-9._-]*$/.test(n) || /([0-9].*){4}/s.test(n);
const kime = us.filter(u => { const v = u.data(); return uymaz(String(v.n || "")) && !v.guest && !v.askida && !v.resmi && !banli(u.id) });
if (kime.length > 30) throw new Error("beklenenden çok kişi: " + kime.length);
try { await db.doc("tanitim/_adkural20261227").create({ ts: Date.now(), kisi: kime.length }) } catch (e) { console.log("ADBILDIR zaten gitmiş, gönderilmedi"); process.exit(0) }
const dRef = db.collection("duyurular").doc(); await dRef.set({ metin: METIN, kanal: "bildirim", by: "sistem", kisi: kime.length, hedef: "adkural", hedefN: `Adı kurala uymayanlar (${kime.length})`, ts: FV.serverTimestamp() });
let gitti = 0, hata = 0, tel = 0;
for (const u of kime) try { await db.collection(`users/${u.id}/notifs`).add({ type: "duyuru", bas: BASLIK, text: METIN, go: { ad: 1 }, did: dRef.id, ts: FV.serverTimestamp(), read: false }); gitti++; if (!(await db.collection(`users/${u.id}/push`).limit(1).get()).empty) tel++ } catch (e) { hata++ }
await dRef.update({ kisi: gitti });
console.log("ADBILDIR gitti", gitti, "| telefon bildirimi açık", tel, "| hata", hata);
await new Promise(r => setTimeout(r, 20000));
