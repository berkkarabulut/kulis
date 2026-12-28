// Anonim itirafın yazanı (functions/anonim-yazan.js) emülatörde: sadece yönetici görür. Moderatör ve üye göremez.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,database,functions,storage --project kulis-1647d "node tests/sunucu/anonim-yazan.cjs"
process.env.FIRESTORE_EMULATOR_HOST = "127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST = "127.0.0.1:9099";
const path = require("path"), admin = require(path.join(__dirname, "../../functions/node_modules/firebase-admin"));
admin.initializeApp({ projectId: "kulis-1647d" }); const db = admin.firestore();
const sorun = []; const k = (ad, ok, not = "") => { console.log((ok ? "✅ " : "❌ ") + ad + (!ok && not !== "" ? " — " + JSON.stringify(not).slice(0, 500) : "")); if (!ok) sorun.push(ad); };
const tok = async uid => (await (await fetch("http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=x", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: await admin.auth().createCustomToken(uid), returnSecureToken: true }) })).json()).idToken;
const cagir = async (uid, data) => (await fetch("http://127.0.0.1:5001/kulis-1647d/europe-west1/adminAnonYazan", { method: "POST", headers: { "Content-Type": "application/json", ...(uid ? { Authorization: "Bearer " + await tok(uid) } : {}) }, body: JSON.stringify({ data }) })).json();
const U = { sahip: "sahipsahip01", yon: "yoneticiyon1", mod: "moderatorr01", a: "ayseayse0001", b: "burakburak01" };
(async () => {
  await db.doc("config/admins").set({ uids: [U.sahip] }); await db.doc("config/mods").set({ uids: [U.yon] }); await db.doc("config/moderators").set({ uids: [U.mod] });
  await db.doc("posts/pA").set({ t: "x", uid: "anon", anon: true }); await db.doc("anonOwners/pA").set({ uid: U.b });
  let r;
  for (const [ad, u] of [["Sahip", U.sahip], ["Yönetici", U.yon]]) { r = await cagir(u, { pid: "pA" }); k(ad + " yazanı görüyor", r.result && r.result.uid === U.b, r); }
  for (const [ad, u] of [["Girişsiz", null], ["Moderatör", U.mod], ["Normal üye", U.a], ["Yazanın kendisi", U.b]]) { r = await cagir(u, { pid: "pA" }); k(ad + " göremiyor, cevapta kimlik yok", !!r.error && !r.result && !JSON.stringify(r).includes(U.b), r); }
  await db.doc("anonCmOwners/cA").set({ uid: U.a, pid: "pA" });
  r = await cagir(U.yon, { pid: "pA", cid: "cA" }); k("Yönetici anonim yorumun yazanını görüyor", r.result && r.result.uid === U.a, r);
  for (const [ad, u] of [["Girişsiz", null], ["Moderatör", U.mod], ["Normal üye", U.b]]) { r = await cagir(u, { pid: "pA", cid: "cA" }); k(ad + " yorumun yazanını göremiyor", !!r.error && !r.result && !JSON.stringify(r).includes(U.a), r); }
  for (const [ad, d] of [["Başka itirafın yorumu", { pid: "pB", cid: "cA" }], ["Olmayan yorum", { pid: "pA", cid: "yok" }]]) { r = await cagir(U.yon, d); k(ad + " boş dönüyor", r.result && r.result.uid === null, r); }
  r = await cagir(U.yon, { pid: "pA", cid: "a/b" }); k("Bozuk yorum numarası reddediliyor", !!r.error && r.error.status === "INVALID_ARGUMENT", r);
  r = await cagir(U.yon, { pid: "yok" }); k("Kaydı olmayan itirafta boş dönüyor", r.result && r.result.uid === null, r);
  for (const pid of [null, "", "a/b", { x: 1 }, "a".repeat(61)]) { r = await cagir(U.yon, { pid }); k("Bozuk numara reddediliyor: " + JSON.stringify(pid).slice(0, 12), !!r.error && r.error.status === "INVALID_ARGUMENT", r); }
  await db.doc("config/mods").set({ uids: [] }); r = await cagir(U.yon, { pid: "pA" }); k("Yöneticiliği alınan artık göremiyor", !!r.error && !r.result, r);
  console.log(sorun.length ? `\n${sorun.length} sorun: ` + sorun.join(", ") : "\nHepsi geçti"); process.exit(sorun.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
