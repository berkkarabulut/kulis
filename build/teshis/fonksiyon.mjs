// Salt okunur: sunucudaki fonksiyonların hangisi ayakta değil, trafiği hangi sürüm karşılıyor. Kişisel bilgi yok.
import { execFileSync } from "node:child_process";
const g = a => JSON.parse(execFileSync("gcloud", [...a, "--project", "kulis-1647d", "--format=json"], { encoding: "utf8", maxBuffer: 1e8 }));
const f = g(["functions", "list", "--v2"]), r = g(["run", "services", "list", "--region", "europe-west1"]);
const say = {}; f.forEach(x => say[x.state] = (say[x.state] || 0) + 1); console.log("FN durum", JSON.stringify(say));
f.filter(x => x.state !== "ACTIVE").forEach(x => console.log("FN ayakta değil:", x.name.split("/").pop(), x.state, (x.stateMessages || []).map(m => m.message).join(" ").slice(0, 160)));
let iyi = 0; r.forEach(s => { const c = (s.status.conditions || []).find(k => k.type === "Ready") || {}, son = s.status.latestCreatedRevisionName, hazir = s.status.latestReadyRevisionName; if (c.status === "True" && son === hazir) iyi++; else console.log("RUN", s.metadata.name, "| hazır:", c.status, "| son yüklenen", son, "| çalışan", hazir, "|", String(c.message || "").slice(0, 90)); });
console.log("RUN sorunsuz", iyi, "/", r.length);
for (const n of ["yilbasikutlama", "kulissaati", "dogumgunu", "dogumgorsel", "bildirimtelefona", "mailgunluk"]) { const s = r.find(x => x.metadata.name === n); console.log("AKSAM", n, s ? (s.status.conditions.find(k => k.type === "Ready") || {}).status + " " + s.status.latestReadyRevisionName + " trafik " + (s.status.traffic || []).map(t => t.revisionName + ":" + t.percent).join() : "YOK"); }
