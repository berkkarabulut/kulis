// Salt okunur: linkini paylaşanlar, davetle gelen üyeler, anonim soru linkinden gelen sorular. Kayıtlar herkese açık: SADECE SAYI yazar.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore(), ekip = new Set(); for (const b of ["admins", "mods"]) ((await db.doc("config/" + b).get()).get("uids") || []).forEach(u => ekip.add(u));
const us = (await db.collection("users").select("guest", "resmi").get()).docs.filter(d => !d.get("guest") && !d.get("resmi")).map(d => d.id), A = (o, k, n = 1) => o[k] = (o[k] || 0) + n, S = { uye: {}, ekip: {} };
for (let i = 0; i < us.length; i += 25) await Promise.all(us.slice(i, i + 25).map(async id => {
  const o = ekip.has(id) ? S.ekip : S.uye, [g, r, s] = await Promise.all([db.doc(`users/${id}/private/gorev`).get(), db.doc(`users/${id}/private/ref`).get(), db.collection(`users/${id}/sorular`).select("cevap").get()]), R = r.data() || {}, n = (R.uids || []).length;
  if (g.get("paylas")) { A(o, "paylasDokunan"); if (n) A(o, "paylasDokunanDavetli"); if (s.size) A(o, "paylasDokunanSoruAlan") }
  if (n) { A(o, "davetEden"); A(o, "gelen", n); A(o, "gelen2gun", R.aktif || 0); A(o, "enCok", 0); o.enCok = Math.max(o.enCok, n) }
  if (R.geldi) A(o, "davetleGelen"); if (s.size) { A(o, "soruAlan"); A(o, "soru", s.size) }
}));
for (const [k, v] of Object.entries(S)) console.log("LINK " + k + " " + JSON.stringify(v));
for (const c of await db.listCollections()) if (/stat|sayac|olay|huni/i.test(c.id)) { const T = {}; const q = await c.limit(400).get(); q.docs.forEach(d => { const gez = (o, p) => { for (const [k, v] of Object.entries(o)) if (typeof v === "number") { if (/soru_(sayfa|gonder|katil|link)|gorev_paylas|davet|ref/i.test(p + k)) A(T, (p + k).replace(/\d{4}-\d\d-\d\d/g, "G").slice(0, 50), v) } else if (v && v.constructor === Object) gez(v, p + k + ".") }; gez(d.data(), "") }); console.log("LINK koleksiyon " + c.id + " " + q.size + " " + JSON.stringify(T).slice(0, 900)) }
process.exit(0);
