// Panel > Üyeler: mesaj sayıları ve gerçek fotoğraf denetimi (functions/uye-denetim.js) emülatörde.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,database,functions,storage --project kulis-1647d "node tests/sunucu/uye-denetim.cjs"
process.env.FIRESTORE_EMULATOR_HOST = "127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST = "127.0.0.1:9099"; process.env.FIREBASE_STORAGE_EMULATOR_HOST = "127.0.0.1:9199";
const path = require("path"), admin = require(path.join(__dirname, "../../functions/node_modules/firebase-admin"));
const BUCKET = "kulis-1647d.firebasestorage.app";
admin.initializeApp({ projectId: "kulis-1647d", storageBucket: BUCKET }); const db = admin.firestore();
const { Timestamp: FTS } = require(require.resolve("firebase-admin/firestore", { paths: [path.join(__dirname, "../../functions")] }));
const sorun = []; const k = (ad, ok, not = "") => { console.log((ok ? "✅ " : "❌ ") + ad + (!ok && not !== "" ? " — " + JSON.stringify(not).slice(0, 400) : "")); if (!ok) sorun.push(ad); };
const tok = async uid => (await (await fetch("http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=x", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: await admin.auth().createCustomToken(uid), returnSecureToken: true }) })).json()).idToken;
const cagir = async (fn, data, uid) => (await fetch("http://127.0.0.1:5001/kulis-1647d/europe-west1/" + fn, { method: "POST", headers: { "Content-Type": "application/json", ...(uid ? { Authorization: "Bearer " + await tok(uid) } : {}) }, body: JSON.stringify({ data }) })).json();
const U = { sahip: "sahipsahip01", yon: "yoneticiyon1", mod: "moderatorr01", a: "ayseayse0001", b: "burakburak01", c: "canancanan01", d: "denizdeniz01" };
const cid = (x, y) => [x, y].sort().join("_"); let sira = 0;
const yaz = async (kol, uid, n, ek = {}) => { for (let i = 0; i < n; i++) await kol.doc("m" + ++sira).set({ uid, t: "gizli yazı", ts: FTS.now(), ...ek }); };
const sohbet = async (x, y, nx, ny, ek = {}) => { const r = db.doc("chats/" + cid(x, y)); await r.set({ members: [x, y].sort(), status: "open", n: nx + ny, lastAt: FTS.now(), ...ek }); await yaz(r.collection("messages"), x, nx); await yaz(r.collection("messages"), y, ny); return r; };
const ayni = (x, y) => { const f = r => JSON.stringify(Object.entries((r.result || {}).say || {}).sort()); return f(x).length > 4 && f(x) === f(y); }; // anahtar sırası önemsiz
const eskit = () => db.doc("onbellek/uyeMesaj").update({ ts: Date.now() - 11 * 60e3 });
(async () => {
  await db.doc("config/admins").set({ uids: [U.sahip] }); await db.doc("config/mods").set({ uids: [U.yon] }); await db.doc("config/moderators").set({ uids: [U.mod] });
  for (const [n, u] of Object.entries(U)) await db.doc("users/" + u).set({ n, createdAt: FTS.now(), lastSeen: FTS.now() });
  const ab = await sohbet(U.a, U.b, 3, 2); await sohbet(U.a, U.c, 4, 0, { status: "wait" });
  await yaz(ab.collection("messages"), U.a, 2, { kind: "call" }); await yaz(ab.collection("messages"), U.b, 1, { kind: "text" });
  const ar = db.doc("sohbetArsiv/x_1"); await ar.set({ members: [U.a, U.d], mesaj: 3 }); await yaz(ar.collection("m"), U.a, 1); await yaz(ar.collection("m"), U.d, 2);
  const yarim = db.doc("sohbetArsiv/x_2"); await yarim.set({ members: [U.b, U.d] }); await yaz(yarim.collection("m"), U.b, 5);
  // yetki
  for (const [ad, u] of [["Girişsiz", null], ["Normal üye", U.a], ["Moderatör", U.mod]]) for (const f of ["adminMesajSayilari", "adminUyeFoto", "adminKaynakKalan"]) { const r = await cagir(f, { uid: U.a }, u); k(`${ad} ${f} çağıramıyor`, !!r.error, r); }
  let r = await cagir("adminMesajSayilari", {}, U.yon), s = r.result && r.result.say || {};
  k("Attığı, gelen ve konuştuğu kişi doğru; silinen sohbet dahil, arama kaydı hariç", JSON.stringify(s[U.a]) === "[8,5,2]", r);
  k("Cevap vermeyen kişi konuştuğu kişi sayılmıyor", JSON.stringify(s[U.c]) === "[0,4,0]", s[U.c]);
  k("Taşınması bitmemiş sohbet henüz sayılmıyor", JSON.stringify(s[U.d]) === "[2,1,1]" && JSON.stringify(s[U.b]) === "[3,3,1]", s);
  k("Cevapta sadece sayı var: mesaj ve kiminle yazıştığı yok", Object.values(s).every(v => v.length === 3 && v.every(Number.isInteger)) && !JSON.stringify(r).includes("gizli"), r);
  // tazelik ve artımlı sayım
  await yaz(ab.collection("messages"), U.b, 3); await ab.update({ n: 8, lastAt: FTS.fromMillis(Date.now() + 5) });
  r = await cagir("adminMesajSayilari", {}, U.sahip); k("10 dakika dolmadan saklanan sayı dönüyor", JSON.stringify(r.result.say[U.b]) === "[3,3,1]", r);
  await eskit(); r = await cagir("adminMesajSayilari", {}, U.sahip); k("Süre dolunca yeni mesajlar sayılıyor", JSON.stringify(r.result.say[U.b]) === "[6,3,1]" && r.result.say[U.a][1] === 8, r);
  await yarim.update({ mesaj: 5 }); await db.recursiveDelete(ab); await new Promise(z => setTimeout(z, 6000)); await eskit();
  const [r1, r2] = await Promise.all([cagir("adminMesajSayilari", {}, U.sahip), cagir("adminMesajSayilari", {}, U.yon)]);
  k("Silinen sohbet arşivden sayılıyor, iki yönetici aynı anda aynı sonucu alıyor", ayni(r1, r2) && r1.result.say[U.d][1] === 6, [r1, r2]);
  await db.doc("onbellek/mesajSay_0").set({ s: 1, j: "{bozuk" }); await eskit(); r = await cagir("adminMesajSayilari", {}, U.sahip); k("Önbellek bozulursa baştan sayılıyor", ayni(r, r1), r);
  // reklamdan gelen kalıyor mu: link kodu ve sonraki giriş günleri
  const gn = n => new Date(Date.now() + 3 * 36e5 - n * 864e5).toISOString().slice(0, 10);
  await db.doc("users/" + U.a).update({ createdAt: FTS.fromMillis(Date.now() - 10 * 864e5) }); await db.doc(`users/${U.a}/private/info`).set({ ad: "Gizli", soyad: "Kisi", email: "gizli@ornek.com", k: "r5" }); await db.doc(`users/${U.a}/private/gorev`).set({ gunler: [gn(10), gn(9), gn(9), gn(2)] });
  await db.doc("users/" + U.b).update({ createdAt: FTS.fromMillis(Date.now() - 3 * 864e5) }); await db.doc(`users/${U.b}/private/info`).set({ k: "<b>" }); await db.doc(`users/${U.b}/private/gorev`).set({ gunler: [gn(3)] });
  await db.doc("users/misafir00001").set({ n: "m", guest: true, createdAt: FTS.now() });
  r = await cagir("adminKaynakKalan", {}, U.yon); s = r.result && r.result.uye || {};
  k("Link kodu, sonraki farklı gün sayısı ve en son kaçıncı gün doğru", JSON.stringify(s[U.a]) === '["r5",2,8]', r);
  k("Tanınmayan kod boş, sadece ilk gün giren 0", JSON.stringify(s[U.b]) === '["",0,0]' && JSON.stringify(s[U.c]) === '["",0,0]', s);
  k("Misafir sayılmıyor, ad ve e-posta dönmüyor", !s.misafir00001 && !/Gizli|ornek/.test(JSON.stringify(r)), r);
  await db.doc(`users/${U.b}/private/gorev`).set({ gunler: [gn(3), gn(1)] }); r = await cagir("adminKaynakKalan", {}, U.sahip); k("10 dakika saklanan sonuç dönüyor", r.result.uye[U.b][1] === 0, r);
  await db.doc("onbellek/kaynakKalan").update({ ts: Date.now() - 11 * 60e3 }); r = await cagir("adminKaynakKalan", {}, U.sahip); k("Süre dolunca yeniden hesaplanıyor", JSON.stringify(r.result.uye[U.b]) === '["",1,2]', r);
  // fotoğraf
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64"), kova = admin.storage().bucket(BUCKET);
  await kova.file(`r/${U.a}/foto.png`).save(png, { contentType: "image/png" }); await db.doc(`users/${U.a}/gizli/foto`).set({ av: `r/${U.a}/foto.png`, banner: null, ts: FTS.now() });
  await db.doc(`users/${U.b}/gizli/foto`).set({ av: `r/${U.a}/foto.png`, banner: null, ts: FTS.now() });
  const dk = async () => (await db.collection("denetim").where("k", "==", "fotoBak").get()).docs.map(d => d.data());
  r = await cagir("adminUyeFoto", { uid: U.a }, U.yon); k("Yönetici gerçek fotoğrafı görüyor", /^data:image\/png;base64,/.test(r.result && r.result.av) && !r.result.banner, r);
  await cagir("adminUyeFoto", { uid: U.a }, U.yon); let d = await dk(); k("Bakan yönetici denetim kaydında, aynı gün tek satır", d.length === 1 && d[0].by === U.yon && d[0].he === U.a, d);
  await cagir("adminUyeFoto", { uid: U.a }, U.sahip); k("Başka yönetici ayrı satır", (await dk()).length === 2);
  r = await cagir("adminUyeFoto", { uid: U.c }, U.yon); k("Fotoğrafı olmayan boş dönüyor, kayda yazılmıyor", r.result && !Object.keys(r.result).length && (await dk()).length === 2, r);
  r = await cagir("adminUyeFoto", { uid: U.b }, U.yon); k("Başkasının dosyasını gösteren kayıt açılmıyor", r.result && !r.result.av, r);
  r = await cagir("adminUyeFoto", { uid: "../x" }, U.yon); k("Geçersiz kimlik reddediliyor", !!r.error, r);
  // perde eskisi gibi (aynı dosya okuma işini kullanıyor)
  await admin.auth().createUser({ uid: U.c, email: "c@ornek.com", emailVerified: true }); await db.doc("perde/" + cid(U.a, U.c)).set({ members: [U.a, U.c].sort(), status: "istek", ts: FTS.now() });
  r = await cagir("perdeFoto", { uid: U.a }, U.c); k("Perde kapalıyken üye göremiyor", !!r.error, r);
  await db.doc("perde/" + cid(U.a, U.c)).update({ status: "acik" }); r = await cagir("perdeFoto", { uid: U.a }, U.c); k("Perde açılınca üye görüyor", /^data:image\/png/.test(r.result && r.result.av), r);
  console.log(sorun.length ? `\n${sorun.length} sorun` : "\nTÜM ÜYE DENETİMİ TESTLERİ GEÇTİ"); process.exit(sorun.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
