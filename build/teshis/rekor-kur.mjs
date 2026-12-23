// BİR KERELİK (23 Aralık 2026): panelin rekor kartı boş başlamasın diye geçmişteki en kalabalık anı istatistik/rekor'a yazar.
// Hesap: üyelerin giriş, mesaj, itiraf, yorum ve kayıt anlarından, son 5 dakikada bir şey yapmış üye sayısının en yüksek olduğu an.
// Ekip, misafir ve resmi hesap sayılmaz. Kayıtta zaten daha büyük rekor varsa dokunmaz. Sadece sayı ve saat yazdırır.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" }); const db = admin.firestore(), D = 60e3, ms = v => v && v.toMillis ? v.toMillis() : +v || 0;
const haric = new Set(); for (const b of ["admins", "mods"]) ((await db.doc("config/" + b).get()).data()?.uids || []).forEach(u => haric.add(u));
const us = (await db.collection("users").select("createdAt", "lastSeen", "guest", "resmi").get()).docs; us.forEach(d => { if (d.get("guest") || d.get("resmi")) haric.add(d.id); });
const ol = new Map(), ekle = (u, t) => { if (u && t && !haric.has(u)) (ol.get(u) || ol.set(u, []).get(u)).push(t); };
us.forEach(d => { ekle(d.id, ms(d.get("createdAt"))); ekle(d.id, ms(d.get("lastSeen"))); });
for (const q of [db.collection("accessLogs"), db.collection("posts"), db.collectionGroup("comments"), db.collectionGroup("messages"), db.collectionGroup("m")])
  (await q.select("uid", "ts", "mod").get()).docs.forEach(d => { if (!d.get("mod")) ekle(d.get("uid"), ms(d.get("ts"))); });
const e = []; for (const l of ol.values()) { l.sort((a, b) => a - b); let b = l[0], s = l[0]; for (const t of l.slice(1)) { if (t - s <= 5 * D) { s = t; continue; } e.push([b, 1], [s + 5 * D, -1]); b = s = t; } e.push([b, 1], [s + 5 * D, -1]); }
e.sort((a, b) => a[0] - b[0] || a[1] - b[1]); let n = 0, en = 0, an = 0; for (const [t, d] of e) { n += d; if (n > en) { en = n; an = t; } }
const ref = db.doc("istatistik/rekor"), eski = (await ref.get()).data();
console.log("REKOR hesap:", en, new Date(an + 3 * 36e5).toISOString().slice(0, 16), "kayıtta:", JSON.stringify(eski || null));
if (en > ((eski && eski.n) || 0)) { await ref.set({ n: en, ts: an }); console.log("REKOR yazıldı:", JSON.stringify((await ref.get()).data())); } else console.log("REKOR dokunulmadı");
