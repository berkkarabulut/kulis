// İçerik denetimi: profil fotoğrafı taraması ve okuma turu, emülatörde. Canlı veriye dokunmaz.
process.env.FIRESTORE_EMULATOR_HOST = "127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST = "127.0.0.1:9099"; process.env.FIREBASE_STORAGE_EMULATOR_HOST = "127.0.0.1:9199";
const path = require("path"), admin = require(path.join(__dirname, "../../functions/node_modules/firebase-admin")), BUCKET = "kulis-1647d.firebasestorage.app";
admin.initializeApp({ projectId: "kulis-1647d", storageBucket: BUCKET }); const db = admin.firestore(), { Timestamp: T } = require(require.resolve("firebase-admin/firestore", { paths: [path.join(__dirname, "../../functions")] }));
const sorun = [], k = (ad, ok, not = "") => { console.log((ok ? "✅ " : "❌ ") + ad + (!ok ? " — " + JSON.stringify(not).slice(0, 500) : "")); if (!ok) sorun.push(ad); }, bek = ms => new Promise(r => setTimeout(r, ms));
const ol = async (f, ms = 20000) => { const s = Date.now(); let x; while (Date.now() - s < ms) { x = await f(); if (x) return x; await bek(300); } return x; };
const tok = async uid => (await (await fetch("http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=x", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: await admin.auth().createCustomToken(uid), returnSecureToken: true }) })).json()).idToken;
const cagir = async (fn, data, uid) => (await fetch("http://127.0.0.1:5001/kulis-1647d/europe-west1/" + fn, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + await tok(uid) }, body: JSON.stringify({ data }) })).json();
const A = "ayseayse0001", B = "burakburak01", Y = "yoneticiyon1", AN = "anonimanon01", png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
const kova = admin.storage().bucket(BUCKET), vis = o => db.doc("_testFoto/sonuc").set(o), rap = async () => (await db.collection("reports").get()).docs.map(d => ({ id: d.id, ...d.data() })), ft = async () => (await db.doc("fotoTarama/" + A).get()).data() || {};
const koy = async (ad, alan = "av") => { const p = `r/${A}/${ad}.png`; await kova.file(p).save(png, { contentType: "image/png" }); await db.doc(`users/${A}/gizli/foto`).set({ [alan]: p, ts: T.now() }, { merge: true }); return p; };
(async () => {
  const m = await import(path.join(__dirname, "../../build/denetim/okuma.mjs"));
  await db.doc("config/admins").set({ uids: [Y] }); for (const u of [A, B, Y]) { await db.doc("users/" + u).set({ n: "ad" + u.slice(0, 4), bio: "", createdAt: T.now(), lastSeen: T.now() }); await admin.auth().createUser({ uid: u, email: u + "@ornek.com", emailVerified: true }); }
  await db.doc("perde/" + [A, B].sort().join("_")).set({ members: [A, B], status: "acik", ts: T.now() }); const gor = async u => { const r = await cagir("perdeFoto", { uid: A }, u); return r.result || r; };
  // 1) temiz fotoğraf
  await vis({ adult: "UNLIKELY", violence: "VERY_UNLIKELY", racy: "VERY_LIKELY" }); let p = await koy("temiz");
  k("Yeni fotoğraf taranıyor", !!(await ol(async () => (await ft()).av === p))); k("Mayo, dekolte gibi normal fotoğraf takılmıyor", !(await rap()).length); k("Perdesi açık üye temiz fotoğrafı görüyor", /^data:/.test((await gor(B)).av || ""));
  // 2) şüpheli
  await vis({ adult: "LIKELY" }); p = await koy("kotu"); let r = await ol(async () => (await rap()).find(x => x.fp === p));
  k("Şüpheli fotoğraf Şikâyetler'e düşüyor", r && r.ekip === true && r.target === A && r.status === "bekliyor" && !r.by, r); k("Karar verilene kadar diğer üye göremiyor", !(await gor(B)).av); k("Sahibi kendi fotoğrafını görüyor", /^data:/.test((await gor(A)).av || "")); k("Yönetici incelemek için görüyor", /^data:/.test(((await cagir("adminUyeFoto", { uid: A }, Y)).result || {}).av || ""));
  await db.doc("reports/" + r.id).update({ status: "yoksayildi", doneBy: Y, doneAt: T.now() }); k("Sorun yok denince fotoğraf açılıyor", !!(await ol(async () => (await gor(B)).av)));
  await db.doc("reports/" + r.id).update({ status: "inceleniyor", incBy: Y, incAt: T.now() }); k("Şikâyet yeniden açılınca yine gizleniyor", !!(await ol(async () => !(await gor(B)).av)));
  await vis({ violence: "VERY_LIKELY" }); p = await koy("kapak", "banner"); r = await ol(async () => (await rap()).find(x => x.fp === p)); k("Şiddet içeren kapak da düşüyor", r && r.fk === "banner", r);
  // 3) hata, sınır
  await vis({ hata: true }); p = await koy("hata"); await bek(4000); k("Tarama hata verirse fotoğraf taranmış sayılmıyor", (await ft()).av !== p, await ft());
  const ay = new Date(Date.now() + 3 * 36e5).toISOString().slice(0, 7); await db.doc("onbellek/fotoTarama_" + ay).set({ n: 900 }); await vis({ adult: "VERY_LIKELY" }); p = await koy("sinir"); await bek(4000); k("Ücretsiz sınır dolunca tarama duruyor, sayaç artmıyor", (await ft()).av !== p && (await db.doc("onbellek/fotoTarama_" + ay).get()).get("n") === 900);
  // 4) sohbet fotoğrafı
  const n0 = (await rap()).length; await db.doc("onbellek/fotoTarama_" + ay).set({ n: 0 }); await db.doc("chats/x").set({ members: [A, B] }); await db.doc("chats/x/messages/m1").set({ uid: A, img: "https://ornek/m.jpg", t: "", ts: T.now() }); await bek(3000); k("Özel sohbetteki fotoğrafa bakılmıyor", (await rap()).length === n0 && (await db.doc("onbellek/fotoTarama_" + ay).get()).get("n") === 0);
  // 5) okuma turu
  await db.doc("posts/itiraf0001").set({ uid: A, t: "kötü bir itiraf", a: { n: "adayse" }, cm: 1, ts: T.now() }); await db.doc("posts/itiraf0002").set({ uid: "anon", anon: true, t: "anonim ağır itiraf", a: { n: "Anonim" }, cm: 0, ts: T.now() }); await db.doc("anonOwners/itiraf0002").set({ uid: AN });
  await db.doc("posts/itiraf0001/comments/yorum0001").set({ uid: B, t: "kötü yorum", a: { n: "adbura" }, ts: T.now() });
  const an = m.anahtarUret(), tur = async () => { const o = await m.oku(db, an.acik); return { ...o, a: m.coz(an.ozel, o.paket) }; }; let t = await tur(), ham = JSON.stringify(t.a);
  k("Tur itirafı, yorumu ve profili getiriyor", t.sayi.itiraf === 2 && t.sayi.yorum === 1 && t.sayi.profil === 3, t.sayi); k("Özel mesaj, anonim yazarı ve yazanın kimliği turda yok", !ham.includes(AN) && !ham.includes("ornek/m.jpg") && !t.a.l.some(x => x.t !== "u" && (x.uid || x.n))); k("Paket açık metin taşımıyor", !Buffer.from(t.paket, "base64").toString().includes("itiraf"));
  const t2 = await tur(); k("İşaretlenmeden bırakılan tur baştan geliyor", t2.sayi.itiraf === 2 && t2.sayi.yorum === 1); const once = (await rap()).length;
  const isr = [{ t: "p", id: "itiraf0001", s: "hakaret", not: "deneme" }, { t: "p", id: "itiraf0002", s: "zarar", not: "ağır" }, { t: "c", id: "yorum0001", pid: "itiraf0001", s: "cinsel" }, { t: "u", id: B, s: "reklam" }, { t: "p", id: "yokyokyok", s: "diger" }, { t: "p", id: "../users/x", s: "diger" }];
  let eski = null; try { await m.isaretle(db, m.sifrele(t.sunucu, { tur: t.a.tur, l: isr })); } catch (e) { eski = e; } k("Eski turun işareti kabul edilmiyor", !!eski);
  const s = await m.isaretle(db, m.sifrele(t2.sunucu, { tur: t2.a.tur, l: isr })), rs = await rap(); k("İşaretler Şikâyetler'e düşüyor, olmayan ve bozuk olan atlanıyor", s.yeni === 4 && s.yok === 1 && s.hatali === 1 && rs.length === once + 4, s);
  const ra = rs.find(x => x.key === "p:itiraf0002"); k("Anonimin yazarı kayda girmiyor", ra && !ra.target && !JSON.stringify(ra).includes(AN), ra); k("Hiçbir içerik silinmedi", (await db.doc("posts/itiraf0001").get()).exists && (await db.doc("posts/itiraf0001/comments/yorum0001").get()).exists);
  let t3 = await tur(); k("Okunan yazı ikinci kez gelmiyor", !t3.a.l.length, t3.sayi); await db.doc("posts/itiraf0001").update({ t: "düzenlenmiş itiraf" }); t3 = await tur(); k("Düzenlenen itiraf yeniden okunuyor", t3.sayi.itiraf === 1 && t3.a.l[0].x === "düzenlenmiş itiraf", t3.sayi);
  k("Şikâyet edene bildirim diye boş kayıt açılmıyor", !(await db.collection("users/undefined/notifs").get()).size); await db.doc("users/" + A).delete(); k("Hesap silinince tarama kaydı da siliniyor", !!(await ol(async () => !(await db.doc("fotoTarama/" + A).get()).exists)));
  console.log(sorun.length ? `\n${sorun.length} sorun` : "\nTÜM İÇERİK DENETİMİ TESTLERİ GEÇTİ"); process.exit(sorun.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
