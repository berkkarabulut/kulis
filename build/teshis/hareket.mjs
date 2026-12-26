// Gün gün, bu saate kadar: itiraf, aktif üye (kadın/erkek), istatistik alanları. Sadece sayı.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore(), S = 36e5, tr = t => new Date(t + 3 * S), gun = t => tr(t).toISOString().slice(0, 10), P = (...a) => console.log("R", ...a), simdi = Date.now();
const bas0 = new Date(gun(simdi) + "T00:00:00+03:00").getTime(), sf = simdi - bas0, H = Math.floor(sf / S), ms = v => v && v.toMillis ? v.toMillis() : (typeof v === "number" ? v : 0);
const us = (await db.collection("users").get()).docs.filter(d => !d.get("guest")); const g = {}; us.forEach(d => g[d.id] = d.get("g"));
P("toplam üye", us.length, "kadın", us.filter(d => d.get("g") === "Kadın").length, "erkek", us.filter(d => d.get("g") === "Erkek").length);
P("kullanıcı alanları", Object.keys(us[us.length - 1].data()).join(","));
for (const alan of ["lastSeen", "son", "sonGorulme", "seenAt", "lastActive"]) { const l = us.filter(d => ms(d.get(alan)) > bas0); if (l.length) P("bugün aktif (" + alan + ")", l.length, "K", l.filter(d => d.get("g") === "Kadın").length, "| son 7 gün", us.filter(d => ms(d.get(alan)) > simdi - 7 * 24 * S).length); }
for (let n = 5; n >= 0; n--) { const d = (await db.doc("istatistik/" + gun(bas0 - n * 24 * S + S)).get()).data() || {}, sa = d.sa || {}; const o = {};
  for (const [k, h] of Object.entries(sa)) { const t = Object.entries(h || {}).filter(([x]) => +x <= H).reduce((a, [, v]) => a + (+v || 0), 0); if (t && !/^k_|sehir/.test(k)) o[k] = t; }
  P(gun(bas0 - n * 24 * S + S), n === 5 || n === 0 ? "" : "", JSON.stringify(Object.fromEntries(Object.entries(o).filter(([k]) => /itiraf|mesaj|msj|istek|eslesme|eşleş|begen|yorum|aktif|giris|uye|sohbet|arama|perde|post|chat|dm/i.test(k)))), "gün:", JSON.stringify(Object.fromEntries(Object.entries(d).filter(([k, v]) => typeof v === "number" && /itiraf|mesaj|msj|istek|eslesme|begen|yorum|aktif|uye|sohbet|arama|perde|post|chat|dm/i.test(k))))); }
for (const kol of ["posts", "confessions", "itiraflar"]) { try { const q = (await db.collection(kol).where("ts", ">=", new Date(bas0 - 5 * 24 * S)).get()).docs; if (q.length) { for (let n = 5; n >= 0; n--) { const b = bas0 - n * 24 * S, l = q.filter(d => ms(d.get("ts")) >= b && ms(d.get("ts")) < b + sf); P(kol, gun(b + S), l.length); } } } catch (e) { P(kol, "yok"); } }
process.exit(0);
