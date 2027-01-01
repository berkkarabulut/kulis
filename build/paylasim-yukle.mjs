// Paylaşım takviminin dosyalarını Google deposuna koyar (1 Ocak 2027). .github/workflows/paylasim-yukle.yml çalıştırır. Kullanımı: bilgi/panel.md, "Paylaşım takvimi".
//   anahtar : bir kez. Kilit çifti üretir; gizlisi depoda kalır (site kuralları kimseye açmaz), açığı yazdırılır -> build/paylasim-acik.pem
//   yukle   : DOSYA klasöründeki *.kilit dosyalarını açar, depoya koyar
//   takvim  : pazarlama/takvim.json'u dosya adresleriyle birleştirip depoya yazar. Dosyası olmayan paylaşım varsa durur.
// Dosyalar kilitli gelir, çünkü bu depo herkese açık ve daha paylaşılmamış videolar da var. Kilitleyen: build/paylasim-kilitle.mjs
import admin from "firebase-admin";
import { generateKeyPairSync, privateDecrypt, createDecipheriv, randomUUID, constants } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
const KOVA = "kulis-1647d.firebasestorage.app";
admin.initializeApp({ projectId: "kulis-1647d", storageBucket: KOVA });
const bk = admin.storage().bucket(), GIZLI = bk.file("sistem/paylasim-gizli.pem"), is = process.argv[2];
const TUR = { mp4: "video/mp4", webp: "image/webp", jpg: "image/jpeg" }, AD = /^[a-z0-9][a-z0-9-]*\.(mp4|webp|jpg)$/;
if (is === "anahtar") {
  if ((await GIZLI.exists())[0]) { console.log("Anahtar zaten var, yenisi üretilmedi"); process.exit(0); }
  const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 3072, publicKeyEncoding: { type: "spki", format: "pem" }, privateKeyEncoding: { type: "pkcs8", format: "pem" } });
  await GIZLI.save(privateKey, { contentType: "text/plain" }); console.log(publicKey);
} else if (is === "yukle") {
  const pem = (await GIZLI.download())[0].toString(), d = process.env.DOSYA, l = readdirSync(d).filter(x => x.endsWith(".kilit"));
  for (const k of l) {
    const ad = k.slice(0, -6); if (!AD.test(ad)) throw new Error("Dosya adı uygun değil: " + ad);
    const b = readFileSync(`${d}/${k}`), a = privateDecrypt({ key: pem, padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: "sha256" }, b.subarray(0, 384));
    const c = createDecipheriv("aes-256-gcm", a, b.subarray(384, 396)); c.setAuthTag(b.subarray(396, 412));
    const ic = Buffer.concat([c.update(b.subarray(412)), c.final()]), f = bk.file("paylasim/" + ad);
    let t = randomUUID(); if ((await f.exists())[0]) { const [m] = await f.getMetadata(); t = (m.metadata && m.metadata.firebaseStorageDownloadTokens) || t; }
    await f.save(ic, { resumable: false, contentType: TUR[ad.split(".").pop()], metadata: { cacheControl: "private,max-age=604800", metadata: { firebaseStorageDownloadTokens: t } } });
  }
  console.log(`${l.length} dosya depoya kondu`);
} else if (is === "takvim") {
  const t = JSON.parse(readFileSync("pazarlama/takvim.json", "utf8")), [fs] = await bk.getFiles({ prefix: "paylasim/" }), A = {};
  for (const f of fs) { const k = f.metadata.metadata && f.metadata.metadata.firebaseStorageDownloadTokens; if (k) A[f.name.slice(9)] = `https://firebasestorage.googleapis.com/v0/b/${KOVA}/o/${encodeURIComponent(f.name)}?alt=media&token=${k}`; }
  const yok = [], al = x => A[x] || (yok.push(x), null);
  const l = t.l.map(x => ({ ...x, d: (x.d || []).map(al), ...(x.k ? { k: al(x.k) } : {}) }));
  if (yok.length) { console.error("Depoda olmayan dosya: " + yok.join(", ")); process.exit(1); }
  await bk.file("paylasim/takvim.json").save(JSON.stringify({ guncel: t.guncel, l }), { resumable: false, contentType: "application/json", metadata: { cacheControl: "no-store" } });
  console.log(`Takvim yazıldı: ${l.length} paylaşım, ${Object.keys(A).length} dosya`);
} else { console.error("anahtar | yukle | takvim"); process.exit(1); }
