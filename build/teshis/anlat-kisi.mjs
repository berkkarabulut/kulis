// Bize anlat'ta kişi neden bulunamadı (29 Aralık 2026). Hiçbir şeyi değiştirmez, sadece sayı yazar: ad, metin, kimlik yazmaz (kayıtlar herkese açık).
import { createRequire } from "module"; import { execSync } from "child_process";
execSync("npm install --prefix functions --no-audit --no-fund", { stdio: "ignore" });
const rq = createRequire(process.cwd() + "/functions/"), admin = rq("firebase-admin"), ANK = rq("./anlat-kisi.js");
admin.initializeApp({ projectId: "kulis-1647d" }); const db = admin.firestore(),
  A = ANK.kur({ db, FV: {}, admin, logger: { info() { }, warn: (a, b) => console.log("   uyarı", a, b && b.err) }, BUCKET: "kulis-1647d.firebasestorage.app", HttpsError: Error, onCallK: () => { }, rolesOf: () => { }, banli: () => { } });
const saat = t => t && t.toDate ? new Date(+t.toDate() + 3 * 36e5).toISOString().slice(5, 16) : "-";
const l = (await db.collection("reports").where("ts", ">=", admin.firestore.Timestamp.fromMillis(Date.now() - 8 * 864e5)).get()).docs.filter(d => d.get("konu") === "Bize anlat").sort((a, b) => b.get("ts") - a.get("ts"));
console.log("Bize anlat kaydı:", l.length);
for (const [i, d] of l.slice(0, 12).entries()) {
  const r = d.data(), g = Array.isArray(r.gor) ? r.gor : [];
  console.log(`#${i} ${saat(r.ts)} durum=${r.status} tur=${String(r.key).split(":")[0]} kisi=${!!r.target} oto=${r.oto ? r.oto.y + r.oto.n : "-"} otoAt=${saat(r.otoAt)} ekipSecti=${!!r.hedefBy} aday=${(r.aday || []).length} goruntu=${g.length} msg=${(r.msgs || []).length} detay=${String(r.detay || "").length}`);
  if (!/^b:/.test(r.key)) continue;
  try { const v = await A.ara(r, d.id); console.log(`   sohbet=${v.sohbet} buldu=${v.oto ? v.oto.y + v.oto.n : "yok"} ekibinSectigiyleAyni=${r.target ? v.hedef === r.target : "-"} adaydaVar=${r.target ? v.aday.includes(r.target) : "-"}`); }
  catch (e) { console.log("   hata", String(e && e.message).slice(0, 200)); }
}
try { console.log(execSync(`gcloud logging read 'resource.type="cloud_run_revision" AND (resource.labels.service_name="anlatkisi" OR resource.labels.service_name="anlatkisibul")' --freshness=3h --project kulis-1647d --limit 40 --format='value(timestamp,resource.labels.service_name,severity,httpRequest.status,httpRequest.latency,jsonPayload.message,jsonPayload.sohbet,jsonPayload.buldu,jsonPayload.err,textPayload)'`).toString().replace(/[A-Za-z0-9]{20,}/g, "<kimlik>")); } catch (e) { console.log("kayıt okunamadı"); }
process.exit(0);
