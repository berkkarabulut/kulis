// Salt okunur: giren üye sitede ne kadar kalıyor (son 7 gün). Sadece sayı yazar. Mesajın sadece yazanı ve saati okunur, içeriği okunmaz.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d", databaseURL: "https://kulis-1647d-default-rtdb.europe-west1.firebasedatabase.app" });
const db = admin.firestore(), G = 864e5, D = 6e4, S0 = Date.now(), ms = v => v && v.toMillis ? v.toMillis() : +v || 0, gun = t => new Date(t + 3 * 36e5).toISOString().slice(5, 10), BAS = Math.floor((S0 + 3 * 36e5) / G) * G - 3 * 36e5 - 7 * G;
const ekip = new Set(["kulismoderator"]); for (const b of ["admins", "mods"]) ((await db.doc("config/" + b).get()).get("uids") || []).forEach(u => ekip.add(u));
const us = (await db.collection("users").select("createdAt", "lastSeen", "guest", "resmi").get()).docs.filter(d => !d.get("guest") && !d.get("resmi") && !ekip.has(d.id)), M = new Map(us.map(d => [d.id, { kay: ms(d.get("createdAt")), ak: [], tam: [], son: 0 }]));
const gz = (await admin.database().ref("gizliSon").get()).val() || {}, ekle = (u, t, k) => { const m = M.get(u); if (!m || !(t >= BAS && t <= S0)) return 0; (k ? m.ak : m.tam).push(t); return 1; }, say = {};
const top = (ad, n) => { say[ad] = (say[ad] || 0) + n; };
for (const d of us) { const s = Math.max(ms(d.get("lastSeen")), +gz[d.id] || 0); M.get(d.id).son = s; ekle(d.id, s, 1); ekle(d.id, ms(d.get("createdAt")), 1); }
for (const d of (await db.collection("accessLogs").where("ts", ">=", new Date(BAS)).select("uid", "ts").get()).docs) top("giris", ekle(d.get("uid"), ms(d.get("ts")), 1));
const ak = (await admin.database().ref("denetim/akis").orderByChild("ts").startAt(BAS).get()).val() || {}; for (const x of Object.values(ak)) if (x.u) { top("akis", ekle(x.u, x.ts, 1)); top("akis:" + x.k, 1); }
for (const d of (await db.collectionGroup("messages").select("uid", "ts", "mod").get()).docs) if (!d.get("mod")) top("mesaj", ekle(d.get("uid"), ms(d.get("ts"))));
console.log("SURE kaynak", JSON.stringify(say));
const med = a => { a = a.slice().sort((x, y) => x - y); return a.length ? a[a.length >> 1] : 0; }, ort = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0, f = x => (x / D).toFixed(1);
const otur = (l, ara) => { l = l.slice().sort((a, b) => a - b); const o = []; for (const t of l) { const s = o[o.length - 1]; if (s && t - s[1] <= ara * D) { s[1] = t; s[2]++; } else o.push([t, t, 1]); } return o; };
for (const [ad, al] of [["akış+giriş", m => m.ak], ["hepsi (mesaj dahil)", m => [...m.ak, ...m.tam]]]) for (const ara of [10, 15, 30]) {
  const O = [...M.values()].flatMap(m => otur(al(m), ara).map(o => ({ m, s: o[0], d: o[1] - o[0], n: o[2], e: o[1] }))), kg = {};
  O.forEach(o => { const k = gun(o.s); (kg[k] = kg[k] || new Map()).set(o.m, (kg[k].get(o.m) || 0) + o.d); });
  const sonO = O.filter(o => o.m.son && Math.abs(o.e - o.m.son) < 1e3 && o.n > 1 && S0 - o.m.son > 30 * D);
  console.log("SURE", ad, "ara", ara, "| ziyaret", O.length, "ort", f(ort(O.map(o => o.d))), "ortanca", f(med(O.map(o => o.d))), "tek hareketli", O.filter(o => o.n === 1).length, "| son sinyali bilinen ziyaret", sonO.length, "ort", f(ort(sonO.map(o => o.d))), "ortanca", f(med(sonO.map(o => o.d))));
  console.log("  GUN kişi başı dk", Object.entries(kg).sort().map(([k, m]) => { const v = [...m.values()]; return `${k}: ${v.length} kişi ort ${f(ort(v))} ortanca ${f(med(v))}`; }).join(" | "));
}
// Üst sınır: bağlantı dakikası (ekip ve arkada açık sekme dahil)
import { execSync } from "node:child_process"; const tok = execSync("gcloud auth print-access-token").toString().trim(), T = {};
const u = new URL("https://monitoring.googleapis.com/v3/projects/kulis-1647d/timeSeries"); const p = { filter: 'metric.type="firebasedatabase.googleapis.com/network/active_connections"', "interval.startTime": new Date(BAS).toISOString(), "interval.endTime": new Date().toISOString(), "aggregation.alignmentPeriod": "60s", "aggregation.perSeriesAligner": "ALIGN_MEAN", "aggregation.crossSeriesReducer": "REDUCE_SUM", pageSize: "50000" }; for (const k in p) u.searchParams.set(k, p[k]);
const j = await (await fetch(u, { headers: { Authorization: "Bearer " + tok } })).json(); for (const s of j.timeSeries || []) for (const q of s.points) { const k = gun(Date.parse(q.interval.endTime)); T[k] = (T[k] || 0) + +(q.value.doubleValue ?? q.value.int64Value); } console.log("SURE bağlantı dakikası", JSON.stringify(T), j.error ? j.error.status : "");
process.exit(0);
