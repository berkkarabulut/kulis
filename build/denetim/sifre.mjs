// Okuma turunun şifrelemesi: hem sunucu işi hem okuyan taraf kullanır, ek paket istemez.
import crypto from "node:crypto";
const OAEP = { padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: "sha256" };
export function sifrele(acikB64, o) {
  const k = crypto.randomBytes(32), iv = crypto.randomBytes(12), c = crypto.createCipheriv("aes-256-gcm", k, iv), v = Buffer.concat([c.update(JSON.stringify(o), "utf8"), c.final()]);
  const pub = crypto.createPublicKey({ key: Buffer.from(acikB64, "base64"), format: "der", type: "spki" });
  return Buffer.from(JSON.stringify({ k: crypto.publicEncrypt({ key: pub, ...OAEP }, k).toString("base64"), i: iv.toString("base64"), g: c.getAuthTag().toString("base64"), v: v.toString("base64") })).toString("base64"); }
export function coz(ozelB64, paket) {
  const p = JSON.parse(Buffer.from(paket, "base64").toString()), b = x => Buffer.from(x, "base64"), oz = crypto.createPrivateKey({ key: b(ozelB64), format: "der", type: "pkcs8" });
  const d = crypto.createDecipheriv("aes-256-gcm", crypto.privateDecrypt({ key: oz, ...OAEP }, b(p.k)), b(p.i)); d.setAuthTag(b(p.g));
  return JSON.parse(Buffer.concat([d.update(b(p.v)), d.final()]).toString("utf8")); }
export const anahtarUret = () => { const a = crypto.generateKeyPairSync("rsa", { modulusLength: 3072 }); return { acik: a.publicKey.export({ format: "der", type: "spki" }).toString("base64"), ozel: a.privateKey.export({ format: "der", type: "pkcs8" }).toString("base64") }; };
