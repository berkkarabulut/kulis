// Bize anlat'ta kişi neden bulunamadı (29 Aralık 2026). Hiçbir şeyi değiştirmez, sadece sayı yazar: ad, metin, kimlik yazmaz (kayıtlar herkese açık).
import { createRequire } from "module"; import { execSync } from "child_process";
execSync("npm install --prefix functions --no-audit --no-fund", { stdio: "ignore" });
const rq = createRequire(process.cwd() + "/functions/"), admin = rq("firebase-admin"), { oku, gorPuan, kesinMi, adiGecen } = rq("./anlat-kisi.js");
admin.initializeApp({ projectId: "kulis-1647d" }); const db = admin.firestore(), kova = admin.storage().bucket("kulis-1647d.firebasestorage.app");
const saat = t => t && t.toDate ? new Date(+t.toDate() + 3 * 36e5).toISOString().slice(5, 16) : "-";
const l = (await db.collection("reports").where("ts", ">=", admin.firestore.Timestamp.fromMillis(Date.now() - 4 * 864e5)).get()).docs.filter(d => d.get("konu") === "Bize anlat").sort((a, b) => b.get("ts") - a.get("ts"));
console.log("Bize anlat kaydı:", l.length);
for (const [i, d] of l.slice(0, 12).entries()) {
  const r = d.data(), g = Array.isArray(r.gor) ? r.gor : [];
  console.log(`#${i} ${saat(r.ts)} durum=${r.status} tur=${String(r.key).split(":")[0]} kisi=${!!r.target} oto=${r.oto ? r.oto.y + r.oto.n : "-"} otoAt=${saat(r.otoAt)} ekipSecti=${!!r.hedefBy} aday=${(r.aday || []).length} goruntu=${g.length} msg=${(r.msgs || []).length} detay=${String(r.detay || "").length}`);
  if (!/^b:/.test(r.key)) continue;
  try {
    const c = (await db.collection("chats").where("members", "array-contains", r.by).get()).docs.map(x => ({ ref: x.ref, u: x.get("members").find(z => z !== r.by), t: +(x.get("lastAt") || 0) })).sort((a, b) => b.t - a.t);
    for (const x of c) { const u = await db.doc("users/" + x.u).get(); x.n = u.exists ? u.get("n") || "" : ""; x.m = (await x.ref.collection("messages").orderBy("ts", "desc").limit(150).get()).docs.map(z => z.get("t")).filter(Boolean); }
    const ars = (await db.collection("sohbetArsiv").where("members", "array-contains", r.by).get()).size;
    console.log(`   sohbet=${c.length} arsiv=${ars} mesajlar=${c.map(x => x.m.length)} yazidaAd=${adiGecen(r.detay, c).length}`);
    for (const u of g) { const p = decodeURIComponent(/\/o\/([^?]+)/.exec(u)[1]), [b] = await kova.file(p).download(), [t] = await oku([b]), q = gorPuan(t, c); console.log(`   goruntu ${b.length} bayt, okunan harf=${t.length}, puanlar=${JSON.stringify(q.slice(0, 3).map(x => [x.say, x.ust, x.puan]))} kesin=${kesinMi(q)} secilenAyni=${r.target ? !!q[0] && q[0].u === r.target : "-"}`); }
  } catch (e) { console.log("   hata", String(e && e.message).slice(0, 200)); }
}
try { console.log(execSync(`gcloud logging read 'resource.type="cloud_run_revision" AND (resource.labels.service_name="anlatkisi" OR resource.labels.service_name="anlatkisibul")' --freshness=3h --project kulis-1647d --limit 40 --format='value(timestamp,resource.labels.service_name,severity,httpRequest.status,httpRequest.latency,jsonPayload.message,jsonPayload.sohbet,jsonPayload.buldu,jsonPayload.err,textPayload)'`).toString().replace(/[A-Za-z0-9]{20,}/g, "<kimlik>")); } catch (e) { console.log("kayıt okunamadı"); }
process.exit(0);
