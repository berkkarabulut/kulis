// Yayından sonra canlıyı izle (sadece okur, sadece sayı ve hata metni; kişi bilgisi yazdırmaz). SAAT: kaç saat geriye bakılacağı
import admin from "firebase-admin"; import { execSync } from "node:child_process";
admin.initializeApp({ projectId: "kulis-1647d" }); const db = admin.firestore(), T = admin.firestore.Timestamp;
const bas = T.fromMillis(Date.now() - 150 * 60e3), say = async (k, a) => (await db.collection(k).where(a, ">=", bas).count().get()).data().count;
console.log("IZLE son 2,5 saat | yeni üye:", await say("users", "createdAt"), "| giren üye:", await say("users", "lastSeen"), "| itiraf:", await say("posts", "ts"), "| arama:", await say("calls", "ts"));
const g = {}; (await db.collection("errors").where("ts", ">=", bas).get()).docs.forEach(d => { const m = String(d.get("msg") || "").replace(/\s*yazar=.*/s, "").replace(/[A-Za-z0-9]{20,}/g, "<id>").slice(0, 110); g[m] = (g[m] || 0) + 1; });
console.log("IZLE sitedeki hatalar:", JSON.stringify(g));
const l = JSON.parse(execSync(`gcloud logging read 'resource.type="cloud_run_revision" AND severity>=ERROR AND timestamp>="${bas.toDate().toISOString()}"' --project kulis-1647d --limit 200 --format=json`, { maxBuffer: 5e7 }).toString() || "[]"), f = {};
l.forEach(x => { const k = x.resource.labels.service_name + " " + (x.httpRequest ? x.httpRequest.status : "") + " " + String((x.jsonPayload && x.jsonPayload.message) || x.textPayload || "").replace(/[A-Za-z0-9]{20,}/g, "<id>").slice(0, 120); f[k] = (f[k] || 0) + 1; });
console.log("IZLE sunucu hataları:", JSON.stringify(f));
