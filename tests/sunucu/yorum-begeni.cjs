// Yorum beğenisi bildirimi (functions/yorum-begeni.js) emülatörde. Oylar sitenin yazdığı gibi, üyenin kendi girişiyle ve gerçek kurallardan geçerek yazılır.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,database,functions,storage --project kulis-1647d "node tests/sunucu/yorum-begeni.cjs"
process.env.FIRESTORE_EMULATOR_HOST = "127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST = "127.0.0.1:9099";
const path = require("path"), admin = require(path.join(__dirname, "../../functions/node_modules/firebase-admin"));
admin.initializeApp({ projectId: "kulis-1647d" }); const db = admin.firestore();
const sorun = []; const k = (ad, ok, not = "") => { console.log((ok ? "✅ " : "❌ ") + ad + (!ok && not !== "" ? " — " + JSON.stringify(not).slice(0, 500) : "")); if (!ok) sorun.push(ad); };
const bekle = ms => new Promise(r => setTimeout(r, ms));
const tokenlar = {};
const tok = async uid => tokenlar[uid] ||= (await (await fetch("http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=x", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: await admin.auth().createCustomToken(uid), returnSecureToken: true }) })).json()).idToken;
const KOK = "projects/kulis-1647d/databases/(default)/documents";
// KDB.yorumOy'un yazdığı toplu işlem: sayaç + oy belgesi
async function oy(uid, cid, yeni, eski, pid = "p1") {
  const c = `${KOK}/posts/${pid}/comments/${cid}`, art = [];
  if (eski && eski !== yeni) art.push({ fieldPath: eski, increment: { integerValue: -1 } });
  if (yeni && yeni !== eski) art.push({ fieldPath: yeni, increment: { integerValue: 1 } });
  const writes = [{ transform: { document: c, fieldTransforms: art } }, yeni ? { update: { name: `${c}/oy/${uid}`, fields: { k: { stringValue: yeni } } } } : { delete: `${c}/oy/${uid}` }];
  const r = await fetch(`http://127.0.0.1:8080/v1/${KOK}:commit`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + await tok(uid) }, body: JSON.stringify({ writes }) });
  if (!r.ok) throw new Error("oy yazılamadı " + uid + " " + cid + " " + (await r.text()).slice(0, 300));
}
const begeniler = async uid => (await db.collection(`users/${uid}/notifs`).get()).docs.filter(d => d.get("type") === "cmbeg").map(d => ({ id: d.id, ...d.data() }));
const gelsin = async (uid, n) => { let l; for (let i = 0; i < 60; i++) { l = await begeniler(uid); if (l.length >= n) break; await bekle(500); } return l; };
const A = "ayseayse0001", B = "burakburak01", C = "cemcemcem001", D = "denizdeniz01", Y = "yoneticiyon1";
(async () => {
  const T = admin.firestore.FieldValue.serverTimestamp();
  for (const [u, n] of [[A, "ayse"], [B, "burak"], [C, "cem"], [D, "deniz"], [Y, "yon"]]) { await admin.auth().createUser({ uid: u, email: n + "@ornek.com", emailVerified: true }); await db.doc(`users/${u}`).set({ n }); }
  await db.doc("posts/p1").set({ t: "itiraf", uid: D, ts: T, cm: 5 });
  const cm = (id, d) => db.doc(`posts/p1/comments/${id}`).set({ t: "yorum", ts: T, a: { n: "x" }, ...d });
  await cm("adli", { uid: A }); await cm("anonim", { uid: "anon", anon: true }); await db.doc("anonCmOwners/anonim").set({ uid: A, pid: "p1" });
  await cm("adminli", { uid: "anon", anon: true, adm: { id: Y, n: "Yon" } }); await db.doc("anonCmOwners/adminli").set({ uid: Y, pid: "p1" });
  await cm("sahipsiz", { uid: "anon", anon: true }); await cm("engelli", { uid: D }); await db.doc(`users/${D}/blocks/${B}`).set({ ts: T });

  await oy(B, "adli", "up"); let l = await gelsin(A, 1), n = l[0] || {};
  k("Adlı yoruma beğeni: sahibine bildirim geldi", l.length === 1 && n.from === B && n.text === "yorumunu beğendi" && n.read === false, l);
  k("Dokununca o itirafa gidiyor", n.go && n.go.post === "p1", n.go);
  const c0 = (await db.doc("posts/p1/comments/adli").get()).data(); k("Beğeni sayısı 1", c0.up === 1, c0);

  await oy(B, "adli", null, "up"); await oy(B, "adli", "up"); await bekle(4000);
  l = await begeniler(A); k("Geri alıp yeniden basınca ikinci bildirim yok", l.length === 1, l);
  await oy(B, "adli", "down", "up"); await oy(B, "adli", "up", "down"); await bekle(4000);
  l = await begeniler(A); k("👎 yapıp 👍'ya dönünce de ikinci bildirim yok", l.length === 1, l);

  await oy(C, "adli", "down"); await bekle(4000);
  l = await begeniler(A); k("👎 bildirim göndermiyor", l.length === 1, l);
  await oy(C, "adli", "up", "down"); l = await gelsin(A, 2);
  k("👎'den 👍'ya dönen kişi için bildirim geliyor", l.length === 2 && l.some(x => x.from === C), l);

  await oy(B, "anonim", "up"); l = (await gelsin(A, 3)).filter(x => x.text === "anonim yorumunu beğendi");
  k("Anonim yoruma beğeni: gerçek sahibine geldi", l.length === 1 && l[0].from === B, l);
  k("Anonim yorumun belgesinde sahibi yazmıyor", !JSON.stringify((await db.doc("posts/p1/comments/anonim").get()).data()).includes(A));
  const oku = await fetch(`http://127.0.0.1:8080/v1/${KOK}/users/${A}/notifs/cb_anonim_${B}`, { headers: { Authorization: "Bearer " + await tok(B) } });
  k("Beğenen, yorum sahibinin bildirimini okuyamıyor", oku.status === 403, oku.status);

  await oy(B, "adminli", "up"); l = await gelsin(Y, 1); k("Admin yorumuna beğeni: yazan admine geldi", l.length === 1 && l[0].text === "admin yorumunu beğendi", l);

  await oy(B, "engelli", "up"); await oy(A, "adli", "up"); await oy(B, "sahipsiz", "up"); await bekle(4000);
  l = await begeniler(D); k("Engellediği kişinin beğenisi bildirilmiyor", l.length === 0, l);
  l = await begeniler(A); k("Kendi yorumunu beğenene bildirim yok", !l.some(x => x.from === A), l);
  k("Sahibi bilinmeyen anonim yorum kimseye gitmiyor", !(await db.doc("users/anon/notifs/cb_sahipsiz_" + B).get()).exists);

  // ---- Yanıt: her yolda haber gidiyor, telefonda ve mailde "Yorumuna yanıt geldi" yazıyor
  const yanit = require(path.join(__dirname, "../../functions/yanit.js")), BAS = { cm: "Yeni yorum", react: "İtirafına tepki" };
  const cmler = async u => (await db.collection(`users/${u}/notifs`).get()).docs.map(d => d.data()).filter(x => x.type === "cm");
  const cmGelsin = async u => { let y; for (let i = 0; i < 60; i++) { y = await cmler(u); if (y.length) break; await bekle(500); } return y; };
  await db.doc("posts/itiraf000002").set({ t: "itiraf", uid: D, ts: T, cm: 1 }); await db.doc("posts/itiraf000002/comments/an2").set({ t: "yorum", ts: T, a: { n: "Anonim" }, uid: "anon", anon: true }); await db.doc("anonCmOwners/an2").set({ uid: C, pid: "itiraf000002" });
  await db.doc("posts/itiraf000002/comments/y1").set({ t: "aynen öyle", ts: T, a: { n: "burak" }, uid: B, re: { id: "an2", n: "Anonim" } }); l = await cmGelsin(C);
  k("Anonim yoruma takma adla yanıt: sahibine geldi, yanıt sayılıyor", l.length === 1 && l[0].from === B && yanit.yanitMi(l[0]), l);
  await db.doc("posts/itiraf000002/comments/adliyorum02").set({ t: "yorum", ts: T, a: { n: "yon" }, uid: Y });
  const ay = await (await fetch("http://127.0.0.1:5001/kulis-1647d/europe-west1/anonimYorum", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + await tok(B) }, body: JSON.stringify({ data: { pid: "itiraf000002", t: "bence de", re: { id: "adliyorum02" } } }) })).json();
  l = ay.result ? await cmGelsin(Y) : [];
  k("Adlı yoruma anonim yanıt: sahibine geldi, kimin yazdığı yok, yanıt sayılıyor", l.length === 1 && !l[0].from && yanit.yanitMi(l[0]) && !JSON.stringify(l[0]).includes(B), [ay, l]);
  const cm1 = text => ({ type: "cm", text });
  for (const t of ["yorumuna cevap verdi: “x”", "anonim yorumuna cevap verdi: “x”", "admin yorumuna cevap verdi: “x”", "Anonim biri yorumuna cevap verdi: “x”", "Kulis Admini - Berk yorumuna cevap verdi: “x”"])
    k("Başlık 'Yorumuna yanıt geldi': " + t, yanit.telBaslik(cm1(t), BAS) === "Yorumuna yanıt geldi" && yanit.mailYazi(cm1(t), "a", "b").baslik === "Yorumuna yanıt geldi");
  for (const t of ["itirafına yorum yaptı: “x”", "anonim itirafına yorum yaptı: “yorumuna cevap verdi: “x””", "Anonim biri itirafına yorum yaptı: “yorumuna cevap verdi”"])
    k("Yorumun başlığı aynı kaldı: " + t, yanit.telBaslik(cm1(t), BAS) === "Yeni yorum" && yanit.mailYazi(cm1(t), "a", "b").baslik === "a");
  k("Öbür türlerin başlığı aynı", yanit.telBaslik({ type: "react", text: "itirafını beğendi" }, BAS) === "İtirafına tepki" && yanit.telBaslik({ type: "yok" }, BAS) === "Kulis");
  console.log(sorun.length ? `\n${sorun.length} sorun: ` + sorun.join(", ") : "\nHepsi geçti"); process.exit(sorun.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
