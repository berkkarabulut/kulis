// Silinen sohbet arşivi canlı sunucuda çalışıyor mu: hesabı olmayan iki uydurma kimlikle sohbet açılıp silinir. Gerçek üyeye dokunmaz.
// Hesap olmadığı için sunucu önce taşır, sonra kopyayı yok eder; geride hiçbir şey kalmaz.
import admin from "firebase-admin"; import { execSync } from "node:child_process";
admin.initializeApp({ projectId: "kulis-1647d" }); const db = admin.firestore(), T = admin.firestore.Timestamp;
const kova = admin.storage().bucket("kulis-1647d.firebasestorage.app"), A = "denemeArsiv00000000000000001", B = "denemeArsiv00000000000000002", c = A + "_" + B, yol = `m/${A}/deneme.jpg`, bas = new Date(Date.now() - 5000).toISOString();
let dosya = false; try { await kova.file(yol).save(Buffer.from("deneme"), { contentType: "image/jpeg", resumable: false }); dosya = true; } catch (e) { console.log("ARSIV dosya yüklenemedi:", e.code); }
await db.doc("chats/" + c).set({ members: [A, B], status: "open", reqBy: A, n: 2, lastAt: T.now() });
await db.doc(`chats/${c}/messages/x1`).set({ uid: A, t: "deneme", kind: "call", ts: T.fromMillis(Date.now() - 3000) });
await db.doc(`chats/${c}/messages/x2`).set({ uid: A, t: "", kind: "call", ts: T.fromMillis(Date.now() - 2000), ...(dosya ? { img: "https://firebasestorage.googleapis.com/v0/b/x/o/" + encodeURIComponent(yol) + "?alt=media" } : {}) });
await new Promise(r => setTimeout(r, 3000)); let gordu = 0, imgYol = null; await db.doc("chats/" + c).delete();
for (let i = 0; i < 300; i++) { const s = await db.collection("sohbetArsiv").where("cid", "==", c).get(); if (!s.empty) { const m = await s.docs[0].ref.collection("m").get(); gordu = Math.max(gordu, m.size); m.forEach(d => { if (d.get("imgYol")) imgYol = "taşındı"; }); } else if (gordu) break; await new Promise(r => setTimeout(r, 200)); }
await new Promise(r => setTimeout(r, 15000));
console.log("ARSIV taşınan mesaj:", gordu, "| fotoğraf:", dosya ? imgYol : "denenmedi", "| eski yerde kalan:", (await db.collection(`chats/${c}/messages`).get()).size, "| arşivde kalan:", (await db.collection("sohbetArsiv").where("cid", "==", c).get()).size);
try { console.log("ARSIV eski dosya duruyor mu:", (await kova.file(yol).exists())[0], "| arşiv dosyası kaldı mı:", (await kova.getFiles({ prefix: "arsiv/" + c }))[0].length); } catch (e) { console.log("ARSIV dosya bakılamadı", e.code); }
await kova.file(yol).delete({ ignoreNotFound: true }).catch(() => {});
console.log("ARSIV günlük:", execSync(`gcloud logging read 'resource.type="cloud_run_revision" AND resource.labels.service_name="sohbettemizle" AND timestamp>="${bas}"' --project kulis-1647d --limit 30 --format='value(severity,jsonPayload.message,jsonPayload.err,jsonPayload.mesaj,jsonPayload.hesapYok,textPayload)'`).toString().replace(/[A-Za-z0-9]{20,}/g, "<id>").replace(/\n/g, " / ").slice(0, 900));
