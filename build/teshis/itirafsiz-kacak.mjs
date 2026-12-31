// Yayında itirafı olmayıp kilitten (31 Aralık 2026 23:43 TR) SONRA mesaj atabilen üyeler. Salt okunur: kimlik, ad, mesaj içeriği yazdırmaz, sadece sayı ve saat.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore(), ms = v => v && v.toMillis ? v.toMillis() : (typeof v === "number" ? v : 0), T0 = Date.parse(process.env.T0 || "2026-12-31T20:43:00Z");
const tr = t => t ? new Date(t + 3 * 36e5).toISOString().slice(5, 16) : "-";
const [us, ps, ao, ch, dn, bs, dur, ls, ...ek] = await Promise.all([db.collection("users").get(), db.collection("posts").select("uid").get(), db.collection("anonOwners").get(), db.collection("chats").select("members").get(), db.collection("denetim").where("k", "==", "itirafSilK").select("by", "ts").get(), db.collection("bans").get(), db.collection("itirafDurum").select().get(), db.doc("itirafDurum/_liste").get(), ...["admins", "mods", "moderators"].map(k => db.doc("config/" + k).get())]);
const ekip = new Set(ek.flatMap(d => d.exists ? d.data().uids || [] : [])), pid = new Set(ps.docs.map(d => d.id)), var_ = new Set(ps.docs.map(d => d.data().uid)), anonY = new Set(ao.docs.map(d => d.data().uid)), silY = new Set(dn.docs.map(d => d.data().by)), D = new Set(dur.docs.map(d => d.id)), L = new Set(Object.keys(ls.get("l") || {}));
ao.docs.forEach(d => { if (pid.has(d.id)) var_.add(d.data().uid) });
const aday = us.docs.filter(u => { const v = u.data(); return !v.guest && !v.askida && !v.resmi && !ekip.has(u.id) && !var_.has(u.id) }), A = new Map(aday.map(u => [u.id, { t: 0, s: 0, k: new Set(), ks: new Set(), son: 0, u: u.data() }]));
for (const c of ch.docs) for (const u of c.data().members || []) { const a = A.get(u); if (!a) continue;
  for (const m of (await c.ref.collection("messages").where("uid", "==", u).select("ts").get()).docs) { const t = ms(m.get("ts")); a.t++; a.k.add(c.id); if (t > T0) { a.s++; a.ks.add(c.id) } if (t > a.son) a.son = t; } }
const rl = await db.getAll(...aday.map(u => db.doc(`users/${u.id}/meta/rl`)));
const R = new Map(rl.map((d, i) => [aday[i].id, d.exists ? ms(d.get("postAt")) : 0]));
const l = [...A].filter(([, a]) => a.t).sort((x, y) => y[1].s - x[1].s || y[1].t - x[1].t);
console.log(`SAYI itirafı olmayan ${aday.length} | mesaj atmış ${l.length} | kilitten sonra mesaj atmış ${l.filter(([, a]) => a.s).length} | sunucu listesinde ${L.size}`);
l.filter(([, a]) => a.s || a.t > 100).slice(0, 60).forEach(([id, a], i) => console.log(`SAYI ${i + 1}) toplam ${a.t} mesaj ${a.k.size} sohbet | kilitten sonra ${a.s} mesaj ${a.ks.size} sohbet, son ${tr(a.son)} | üyelik ${tr(ms(a.u.createdAt))} | ${R.get(id) ? "postAt " + tr(R.get(id)) : "postAt yok"} | anonim yazmış ${anonY.has(id) ? "E" : "H"} | silmiş ${silY.has(id) ? "E" : "H"} | belge ${D.has(id) ? "E" : "H"} liste ${L.has(id) ? "E" : "H"} | ban ${bs.docs.some(b => b.id === id) ? "E" : "H"}`));
