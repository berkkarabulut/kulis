// Tepki verenler (functions/tepki-veren.js) emülatörde. Tepkiler sitenin yazdığı gibi, üyenin kendi girişiyle ve gerçek kurallardan geçerek yazılır.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,database,functions,storage --project kulis-1647d "node tests/sunucu/tepki-veren.cjs"
process.env.FIRESTORE_EMULATOR_HOST = "127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST = "127.0.0.1:9099";
const path = require("path"), admin = require(path.join(__dirname, "../../functions/node_modules/firebase-admin"));
admin.initializeApp({ projectId: "kulis-1647d" }); const db = admin.firestore(), { satirYaz } = require("../../functions/tepki-veren.js");
const sorun = [], J = JSON.stringify, k = (ad, ok, not = "") => { console.log((ok ? "✅ " : "❌ ") + ad + (!ok && not !== "" ? " — " + J(not).slice(0, 500) : "")); if (!ok) sorun.push(ad) };
const dur = ms => new Promise(r => setTimeout(r, ms)), tokenlar = {};
const tok = async uid => tokenlar[uid] ||= (await (await fetch("http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=x", { method: "POST", headers: { "Content-Type": "application/json" }, body: J({ token: await admin.auth().createCustomToken(uid), returnSecureToken: true }) })).json()).idToken;
const KOK = "projects/kulis-1647d/databases/(default)/documents";
async function tep(uid, pid, yeni, eski) { // KDB.react'in yazdığı toplu işlem
  const c = `${KOK}/posts/${pid}`, art = []; if (eski) art.push({ fieldPath: "r." + eski, increment: { integerValue: -1 } }); if (yeni) art.push({ fieldPath: "r." + yeni, increment: { integerValue: 1 } });
  const r = await fetch(`http://127.0.0.1:8080/v1/${KOK}:commit`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + await tok(uid) }, body: J({ writes: [{ transform: { document: c, fieldTransforms: art } }, yeni ? { update: { name: `${c}/reactions/${uid}`, fields: { k: { stringValue: yeni }, uid: { stringValue: uid } } } } : { delete: `${c}/reactions/${uid}` }] }) });
  if (!r.ok) throw new Error("tepki yazılamadı " + uid + " " + (await r.text()).slice(0, 300));
}
const liste = async (uid, pid) => { const r = await fetch("http://127.0.0.1:5001/kulis-1647d/europe-west1/tepkiVerenler", { method: "POST", headers: { "Content-Type": "application/json", ...(uid ? { Authorization: "Bearer " + await tok(uid) } : {}) }, body: J({ data: { pid } }) }); const j = await r.json(); return j.result ? j.result.l : "hata:" + ((j.error || {}).status || r.status) };
const tv = async pid => ((await db.doc("posts/" + pid).get()).get("tv") || []).map(x => [x.u, x.k]);
const olana = async (pid, f) => { let v; for (let i = 0; i < 50; i++) { v = await tv(pid); if (f(v)) return v; await dur(400) } return v };
const u = i => "tepkiuye" + String(i).padStart(4, "0"), Y = u(0);
(async () => {
  const T = admin.firestore.FieldValue.serverTimestamp(), r = { begen: 0, bende: 0, saril: 0, yok: 0 };
  for (let i = 0; i < 12; i++) { await admin.auth().createUser({ uid: u(i), email: `t${i}@ornek.com`, emailVerified: true }); await db.doc("users/" + u(i)).set({ n: "uye" + i }) }
  await db.doc("posts/adli").set({ t: "itiraf", uid: Y, ts: T, cm: 0, r }); await db.doc("posts/anonim").set({ t: "itiraf", uid: "anon", anon: true, ts: T, cm: 0, r }); await db.doc("anonOwners/anonim").set({ uid: Y });
  await db.doc("posts/sahipsiz").set({ t: "itiraf", uid: "anon", anon: true, ts: T, cm: 0, r });
  let v;
  await tep(u(1), "adli", "begen"); v = await olana("adli", x => x.length === 1); k("İlk tepki satıra düştü", J(v) === J([[u(1), "begen"]]), v);
  await tep(u(2), "adli", "bende"); v = await olana("adli", x => x.length === 2); k("Yeni gelen başa geçti", v[0] && v[0][0] === u(2), v);
  await tep(u(1), "adli", "saril", "begen"); v = await olana("adli", x => x[0] && x[0][1] === "saril"); k("Tepkisini değiştiren bir kez duruyor", v.length === 2 && v[0][0] === u(1), v);
  await tep(u(2), "adli", null, "bende"); v = await olana("adli", x => x.length === 1); k("Geri alan hemen düştü", J(v) === J([[u(1), "saril"]]), v);
  await Promise.all([3, 4, 5, 6, 7, 8, 9].map(i => tep(u(i), "adli", "guldum"))); v = await olana("adli", x => x.length === 6); await dur(2500); v = await tv("adli"); k("Aynı anda 7 kişi: satırda 6, tekrar yok", v.length === 6 && new Set(v.map(x => x[0])).size === 6, v);
  const sil = v[0][0]; await tep(sil, "adli", null, "guldum"); v = await olana("adli", x => x.length === 6 && !x.some(y => y[0] === sil)); k("Satırdan biri çıkınca dışarıdaki giriyor", v.length === 6 && !v.some(x => x[0] === sil), v);
  let l = await liste(u(1), "adli"); k("Liste: 7 kişi, hepsi bir kez", l.length === 7 && new Set(l.map(x => x[0])).size === 7, l);
  const c = (await db.doc("posts/adli").get()).get("r"); k("Sayılar değişmedi", c.saril === 1 && c.guldum === 6 && c.begen === 0, c);
  // --- kim görünmez ---
  await db.doc(`users/${u(1)}/blocks/${u(3)}`).set({ ts: T }); await db.doc(`users/${u(1)}/engelleyen/${u(4)}`).set({ ts: T }); await db.doc("askida/" + u(5)).set({ ts: T }); await db.doc("bans/" + u(6)).set({ ts: T });
  l = (await liste(u(1), "adli")).map(x => x[0]); k("Engellediği, onu engelleyen, askıdaki ve banlı listede yok", ![3, 4, 5, 6].some(i => l.includes(u(i))) && l.includes(u(1)), l);
  l = (await liste(u(10), "adli")).map(x => x[0]); k("Başkasının engeli bana karışmıyor", [3, 4].filter(i => u(i) !== sil).every(i => l.includes(u(i))) && !l.includes(u(5)) && !l.includes(u(6)), l);
  k("Girişsiz liste alınamaz", String(await liste(null, "adli")).startsWith("hata"), ""); k("Olmayan itiraf", String(await liste(u(1), "yokboyle")).startsWith("hata"), "");
  // --- anonim: yazan kendini ele vermez ---
  await tep(Y, "anonim", "begen"); await dur(4000); v = await tv("anonim"); l = await liste(u(10), "anonim"); k("Anonimde yazanın kendi tepkisi satırda ve listede yok", !v.length && Array.isArray(l) && !l.length, { v, l });
  await tep(u(7), "anonim", "bende"); v = await olana("anonim", x => x.length); await tep(Y, "anonim", "saril", "begen"); await dur(3000); v = await tv("anonim"); l = await liste(u(10), "anonim"); k("Başkası tepki verince sadece o var", J(v) === J([[u(7), "bende"]]) && J(l) === J([[u(7), "bende"]]), { v, l });
  l = await liste(Y, "anonim"); k("Yazanın kendisine giden cevap da aynı", J(l) === J([[u(7), "bende"]]), l);
  await tep(u(8), "sahipsiz", "begen"); await dur(3000); v = await tv("sahipsiz"); l = await liste(u(10), "sahipsiz"); k("Yazanı bilinmeyen anonimde hiç ad yok", !v.length && Array.isArray(l) && !l.length, { v, l });
  // --- eski itiraflar: doldurma işi ---
  await db.doc("posts/eski").set({ t: "itiraf", uid: Y, ts: T, cm: 0, r: { ...r, begen: 2 } }); for (const i of [1, 2]) await db.doc(`posts/eski/reactions/${u(i)}`).set({ k: "begen", uid: u(i) }); await dur(4000); await db.doc("posts/eski").update({ tv: admin.firestore.FieldValue.delete() });
  k("Eski itiraf doluyor", await satirYaz(db, "eski") === true && (await tv("eski")).length === 2, await tv("eski")); const t0 = (await db.doc("posts/eski").get()).updateTime.toMillis(); k("İkinci kez çalışınca yazmıyor", await satirYaz(db, "eski") === false && (await db.doc("posts/eski").get()).updateTime.toMillis() === t0);
  // --- silinen itiraf ---
  await db.doc("posts/eski").delete(); await db.doc(`posts/eski/reactions/${u(1)}`).delete(); await dur(3000); k("Silinen itiraf geri oluşmuyor", !(await db.doc("posts/eski").get()).exists);
  console.log(sorun.length ? "SORUN: " + sorun.length : "HEPSİ TEMİZ"); process.exit(sorun.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2) });
// Alan adları: u = üye, k = tepki türü
