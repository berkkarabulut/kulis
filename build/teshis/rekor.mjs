// En çok kaç üye aynı anda sitedeydi: geçmişi kayıtlardan çıkarır (sadece okur, sadece sayı ve saat yazar; isim ya da kimlik yazmaz).
// 1) Üyelerin giriş, mesaj, itiraf, yorum anları -> "son 5 dakikada bir şey yapan üye" (gerçeğin altında kalan sayı)
// 2) Google'ın bağlantı ölçümü (Realtime Database, dakikalık) -> açık bağlantı (gerçeğin üstünde kalan sayı: ekip, ikinci cihaz ve arkada açık sekme dahil)
import admin from "firebase-admin"; import { execSync } from "node:child_process";
admin.initializeApp({ projectId: "kulis-1647d" }); const db = admin.firestore();
const tr = t => new Date(t + 3 * 36e5).toISOString().slice(0, 16).replace("T", " "), D = 60e3;
const ekip = new Set(); for (const b of ["admins", "mods"]) ((await db.doc("config/" + b).get()).data()?.uids || []).forEach(u => ekip.add(u));
const ol = new Map(), say = {}, ms = v => v && v.toMillis ? v.toMillis() : +v || 0;
const ekle = (k, u, t) => { if (!u || !t || ekip.has(u)) return; say[k] = (say[k] || 0) + 1; if (!ol.has(u)) ol.set(u, []); ol.get(u).push(t); };
const hepsi = async (k, q, f) => { try { (await q.get()).docs.forEach(f); } catch (e) { console.log("REKOR okunamadı", k, String(e.message).slice(0, 160)); } };
await hepsi("giris", db.collection("accessLogs").select("uid", "ts"), d => ekle("giris", d.get("uid"), ms(d.get("ts"))));
await hepsi("mesaj", db.collectionGroup("messages").select("uid", "ts", "mod"), d => d.get("mod") || ekle("mesaj", d.get("uid"), ms(d.get("ts"))));
await hepsi("arsiv", db.collectionGroup("m").select("uid", "ts", "mod"), d => { if (d.ref.path.startsWith("sohbetArsiv/") && !d.get("mod")) ekle("arsiv", d.get("uid"), ms(d.get("ts"))); });
await hepsi("itiraf", db.collection("posts").select("uid", "ts"), d => ekle("itiraf", d.get("uid"), ms(d.get("ts"))));
await hepsi("yorum", db.collectionGroup("comments").select("uid", "ts"), d => ekle("yorum", d.get("uid"), ms(d.get("ts"))));
await hepsi("uye", db.collection("users").select("createdAt", "lastSeen", "guest", "resmi"), d => { if (d.get("guest") || d.get("resmi")) return; ekle("kayit", d.id, ms(d.get("createdAt"))); ekle("songor", d.id, ms(d.get("lastSeen"))); });
console.log("REKOR kaynak", JSON.stringify(say), "üye:", ol.size, "ekip:", ekip.size);
// ara: aynı üyenin iki hareketi arası bu kadar dakikadan kısaysa arada da sitede sayılır
for (const ara of [5, 10, 15]) {
  const e = []; for (const l of ol.values()) { l.sort((a, b) => a - b); let b = l[0], s = l[0]; for (const t of l.slice(1)) { if (t - s <= ara * D) { s = t; continue; } e.push([b, 1], [s + 5 * D, -1]); b = s = t; } e.push([b, 1], [s + 5 * D, -1]); }
  e.sort((a, b) => a[0] - b[0] || a[1] - b[1]); let n = 0; const gun = {};
  for (const [t, d] of e) { n += d; const g = tr(t).slice(0, 10); if (d > 0 && n > (gun[g]?.[0] || 0)) gun[g] = [n, tr(t).slice(11)]; }
  console.log(`REKOR hareket ara=${ara}dk ilk5`, JSON.stringify(Object.entries(gun).sort((a, b) => b[1][0] - a[1][0]).slice(0, 5)));
  if (ara === 10) console.log("REKOR hareket günler", JSON.stringify(gun));
}
const tok = execSync("gcloud auth print-access-token").toString().trim();
for (const m of ["firebasedatabase.googleapis.com/network/active_connections", "firestore.googleapis.com/network/active_connections"]) {
  const gun = {}; let sayfa = "", n = 0;
  do {
    const u = new URL("https://monitoring.googleapis.com/v3/projects/kulis-1647d/timeSeries");
    const p = { filter: `metric.type="${m}"`, "interval.startTime": new Date(Date.now() - 41 * 864e5).toISOString(), "interval.endTime": new Date().toISOString(), "aggregation.alignmentPeriod": "60s", "aggregation.perSeriesAligner": "ALIGN_MAX", "aggregation.crossSeriesReducer": "REDUCE_SUM", pageSize: "50000" };
    for (const k in p) u.searchParams.set(k, p[k]); if (sayfa) u.searchParams.set("pageToken", sayfa);
    const j = await (await fetch(u, { headers: { Authorization: "Bearer " + tok } })).json();
    if (j.error) { console.log("REKOR ölçüm hata", m, j.error.status, String(j.error.message).slice(0, 200)); break; }
    for (const s of j.timeSeries || []) for (const q of s.points) { n++; const v = +(q.value.int64Value ?? q.value.doubleValue), t = Date.parse(q.interval.endTime), g = tr(t).slice(0, 10); if (v > (gun[g]?.[0] || 0)) gun[g] = [v, tr(t).slice(11)]; }
    sayfa = j.nextPageToken || "";
  } while (sayfa);
  console.log("REKOR ölçüm", m.split(".")[0], "nokta:", n, JSON.stringify(gun));
}
