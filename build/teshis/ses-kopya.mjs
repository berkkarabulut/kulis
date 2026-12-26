// Eski sesli mesajların (webm) yanına iPhone'un açtığı .m4a kopyasını koyar. Asıl dosyaya ve mesaja DOKUNMAZ, var olan kopyayı yeniden yapmaz.
// Kopya aynı indirme anahtarını taşır: site adresteki .webm yerine .m4a yazarak bulur (25-medya-premium.js sesAdresleri).
import admin from "firebase-admin";
import { execFileSync, execSync } from "node:child_process";
import { statSync, unlinkSync } from "node:fs";
admin.initializeApp({ projectId: "kulis-1647d", storageBucket: "kulis-1647d.firebasestorage.app" });
try { execSync("which ffmpeg") } catch { execSync("sudo apt-get update -qq && sudo apt-get install -y -qq ffmpeg", { stdio: "ignore" }) }
const db = admin.firestore(), bk = admin.storage().bucket();
const ch = await db.collection("chats").get(), l = [];
for (let i = 0; i < ch.docs.length; i += 40) await Promise.all(ch.docs.slice(i, i + 40).map(async c => (await c.ref.collection("messages").orderBy("aud").select("aud").get()).docs.forEach(d => l.push(d.get("aud")))));
let yeni = 0, vardi = 0, hata = 0, baska = 0;
for (const u of l) {
  const p = decodeURIComponent(new URL(u).pathname.split("/o/")[1] || "");
  if (!/^m\/[^/]+\/[^/]+\.webm$/.test(p)) { baska++; continue }
  const h = bk.file(p.replace(/\.webm$/, ".m4a"));
  try {
    if ((await h.exists())[0]) { vardi++; continue }
    const f = bk.file(p), [md] = await f.getMetadata();
    await f.download({ destination: "/tmp/a.webm" });
    execFileSync("ffmpeg", ["-v", "error", "-y", "-i", "/tmp/a.webm", "-vn", "-ac", "1", "-ar", "44100", "-c:a", "aac", "-b:a", "64k", "-movflags", "+faststart", "/tmp/a.m4a"]);
    if (statSync("/tmp/a.m4a").size < 1000) throw new Error("boş");
    await bk.upload("/tmp/a.m4a", { destination: h.name, resumable: false, preconditionOpts: { ifGenerationMatch: 0 }, metadata: { contentType: "audio/mp4", cacheControl: "public,max-age=31536000", metadata: { firebaseStorageDownloadTokens: md.metadata.firebaseStorageDownloadTokens } } });
    const r = await fetch(u.replace(/\.webm(?=\?)/, ".m4a"), { headers: { Range: "bytes=0-99" } });
    if (r.status !== 206) throw new Error("adres " + r.status);
    yeni++;
  } catch (e) { hata++; console.log("SES HATA", String(e.message).replace(/m\/[A-Za-z0-9]+/g, "m/<uid>").slice(0, 200)) }
}
console.log("SES KOPYA", JSON.stringify({ toplam: l.length, yeni, vardi, baska, hata }));
