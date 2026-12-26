// Kopyaların süresi mesajda yazan süreyle tutuyor mu, ses düzeyi sıfır mı (sessiz dosya var mı). İçerik dinlenmez/yazdırılmaz.
import admin from "firebase-admin";
import { execSync, spawnSync } from "node:child_process";
admin.initializeApp({ projectId: "kulis-1647d", storageBucket: "kulis-1647d.firebasestorage.app" });
execSync("sudo apt-get update -qq && sudo apt-get install -y -qq ffmpeg", { stdio: "ignore" });
const db = admin.firestore(), bk = admin.storage().bucket(), ch = await db.collection("chats").get(), l = [];
for (let i = 0; i < ch.docs.length; i += 40) await Promise.all(ch.docs.slice(i, i + 40).map(async c => (await c.ref.collection("messages").orderBy("aud").select("aud", "dur", "ts").get()).docs.forEach(d => l.push(d.data()))));
l.sort((a, b) => b.ts.toMillis() - a.ts.toMillis());
for (const m of l) {
  const p = decodeURIComponent(new URL(m.aud).pathname.split("/o/")[1]), o = [];
  for (const y of [p, p.replace(/\.webm$/, ".m4a")]) {
    try { await bk.file(y).download({ destination: "/tmp/x" }); const r = spawnSync("ffmpeg", ["-hide_banner", "-i", "/tmp/x", "-af", "volumedetect", "-f", "null", "-"], { encoding: "utf8" }).stderr;
      o.push([(r.match(/time=([\d:.]+)/g) || []).pop(), (r.match(/mean_volume: \S+/) || [])[0], (r.match(/max_volume: \S+/) || [])[0], "opusHata=" + (r.match(/Error parsing Opus/g) || []).length].join(" ")) } catch (e) { o.push("yok " + e.code) }
  }
  console.log("SES", m.ts.toDate().toISOString().slice(5, 16), "dur=" + m.dur, "|", o.join(" | "));
}
