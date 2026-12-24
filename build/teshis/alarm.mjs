// Site alarmı çalışıyor mu (sadece okur; kimin olduğu yazmaz)
import admin from "firebase-admin"; import { execSync } from "node:child_process";
admin.initializeApp({ projectId: "kulis-1647d" }); const db = admin.firestore();
const s = await db.collection("alarm").get(); console.log("ALARM kayıt:", s.size);
s.docs.forEach(d => { const v = d.data(); console.log("ALARM", d.id, "kişi:", Object.keys(v.kisi || {}).length, "son:", v.son ? new Date(v.son).toISOString() : "-", "kapalı:", v.kapali || "-", v.hata || ""); });
const e = await db.collection("errors").orderBy("ts", "desc").limit(30).get(); e.docs.forEach(d => { const v = d.data(); console.log("ALARM hata", v.ts.toDate().toISOString(), v.v || "", v.where, "|", String(v.msg).replace(/yazar=.*/, "").slice(0, 140)); });
for (const f of ["mektupac", "alarmhata"]) { try { console.log("ALARM log " + f + "\n" + execSync(`gcloud logging read 'resource.type="cloud_run_revision" AND resource.labels.service_name="${f}" AND timestamp>="${new Date(Date.now() - 36e5).toISOString()}"' --project kulis-1647d --limit 20 --format='value(timestamp,severity,jsonPayload.message,jsonPayload.err,httpRequest.status,httpRequest.latency)'`).toString().split("\n").map(x => "ALARM   " + x).join("\n")); } catch (x) { console.log("ALARM log okunamadı", f); } }
