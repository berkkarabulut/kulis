// Panel > Üyeler: mesaj sayıları ve gerçek fotoğraf denetimi (functions/uye-denetim.js) emülatörde.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,database,functions,storage --project kulis-1647d "node tests/sunucu/uye-denetim.cjs"
process.env.FIRESTORE_EMULATOR_HOST = "127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST = "127.0.0.1:9099"; process.env.FIREBASE_DATABASE_EMULATOR_HOST = "127.0.0.1:9000"; process.env.FIREBASE_STORAGE_EMULATOR_HOST = "127.0.0.1:9199";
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
  for (const [ad, u] of [["Girişsiz", null], ["Normal üye", U.a], ["Moderatör", U.mod]]) for (const f of ["adminMesajSayilari", "adminUyeFoto", "adminUyeFotolar", "adminKaynakKalan", "adminKarsilik", "adminGeriDonen"]) { const r = await cagir(f, { uid: U.a, uids: [U.a] }, u); k(`${ad} ${f} çağıramıyor`, !!r.error, r); }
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
  // beğeniler ve mesaj istekleri karşılık buluyor mu
  { const K = ["kadinuye0001", "kadinuye0002", "kadinuye0003"], E = ["erkekuye0001", "erkekuye0002", "erkekuye0003", "erkekuye0004"], n = Date.now(), T = x => FTS.fromMillis(x), saat = 36e5, gun = 864e5;
    for (const c of ["chats", "sohbetArsiv", "likes", "eslesBitis"]) await db.recursiveDelete(db.collection(c)); await new Promise(z => setTimeout(z, 5000)); await db.recursiveDelete(db.collection("sohbetArsiv")); await db.recursiveDelete(db.collection("eslesBitis"));
    for (const u of K) await db.doc("users/" + u).set({ n: u, g: "Kadın", createdAt: T(n - 40 * gun), lastSeen: T(u === K[2] ? n - 20 * gun : n + saat) });
    for (const u of E) await db.doc("users/" + u).set({ n: u, g: "Erkek", createdAt: T(n - 40 * gun), lastSeen: T(n + saat) });
    const lk = (a, b, t) => db.doc(`likes/${a}_${b}`).set({ from: a, to: b, ts: T(t) });
    await lk(E[0], K[0], n - gun); await lk(K[0], E[0], n - 2 * gun);   // karşılıklı
    await lk(E[1], K[0], n - gun);                                       // kadın sonra girdi, karşılık vermedi
    await lk(E[1], K[2], n - gun);                                       // kadın 20 gündür girmiyor
    await lk(E[2], K[1], n - 10 * gun);                                  // sadece 30 günde sayılır
    await lk(E[2], K[0], n - 50 * gun);                                  // çok eski, hiç sayılmaz
    await lk(U.sahip, K[0], n - gun); await lk(E[3], "silinenuye01", n - gun); // ekip ve silinen hesap sayılmaz
    const ch = (a, b, st, ek = {}) => db.doc("chats/" + cid(a, b)).set({ members: [a, b].sort(), reqBy: a, status: st, match: false, lastAt: FTS.now(), ...ek });
    await ch(E[0], K[1], "open"); await ch(E[1], K[1], "wait"); await ch(E[2], K[2], "wait"); await ch(E[3], K[0], "open", { match: true }); await ch(K[1], E[3], "wait");
    await db.doc("sohbetArsiv/eski_1").set({ members: [E[3], K[1]].sort(), cid: "x", reqBy: E[3], match: false });
    await db.doc("eslesBitis/" + cid(E[3], K[2])).set({ members: [E[3], K[2]].sort(), by: K[2], kim: E[3], ts: T(n - gun), until: T(n + 29 * gun) });
    await db.doc("eslesBitis/" + cid(E[0], K[2])).set({ members: [E[0], K[2]].sort(), by: K[2], ts: T(n - gun), until: T(n + 29 * gun) }); // biten eşleşme, ret değil
    r = await cagir("adminKarsilik", {}, U.yon); const h = r.result && r.result.hafta, a = r.result && r.result.ay, ay = (x, y) => JSON.stringify(x) === JSON.stringify(y);
    k("Erkeklerin beğenisi: 3 beğeni, 1 karşılık, 1 girdi, 1 girmedi", h && ay(h.Erkek.begeni, { n: 3, var: 1, girdi: 1, girmedi: 1 }), r);
    k("Kadınların beğenisi: 1 beğeni, karşılık almış", h && ay(h.Kadın.begeni, { n: 1, var: 1, girdi: 0, girmedi: 0 }), r);
    k("30 günde bir beğeni daha, 50 günlük beğeni ve ekip sayılmıyor", a && ay(a.Erkek.begeni, { n: 4, var: 1, girdi: 2, girmedi: 1 }), r);
    k("Mesaj istekleri: kabul, silinip arşive giden, ret ve bekleyenler doğru; eşleşme sayılmıyor", h && ay(h.Erkek.istek, { n: 5, var: 2, red: 1, girdi: 1, girmedi: 1 }), r);
    k("Kadının attığı istek ayrı", h && ay(h.Kadın.istek, { n: 1, var: 0, red: 0, girdi: 1, girmedi: 0 }), r);
    k("Cevapta hiçbir üye kimliği yok", ![...K, ...E, U.sahip].some(u => JSON.stringify(r).includes(u)), r);
    await lk(K[1], E[2], n); r = await cagir("adminKarsilik", {}, U.sahip); k("3 saat saklanan sonuç dönüyor", r.result.ay.Erkek.begeni.var === 1, r);
    await db.doc("onbellek/karsilik").update({ ts: Date.now() - 4 * saat }); const [x1, x2] = await Promise.all([cagir("adminKarsilik", {}, U.sahip), cagir("adminKarsilik", {}, U.yon)]); k("Süre dolunca yeniden sayılıyor, iki yönetici aynı sonucu alıyor", x1.result.ay.Erkek.begeni.var === 2 && ay(x1.result.ay, x2.result.ay), [x1, x2]);
  }
  { // itiraf sayıları (28 Aralık 2026): son 150'den eski itiraf da sayılır; eski sürüm düz liste almaya devam eder
    const po = async (id, d) => db.doc("posts/" + id).set({ t: "itiraf", ts: FTS.fromMillis(Date.now() - 6 * 864e5), ...d });
    for (let i = 0; i < 3; i++) await po("eskiA" + i, { uid: U.a });
    await po("anA1", { anon: true }); await db.doc("anonOwners/anA1").set({ uid: U.a }); await db.doc("anonOwners/silinmis1").set({ uid: U.b });
    for (let i = 0; i < 160; i++) await po("yeni" + i, { uid: U.d, ts: FTS.now() });
    r = await cagir("adminAnonSayilari", { tam: true }, U.yon); const s = r.result || {};
    k("İtiraf sayısı: üstüne 160 itiraf gelse de eskiler sayılıyor", s.adli && s.adli[U.a] === 3 && s.adli[U.d] === 160, r);
    k("İtiraf sayısı: anonim ayrı, silinen sayılmıyor, hiç yazmayan listede yok", s.anon && s.anon[U.a] === 1 && !s.anon[U.b] && !s.adli[U.b] && !s.adli[U.c], r);
    r = await cagir("adminAnonSayilari", {}, U.yon); k("Eski panel aynı düz listeyi alıyor", JSON.stringify(r.result) === JSON.stringify({ [U.a]: 1 }), r);
    for (const [ad, u] of [["Girişsiz", null], ["Normal üye", U.a], ["Moderatör", U.mod]]) { r = await cagir("adminAnonSayilari", { tam: true }, u); k(ad + " itiraf sayılarını alamıyor", !!r.error && !r.result, r); }
  }
  { // geri dönenler ve sitede geçen süre (2 Ocak 2027)
    const H = require("../../functions/donen-uye.js"), TR = 3 * 36e5, B = H.no(Date.now()), t0 = (D, dk) => D * 864e5 - TR + dk * 6e4;
    k("Süre: 10 dakikayı geçen sessizlik sayılmıyor", H.sure([0, 5, 15, 26, 30].map(x => x * 6e4)) === 19 * 6e4);
    const m = (kay, ...g) => ({ kay: B - kay, c: t0(B - kay, 700), s: new Set([B - kay, ...g.map(x => B - x)]) });
    const M = new Map([["a", m(20, 12, 0)], ["b", m(20, 9)], ["c", m(3, 2, 1, 0)], ["d", m(1)], ["e", m(0)]]), g = H.genel(M, B), uz = Object.fromEntries(g.uzak.map(x => [x[0], x.slice(1)]));
    k("11 boş günden sonra dönen 3, 7 ve 10 gün satırında; 14'te değil", uz[3][0] === 1 && uz[7][0] === 1 && uz[10][0] === 1 && uz[14][0] === 0, g.uzak);
    k("8 gündür girmeyen 3 ve 7 satırında, 10'da değil", uz[3][2] === 1 && uz[7][2] === 1 && uz[10][2] === 0, g.uzak);
    k("Kayıt gününe göre: 3 gün önce gelen üç gün de girmiş, dün gelen dönmemiş", JSON.stringify(g.kayit.find(x => x[0] === H.ad(B - 3))) === JSON.stringify([H.ad(B - 3), 1, 1, 1, 1, 0]) && g.kayit.find(x => x[0] === H.ad(B - 1))[5] === 1 && g.kayit.find(x => x[0] === H.ad(B))[2] === null, g.kayit);
    k("1. gün oranına bugün bitmediği için dün gelen girmiyor", JSON.stringify(g.tutma[0]) === "[1,3,1]", g.tutma);
    const oz = H.gunOzet(M, B - 2, [["c", t0(B - 2, 600), 1], ["c", t0(B - 2, 603), 1], ["c", t0(B - 2, 606), 3], ["a", t0(B - 2, 700), -1], ["yok", t0(B - 2, 1), 1], ["c", t0(B - 1, 1), 0]]);
    k("Gün özeti: o günden sonra gelen sayılmıyor, yapan ve bakan ayrı", JSON.stringify(oz.d) === "[[0,0,0],[1,1,1],[0,0,0],[2,1,0]]" && oz.ort === 3 && oz.orta === 6, oz);
    k("Ne yaptılar: kişi sayısı, aynı kişi iki mesajda bir kez; başka günün itirafı karışmıyor", JSON.stringify(oz.t) === "[0,1,0,1,0,0]", oz.t);
    k("Kayıt gününe göre giren ve yapan", JSON.stringify(oz.k) === JSON.stringify({ [H.ad(B - 20)]: [1, 0], [H.ad(B - 3)]: [1, 1] }), oz.k);
    const s0 = t0(B, 800) - 864e5, sn = H.gunOzet(M, B, [["d", s0 - 1, 1], ["c", s0 + 1, 1], ["e", t0(B, 700), -1]], s0);
    k("Son 24 saat: sınırdan önceki hareket sayılmıyor, dün 11:40'ta üye olan yeni değil, bugünkü yeni", JSON.stringify(sn.d) === "[[1,1,0],[2,1,1],[0,0,0],[2,0,0]]", sn.d);
    k("Yeni üye saati ve ilk üyeden beri bütün günler", JSON.stringify(g.saat.find(x => x[0] === H.ad(B - 1))) === JSON.stringify([H.ad(B - 1), 0, 1, 0, 0]) && g.hep.length === 21 && g.hep[0][1] === 2 && JSON.stringify(g.hep.slice(-8)) === JSON.stringify(g.kayit), [g.saat, g.hep[0]]);
    for (const c of ["users", "accessLogs", "ayrilis", "onbellek"]) await db.recursiveDelete(db.collection(c));
    const rt = require(path.join(__dirname, "../../functions/node_modules/firebase-admin/lib/database")).getDatabaseWithUrl("https://kulis-1647d-default-rtdb.europe-west1.firebasedatabase.app"), N = Date.now(), T = x => FTS.fromMillis(x), ta = (u, x, gun, ek = {}) => db.doc("users/" + u).set({ n: u, createdAt: T(N - x * 864e5), lastSeen: T(N - x * 864e5), ...ek }).then(() => db.doc(`users/${u}/private/gorev`).set({ gunler: gun.map(y => H.ad(B - y)) }));
    await rt.ref("denetim/akis").remove(); await rt.ref("gizliSon").remove();
    await ta("eskidonen001", 15, [15, 0]); await ta("gizliuye0001", 9, [9]); await rt.ref("gizliSon/gizliuye0001").set(N); await ta("yeniuye00001", 0, [0]); await ta("kayipuye0001", 12, [12]); await ta("silbekle0001", 12, [12, 0]); await db.doc("ayrilis/silbekle0001").set({ tur: "bekle" }); await ta(U.sahip, 12, [0]); await ta("misafir00002", 1, [0], { guest: true });
    await rt.ref("denetim/akis").push().set({ t: "sohbet", k: "mesaj", u: "eskidonen001", ts: N - 1000 }); await rt.ref("denetim/akis").push().set({ t: "denetim", k: "ban", u: "gizliuye0001", ts: N - 1000 }); await db.collection("accessLogs").add({ uid: "yeniuye00001", act: "giris", ts: T(N - 1000) });
    r = await cagir("adminGeriDonen", {}, U.yon); const s = r.result || {}, x = (s.gun || []).slice(-1)[0] || {};
    k("Canlı hesap: eski dönen yaptı, gizli üye girdi ama banlanmak 'yapan' değil, yeni üye bakan; ekip, misafir, silinmeyi bekleyen yok", JSON.stringify(x.d) === "[[1,1,0],[0,0,0],[2,1,0],[1,1,1]]", r);
    k("Canlı hesap: 7+ gün aradan dönen 2, hâlâ yok 1; son 6 gün ayrı satır", s.uzak && s.uzak[1].join() === "7,2,2,1" && s.gun.length === 7, r);
    k("Canlı hesap: son 24 saat ve ne yaptıkları", s.s24 && JSON.stringify(s.s24.d) === "[[1,1,0],[0,0,0],[2,1,0],[1,1,1]]" && x.t.join() === "0,1,0,0,0,0" && s.saat.slice(-1)[0].slice(1).reduce((a, b) => a + b, 0) === 1, r);
    k("Cevapta hiçbir üye kimliği yok", !/eskidonen|gizliuye|yeniuye|kayipuye|silbekle/.test(JSON.stringify(r)), r);
    await ta("yeniuye00002", 0, [0]); r = await cagir("adminGeriDonen", {}, U.sahip); k("30 dakika saklanan sonuç dönüyor", r.result.gun.slice(-1)[0].d[0][0] === 1, r);
    const on = JSON.parse((await db.doc("onbellek/geriDonen").get()).get("j")); await db.doc("onbellek/geriDonen").update({ j: JSON.stringify({ ...on, at: N - 31 * 6e4 }) }); await rt.ref("denetim/akis").push().set({ t: "sohbet", k: "mesaj", u: "kayipuye0001", ts: N - 864e5 });
    r = await cagir("adminGeriDonen", {}, U.yon); k("Süre dolunca bugün yeniden sayılıyor, biten günler saklanandan geliyor", r.result.gun.slice(-1)[0].d[0][0] === 2 && JSON.stringify(r.result.gun.slice(0, -1)) === JSON.stringify(on.gun.slice(0, -1)), r);
    for (const [n, u] of Object.entries(U)) await db.doc("users/" + u).set({ n, createdAt: FTS.now(), lastSeen: FTS.now() });
  }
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
  // üye listesi: toplu fotoğraf
  { const say0 = (await dk()).length, fl = async () => (await db.collection("denetim").where("k", "==", "fotoListe").get()).docs.map(d => d.data());
    k("Yetkisiz denemeler liste kaydı açmadı", !(await fl()).length);
    await kova.file(`r/${U.yon}/ben.png`).save(png, { contentType: "image/png" }); await db.doc(`users/${U.yon}/gizli/foto`).set({ av: `r/${U.yon}/ben.png`, banner: null, ts: FTS.now() });
    await kova.file(`r/${U.d}/kapak.png`).save(png, { contentType: "image/png" }); await db.doc(`users/${U.d}/gizli/foto`).set({ av: null, banner: `r/${U.d}/kapak.png`, ts: FTS.now() });
    r = await cagir("adminUyeFotolar", { uids: [U.a, U.b, U.c, U.d, U.yon, U.a] }, U.yon); let f = (r.result || {}).f || {}, l = await fl();
    k("Liste: fotoğrafı olan geliyor; olmayan, başkasının dosyasını gösteren ve sadece kapağı olan gelmiyor", Object.keys(f).sort().join() === [U.a, U.yon].sort().join() && /^data:image\/png;base64,/.test(f[U.a]), r);
    k("Liste: görülen üye kayda yazıldı, yöneticinin kendisi yazılmadı", l.length === 1 && l[0].by === U.yon && l[0].uy.join() === U.a && l[0].d[0].v === "1" && !!l[0].sil, l);
    await kova.file(`r/${U.c}/c.png`).save(png, { contentType: "image/png" }); await db.doc(`users/${U.c}/gizli/foto`).set({ av: `r/${U.c}/c.png`, banner: null, ts: FTS.now() });
    await cagir("adminUyeFotolar", { uids: [U.c, U.a] }, U.yon); l = await fl(); k("Liste: aynı gün tek satır, yeni görülen ekleniyor", l.length === 1 && l[0].uy.length === 2 && l[0].d[0].v === "2", l);
    await cagir("adminUyeFotolar", { uids: [U.a] }, U.sahip); k("Liste: başka yönetici ayrı satır", (await fl()).length === 2);
    k("Liste: tek tek bakış kaydı şişmiyor", (await dk()).length === say0);
    for (const u of [[], "x", ["../x"], Array(25).fill(U.a), [5]]) { r = await cagir("adminUyeFotolar", { uids: u }, U.yon); k("Liste: bozuk istek reddediliyor " + JSON.stringify(u).slice(0, 20), !!r.error, r); }
    await db.doc(`users/${U.c}/gizli/foto`).delete(); }
  // perde eskisi gibi (aynı dosya okuma işini kullanıyor)
  await admin.auth().createUser({ uid: U.c, email: "c@ornek.com", emailVerified: true }); await db.doc("perde/" + cid(U.a, U.c)).set({ members: [U.a, U.c].sort(), status: "istek", ts: FTS.now() });
  r = await cagir("perdeFoto", { uid: U.a }, U.c); k("Perde kapalıyken üye göremiyor", !!r.error, r);
  await db.doc("perde/" + cid(U.a, U.c)).update({ status: "acik" }); r = await cagir("perdeFoto", { uid: U.a }, U.c); k("Perde açılınca üye görüyor", /^data:image\/png/.test(r.result && r.result.av), r);
  console.log(sorun.length ? `\n${sorun.length} sorun` : "\nTÜM ÜYE DENETİMİ TESTLERİ GEÇTİ"); process.exit(sorun.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
