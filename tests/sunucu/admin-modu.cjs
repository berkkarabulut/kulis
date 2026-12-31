// Admin modu (functions/admin-modu.js, admin-sayac.js) emülatörde: sadece yönetici kullanır; yazılarda adminin uid'i ve takma adı hiçbir yerde görünmez; sayaç bir kez sayar.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,database,functions,storage --project kulis-1647d "node tests/sunucu/admin-modu.cjs".
process.env.FIRESTORE_EMULATOR_HOST = "127.0.0.1:8080"; process.env.FIREBASE_DATABASE_EMULATOR_HOST = "127.0.0.1:9000"; process.env.FIREBASE_AUTH_EMULATOR_HOST = "127.0.0.1:9099";
const path = require("path"), admin = require(path.join(__dirname, "../../functions/node_modules/firebase-admin"));
admin.initializeApp({ projectId: "kulis-1647d" }); const db = admin.firestore();
const sorun = []; const k = (ad, ok, not = "") => { console.log((ok ? "✅ " : "❌ ") + ad + (!ok && not !== "" ? " — " + JSON.stringify(not).slice(0, 500) : "")); if (!ok) sorun.push(ad); };
const tok = async uid => (await (await fetch("http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=x", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: await admin.auth().createCustomToken(uid), returnSecureToken: true }) })).json()).idToken;
const cagirF = async (f, uid, data) => (await fetch("http://127.0.0.1:5001/kulis-1647d/europe-west1/" + f, { method: "POST", headers: { "Content-Type": "application/json", ...(uid ? { Authorization: "Bearer " + await tok(uid) } : {}) }, body: JSON.stringify({ data }) })).json();
const am = (uid, is, d) => cagirF("adminModu", uid, { is, ...(d || {}) }), bek = t => new Promise(r => setTimeout(r, t)), kod = r => r.error && r.error.status, js = JSON.stringify;
const olana = async (f, ms = 25000) => { const b = Date.now(); while (Date.now() - b < ms) { const v = await f(); if (v) return v; await bek(400); } return null; };
const U = { sahip: "sahipsahip01", yon: "yoneticiyon1", mod: "moderatorr01", a: "ayseayse0001", b: "burakburak01" }, NICK = { sahip: "geceyarisi", yon: "samyeli", mod: "modcu", a: "ayse", b: "burak" };
(async () => {
  await db.doc("config/admins").set({ uids: [U.sahip] }); await db.doc("config/mods").set({ uids: [U.yon] }); await db.doc("config/moderators").set({ uids: [U.mod] }); await db.doc("config/moderation").set({ re: ".*yasakli.*", words: ["yasakli"] }); await db.doc("config/genel").set({ fm: "kendi" });
  for (const x in U) await db.doc("users/" + U[x]).set({ n: NICK[x], g: "Kadın", s: "koc", c: "#7CC4FF", createdAt: new Date() });
  await db.doc("posts/postpostpost1").set({ t: "itiraf", uid: U.a, a: { n: "ayse" }, cm: 0, ts: new Date() }); await db.doc("posts/anonanonanon1").set({ t: "itiraf", uid: "anon", anon: true, cm: 0, ts: new Date() }); await db.doc("anonOwners/anonanonanon1").set({ uid: U.b });
  for (const x in U) await admin.auth().createUser({ uid: U[x], email: x + "@ornek.com", emailVerified: true }).catch(() => {});
  let r, d; const P = "postpostpost1";
  // yetki: her iş, her rol
  for (const [ad, u] of [["Girişsiz", null], ["Moderatör", U.mod], ["Üye", U.a]]) { const s = []; for (const [is, v] of [["ben"], ["karne", { id: "kulisadmin00000000" }], ["ad", { ad: "Ali" }], ["yorum", { pid: P, t: "deneme" }], ["fm", { t: "selam" }], ["duyuruKaldir", { id: "x" }]]) { r = await am(u, is, v); if (!r.error || r.result) s.push(is); } r = await cagirF("akisDuyuru", u, { m: "duyuru metni", gun: 1 }); if (!r.error) s.push("duyuru"); k(ad + " hiçbirini kullanamıyor", !s.length, s); }
  k("Bilinmeyen iş reddediliyor", kod(await am(U.yon, "constructor")) === "INVALID_ARGUMENT" && kod(await am(U.yon, "x")) === "INVALID_ARGUMENT");
  // kimlik ve ad
  r = await am(U.yon, "ben"); const id = r.result && r.result.id; k("İlk açılış: kimlik üretildi, ad sorulacak", /^kulisadmin[a-f0-9]{8}$/.test(id || "") && r.result.yeni === true && r.result.n === "Kulis Admini" && r.result.top.ban === 0, r);
  for (const a of ["A", "Ali1", "<b>x</b>", "a".repeat(21), "yasakli"]) k("Bozuk ad reddediliyor: " + a.slice(0, 8), !!(await am(U.yon, "ad", { ad: a })).error);
  r = await am(U.yon, "ad", { ad: "  Işıl  Su " }); k("Ad kaydedildi", r.result && r.result.n === "Kulis Admini - Işıl Su" && r.result.id === id, r);
  r = await am(U.yon, "ben"); k("Kimlik değişmiyor, ad bir daha sorulmuyor", r.result.id === id && !r.result.yeni && r.result.ad === "Işıl Su", r);
  k("Yönetici başkasının adını değiştiremiyor", kod(await am(U.yon, "ad", { ad: "Ali", uid: U.sahip })) === "PERMISSION_DENIED"); k("Sahip yöneticininkini değiştiriyor", !!(await am(U.sahip, "ad", { ad: "Deniz", uid: U.yon })).result); k("Sahip üyeye admin adı veremiyor", !!(await am(U.sahip, "ad", { ad: "Ali", uid: U.a })).error);
  r = await am(U.sahip, "ad", { ad: "" }); k("Boş ad: sadece Kulis Admini", r.result && r.result.n === "Kulis Admini", r);
  // yorum
  for (const [ad, v] of [["yasaklı kelime", { pid: P, t: "bu yasakli" }], ["kısa", { pid: P, t: "a" }], ["uzun", { pid: P, t: "a".repeat(301) }], ["bozuk itiraf", { pid: "a/b", t: "deneme" }], ["olmayan itiraf", { pid: "yokyokyokyok", t: "deneme" }]]) k("Yorum reddediliyor: " + ad, !!(await am(U.yon, "yorum", v)).error);
  await db.doc(`users/${U.a}/blocks/${U.yon}`).set({ ts: new Date() });
  r = await am(U.yon, "yorum", { pid: P, t: "Kurallara uyalım" }); const cid = r.result && r.result.id; const c = (await db.doc(`posts/${P}/comments/${cid}`).get()).data() || {};
  k("Yorum admin adıyla yazıldı", c.anon === true && c.uid === "anon" && c.adm.id === id && c.adm.n === "Kulis Admini - Deniz" && c.t === "Kurallara uyalım", c); k("Yorumda uid ve takma ad yok", !js(c).includes(U.yon) && !js(c).includes("samyeli"), c);
  k("Yorum sayısı arttı, sahibi kapalı kayıtta", (await db.doc("posts/" + P).get()).get("cm") === 1 && (await db.doc("anonCmOwners/" + cid).get()).get("uid") === U.yon && (await db.doc(`users/${U.yon}/anonCm/${cid}`).get()).exists);
  const bil = async u => (await db.collection(`users/${u}/notifs`).get()).docs.map(x => x.data());
  d = await bil(U.a); k("İtiraf sahibine tek bildirim, kimden bilgisi yok", d.length === 1 && d[0].from === null && /^Kulis Admini - Deniz itirafına yorum yaptı/.test(d[0].text) && !js(d).includes(U.yon), d);
  k("Peş peşe yorum yavaşlatılıyor", kod(await am(U.yon, "yorum", { pid: P, t: "ikinci" })) === "RESOURCE_EXHAUSTED"); await bek(5200);
  await db.doc(`posts/${P}/comments/uyecm000001`).set({ uid: U.b, a: { n: "burak" }, t: "üye yorumu", ts: new Date() });
  r = await am(U.yon, "yorum", { pid: P, t: "cevap", re: { id: "uyecm000001" } }); d = await bil(U.b); k("Cevap doğru kişiye bağlı, haber gitti", (await db.doc(`posts/${P}/comments/${r.result.id}`).get()).get("re").n === "burak" && d.some(x => /yorumuna cevap verdi/.test(x.text)), d);
  await bek(5200); await am(U.yon, "yorum", { pid: "anonanonanon1", t: "anonime yorum" }); d = await bil(U.b); k("Anonim itirafın sahibine haber, adı dönmedi", d.some(x => /anonim itirafına yorum/.test(x.text)));
  r = await cagirF("anonimYorum", U.b, { pid: P, t: "admine cevap", re: { id: cid } }); k("Üyenin admine anonim cevabında ad doğru", (await db.doc(`posts/${P}/comments/${r.result && r.result.id}`).get()).get("re").n === "Kulis Admini", r);
  await db.doc(`posts/${P}/comments/uyecm000002`).set({ uid: U.b, a: { n: "burak" }, t: "takma adla cevap", re: { id: cid, n: "Kulis Admini" }, ts: new Date() }); k("Admine takma adla cevap gelince haber gidiyor", !!(await olana(async () => (await bil(U.yon)).some(x => /admin yorumuna cevap verdi/.test(x.text)))));
  // Kulis FM
  const rdb = require("../../functions/node_modules/firebase-admin/lib/database").getDatabaseWithUrl("https://kulis-1647d-default-rtdb.europe-west1.firebasedatabase.app");
  r = await am(U.yon, "fm", { t: "hoş geldiniz" }); k("FM mesajı kabul edildi", !!r.result, r); k("FM yavaşlatma", kod(await am(U.yon, "fm", { t: "bir daha" })) === "RESOURCE_EXHAUSTED");
  if (r.result) { const m = (await rdb.ref("fmSohbet/" + r.result.id).get()).val(); if (m) k("FM mesajında uid ve takma ad yok", m.u === id && m.n === "Kulis Admini - Deniz" && !js(m).includes(U.yon) && !js(m).includes("samyeli"), m); else console.log("ℹ️ FM kaydı bu adresten okunamadı"); }
  await db.doc("config/genel").set({ fm: "" }); k("Yayın kapalıyken yazılamıyor", kod(await am(U.sahip, "fm", { t: "selam" })) === "FAILED_PRECONDITION");
  // duyuru
  for (const [ad, v] of [["boş", { m: " ", gun: 1 }], ["uzun", { m: "a".repeat(301), gun: 1 }], ["süre", { m: "duyuru metni", gun: 30 }], ["kelime", { m: "yasakli duyuru", gun: 1 }]]) k("Duyuru reddediliyor: " + ad, !!(await cagirF("akisDuyuru", U.yon, v)).error);
  const nOnce = (await bil(U.a)).length; r = await cagirF("akisDuyuru", U.yon, { m: "Bu gece\ncanlı yayın", gun: 3 }); d = (await db.doc("config/duyuru").get()).data();
  k("Duyuru yayında, 3 gün, uid yok", r.result && d.m === "Bu gece\ncanlı yayın" && d.aid === id && Math.round((d.bit - d.ts) / 864e5) === 3 && !js(d).includes(U.yon), d); k("Telefon kapalıyken kimseye bildirim gitmedi", (await bil(U.a)).length === nOnce); k("Çift basma ikinci duyuruyu çıkarmıyor", kod(await cagirF("akisDuyuru", U.sahip, { m: "ikinci duyuru", gun: 1 })) === "RESOURCE_EXHAUSTED");
  r = await am(U.yon, "duyuruKaldir", { id: "baska" }); k("Eski kimlikle yeni duyuru silinmiyor", r.result.yok === true && !!(await db.doc("config/duyuru").get()).get("m")); await am(U.sahip, "duyuruKaldir", { id: d.id }); k("Duyuru kaldırıldı", !(await db.doc("config/duyuru").get()).get("m"));
  await db.doc("bans/" + U.b).set({ n: "burak", reason: "x", at: new Date() }); r = await cagirF("akisDuyuru", U.yon, { m: "uzun ".repeat(50).trim(), gun: 1, tel: true }); const say = async u => (await bil(u)).filter(x => x.type === "duyuru"); d = await say(U.a);
  k("Telefon açıkken herkese birer bildirim, banlıya yok", d.length === 1 && d[0].text.length <= 180 && !(await say(U.b)).length && r.result.gitti === 4, [r, d.length]); k("Panelde Gönderilenler'e düştü", (await db.collection("duyurular").get()).size === 1);
  // kurallar: üye kendisi yazamaz, kapalı kayıtları okuyamaz
  const rest = async (u, yol, met = "GET", body) => (await fetch("http://127.0.0.1:8080/v1/projects/kulis-1647d/databases/(default)/documents/" + yol, { method: met, headers: { Authorization: "Bearer " + await tok(u), "Content-Type": "application/json" }, ...(body ? { body: js(body) } : {}) })).status;
  k("Üye duyuruyu okuyor", await rest(U.a, "config/duyuru") === 200); for (const [ad, u] of [["Üye", U.a], ["Yönetici", U.yon]]) k(ad + " duyuruyu doğrudan yazamıyor", await rest(u, "config/duyuru", "PATCH", { fields: { m: { stringValue: "sahte" } } }) === 403);
  for (const y of ["adminKimlik/", "adminSayac/"]) k("Üye ve moderatör okuyamıyor: " + y, await rest(U.a, y + U.yon) === 403 && await rest(U.mod, y + U.yon) === 403);
  k("Üye yorumuna sahte admin adı koyamıyor", await rest(U.a, `posts/${P}/comments?documentId=sahteadm0001`, "POST", { fields: { uid: { stringValue: U.a }, t: { stringValue: "ben adminim" }, adm: { mapValue: { fields: { id: { stringValue: id }, n: { stringValue: "Kulis Admini" } } } } } }) === 403);
  // sayaç
  const T = new Date(), kay = (i, v) => db.doc("denetim/" + i).set({ ts: T, d: [], ...v });
  await kay("s1", { k: "ban", by: U.yon, he: U.b, heN: "burak", d: [{ a: "Süre", v: "3 gün" }, { a: "Sebep", v: "Reklam" }] }); await kay("s2", { k: "uyar", by: U.yon, heN: "ayse", d: [{ a: "Sebep", v: "Hakaret" }] }); await kay("s3", { k: "itirafSil", by: U.yon }); await kay("s4", { k: "sikSonuc", by: U.yon }); await kay("s5", { k: "takmaAd", by: U.yon }); await kay("s6", { k: "ban", by: U.sahip, heN: "x", ts: new Date("2026-11-30T22:30:00Z") });
  d = await olana(async () => { const x = (await am(U.yon, "ben")).result; return x && x.top.ban === 1 && x.top.uyari === 1 && x.top.silinen === 1 && x.top.sikayet === 1 && x; }); k("Sayılar tek tek sayıldı", !!d && d.ay.ban === 1 && d.top.seb.Reklam === 1 && d.son.length === 4 && d.son.some(x => x.k === "ban" && x.n === "burak" && x.x === "3 gün" && x.s === "Reklam"), d);
  const { sayaca } = require("../../functions/admin-sayac.js"); await sayaca(db, db.doc("denetim/s1")); k("Aynı kayıt ikinci kez sayılmıyor", (await am(U.yon, "ben")).result.top.ban === 1);
  r = await olana(async () => { const x = await db.doc("adminSayac/" + U.sahip).get(); return x.exists && x.data(); }); k("Ay Türkiye saatiyle (30 Kasım 22:30 UTC = Aralık)", r && r.ay["2026-12"] && r.ay["2026-12"].ban === 1, r);
  r = await am(U.sahip, "karne", { id }); k("Arkadaşının karnesi geliyor, uid dönmüyor", r.result && r.result.top.ban === 1 && !js(r).includes(U.yon), r); k("Olmayan admin", !!(await am(U.sahip, "karne", { id: "kulisadmin00000000" })).error);
  // yetki alınınca ve hesap silinince
  await db.doc("config/mods").set({ uids: [] }); k("Yöneticiliği alınan artık yazamıyor", kod(await am(U.yon, "yorum", { pid: P, t: "deneme" })) === "PERMISSION_DENIED");
  await db.doc("users/" + U.yon).delete(); k("Hesap silinince ad ve karne siliniyor", !!(await olana(async () => !(await db.doc("adminKimlik/" + U.yon).get()).exists && !(await db.doc("adminSayac/" + U.yon).get()).exists)));
  console.log(sorun.length ? `\n${sorun.length} sorun: ` + sorun.join(", ") : "\nHepsi geçti"); process.exit(sorun.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
