// Etkileşimden uyum (1 Ocak 2027), emülatörde. Canlı veriye dokunmaz. Notlar: functions/uyum-iz.js başında.
// firebase emulators:exec --only auth,firestore --project kulis-1647d "node tests/sunucu/uyum-iz.cjs"
process.env.FIRESTORE_EMULATOR_HOST = "127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST = "127.0.0.1:9099";
process.env.GCLOUD_PROJECT = "kulis-1647d"; process.env.FIREBASE_CONFIG = JSON.stringify({ projectId: "kulis-1647d" });
const path = require("path"), kok = path.join(__dirname, "../.."), F = require(path.join(kok, "functions/index.js")), admin = require(path.join(kok, "functions/node_modules/firebase-admin")), db = admin.firestore(), FV = admin.firestore.FieldValue, TS = admin.firestore.Timestamp;
const Z = () => require(path.join(kok, "functions/uyum-iz.js"))({ db, FV, logger: { info() {}, warn: console.warn }, onSchedule: (a, f) => f });
const sorun = []; const k = (ad, ok, not = "") => { console.log((ok ? "✅ " : "❌ ") + ad + (not && !ok ? " — " + not : "")); if (!ok) sorun.push(ad) };
const u = x => ("uy" + x).padEnd(24, "0"), gece = i => TS.fromMillis(Date.UTC(2026, 11, 10 + i, 20, 0)), sabah = i => TS.fromMillis(Date.UTC(2026, 11, 10 + i, 6, 0));
(async () => {
  const sor = (kim, uids, pids = []) => F.eslesYas.run({ auth: { uid: u(kim), token: { email_verified: true } }, data: { uids: uids.map(u), pids }, rawRequest: { headers: {} } });
  for (const x of ["ayse", "ali", "can", "yeni", "gizli"]) { await db.doc("users/" + u(x)).set({ n: x, g: x === "ayse" ? "Kadın" : "Erkek", createdAt: FV.serverTimestamp() }); await db.doc(`users/${u(x)}/private/info`).set({ b: { d: 5, m: 3, y: 1998 } }) }
  let r = await sor("ayse", ["ali"]); k("İz hiç kurulmadıysa e dönmez, site eski hesaba döner", !("e" in r) && r.u[u("ali")] === true, JSON.stringify(r));
  // adlı itiraflar: Ayşe ve Ali gece, Can sabah
  for (let i = 0; i < 9; i++) { await db.doc(`posts/ayseitiraf${i}00`).set({ uid: u("ayse"), t: "x", ts: gece(i) }); await db.doc(`posts/aliitiraf${i}000`).set({ uid: u("ali"), t: "x", ts: gece(i) }); await db.doc(`posts/canitiraf${i}000`).set({ uid: u("can"), t: "x", ts: sabah(i) }) }
  // anonim: sahibi sadece gizli kayıtta; anonim işaretli ama uid'i kalmış bozuk kayıt da sayılmamalı
  for (let i = 0; i < 9; i++) { await db.doc(`posts/${i}anonim00000`).set({ uid: "anon", anon: true, t: "x", ts: gece(i) }); await db.doc(`anonOwners/${i}anonim00000`).set({ uid: u("gizli") }); await db.doc(`posts/${i}bozukanon00`).set({ uid: u("gizli"), anon: true, t: "x", ts: gece(i) }) }
  const tep = (kim, pid) => db.doc(`posts/${pid}/reactions/${u(kim)}`).set({ k: "begen", uid: u(kim) }), yor = (kim, pid, ek = {}) => db.collection(`posts/${pid}/comments`).add({ uid: u(kim), t: "x", ts: gece(1), ...ek });
  for (let i = 0; i < 6; i++) { await tep("ayse", `${i}anonim00000`); await tep("ali", `${i}anonim00000`); await tep("can", `canitiraf${i}000`) }
  await tep("ayse", "aliitiraf0000"); await yor("ali", "ayseitiraf000"); await yor("ayse", "canitiraf0000"); await db.collection("posts/ayseitiraf000/comments").add({ uid: "anon", anon: true, t: "x", ts: gece(2) }); await yor("gizli", "ayseitiraf000", { anon: true });
  // özel mesaj sayılmamalı
  for (let i = 0; i < 12; i++) await db.collection("chats/x_y/messages").add({ uid: u("yeni"), t: "gizli", ts: gece(i) });
  await F.uyumIzKur.run({}); const z = Z(), iz = await z.oku();
  k("Özel mesajı olan ama hareketi olmayan üyenin izi yok", !iz[u("yeni")] && !iz[u("gizli")], Object.keys(iz).join());
  k("Kayıtta mesaj, itiraf metni ve anonim sahibi yok", !/gizli|"t":"x"/.test(JSON.stringify(iz)) && !JSON.stringify(iz).includes(u("gizli")));
  const p = (a, b) => z.puan(u(a), u(b), iz[u(a)], iz[u(b)]), aa = p("ayse", "ali"), ac = p("ayse", "can");
  k("Karşılıklı tepki ve yorum: k=1, ilgi yüksek", aa.k === 1 && aa.i >= 75, JSON.stringify(aa)); k("Tek taraflı yorum: k=0 ama ilgi var", ac.k === 0 && ac.i > 45, JSON.stringify(ac));
  k("Aynı itiraflara tepki ortak zevk sayılıyor, farklıysa düşük", aa.z >= 80 && ac.z <= 50, JSON.stringify([aa, ac]));
  k("İki taraf da aynı puanı alıyor", ["ali", "can"].every(x => JSON.stringify(p("ayse", x)) === JSON.stringify(p(x, "ayse")))); k("Puanlar 5'er adımlı", [aa, ac].every(o => ["s", "z", "i"].every(a => o[a] == null || o[a] % 5 === 0)));
  k("Hareketi olmayan üye: puanların hepsi boş", JSON.stringify(p("ayse", "yeni")) === '{"s":null,"z":null,"i":null,"k":0}');
  // saatler: tepkinin saati yazıldığı an olduğundan saf itiraf saatleriyle bakılır
  const h = s => { const a = new Array(24).fill(0); a[s] = 10; a[(s + 1) % 24] = 6; a[(s + 23) % 24] = 6; return { h: a, n: 9, t: [], i: {} } };
  k("Aynı saatler yüksek, zıt saatler düşük", z.puan("a", "b", h(23), h(0)).s >= 70 && z.puan("a", "b", h(23), h(9)).s <= 30 && z.puan("a", "b", { ...h(23), n: 3 }, h(23)).s === null);
  // fonksiyonun bellekteki izi kurulumdan sonra tazeleniyor
  r = await sor("ayse", ["ali", "can", "yeni"], ["0anonim00000"]); k("eslesYas puanları dönüyor, anonim için dönmüyor", r.e && JSON.stringify(r.e[u("ali")]) === JSON.stringify(aa) && Object.keys(r.e).length === 3 && !JSON.stringify(r).includes(u("gizli")), JSON.stringify(r));
  // silinen hesap ertesi gece düşer, artan parça silinir
  await db.doc("uyumIz/p7").set({ v: "{}" }); await db.doc("users/" + u("can")).delete(); await F.uyumIzKur.run({}); const s = await db.collection("uyumIz").get(); k("Silinen hesap düşüyor, fazla parça siliniyor", s.size === 1 && !JSON.parse(s.docs[0].get("v"))[u("can")]);
  await s.docs[0].ref.set({ v: "{bozuk" }); k("Bozuk kayıt hata vermiyor", (await Z().oku()) === null);
  console.log(sorun.length ? `\n${sorun.length} sorun: ${sorun.join(", ")}` : "\nHepsi geçti"); process.exit(sorun.length ? 1 : 0);
})().catch(e => { console.error("❌", e); process.exit(1) });
