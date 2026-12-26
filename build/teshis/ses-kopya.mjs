// Eski sesli mesajların (webm) yanına iPhone'un açtığı .m4a kopyasını koyar. Asıl dosyaya ve mesaja DOKUNMAZ, düzgün kopyayı (surum 2) yeniden yapmaz. Zaman boşlukları atılır.
// Kopya aynı indirme anahtarını taşır: site adresteki .webm yerine .m4a yazarak bulur (25-medya-premium.js sesAdresleri).
import admin from "firebase-admin";
import { execFileSync, execSync } from "node:child_process";
import { statSync, unlinkSync } from "node:fs";
admin.initializeApp({ projectId: "kulis-1647d", storageBucket: "kulis-1647d.firebasestorage.app" });
try { execSync("which ffmpeg") } catch { execSync("sudo apt-get update -qq && sudo apt-get install -y -qq ffmpeg", { stdio: "ignore" }) }
const db = admin.firestore(), bk = admin.storage().bucket();
const ch = await db.collection("chats").get(), l = [];
for (let i = 0; i < ch.docs.length; i += 40) await Promise.all(ch.docs.slice(i, i + 40).map(async c => (await c.ref.collection("messages").orderBy("aud").select("aud", "dur").get()).docs.forEach(d => l.push([d.get("aud"), d.get("dur")]))));
let yeni = 0, vardi = 0, hata = 0, baska = 0;
for (const [u, dur] of l) {
  const p = decodeURIComponent(new URL(u).pathname.split("/o/")[1] || "");
  if (!/^m\/[^/]+\/[^/]+\.webm$/.test(p)) { baska++; continue }
  const h = bk.file(p.replace(/\.webm$/, ".m4a"));
  try {
    if ((await h.exists())[0]) { const [x] = await h.getMetadata(); if (x.metadata && x.metadata.surum === "2") { vardi++; continue } }
    const f = bk.file(p), [md] = await f.getMetadata();
    await f.download({ destination: "/tmp/a.webm" });
    execFileSync("ffmpeg", ["-v", "fatal", "-y", "-i", "/tmp/a.webm", "-vn", "-af", "asetpts=N/SR/TB", "-ac", "1", "-ar", "44100", "-c:a", "aac", "-b:a", "64k", "-movflags", "+faststart", "/tmp/a.m4a"]);
    const pk = execSync("ffprobe -v error -show_entries packet=pts_time -of csv=p=0 /tmp/a.webm").toString().trim().split("\n").map(parseFloat); let bos = 0, yer = 0;
    for (let i = 1; i < pk.length; i++) if (pk[i] - pk[i - 1] > bos) { bos = pk[i] - pk[i - 1]; yer = pk[i - 1] }
    const sn = +execSync("ffprobe -v error -show_entries format=duration -of csv=p=0 /tmp/a.m4a").toString();
    console.log("SES", "mesajda=" + dur, "yeni kopya=" + sn.toFixed(1), "| eskide ilk=" + pk[0].toFixed(1), "en büyük boşluk=" + bos.toFixed(1), "yeri=" + yer.toFixed(1));
    if (statSync("/tmp/a.m4a").size < 1000) throw new Error("boş");
    await bk.upload("/tmp/a.m4a", { destination: h.name, resumable: false, metadata: { contentType: "audio/mp4", cacheControl: "public,max-age=31536000", metadata: { surum: "2", firebaseStorageDownloadTokens: md.metadata.firebaseStorageDownloadTokens } } });
    const r = await fetch(u.replace(/\.webm(?=\?)/, ".m4a"), { headers: { Range: "bytes=0-99" } });
    if (r.status !== 206) throw new Error("adres " + r.status);
    yeni++;
  } catch (e) { hata++; console.log("SES HATA", String(e.message).replace(/m\/[A-Za-z0-9]+/g, "m/<uid>").slice(0, 200)) }
}
console.log("SES KOPYA", JSON.stringify({ toplam: l.length, yeni, vardi, baska, hata }));
