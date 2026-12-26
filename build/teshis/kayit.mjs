// Kayıt formunda nerede bırakılıyor: sadece toplam sayılar. İş kayıtları herkese açık olduğu için çıktı şifreli.
import admin from "firebase-admin";
import { sifrele } from "../denetim/sifre.mjs";
const ACIK = "MIIBojANBgkqhkiG9w0BAQEFAAOCAY8AMIIBigKCAYEAvOUHv+Nl4w0FS4lalu2sv0O7inMuvB5B3chuLdFMjYqMaDLiDBzS2+/Wlixdx4ml5zCVS3ygxvjHghRLfw8PFWenXh+BWqa/z79Rwi4cyhmrg4HXBIrm/reykhHdTmRzCx8t+xeooBgrwIZpfWkhIF4dwgc8+1v6CrBqIuuwinkQ2OcTGEdjF1MYCh2RjU8LMsRb5srxZnXg6/9tmEluV12VkS81ZHEQCESL1hjqXB4WYihiGYqA4uTmtbdsrsQAjFbqMDDCLF624T+9dM/A84CcvgRmsuxxJlOZD+eqrEPEmTl/FjVCWAg9PJzeLXqXlUP/w652suerP8Gw2Wn9rSX2qRFm9NxqDecMwY1YkQuSeXb557PsQRYSvM2KSBy54hBAMsdSkUGzUbwgwbc+CQeaQp+mI3IcqiOp3vIU191+u8GFnYvFg/d+X7OwgUZEcHMX88b/Pa/4xd1s4fSyIsmtolCBNmKatXI/qkPAY9eyrI/R+/mo7G874ohykjWRAgMBAAE=";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore(), gun = t => new Date(t + 3 * 36e5).toISOString().slice(0, 10), o = { gunler: {}, hesap: {} };
const bas = Date.parse("2026-12-21T00:00:00+03:00");
for (let t = bas; t < Date.now(); t += 864e5) { const g = gun(t), d = (await db.doc("istatistik/" + g).get()).data() || {};
  o.gunler[g] = Object.fromEntries(Object.entries(d).filter(([k, v]) => typeof v !== "object" || k === "_t" || k === "uye")); }
let s; do { const r = await admin.auth().listUsers(1000, s); s = r.pageToken;
  for (const u of r.users) { const c = Date.parse(u.metadata.creationTime); if (!(c >= bas)) continue;
    const g = gun(c), y = ((u.providerData[0] || {}).providerId || (u.email ? "kod" : "epostasiz")), p = (await db.doc("users/" + u.uid).get()).exists ? "tamam" : "yarim";
    const h = (o.hesap[g] ||= {}); h[y + "_" + p] = (h[y + "_" + p] || 0) + 1; } } while (s);
console.log("SIFRELI " + sifrele(ACIK, o));
