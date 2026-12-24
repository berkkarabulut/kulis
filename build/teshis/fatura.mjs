// Fatura ölçümü (24 Aralık 2026): son 14 günde veritabanı okuma/yazma, dosya trafiği ve fonksiyon çağrısı. Sadece toplam sayı yazar, hiçbir şeyi değiştirmez.
import { execSync } from "node:child_process";
const P = "kulis-1647d", tok = execSync("gcloud auth print-access-token").toString().trim();
const tr = t => new Date(t + 3 * 3600e3).toISOString().slice(0, 10), GUN = 14;
async function olc(ad, filtre) {
  const gun = {}; let sayfa = "";
  do {
    const u = new URL(`https://monitoring.googleapis.com/v3/projects/${P}/timeSeries`);
    const p = { filter: filtre, "interval.startTime": new Date(Date.now() - GUN * 864e5).toISOString(), "interval.endTime": new Date().toISOString(),
      "aggregation.alignmentPeriod": "3600s", "aggregation.perSeriesAligner": "ALIGN_SUM", "aggregation.crossSeriesReducer": "REDUCE_SUM", pageSize: "20000" };
    for (const k in p) u.searchParams.set(k, p[k]); if (sayfa) u.searchParams.set("pageToken", sayfa);
    const j = await (await fetch(u, { headers: { Authorization: "Bearer " + tok } })).json();
    if (j.error) { console.log("FATURA hata", ad, j.error.status, String(j.error.message).slice(0, 160)); return; }
    for (const s of j.timeSeries || []) for (const q of s.points) { const g = tr(Date.parse(q.interval.startTime)); gun[g] = (gun[g] || 0) + +(q.value.int64Value ?? q.value.doubleValue ?? 0); }
    sayfa = j.nextPageToken || "";
  } while (sayfa);
  console.log("FATURA", ad, JSON.stringify(Object.fromEntries(Object.entries(gun).sort().map(([k, v]) => [k.slice(5), Math.round(v)]))));
}
await olc("okuma", 'metric.type="firestore.googleapis.com/document/read_count"');
for (const t of ["QUERY", "LOOKUP"]) await olc("okuma-" + t, `metric.type="firestore.googleapis.com/document/read_count" AND metric.labels.type="${t}"`);
await olc("yazma", 'metric.type="firestore.googleapis.com/document/write_count"');
await olc("depo-cikis-bayt", 'metric.type="storage.googleapis.com/network/sent_bytes_count"');
await olc("rtdb-cikis-bayt", 'metric.type="firebasedatabase.googleapis.com/network/sent_bytes_count"');
await olc("fonksiyon-cagri", 'metric.type="run.googleapis.com/request_count"');
try { console.log("FATURA bölge", execSync(`gcloud firestore databases describe --database='(default)' --project ${P} --format='value(locationId)'`).toString().trim()); } catch (e) { console.log("FATURA bölge okunamadı"); }
try { console.log("FATURA yedek planı", execSync(`gcloud firestore backups schedules list --project ${P} --database='(default)' --format='value(name.basename(),retention)'`).toString().trim()); } catch (e) { console.log("FATURA yedek okunamadı"); }
