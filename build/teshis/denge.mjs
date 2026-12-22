// Kadın-erkek dengesi ve mesajlaşma (sadece okur, sadece sayı basar; ad, uid ve mesaj metni yazmaz).
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore();
const G = 864e5, now = Date.now();
const gun = ms => new Date(ms + 3 * 36e5).toISOString().slice(5, 10);
const ms = t => t && t.toMillis ? t.toMillis() : (typeof t === "number" ? t : 0);
const ekip = new Set(["kulismoderator"]);
for (const p of ["admins", "mods", "moderators", "owners"]) ((await db.doc("config/" + p).get()).data()?.uids || []).forEach(u => ekip.add(u));
const U = new Map();
(await db.collection("users").get()).docs.forEach(d => { if (ekip.has(d.id)) return; const x = d.data(); U.set(d.id, { g: x.g === "Kadın" ? "k" : x.g === "Erkek" ? "e" : "?", h: String(x.g), c: ms(x.createdAt), l: ms(x.lastSeen) }); });
const L = [...U.values()], say = (a, f) => ["k", "e"].map(g => (g === "k" ? "kadın " : "erkek ") + a.filter(x => x.g === g && f(x)).length).join(", ");
const med = a => { a = [...a].sort((x, y) => x - y); return a.length ? a[Math.floor(a.length / 2)] : 0; };
console.log("cinsiyet değerleri:", JSON.stringify(L.reduce((o, x) => (o[x.h] = (o[x.h] || 0) + 1, o), {})));
console.log("ekip hariç tutulan:", ekip.size, "| ÜYE", L.length, "|", say(L, () => true));
for (const n of [1, 3, 7]) console.log(`son ${n * 24} saatte aktif:`, say(L, x => now - x.l < n * G));
console.log("bugün aktif:", say(L, x => gun(x.l) === gun(now)));
for (let i = 13; i >= 0; i--) console.log("YENİ", gun(now - i * G), say(L, x => gun(x.c) === gun(now - i * G)));
// itiraf yazan (yazmayan üye mesaj atamaz)
const yazan = new Set();
(await db.collection("posts").select("uid").get()).docs.forEach(d => yazan.add(d.get("uid")));
(await db.collection("anonOwners").select("uid").get()).docs.forEach(d => yazan.add(d.get("uid")));
for (const [u, x] of U) x.y = yazan.has(u);
console.log("itiraf yazmış:", say(L, x => x.y), "| son 7 gün aktif olup yazmış:", say(L, x => x.y && now - x.l < 7 * G));
// sohbet ve istekler (reddedilen/silinen belgeler artık yok)
const C = (await db.collection("chats").select("members", "reqBy", "status", "match", "n", "lastBy", "lastAt").get()).docs.map(d => ({ id: d.id, t: d.createTime.toMillis(), ...d.data() })).filter(c => c.members?.every(m => U.has(m)));
const cMap = new Map(C.map(c => [c.id, c]));
const ist = C.filter(c => !c.match && c.reqBy).map(c => ({ ...c, kim: c.reqBy, kime: c.members.find(m => m !== c.reqBy) }));
const yon = c => U.get(c.kim).g + ">" + U.get(c.kime).g;
for (const [ad, gn] of [["son 3 gün", 3], ["son 7 gün", 7], ["hepsi", 999]]) for (const y of ["e>k", "k>e", "k>k", "e>e"]) {
  const a = ist.filter(c => yon(c) === y && now - c.t < gn * G); if (!a.length) continue;
  console.log(`İSTEK ${ad} ${y}: ${a.length} | kabul ${a.filter(c => c.status === "open").length} | bekleyen ${a.filter(c => c.status === "wait").length} | atan kişi ${new Set(a.map(c => c.kim)).size} | alan kişi ${new Set(a.map(c => c.kime)).size}`);
}
for (let i = 9; i >= 0; i--) { const g = gun(now - i * G), a = ist.filter(c => gun(c.t) === g); console.log("İSTEK GÜN", g, "e>k", a.filter(c => yon(c) === "e>k").length, "| k>e", a.filter(c => yon(c) === "k>e").length, "| eşleşme", C.filter(c => c.match && gun(c.t) === g).length); }
const e7 = {}; ist.filter(c => yon(c) === "e>k" && now - c.t < 7 * G).forEach(c => e7[c.kim] = (e7[c.kim] || 0) + 1);
const es = Object.values(e7).sort((a, b) => b - a); console.log("son 7 gün kadına istek atan erkek başına:", es.join(","), "| ilk 3'ün payı %", Math.round(100 * es.slice(0, 3).reduce((a, b) => a + b, 0) / (es.reduce((a, b) => a + b, 0) || 1)));
// yaş/mesaj ayarı
const ids = [...U.keys()], A = {}, tok = {};
for (let i = 0; i < ids.length; i += 25) await Promise.all(ids.slice(i, i + 25).map(async u => { A[u] = (await db.doc(`users/${u}/settings/main`).get()).data() || {}; tok[u] = (await db.collection(`users/${u}/push`).limit(1).get()).size; }));
for (const g of ["k", "e"]) { const a = ids.filter(u => U.get(u).g === g); console.log(g, "| mesaj ayarı eşleşme/kimse:", a.filter(u => A[u].dm && A[u].dm !== "herkes").length, "| yaş aralığını daraltan:", a.filter(u => (A[u].yasMin || 18) > 18 || (A[u].yasMax || 60) < 60).length, "| telefon bildirimi açık:", a.filter(u => tok[u]).length, "/", a.length); }
// beğeni
const B = (await db.collection("likes").select("from", "to", "ts").get()).docs.map(d => ({ f: d.get("from"), k: d.get("to"), t: ms(d.get("ts")) || d.createTime.toMillis() })).filter(x => U.has(x.f) && U.has(x.k));
for (const y of ["e>k", "k>e"]) { const a = B.filter(x => U.get(x.f).g + ">" + U.get(x.k).g === y && now - x.t < 7 * G); console.log("BEĞENİ son 7 gün", y, a.length, "| atan", new Set(a.map(x => x.f)).size, "| alan", new Set(a.map(x => x.k)).size); }
// mesajlar: sadece kim, ne zaman (metin okunmaz)
const M = [];
await new Promise((ok, h) => db.collectionGroup("messages").select("uid", "ts", "mod", "kind").stream().on("data", d => {
  const c = d.ref.parent.parent; if (!c || c.parent.id !== "chats" || !cMap.has(c.id)) return; const u = d.get("uid"); if (!U.has(u) || d.get("mod") || d.get("kind") === "call") return;
  M.push({ c: c.id, u, t: ms(d.get("ts")) || d.createTime.toMillis() }); }).on("end", ok).on("error", h));
for (let i = 9; i >= 0; i--) { const g = gun(now - i * G), a = M.filter(m => gun(m.t) === g); console.log("MESAJ GÜN", g, ["k", "e"].map(x => { const b = a.filter(m => U.get(m.u).g === x); return `${x === "k" ? "kadın" : "erkek"} ${b.length} mesaj/${new Set(b.map(m => m.u)).size} kişi`; }).join(" | ")); }
const yz = {}; M.forEach(m => (yz[m.c] || (yz[m.c] = new Set())).add(m.u));
const ac = C.filter(c => c.status !== "wait" && now - c.t < 7 * G && c.members.some(m => U.get(m).g === "k") && c.members.some(m => U.get(m).g === "e"));
const kd = c => c.members.find(m => U.get(m).g === "k"), er = c => c.members.find(m => U.get(m).g === "e"), v = (c, u) => !!yz[c.id]?.has(u);
for (const [ad, a] of [["eşleşme", ac.filter(c => c.match)], ["kabul edilen istek", ac.filter(c => !c.match)]]) console.log(`SOHBET son 7 gün ${ad}: ${a.length} | iki taraf da yazdı ${a.filter(c => v(c, kd(c)) && v(c, er(c))).length} | sadece kadın yazdı ${a.filter(c => v(c, kd(c)) && !v(c, er(c))).length} | sadece erkek yazdı ${a.filter(c => !v(c, kd(c)) && v(c, er(c))).length} | kimse yazmadı ${a.filter(c => !yz[c.id]).length}`);
// yeni üyenin karşı cinsten gördüğü ilgi
const ilk = {}; // üye -> karşı cinsten gelen ilk istek/mesaj zamanı ve kişi sayısı
C.forEach(c => c.members.forEach(m => { const o = c.members.find(x => x !== m); if (U.get(o).g === U.get(m).g) return; const gelen = M.filter(z => z.c === c.id && z.u === o); if (!gelen.length) return; const t = Math.min(...gelen.map(z => z.t)); const r = ilk[m] || (ilk[m] = { t, n: 0 }); r.t = Math.min(r.t, t); r.n++; }));
for (const g of ["k", "e"]) for (const [ad, a, b] of [["son 1-4 gün katılan", 1, 4], ["4-8 gün önce katılan", 4, 8]]) {
  const s = ids.filter(u => U.get(u).g === g && now - U.get(u).c >= a * G && now - U.get(u).c < b * G); if (!s.length) continue;
  const f = s.filter(u => ilk[u]), geri = u => U.get(u).l - U.get(u).c > G;
  console.log(`İLGİ ${g} ${ad}: ${s.length} kişi | karşı cinsten mesaj alan ${f.length} | ilk 24 saatte alan ${f.filter(u => ilk[u].t - U.get(u).c < G).length} | alan kişi sayısı medyan ${med(s.map(u => ilk[u]?.n || 0))} | itiraf yazan ${s.filter(u => U.get(u).y).length} | 24 saatten sonra geri gelen ${s.filter(geri).length} | mesaj alıp geri gelen ${f.filter(geri).length}/${f.length} | almayıp geri gelen ${s.filter(u => !ilk[u] && geri(u)).length}/${s.length - f.length}`);
}
const ak = ids.filter(u => now - U.get(u).l < 3 * G);
for (const g of ["k", "e"]) { const s = ak.filter(u => U.get(u).g === g), n = s.map(u => ilk[u]?.n || 0); console.log(`SON 3 GÜN AKTİF ${g}: ${s.length} | hiç mesaj almamış ${n.filter(x => !x).length} | 1-2 kişi ${n.filter(x => x > 0 && x < 3).length} | 3-5 ${n.filter(x => x > 2 && x < 6).length} | 6+ ${n.filter(x => x > 5).length} | hiç mesaj atmamış ${s.filter(u => !M.some(m => m.u === u)).length} | bunlardan itiraf yazmamış ${s.filter(u => !M.some(m => m.u === u) && !U.get(u).y).length}`); }
for (let i = 6; i >= 0; i--) { const g = new Date(now - i * G + 3 * 36e5).toISOString().slice(0, 10), d = (await db.doc("istatistik/" + g).get()).data() || {}; console.log("SAYAÇ", g, Object.keys(d).filter(k => /^(e_istek|e_esles|e_mesaj|e_mk|kayitAc_t|obBitti_t|k_r\d+_t|ziyaret_t|tekil|acilis_t|z_t|v_t)$/.test(k)).sort().map(k => k + ":" + d[k]).join(" ")); }
