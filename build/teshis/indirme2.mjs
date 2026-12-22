// Uygulamayı kuran ve kullanan telefonları mağazaya göre ayırır (sadece okur; IP, kimlik yazdırılmaz)
import admin from "firebase-admin"; import { execFileSync } from "node:child_process";
admin.initializeApp({ projectId: "kulis-1647d" }); const db = admin.firestore();
const ham = execFileSync("gcloud", ["logging", "read", 'resource.type="cloud_run_revision" AND resource.labels.service_name="misafirolay" AND httpRequest.requestMethod="POST" AND timestamp>="2026-12-19T12:00:00Z"', "--project", "kulis-1647d", "--limit", "90000", "--format", "json(timestamp,httpRequest.userAgent,httpRequest.latency,httpRequest.remoteIp)"], { maxBuffer: 1 << 30 });
// GitHub test makineleri ve emülatörler: gerçek kullanıcı değil
const meta = await (await fetch("https://api.github.com/meta", { headers: { "User-Agent": "kulis" } })).json();
const v4 = i => i.split(".").reduce((a, b) => a * 256 + +b, 0); const agK = [...(meta.actions || []), ...(meta.actions_macos || [])].filter(c => !c.includes(":")).map(c => { const [i, m] = c.split("/"); return [Math.floor(v4(i) / 2 ** (32 - m)), 2 ** (32 - m)] }); const agM = new Map(); for (const [n, b] of agK) (agM.get(b) || agM.set(b, new Set()).get(b)).add(n);
const test = (ip, u) => /sdk_gphone|Emulator|generic/i.test(u) || (/^\d+\.\d+\.\d+\.\d+$/.test(ip || "") && [...agM].some(([b, k]) => k.has(Math.floor(v4(ip) / b))));
console.log("test ağı sayısı", agK.length);
const l = JSON.parse(ham).map(x => ({ t: Date.parse(x.timestamp), s: Math.ceil(parseFloat(x.httpRequest.latency) * 1000) || 500, k: test(x.httpRequest.remoteIp, x.httpRequest.userAgent || "") ? "test_makinesi" : /iPhone|iPad|iPod/.test(x.httpRequest.userAgent) ? "appstore" : /Android/.test(x.httpRequest.userAgent) ? "play" : "diger" }));
const oy = {}, kur = {}, act = {}, hepsi = new Set();
const gunler = ["2026-12-19", "2026-12-20", "2026-12-21", "2026-12-22", "2026-12-23"];
for (const g of gunler) for (const a of ["uygKurulum", "uygActi"]) { const s = await db.collection(`istatistik/${g}/tekil`).where(admin.firestore.FieldPath.documentId(), ">=", a + "_").where(admin.firestore.FieldPath.documentId(), "<", a + "`").get();
  for (const d of s.docs) { const cid = d.id.slice(a.length + 1), ts = d.data().ts; hepsi.add(cid); (a === "uygActi" ? act : kur)[g] ||= new Set(); (a === "uygActi" ? act : kur)[g].add(cid);
    const o = oy[cid] ||= { play: 0, appstore: 0, diger: 0, test_makinesi: 0 }; const c = l.filter(x => ts >= x.t - 40 && ts <= x.t + x.s + 40); const n = new Set(c.map(x => x.k)); if (n.size === 1) o[[...n][0]] += 3; else for (const x of n) o[x] += 1 } }
const kim = c => { const o = oy[c], e = Object.entries(o).sort((a, b) => b[1] - a[1]); return e[0][1] === 0 || e[0][1] === e[1][1] ? "belirsiz" : e[0][0] };
const bol = s => { const r = {}; for (const c of s || []) r[kim(c)] = (r[kim(c)] || 0) + 1; return JSON.stringify(r) };
console.log("kayıt", l.length); for (const g of gunler) if (act[g]) console.log("GUN", g, "yeni kurulum", bol(kur[g]), "| açan", bol(act[g]));
const K = new Set(Object.values(kur).flatMap(x => [...x])); console.log("TOPLAM yeni kurulum", K.size, bol(K)); console.log("TOPLAM uygulamayı en az bir kez açan telefon", hepsi.size, bol(hepsi)); const bugunIos = [...(act["2026-12-22"] || []), ...(act["2026-12-23"] || [])].filter(c => kim(c) === "appstore"); const onay = Date.parse("2026-12-22T00:00:00+03:00");
const ilk = {}; for (const g of gunler) for (const c of act[g] || []) ilk[c] ||= g; console.log("APPSTORE ilk açılış günleri", JSON.stringify([...hepsi].filter(c => kim(c) === "appstore").reduce((r, c) => (r[ilk[c]] = (r[ilk[c]] || 0) + 1, r), {})));
console.log("SAAT", new Date(Date.now() + 3 * 36e5).toISOString().slice(0, 16));
