// Ekibin destek adlarını kurar (28 Aralık 2026). Kimin hangi adı kullandığı bu açık depoya ve kayıtlara yazılmasın diye iki adım, ikisi de şifreli:
//  1) build/teshis/destek-ad.json {"acik": okuyanın açık anahtarı}: ekip listesini şifreli yazdırır, tek kullanımlık anahtar üretir.
//  2) {"paket": şifreli {uid: ad}}: adları destekAd/{uid} içine yazar, anahtarı siler. Ekipte olmayan kimlik yazılmaz, adı olanın adı değişmez.
import admin from "firebase-admin";
import { readFileSync } from "node:fs";
import { sifrele, coz, anahtarUret } from "../denetim/sifre.mjs";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore(), g = JSON.parse(readFileSync("build/teshis/destek-ad.json", "utf8")), gec = db.doc("gecici/destekAd");
const kural = readFileSync("firebase/firestore.rules", "utf8"), sahip = [...(kural.match(/function isOwner\(\)[\s\S]*?\}/)?.[0] || "").matchAll(/'([A-Za-z0-9]{20,40})'/g)].map(m => m[1]);
const [a, b] = await Promise.all([db.doc("config/mods").get(), db.doc("config/moderators").get()]), ekip = [...new Set([...sahip, ...(a.get("uids") || []), ...(b.get("uids") || [])])];
if (g.acik) {
  const l = await Promise.all(ekip.map(async u => { const [x, i] = await Promise.all([db.doc(`users/${u}`).get(), db.doc(`users/${u}/private/info`).get()]); return { u, n: x.get("n") || "", ad: String(i.get("ad") || "").trim().split(/\s+/)[0], s: sahip.includes(u) }; }));
  const k = anahtarUret(); await gec.set({ ozel: k.ozel });
  console.log("EKIP " + ekip.length); console.log("LISTE " + sifrele(g.acik, l)); console.log("ACIK " + k.acik);
} else {
  const s = await gec.get(); if (!s.exists) throw new Error("anahtar yok");
  const o = coz(s.get("ozel"), g.paket); let n = 0;
  for (const [u, i] of Object.entries(o)) { const r = db.doc(`destekAd/${u}`); if (!ekip.includes(u) || !/^[A-Za-zÇĞİÖŞÜçğıöşü ]{2,20}$/.test(i) || (await r.get()).exists) { console.log("atlandı"); continue; } await r.set({ i, by: u, ts: admin.firestore.FieldValue.serverTimestamp() }); n++; }
  await gec.delete(); console.log("YAZILDI " + n);
}
