// Panelin Rekorlar ekranı için: günlük sayaçlarda hangi günler, hangi sayılar var (sadece okur, sadece sayı yazar)
import admin from "firebase-admin"; admin.initializeApp({ projectId: "kulis-1647d" }); const db = admin.firestore();
const gun = ms => new Date(ms + 3 * 36e5).toISOString().slice(0, 10), say = {};
for (const d of (await db.collection("posts").select("ts").get()).docs) { const t = d.get("ts"), g = gun(t && t.toMillis ? t.toMillis() : +t || 0); say[g] = (say[g] || 0) + 1; }
for (const d of (await db.collection("istatistik").get()).docs) { const x = d.data(); if (!/^\d{4}-\d\d-\d\d$/.test(d.id)) { console.log("RKL belge", d.id, d.id === "rekor" ? JSON.stringify(x) : Object.keys(x).length); continue; }
  const o = {}; for (const [k, v] of Object.entries(x)) if (typeof v === "number" && (/^[eg]_/.test(k) || ["misafir", "misafir_t", "itiraf", "yorum", "tepki", "uygKurulum", "iosKurulum", "ilkItiraf"].includes(k))) o[k] = v; console.log("RKL", d.id, JSON.stringify(o), "itirafBelge", say[d.id] || 0); }
console.log("RKL itiraf günler", JSON.stringify(say));
