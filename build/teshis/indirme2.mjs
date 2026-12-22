// Kurulumları iPhone / Android diye ayırır (sunucu istek kayıtlarından, sadece sayı yazar; IP ve cihaz bilgisi yazdırılmaz)
import admin from "firebase-admin"; import { execFileSync } from "node:child_process";
admin.initializeApp({ projectId: "kulis-1647d" }); const db = admin.firestore();
const ham = execFileSync("gcloud", ["logging", "read", 'resource.type="cloud_run_revision" AND resource.labels.service_name="misafirolay" AND httpRequest.requestMethod="POST" AND timestamp>="2026-12-19T12:00:00Z"', "--project", "kulis-1647d", "--limit", "60000", "--format", "json(timestamp,httpRequest.userAgent,httpRequest.remoteIp,httpRequest.requestSize)"], { maxBuffer: 1 << 30 });
const l = JSON.parse(ham).map(x => ({ t: Date.parse(x.timestamp), u: x.httpRequest.userAgent || "", ip: x.httpRequest.remoteIp, b: +x.httpRequest.requestSize || 0 })).sort((a, b) => a.t - b.t);
const tur = u => /^Mozilla\/5\.0 \((iPhone|iPad|iPod)[^)]*\) AppleWebKit\/[\d.]+ \(KHTML, like Gecko\) Mobile\/\w+$/.test(u) ? "iphone" : /; wv\)/.test(u) && !/Instagram|FBAN|FBAV|FB_IAB|TikTok|musical|Bytedance|GSA|Twitter|Line\//i.test(u) ? "android" : "diger";
const gun = t => new Date(t + 3 * 36e5).toISOString().slice(0, 10);
console.log("kayıt", l.length, "ilk", new Date(l[0].t).toISOString());
const g = {}; for (const x of l) { x.k = tur(x.u); if (x.k !== "diger") (g[x.k + "|" + x.ip + "|" + x.u] ||= []).push(x) }
// ilk açılışta uygKurulum (10 harf) ve uygActi (7 harf) aynı anda gider: aynı cihazdan 1,5 sn içinde boyu 3 bayt farklı iki istek
const kur = {}, cihaz = {}, ilk = {};
for (const [a, v] of Object.entries(g)) { const k = v[0].k; const s = {};
  for (const x of v) (cihaz[gun(x.t)] ||= { iphone: new Set(), android: new Set() })[k].add(a);
  (ilk[k] ||= new Set()).add(a);
  let son = 0; for (let i = 0; i < v.length; i++) { if (v[i].t - son < 20000) continue; const p = v.filter(y => y.t >= v[i].t && y.t - v[i].t < 1500); if (p.length < 2) continue;
    const m = Math.min(...p.map(y => y.b)); if (p.slice(0, 2).some(y => y.b === m + 3) && p.slice(0, 2).some(y => y.b === m)) { ((kur[gun(v[i].t)] ||= {})[k] ||= []).push(1); son = v[i].t } } }
let T = { iphone: 0, android: 0, sayac: 0 };
for (const d of Object.keys(cihaz).sort()) { const s = (await db.doc("istatistik/" + d).get()).data() || {}; const i = (kur[d]?.iphone || []).length, a = (kur[d]?.android || []).length; T.iphone += i; T.android += a; T.sayac += s.uygKurulum || 0;
  console.log("GUN", d, "kurulum iphone", i, "android", a, "toplam", i + a, "| sayaç", s.uygKurulum || 0, "| açan (ağ+cihaz) iphone", cihaz[d].iphone.size, "android", cihaz[d].android.size, "sayaç", s.uygActi_t || 0) }
console.log("TOPLAM", JSON.stringify(T)); const sv = {}; for (const a of ilk.iphone || []) { const m = a.match(/OS (\d+)_/); sv[m && m[1]] = (sv[m && m[1]] || 0) + 1 } console.log("IPHONE sürüm dağılımı", JSON.stringify(sv));
const fark = {}; for (const v of Object.values(g)) for (let i = 1; i < v.length; i++) if (v[i].t - v[i - 1].t < 1500) { const f = v[i].k + ":" + (v[i].b - v[i - 1].b); fark[f] = (fark[f] || 0) + 1 } console.log("FARK", JSON.stringify(Object.entries(fark).sort((a, b) => b[1] - a[1]).slice(0, 14)));
