// ses-kopya.mjs'nin yaptığı .m4a kopyalardan, asıl sesi bu arada silinmiş olanları temizler. Üyenin kendi kaydına dokunmaz.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d", storageBucket: "kulis-1647d.firebasestorage.app" });
const [f] = await admin.storage().bucket().getFiles({ prefix: "m/" }), ad = new Set(f.map(x => x.name)); let kopya = 0, sil = 0, eski = 0;
for (const x of f) {
  if (!x.name.endsWith(".m4a")) continue;
  const bizim = x.metadata.metadata?.surum === "2" || x.metadata.timeCreated > "2026-12-26T15:59:00Z" && x.metadata.timeCreated < "2026-12-26T16:05:00Z";
  if (!bizim) { eski++; continue }
  if (ad.has(x.name.replace(/\.m4a$/, ".webm"))) kopya++; else { await x.delete(); sil++ }
}
console.log("SES ARTIK", JSON.stringify({ kopya, silinenArtik: sil, uyeninKendiM4a: eski }));
