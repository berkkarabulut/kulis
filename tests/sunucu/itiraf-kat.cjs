// Panel > İtiraf katları (functions/itiraf-kat.js) emülatörde.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,database,functions,storage --project kulis-1647d "node tests/sunucu/itiraf-kat.cjs"
process.env.FIRESTORE_EMULATOR_HOST = "127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST = "127.0.0.1:9099";
const path = require("path"), admin = require(path.join(__dirname, "../../functions/node_modules/firebase-admin"));
admin.initializeApp({ projectId: "kulis-1647d" }); const db = admin.firestore();
const { Timestamp: FTS } = require(require.resolve("firebase-admin/firestore", { paths: [path.join(__dirname, "../../functions")] }));
const sorun = []; const k = (ad, ok, not = "") => { console.log((ok ? "✅ " : "❌ ") + ad + (!ok && not !== "" ? " — " + JSON.stringify(not).slice(0, 500) : "")); if (!ok) sorun.push(ad); };
const tok = async uid => (await (await fetch("http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=x", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: await admin.auth().createCustomToken(uid), returnSecureToken: true }) })).json()).idToken;
const cagir = async uid => (await fetch("http://127.0.0.1:5001/kulis-1647d/europe-west1/adminItirafKat", { method: "POST", headers: { "Content-Type": "application/json", ...(uid ? { Authorization: "Bearer " + await tok(uid) } : {}) }, body: JSON.stringify({ data: {} }) })).json();
const U = { yon: "yoneticiyon1", mod: "moderatorr01", a: "ayseayse0001", b: "burakburak01" }, G = 864e5, n0 = Date.now() - 9 * G;
(async () => {
  await db.doc("config/admins").set({ uids: [U.yon] }); await db.doc("config/moderators").set({ uids: [U.mod] });
  for (const [n, u] of Object.entries(U)) await db.doc("users/" + u).set({ n, createdAt: FTS.now(), lastSeen: FTS.now() });
  let r = await cagir(U.yon); k("Hiç itiraf yokken hata vermiyor, sıradaki kat 1", r.result && r.result.toplam === 0 && !r.result.katlar.length && r.result.sonraki === 1, r);
  // 1-99: 40 kadın, 40 erkek, 19 anonim; 100. itiraf anonim. İlk 10'u ekipten.
  const yaz = (i, d) => db.doc("posts/p" + i).set({ t: "itiraf " + i, cat: "kimse", r: { begen: 2 }, cm: 1, ts: FTS.fromMillis(n0 + i * 6e4), ...d });
  for (let i = 1; i <= 99; i++) await yaz(i, i > 80 ? { uid: "anon", anon: true } : { uid: i <= 10 ? U.yon : i % 2 ? U.a : U.b, a: { n: "eski ad", g: i % 2 ? "Kadın" : "Erkek" }, ...(i <= 20 ? { cat: "soru", q: "Soru?" } : {}) });
  // Kulis'in kendi yazıları: biri en başta, ikisi arada (biri 100. itirafın hemen önünde). Hiçbiri sayılmaz.
  for (const [i, dk] of [[1, 0], [2, 50.5], [3, 99.5]]) await db.doc("posts/resmi" + i).set({ t: "Kulis duyurusu", uid: "kulisresmi01", resmi: true, cat: "kimse", r: { begen: 500 }, cm: 90, a: { n: "Kulis", g: "Kadın" }, ts: FTS.fromMillis(n0 + dk * 6e4) });
  await yaz(100, { uid: "anon", anon: true, r: {}, cm: 0 }); await db.doc("anonOwners/p100").set({ uid: U.b });
  r = await cagir(U.yon); let [b, y] = (r.result || {}).katlar || [];
  k("1. ve 100. itiraf doğru sırada", b && b.n === 1 && b.pid === "p1" && y && y.n === 100 && y.t === "itiraf 100" && r.result.sonraki === 500 && r.result.toplam === 100, r);
  k("Kulis'in kendi yazıları sırada, toplamda ve cevapta yok", !JSON.stringify(r).includes("duyurusu") && r.result && r.result.toplam === 100, r);
  k("Yazanın adı bugünkü takma adı, günün sorusu yanında", b && b.ad === "yon" && b.uid === U.yon && b.tur === "soru" && b.q === "Soru?", b);
  k("Anonim itirafın yazanı cevabın hiçbir yerinde yok", y && y.anon && y.uid === null && y.ad === null && !JSON.stringify(r).includes(U.b), y);
  k("Kat özeti doğru", y && JSON.stringify(y.o) === JSON.stringify({ n: 100, kadin: 50, ekip: 10, anon: 20, soru: 20, tepki: 2, yorum: 1, sessiz: 1 }), y && y.o);
  // eski itiraflar silinince kat yerinde durur
  for (let i = 2; i <= 30; i++) await db.doc("posts/p" + i).delete(); for (let i = 101; i <= 135; i++) await yaz(i, { uid: U.a, a: { n: "a", g: "Kadın" } });
  r = await cagir(U.yon); y = r.result.katlar[1]; k("Eski itiraflar silinince 100. itiraf değişmiyor", y.pid === "p100" && y.o.n === 100, y);
  await db.doc("posts/p100").delete(); r = await cagir(U.yon); y = r.result.katlar[1]; k("Katın itirafı silindiyse yazısı dönmüyor, tarihi duruyor", y.durum === "silindi" && !("t" in y) && y.ts === n0 + 100 * 6e4, y);
  await db.doc("users/" + U.yon).update({ askida: true }); r = await cagir(U.yon); b = ((r.result || {}).katlar || [])[0]; k("Yazan hesabını sildiyse adı ve yazısı dönmüyor", b && b.durum === "gizli" && !("t" in b) && !("ad" in b), r); await db.doc("users/" + U.yon).update({ askida: false });
  const c = await db.doc("onbellek/itirafKat").get(); k("Saklanan kayıtta itiraf yazısı ve ad yok", !/itiraf \d|eski ad/.test(JSON.stringify(c.data())), c.data());
  // yeni dolan katın özeti 24 saat bekler
  const B = db.batch(); for (let i = 1; i <= 400; i++) B.set(db.doc("posts/y" + i), { t: "yeni", uid: U.a, cat: "kimse", r: {}, cm: 0, a: { n: "a", g: "Kadın" }, ts: FTS.fromMillis(Date.now() - 6e5 + i) }); await B.commit();
  r = await cagir(U.yon); y = r.result.katlar[2]; k("500. itiraf bulundu, 24 saat dolmadan özet yok", y && y.n === 500 && y.durum === "var" && y.o === null && r.result.sonraki === 1000, y);
  for (const [ad, u] of [["Girişsiz", null], ["Normal üye", U.a], ["Moderatör", U.mod]]) { r = await cagir(u); k(ad + " katları göremiyor", !!r.error && !r.result, r); }
  console.log(sorun.length ? `\n${sorun.length} sorun: ` + sorun.join(", ") : "\nHepsi geçti"); process.exit(sorun.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
