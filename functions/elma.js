"use strict";
// Apple'ın imzaladığı belgeyi (JWS) açar ve doğrular: ES256 imza, üç halkalı sertifika zinciri, kök Apple Root CA - G3.
// Zincirdeki yaprak ve ara sertifikada Apple'ın App Store işaretleri (OID) aranır. Uymayan her belge hata verir.
const crypto = require("crypto");
const KOK = "63343abfb89a6a03ebb57e9b3f5fa7be7c4f5c756f3017b3a8c488c3653e9179"; // Apple Root CA - G3, SHA-256 (support.apple.com/149945)
const OID_YAPRAK = Buffer.from("060a2a864886f7636406" + "0b01", "hex"); // 1.2.840.113635.100.6.11.1
const OID_ARA = Buffer.from("060a2a864886f76364060201", "hex");         // 1.2.840.113635.100.6.2.1
const b64 = s => Buffer.from(s, "base64url");
function ac(jws, kok = KOK) {
  const p = String(jws).split("."); if (p.length !== 3) throw new Error("bicim");
  const bas = JSON.parse(b64(p[0]).toString()), x = bas.x5c;
  if (bas.alg !== "ES256" || !Array.isArray(x) || x.length !== 3) throw new Error("baslik");
  const [yaprak, ara, k] = x.map(c => new crypto.X509Certificate(Buffer.from(c, "base64")));
  if (crypto.createHash("sha256").update(k.raw).digest("hex") !== kok) throw new Error("kok");
  if (!ara.ca || !k.ca || yaprak.ca) throw new Error("zincir");
  if (!yaprak.checkIssued(ara) || !yaprak.verify(ara.publicKey) || !ara.checkIssued(k) || !ara.verify(k.publicKey)) throw new Error("zincir");
  if (!yaprak.raw.includes(OID_YAPRAK) || !ara.raw.includes(OID_ARA)) throw new Error("isaret");
  if (!crypto.verify("sha256", Buffer.from(p[0] + "." + p[1]), { key: yaprak.publicKey, dsaEncoding: "ieee-p1363" }, b64(p[2]))) throw new Error("imza");
  const v = JSON.parse(b64(p[1]).toString()), an = v.signedDate || Date.now();
  for (const c of [yaprak, ara, k]) if (an < Date.parse(c.validFrom) || an > Date.parse(c.validTo)) throw new Error("tarih");
  return v;
}
module.exports = { ac, KOK };
