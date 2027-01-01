// Videoları ve görselleri build/paylasim-acik.pem ile kilitler: node build/paylasim-kilitle.mjs KAYNAK HEDEF  -> HEDEF/ad.mp4.kilit
// Açabilen tek yer paylasim-yukle.yml. Düzen: 384 bayt kilitli anahtar, 12 bayt iv, 16 bayt etiket, içerik.
import { publicEncrypt, createCipheriv, randomBytes, constants } from "node:crypto";
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
const [, , K, H] = process.argv, pem = readFileSync(new URL("./paylasim-acik.pem", import.meta.url), "utf8"); mkdirSync(H, { recursive: true });
for (const f of readdirSync(K).filter(x => /^[a-z0-9][a-z0-9-]*\.(mp4|webp|jpg)$/.test(x))) {
  const a = randomBytes(32), iv = randomBytes(12), c = createCipheriv("aes-256-gcm", a, iv), ic = Buffer.concat([c.update(readFileSync(`${K}/${f}`)), c.final()]);
  writeFileSync(`${H}/${f}.kilit`, Buffer.concat([publicEncrypt({ key: pem, padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: "sha256" }, a), iv, c.getAuthTag(), ic]));
}
