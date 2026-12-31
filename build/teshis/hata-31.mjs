// Salt okunur: 31 Aralık'taki anonim itiraf reddi (sunucuya ulaştı mı) ve js hatasının dosyası. Üye bilgisi yazmaz.
import { execFileSync } from "node:child_process";
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore();
const gun = new Date(Date.now() - 20 * 36e5).toISOString();
const l = JSON.parse(execFileSync("gcloud", ["logging", "read", `resource.type="cloud_run_revision" AND resource.labels.service_name="anonimitiraf" AND timestamp>="${gun}"`, "--project", "kulis-1647d", "--limit", "400", "--format=json"], { encoding: "utf8", maxBuffer: 1e8 }));
const gizle = s => String(s || "").replace(/[A-Za-z0-9_-]{18,}/g, "<kimlik>").replace(/\s+/g, " ");
for (const x of l.reverse()) { const h = x.httpRequest; if (h && h.requestMethod === "OPTIONS") continue;
  const m = h ? `${h.requestMethod} ${h.status} ${h.latency}` : gizle((x.jsonPayload && (x.jsonPayload.message || "")) || x.textPayload).slice(0, 260);
  if (/appcheck/.test(m)) continue; console.log("H31", x.timestamp.slice(5, 19), x.severity, x.resource.labels.revision_name, m); }
const s = await db.collection("errors").orderBy("ts", "desc").limit(20).get();
for (const d of s.docs) { const v = d.data(); if (v.where !== "js") continue; const f = (String(v.msg).match(/@ (\S*):(\d+)/) || []);
  console.log("H31 js", v.ts.toDate().toISOString(), "dosya", /^(app|gec-|sw|kulis)/.test(f[1] || "") ? f[1] : `yabancı, ${(f[1] || "").length} harf, ${(f[1] || "").replace(/[a-z]/g, "a").replace(/[A-Z]/g, "A").replace(/\d/g, "0").slice(0, 40)}`, "satır", f[2], "|", gizle(v.ua).slice(0, 220), "| alanlar", Object.keys(v).join()); }
process.exit(0);
