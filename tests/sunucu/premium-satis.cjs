// Premium satışı (2 Ocak 2027): Google ve Apple doğrulaması, sınırlar, sohbet sayacı, astrolog hakkı. Sadece Firestore emülatörü ister; mağazalar sahte.
process.env.FIRESTORE_EMULATOR_HOST = process.env.FIRESTORE_EMULATOR_HOST || "127.0.0.1:8080";
const path = require("path"), crypto = require("crypto"), fs = require("fs"), os = require("os"), { execSync } = require("child_process");
const F = path.join(__dirname, "../../functions/"), admin = require(F + "node_modules/firebase-admin");
admin.initializeApp({ projectId: "kulis-1647d" }); const db = admin.firestore(), FV = admin.firestore.FieldValue, TS = admin.firestore.Timestamp;
const sorun = [], k = (ad, ok, not = "") => { console.log((ok ? "✅ " : "❌ ") + ad + (ok || not === "" ? "" : " — " + JSON.stringify(not))); if (!ok) sorun.push(ad) };
const G = 864e5, al = async p => { const d = await db.doc(p).get(); return d.exists ? d.data() : null }, kim = n => (n + "0000000000000000000000000000").slice(0, 28);
// ---- sahte Apple: aynı biçimde üç halkalı sertifika zinciri ----
const D = fs.mkdtempSync(path.join(os.tmpdir(), "elma-")), sh = c => execSync(c, { cwd: D, stdio: "pipe" });
function zincir(ad, { oid = true, ca = true } = {}) {
  fs.writeFileSync(`${D}/${ad}.cnf`, `[k]\nbasicConstraints=critical,CA:TRUE\n[a]\nbasicConstraints=critical,CA:${ca ? "TRUE" : "FALSE"}\n1.2.840.113635.100.6.2.1=ASN1:NULL\n[y]\nbasicConstraints=critical,CA:FALSE\n${oid ? "1.2.840.113635.100.6.11.1=ASN1:NULL" : ""}\n`);
  for (const x of ["k", "a", "y"]) sh(`openssl ecparam -name prime256v1 -genkey -noout -out ${ad}${x}.key`);
  sh(`openssl req -new -key ${ad}k.key -subj /CN=${ad}Kok -out ${ad}k.csr`); sh(`openssl x509 -req -in ${ad}k.csr -signkey ${ad}k.key -days 30 -extfile ${ad}.cnf -extensions k -out ${ad}k.pem`);
  for (const [x, u] of [["a", "k"], ["y", "a"]]) { sh(`openssl req -new -key ${ad}${x}.key -subj /CN=${ad}${x} -out ${ad}${x}.csr`); sh(`openssl x509 -req -in ${ad}${x}.csr -CA ${ad}${u}.pem -CAkey ${ad}${u}.key -CAcreateserial -days 30 -extfile ${ad}.cnf -extensions ${x} -out ${ad}${x}.pem`); }
  const der = x => new crypto.X509Certificate(fs.readFileSync(`${D}/${ad}${x}.pem`)).raw;
  const x5c = ["y", "a", "k"].map(x => der(x).toString("base64")), key = fs.readFileSync(`${D}/${ad}y.key`);
  return { kok: crypto.createHash("sha256").update(der("k")).digest("hex"), imzala: (v, bas = {}) => { const g = [{ alg: "ES256", x5c, ...bas }, v].map(o => Buffer.from(JSON.stringify(o)).toString("base64url")).join("."); return g + "." + crypto.sign("sha256", Buffer.from(g), { key, dsaEncoding: "ieee-p1363" }).toString("base64url"); } };
}
const Z = zincir("asil"), Z2 = zincir("sahte"), Z3 = zincir("isaretsiz", { oid: false }), Z4 = zincir("arasiz", { ca: false }), elma = require(F + "elma.js"), atar = f => { try { f(); return false } catch (e) { return e.message } };
// ---- sahte Google ----
const GOOGLE = { sub: {}, urun: {}, ack: [], con: [] };
const playApi = () => ({ purchases: {
  subscriptionsv2: { get: async ({ token }) => { if (!GOOGLE.sub[token]) throw Object.assign(new Error("yok"), { code: 404 }); return { data: GOOGLE.sub[token] } } },
  subscriptions: { acknowledge: async ({ token }) => { GOOGLE.ack.push(token); GOOGLE.sub[token].acknowledgementState = "ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED" } },
  products: { get: async ({ token }) => { if (!GOOGLE.urun[token]) throw Object.assign(new Error("yok"), { code: 404 }); return { data: GOOGLE.urun[token] } }, consume: async ({ token }) => { GOOGLE.con.push(token) } } } });
class HE extends Error { constructor(c, m) { super(m); this.code = c } }
const logger = { info() {}, warn() {}, error: (...a) => console.log("  günlük:", ...a) }, sayac = {};
const onRequest = (a, f) => f || a, onCallK = (ad, o, f) => f;
const sahteAdmin = { auth: () => ({ verifyIdToken: async t => { if (!t.startsWith("t-")) throw new Error("x"); return { uid: t.slice(2).replace(/!$/, ""), email_verified: !t.endsWith("!") } } }) };
const PO = require(F + "premium-odeme.js"), OD = PO({ db, FV, onRequest, admin: sahteAdmin, logger, say: async a => { sayac[a] = (sayac[a] || 0) + 1 }, playApi, elmaKok: Z.kok });
let ACIK = false; const MODLAR = new Set();
const HK = require(F + "premium-hak.js")({ db, FV, onCallK, HttpsError: HE, logger, acilisAcik: async () => ACIK, rolesOf: async u => ({ mod: MODLAR.has(u) }) });
const iste = (f, uid, body, met = "POST") => new Promise(r => { const c = { st: 200, status(s) { c.st = s; return c }, json(j) { r({ st: c.st, j }) }, end() { r({ st: c.st }) } }; f({ method: met, body, get: () => uid ? "Bearer t-" + uid : "" }, c) });
const cagir = (f, uid, data) => f({ auth: uid ? { uid, token: { email_verified: true } } : null, data }).catch(e => ({ hata: e.message }));
const yeniSub = (o = {}) => ({ subscriptionState: "SUBSCRIPTION_STATE_ACTIVE", acknowledgementState: "ACKNOWLEDGEMENT_STATE_PENDING", lineItems: [{ productId: "kulis_gold_aylik", expiryTime: new Date(Date.now() + 30 * G).toISOString() }], ...o });
const gunKal = p => p && Math.round((p.until - Date.now()) / G);
(async () => {
  const A = kim("Ali"), B = kim("Bur"), C = kim("Can"), DN = kim("Den"), E = kim("Ece"), O = kim("Ona"), M = kim("Mod");
  for (const u of [A, B, C, DN, E, O, M]) await db.doc("users/" + u).set({ n: u.slice(0, 3) });
  await db.doc(`users/${DN}/private/deneme`).set({ acik: true });
  // ---- imza ----
  const t0 = { a: 1, signedDate: Date.now() };
  k("Doğru imza açılır", elma.ac(Z.imzala(t0), Z.kok).a === 1);
  k("Başka kökten gelen belge reddedilir", atar(() => elma.ac(Z2.imzala(t0), Z.kok)) === "kok");
  k("Gerçek Apple kökü beklenirken test zinciri geçmez", atar(() => elma.ac(Z.imzala(t0))) === "kok");
  const j = Z.imzala(t0).split("."); k("İçi değiştirilen belge reddedilir", atar(() => elma.ac([j[0], Buffer.from('{"a":2}').toString("base64url"), j[2]].join("."), Z.kok)) === "imza");
  k("Karışık zincir reddedilir", !!atar(() => elma.ac(Z2.imzala(t0, { x5c: [...JSON.parse(Buffer.from(Z2.imzala(t0).split(".")[0], "base64url")).x5c.slice(0, 2), JSON.parse(Buffer.from(Z.imzala(t0).split(".")[0], "base64url")).x5c[2]] }), Z.kok)));
  k("App Store işareti olmayan sertifika reddedilir", atar(() => elma.ac(Z3.imzala(t0), Z3.kok)) === "isaret");
  k("Yetkisiz ara sertifika reddedilir", atar(() => elma.ac(Z4.imzala(t0), Z4.kok)) === "zincir");
  k("alg none reddedilir", atar(() => elma.ac(Z.imzala(t0, { alg: "none" }), Z.kok)) === "baslik");
  k("Süresi dışında imzalanmış belge reddedilir", atar(() => elma.ac(Z.imzala({ signedDate: Date.now() + 90 * G }), Z.kok)) === "tarih");
  // ---- Google abonelik ----
  const VP = OD.ex.verifyPurchase, VU = OD.ex.verifyProduct; let r;
  k("GET reddedilir", (await iste(VP, A, {}, "GET")).st === 405);
  k("Girişsiz alım doğrulanmaz", (await iste(VP, null, { productId: "kulis_gold_aylik", purchaseToken: "token-00001" })).st === 401);
  k("E-postası doğrulanmamış üye alamaz", (await iste(VP, A + "!", { productId: "kulis_gold_aylik", purchaseToken: "token-00001" })).st === 403);
  k("Bilinmeyen ürün reddedilir", (await iste(VP, A, { productId: "kulis_tam_aylik", purchaseToken: "token-00001" })).st === 400);
  k("Google'da olmayan alım reddedilir", (await iste(VP, A, { productId: "kulis_gold_aylik", purchaseToken: "token-yok-1" })).st === 404 && !(await al(`users/${A}/private/premium`)));
  await db.doc(`users/${A}/private/premium`).set({ active: true, until: Date.now() + 20 * G, productId: "hediye", tier: "tam", state: "HEDIYE" });
  GOOGLE.sub["token-00001"] = yeniSub(); r = await iste(VP, A, { productId: "kulis_gold_aylik", purchaseToken: "token-00001" });
  let p = await al(`users/${A}/private/premium`);
  k("Gold alan 20 gün hediyesini de korur", r.st === 200 && r.j.active && r.j.tier === "tam" && gunKal(p) === 50 && (await al("users/" + A)).prem === true, r.j);
  k("Alım Google'a onaylandı", GOOGLE.ack.includes("token-00001"));
  await Promise.all([1, 2, 3].map(() => iste(VP, A, { productId: "kulis_gold_aylik", purchaseToken: "token-00001" })));
  k("Aynı alım tekrar tekrar sorulunca gün çoğalmaz", gunKal(await al(`users/${A}/private/premium`)) === 50);
  k("Başkasının alımı ikinci hesaba geçmez", (await iste(VP, B, { productId: "kulis_gold_aylik", purchaseToken: "token-00001" })).st === 409 && !(await al(`users/${B}/private/premium`)));
  GOOGLE.sub["token-00002"] = yeniSub({ externalAccountIdentifiers: { obfuscatedExternalAccountId: PO.hesapKimligi(C) } });
  k("Başka hesabın kimliğiyle alınan paket daha ilk seferde reddedilir", (await iste(VP, B, { productId: "kulis_gold_aylik", purchaseToken: "token-00002" })).st === 409);
  k("Asıl sahibi doğrular", (await iste(VP, C, { productId: "kulis_gold_aylik", purchaseToken: "token-00002" })).j.active === true);
  GOOGLE.sub["token-00003"] = yeniSub({ testPurchase: {}, lineItems: [{ productId: "kulis_silver_haftalik", expiryTime: new Date(Date.now() + 7 * G).toISOString() }] });
  k("Deneme alımı normal hesapta geçmez", (await iste(VP, B, { productId: "kulis_silver_haftalik", purchaseToken: "token-00003" })).st === 403 && !(await al("purchases/" + crypto.createHash("sha256").update("token-00003").digest("hex"))));
  r = await iste(VP, DN, { productId: "kulis_silver_haftalik", purchaseToken: "token-00003" }); k("Deneme alımı deneme hesabında geçer, Silver olur", r.j.active && r.j.tier === "silver", r);
  GOOGLE.sub["token-00004"] = yeniSub({ subscriptionState: "SUBSCRIPTION_STATE_PENDING" }); r = await iste(VP, E, { productId: "kulis_gold_aylik", purchaseToken: "token-00004" }); k("Ödemesi bekleyen alım paketi açmaz", r.st === 200 && r.j.active === false);
  GOOGLE.sub["token-00005"] = yeniSub({ subscriptionState: "SUBSCRIPTION_STATE_CANCELED" }); r = await iste(VP, E, { productId: "kulis_gold_aylik", purchaseToken: "token-00005" }); k("İptal eden dönem sonuna kadar kullanır", r.j.active === true);
  // yenilenme
  const jt = crypto.createHash("sha256").update("token-00001").digest("hex");
  await db.doc("purchases/" + jt).set({ until: Date.now() + 10 * 6e4 }, { merge: true }); GOOGLE.sub["token-00001"].lineItems[0].expiryTime = new Date(Date.now() + 60 * G).toISOString();
  await OD.tazele(); k("Yenilenen abonelik uygulama açılmadan uzar, hediye durur", gunKal(await al(`users/${A}/private/premium`)) === 80, gunKal(await al(`users/${A}/private/premium`)));
  await db.doc("purchases/" + jt).set({ until: Date.now() - 6e4 }, { merge: true }); GOOGLE.sub["token-00001"] = yeniSub({ subscriptionState: "SUBSCRIPTION_STATE_EXPIRED", lineItems: [{ productId: "kulis_gold_aylik", expiryTime: new Date(Date.now() - 6e4).toISOString() }] });
  await OD.tazele(); p = await al(`users/${A}/private/premium`); k("Biten abonelikten sonra hediye günleri sürer", p.active && gunKal(p) === 20 && p.productId === "hediye", p);
  const once = JSON.stringify(p.until); await OD.tazele(); k("Bitmiş abonelik yeniden sorulmaz", JSON.stringify((await al(`users/${A}/private/premium`)).until) === once);
  // ---- Google tek seferlik ----
  GOOGLE.urun["urun-00001"] = { purchaseState: 0, consumptionState: 0, orderId: "GPA.1" };
  await Promise.all([1, 2, 3].map(() => iste(VU, B, { productId: "kulis_astro_3", purchaseToken: "urun-00001" })));
  k("3 astrolog sorusu bir kez yazılır", (await al(`users/${B}/private/kredi`)).astroSoru === 3 && sayac.urun_kulis_astro_3 === 1); k("Alım tüketilir, yeniden alınabilir", GOOGLE.con.includes("urun-00001"));
  GOOGLE.urun["urun-00002"] = { purchaseState: 2 }; k("Ödenmemiş alım hak yazmaz", (await iste(VU, B, { productId: "kulis_astro_1", purchaseToken: "urun-00002" })).st === 402);
  GOOGLE.urun["urun-00003"] = { purchaseState: 0, purchaseType: 0 }; k("Deneme alımı normal hesaba hak yazmaz", (await iste(VU, B, { productId: "kulis_astro_1", purchaseToken: "urun-00003" })).st === 403);
  // ---- Apple ----
  const islem = (uid, o = {}) => ({ bundleId: "com.kulistr.app", environment: "Production", productId: "kulis_silver_aylik", originalTransactionId: "1000", transactionId: "1000", appAccountToken: PO.hesapKimligi(uid), expiresDate: Date.now() + 30 * G, signedDate: Date.now(), ...o });
  r = await iste(VP, O, { jws: Z.imzala(islem(O)) }); k("iPhone'dan alınan Silver açılır", r.st === 200 && r.j.active && r.j.tier === "silver", r);
  k("Sahte zincirle Premium alınamaz", (await iste(VP, B, { jws: Z2.imzala(islem(B)) })).st === 400);
  k("Başka uygulamanın belgesi geçmez", (await iste(VP, B, { jws: Z.imzala(islem(B, { bundleId: "com.baska" })) })).st === 400);
  k("Başka hesabın iPhone alımı geçmez", (await iste(VP, B, { jws: Z.imzala(islem(O)) })).st === 409);
  k("Kimliksiz belge de ikinci hesaba geçmez", (await iste(VP, B, { jws: Z.imzala(islem(O, { appAccountToken: undefined })) })).st === 409);
  k("Sandbox alımı normal hesapta geçmez", (await iste(VP, B, { jws: Z.imzala(islem(B, { environment: "Sandbox", originalTransactionId: "1" })) })).st === 403);
  k("Xcode alımı deneme hesabında bile geçmez", (await iste(VP, DN, { jws: Z.imzala(islem(DN, { environment: "Xcode", originalTransactionId: "2" })) })).st === 400);
  r = await iste(VP, O, { jws: Z.imzala(islem(O, { productId: "kulis_gold_aylik", transactionId: "1001" })) }); k("Silver'dan Gold'a geçince paket Gold olur, gün çoğalmaz", r.j.tier === "tam" && gunKal(await al(`users/${O}/private/premium`)) === 30, r);
  const AB = OD.ex.appleBildirim, haber = (tur, t, ek = {}) => iste(AB, null, { signedPayload: Z.imzala({ notificationType: tur, signedDate: Date.now(), data: { bundleId: "com.kulistr.app", signedTransactionInfo: Z.imzala(t), ...ek } }) });
  await new Promise(x => setTimeout(x, 20));
  const g2 = { productId: "kulis_gold_aylik" };
  r = await haber("DID_RENEW", islem(O, { ...g2, transactionId: "1002", expiresDate: Date.now() + 60 * G })); k("Apple'ın yenileme haberi süreyi uzatır", r.st === 200 && gunKal(await al(`users/${O}/private/premium`)) === 60);
  await haber("DID_RENEW", islem(O, { ...g2, expiresDate: Date.now() + 5 * G, signedDate: Date.now() - G })); k("Geç gelen eski haber yenisini ezmez", gunKal(await al(`users/${O}/private/premium`)) === 60);
  await haber("DID_FAIL_TO_RENEW", islem(O, { ...g2, expiresDate: Date.now() - 1000, signedDate: Date.now() + 1000 }), { signedRenewalInfo: Z.imzala({ gracePeriodExpiresDate: Date.now() + 6 * G, signedDate: Date.now() }) }); k("Ödeme gecikince Apple'ın ek süresi sayılır", gunKal(await al(`users/${O}/private/premium`)) === 6);
  await haber("REFUND", islem(O, { ...g2, revocationDate: Date.now(), signedDate: Date.now() + 2000 })); p = await al(`users/${O}/private/premium`); k("İade edilince Premium kapanır", p.active === false && (await al("users/" + O)).prem === false, p);
  k("İmzasız haber kabul edilmez", (await iste(AB, null, { signedPayload: Z2.imzala({ data: {} }) })).st === 400 && (await iste(AB, null, {})).st === 400);
  k("Kaydı olmayan alımın haberi sessizce geçer", (await haber("DID_RENEW", islem(B, { originalTransactionId: "99" }))).st === 200 && !(await al(`users/${B}/private/premium`)));
  const tek = o => islem(E, { productId: "kulis_super_begeni_5", transactionId: "77", originalTransactionId: "77", expiresDate: undefined, ...o });
  await iste(VU, E, { jws: Z.imzala(tek()) }); await iste(VU, E, { jws: Z.imzala(tek()) }); k("iPhone'dan 5 süper beğeni bir kez yazılır", (await al(`users/${E}/private/kredi`)).superBegeni === 5);
  await db.doc(`users/${E}/private/kredi`).set({ superBegeni: 2 }, { merge: true }); await haber("REFUND", tek({ revocationDate: Date.now() })); await haber("REFUND", tek({ revocationDate: Date.now() })); k("İade edilen tek seferlik alımın hakkı geri alınır, eksiye düşmez", (await al(`users/${E}/private/kredi`)).superBegeni === 0);
  // ---- sınırlar ----
  const X = kim("Xen"), Y = kim("Yel"), h = n => kim("Hed" + n), HA = HK.ex.hakAl, al2 = (u, tur, n) => cagir(HA, u, { tur, kime: h(n) });
  for (const u of [X, Y]) await db.doc("users/" + u).set({ n: "x" });
  let s = []; for (let i = 0; i < 5; i++) s.push((await al2(X, "begeni", i)).ok); k("Ücretsiz üye günde 3 beğeni", s.join() === "true,true,true,false,false", s);
  k("Reddedilen hakta izin eski kişide kalır", (await al(`users/${X}/meta/rl`)).begeniK === h(2));
  k("Son izin verilen kişi yeniden sorulunca hak düşmez", (await al2(X, "begeni", 2)).ok === true);
  s = []; for (let i = 0; i < 4; i++) s.push((await al2(X, "sohbet", i)).ok); k("Ücretsiz üye ayda 3 sohbet başlatır", s.join() === "true,true,true,false", s);
  await db.doc(`users/${X}/private/hak`).set({ begeniGun: { d: "2020-01-01", n: 3 }, sohbetAy: { d: "2020-01", n: 3 } }, { merge: true }); k("Yeni günde ve yeni ayda hak yenilenir", (await al2(X, "begeni", 8)).ok && (await al2(X, "sohbet", 8)).ok);
  s = await Promise.all([20, 21, 22, 23, 24, 25].map(i => al2(Y, "begeni", i))); k("Aynı anda basınca da 3'ü geçmez", s.filter(x => x.ok).length === 3);
  await db.doc(`users/${Y}/private/premium`).set({ active: true, until: Date.now() + G, tier: "silver" }); s = []; for (let i = 30; i < 42; i++) s.push((await al2(Y, "sohbet", i)).ok); k("Silver günde 10 sohbet başlatır", s.filter(Boolean).length === 10, s);
  await db.doc(`users/${Y}/private/premium`).set({ tier: "tam" }, { merge: true }); s = []; for (let i = 50; i < 65; i++) s.push((await al2(Y, "begeni", i)).ok); k("Gold sınırsız, izni de yazılır", s.every(Boolean) && (await al(`users/${Y}/meta/rl`)).begeniK === h(64));
  MODLAR.add(M); s = []; for (let i = 0; i < 6; i++) s.push((await al2(M, "begeni", i)).ok); k("Yönetim ekibi sınırsız", s.every(Boolean));
  ACIK = true; s = []; for (let i = 0; i < 6; i++) s.push((await al2(X, "begeni", 70 + i)).ok); k("Açılış döneminde kimseye sınır yok", s.every(Boolean)); s = []; await db.doc(`users/${DN}/private/premium`).delete(); for (let i = 0; i < 5; i++) s.push((await al2(DN, "begeni", i)).ok); k("Deneme hesabı açılış döneminde de sınırlı", s.filter(Boolean).length === 3); ACIK = false;
  k("Girişsiz ve bozuk istek reddedilir", (await cagir(HA, null, {})).hata === "giris" && (await cagir(HA, X, { tur: "para", kime: h(1) })).hata === "kisi" && (await cagir(HA, X, { tur: "begeni", kime: X })).hata === "kisi");
  // ---- sohbet sayacı ----
  const SH = HK.ex.sohbetHak, P = kim("Per"), R = kim("Rol"), cid = [P, R].sort().join("_"), c = db.doc("chats/" + cid); for (const u of [P, R]) await db.doc("users/" + u).set({ n: "x" });
  await c.set({ members: [P, R].sort(), status: "open", n: 200 }); const sat = Date.now() - 2 * G; await db.doc("config/genel").set({ acilis: false, satisBas: sat });
  for (let i = 0; i < 12; i++) await c.collection("messages").add({ uid: P, t: "x", ts: TS.fromMillis(i < 5 ? sat - G : sat + 1000 * i) });
  r = await cagir(SH, P, { cid }); k("Eski sohbette sayaç satış gününden başlar: 7 yazılmış, 23 kalır", r.ok === true && (await c.get()).get("n0") === 193, r);
  await c.update({ n: 223 }); r = await cagir(SH, R, { cid }); k("30 dolunca ikinci kez sıfırlanmaz", r.ok === false && (await c.get()).get("n0") === 193, r);
  await db.doc(`users/${R}/private/premium`).set({ active: true, until: Date.now() + 10 * G, tier: "silver" }); r = await cagir(SH, P, { cid }); k("Karşı tarafta Premium varsa ücretsiz taraf da sınırsız, izin en çok 3 gün", r.ok && Math.abs(r.pu - Date.now() - 3 * G) < 6e4);
  await db.doc(`users/${R}/private/premium`).set({ until: Date.now() - 1000 }, { merge: true }); r = await cagir(SH, P, { cid }); k("Premium bitince sohbet kilitlenmez, 30 hak o gün başlar", r.ok === true && (await c.get()).get("n0") === 223, r);
  await c.update({ n: 253 }); k("O 30 da bitince durur", (await cagir(SH, P, { cid })).ok === false);
  k("Sohbette olmayan soramaz", (await cagir(SH, X, { cid })).hata === "sohbet" && (await cagir(SH, X, { cid: "a/b" })).hata === "cid");
  await db.doc("config/genel").set({ acilis: true }); await c.update({ n: 400, n0t: 0, n0: 0 }); await db.doc(`users/${R}/private/premium`).delete(); k("Satış hiç başlamadıysa taban oynamaz", (await cagir(SH, P, { cid })).ok === false && (await c.get()).get("n0") === 0);
  // ---- astrolog ----
  const sor = async u => { const pk = await HK.paket(u); return db.runTransaction(async tx => { const o = []; for (const x of HK.astroOku(u, pk)) o.push(await tx.get(x)); return HK.astroDus(tx, u, pk, o) }) };
  const T = kim("Tan"); await db.doc("users/" + T).set({ n: "t" }); s = [await sor(T), await sor(T)]; k("Ücretsiz üye ayda 1 soru", s[0] === "paket" && s[1] === null, s);
  await db.doc(`users/${T}/private/kredi`).set({ astroSoru: 1 }); s = [await sor(T), await sor(T)]; k("Paket hakkı bitince alınan soru kullanılır", s[0] === "satin" && s[1] === null);
  await db.doc(`users/${T}/private/premium`).set({ active: true, until: Date.now() + G, tier: "silver" }); k("Silver da ayda 1: aynı ay ikinci yok", (await sor(T)) === null);
  await db.doc(`users/${T}/private/premium`).set({ tier: "tam" }, { merge: true }); s = [await sor(T), await sor(T)]; k("Gold haftada 1", s[0] === "paket" && s[1] === null);
  const q = (id, o) => db.doc("astro/" + id).set({ uid: T, durum: "bekl", hak: "satin", ts: TS.fromMillis(Date.now() - 25 * 36e5), ...o });
  await q("eski", {}); await q("taze", { ts: TS.now() }); await q("paketten", { hak: "paket" }); await q("eksoru", { ek: { t: "x" } }); await q("bitmis", { durum: "cevap" });
  k("24 saatte cevaplanmayan alınmış sorunun hakkı döner", (await HK.astroIade()) === 1 && (await al(`users/${T}/private/kredi`)).astroSoru === 1 && (await al("astro/eski")).iade === true);
  k("İkinci kez dönmez", (await HK.astroIade()) === 0 && (await al(`users/${T}/private/kredi`)).astroSoru === 1);
  await db.doc("users/" + X).set({ prem: true }, { merge: true }); await db.doc(`users/${X}/private/premium`).set({ active: true, until: Date.now() - 1000 }); await db.doc("users/" + T).set({ prem: true }, { merge: true });
  await OD.tacTemizle(); k("Süresi bitenin tacı iner, sürenin kalır", (await al("users/" + X)).prem === false && (await al("users/" + T)).prem === true);
  console.log(sorun.length ? `\n${sorun.length} SORUN: ${sorun.join(" | ")}` : "\nHepsi yeşil"); process.exit(sorun.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1) });
