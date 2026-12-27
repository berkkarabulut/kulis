// Aynı anda en çok kaç üye sitedeydi (functions/rekor.js) emülatörde.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,functions --project kulis-1647d "node tests/sunucu/rekor.cjs"
process.env.FIRESTORE_EMULATOR_HOST = "127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST = "127.0.0.1:9099";
const path = require("path"), admin = require(path.join(__dirname, "../../functions/node_modules/firebase-admin"));
admin.initializeApp({ projectId: "kulis-1647d" }); const db = admin.firestore();
const { Timestamp: FTS } = require(require.resolve("firebase-admin/firestore", { paths: [path.join(__dirname, "../../functions")] }));
const kur = () => require(path.join(__dirname, "../../functions/rekor.js"))({ db, FTS, logger: console });
const sorun = []; const k = (ad, ok, not = "") => { console.log((ok ? "✅ " : "❌ ") + ad + (!ok && not !== "" ? " — " + JSON.stringify(not) : "")); if (!ok) sorun.push(ad); };
const oku = async () => (await db.doc("istatistik/rekor").get()).data() || null, D = 60e3;
const uye = (id, dk, ek = {}) => { const t = FTS.fromMillis(Date.now() - dk * D); return db.doc("users/" + id).set({ n: id, createdAt: FTS.fromMillis(Date.now() - 9 * 864e5), lastSeen: t, ...ek }); };
(async () => {
  await db.doc("config/admins").set({ uids: ["sahip"] }); await db.doc("config/mods").set({ uids: ["yonetici"] });
  let m = kur();
  k("Kimse yokken rekor yazılmıyor", (await m.olc(Date.now(), 0)) === null && !(await oku()), await oku());
  await uye("a", 1); await uye("b", 4); await uye("c", 6); await uye("sahip", 0); await uye("yonetici", 0); await uye("misafir", 0, { guest: true }); await uye("resmi", 0, { resmi: true });
  const t0 = Date.now(); await m.olc(t0, 0); let r = await oku();
  k("Son 5 dakikadaki 2 üye sayılıyor; 6 dakika önceki, ekip, misafir ve resmi hesap sayılmıyor", r && r.n === 2, r);
  k("Rekorun saati ölçüm anı", r && r.ts === t0, r);
  await m.olc(Date.now(), 0); k("Aynı sayı rekorun tarihini değiştirmiyor", (await oku()).ts === t0);
  await uye("a", 9); await m.olc(Date.now(), 0); k("Sayı düşünce rekor yerinde kalıyor", (await oku()).n === 2 && (await oku()).ts === t0);
  await uye("a", 0); await uye("c", 0); await m.olc(Date.now(), 0); k("Sayı artınca yeni rekor yazılıyor", (await oku()).n === 3 && (await oku()).ts > t0, await oku());
  await uye("d", 0); k("20 saniye dolmadan ikinci ölçüm yapılmıyor", (await m.olc()) === null && (await oku()).n === 3);
  await db.doc("istatistik/rekor").set({ n: 50, ts: 123 }); await m.olc(Date.now(), 0); k("Başka sunucu kopyası daha büyük rekor yazdıysa üstüne yazılmıyor", (await oku()).n === 50 && (await oku()).ts === 123, await oku());
  await db.doc("istatistik/rekor").set({ n: 3, ts: 1 }); const iki = [kur(), kur(), kur()]; await Promise.all(iki.map(x => x.olc(Date.now(), 0))); k("Üç kopya aynı anda ölçünce tek doğru sonuç", (await oku()).n === 4, await oku());
  // son görülmesini kapatanlar: kendi saatleri eski, gizli saatleri yeni
  await uye("g1", 9000); await uye("g2", 9000, { guest: true });
  await db.doc("istatistik/rekor").set({ n: 4, ts: 1 }); m = require(path.join(__dirname, "../../functions/rekor.js"))({ db, FTS, logger: console, gizliSon: async () => ({ g1: Date.now(), g2: Date.now(), a: Date.now(), sahip: Date.now(), silinmis: Date.now() }) });
  await m.olc(Date.now(), 0); k("Son görülmesini kapatan üye bir kez sayılıyor; misafir, ekip, silinmiş hesap ve zaten sayılan eklenmiyor", (await oku()).n === 5, await oku());
  // sitenin çağırdığı gerçek fonksiyon
  const tok = async uid => (await (await fetch("http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=x", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: await admin.auth().createCustomToken(uid), returnSecureToken: true }) })).json()).idToken;
  const cagir = async (data, uid) => (await fetch("http://127.0.0.1:5001/kulis-1647d/europe-west1/erisimKaydi", { method: "POST", headers: { "Content-Type": "application/json", ...(uid ? { Authorization: "Bearer " + await tok(uid) } : {}) }, body: JSON.stringify({ data }) })).json();
  await db.doc("istatistik/rekor").set({ n: 1, ts: 1 });
  let c = await cagir({ act: "rekor" }); k("Girişsiz çağrı reddediliyor", !!c.error && (await oku()).n === 1, c);
  c = await cagir({ act: "rekor" }, "a"); k("Panel ölçümü rekoru yazıyor, sayıyı üyeye söylemiyor, erişim kaydı oluşturmuyor", c.result && Object.keys(c.result).join() === "ok" && (await oku()).n === 4 && (await db.collection("accessLogs").get()).size === 0, [c, await oku()]);
  c = await cagir({ act: "giris" }, "a"); k("Normal giriş kaydı eskisi gibi yazılıyor", c.result && c.result.ok && (await db.collection("accessLogs").get()).size === 1, c);
  console.log(sorun.length ? `\n${sorun.length} sorun` : "\nTÜM REKOR TESTLERİ GEÇTİ"); process.exit(sorun.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
