// Bir kerelik (24 Aralık 2026 23:39, Berk: "bildirimi şimdi at"): 25 Aralık 19:30'a kurulu kadın üye duyurusunu şimdi gönderir.
// Metin, alıcılar ve "bir kez gider" kilidi functions/kadin.js > kadinDuyuru ile aynı. Kilit yazıldığı için yarınki kendiliğinden gitmez, bu dosya ikinci kez çalışırsa da göndermez.
import admin from "firebase-admin";
import fs from "node:fs";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore(), FV = admin.firestore.FieldValue, src = fs.readFileSync("functions/kadin.js", "utf8");
const al = ad => { const m = src.match(new RegExp(`const ${ad} = "([^"]+)";`)); if (!m) throw new Error(ad + " bulunamadı"); return m[1] };
const BASLIK = al("BASLIK"), METIN = al("METIN"); if (!/kadınlar için güvenli/.test(BASLIK) || METIN.length > 180) throw new Error("metin beklenen değil");
const ms = v => v && v.toMillis ? v.toMillis() : (typeof v === "number" ? v : 0);
const us = await db.collection("users").where("g", "==", "Kadın").get(), bans = new Map((await db.collection("bans").get()).docs.map(d => [d.id, d.data()]));
const banli = id => { const b = bans.get(id); return !!b && !(ms(b.until) && ms(b.until) <= Date.now()) };
try { await db.doc("tanitim/_kadin20261225").create({ ts: Date.now(), elle: true }) } catch (e) { console.log("DUYURU zaten gitmiş, gönderilmedi"); process.exit(0) }
const dRef = db.collection("duyurular").doc(); await dRef.set({ metin: METIN, kanal: "bildirim", by: "sistem", kisi: 0, hedef: "kadin", hedefN: "Kadın üyeler", ts: FV.serverTimestamp() });
let gitti = 0, atla = 0, hata = 0;
for (let i = 0; i < us.docs.length; i += 25) await Promise.all(us.docs.slice(i, i + 25).map(async u => { const v = u.data();
  if (v.guest || v.askida || v.resmi || banli(u.id)) { atla++; return }
  try { await db.collection(`users/${u.id}/notifs`).add({ type: "duyuru", bas: BASLIK, text: METIN, go: { anlat: 1 }, did: dRef.id, ts: FV.serverTimestamp(), read: false }); gitti++ } catch (e) { hata++ } }));
await dRef.update({ kisi: gitti, hedefN: `Kadın üyeler (${gitti})` }); await db.doc("tanitim/_kadin20261225").set({ gitti }, { merge: true });
console.log("DUYURU gitti", gitti, "| atlanan", atla, "| hata", hata);
await new Promise(r => setTimeout(r, 30000));
