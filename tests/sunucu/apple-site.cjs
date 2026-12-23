// Sitede Apple ile giriş (emülatörde): sahte Apple anahtarıyla imzalanmış jetonlar. Kimler girer, kimler giremez.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,functions --project kulis-1647d "node tests/sunucu/apple-site.cjs"
process.env.FIRESTORE_EMULATOR_HOST = "127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST = "127.0.0.1:9099";
const path = require("path"), crypto = require("crypto"), admin = require(path.join(__dirname, "../../functions/node_modules/firebase-admin"));
admin.initializeApp({ projectId: "kulis-1647d" }); const db = admin.firestore(), A = admin.auth(), P = "kulis-1647d";
const sorun = []; const k = (ad, ok, not = "") => { console.log((ok ? "✅ " : "❌ ") + ad + (not && !ok ? " — " + not : "")); if (!ok) sorun.push(ad) };
const ozet = s => crypto.createHash("sha256").update(String(s)).digest("hex"), b = o => Buffer.from(JSON.stringify(o)).toString("base64url");
const anahtar = crypto.generateKeyPairSync("rsa", { modulusLength: 2048 }), baska = crypto.generateKeyPairSync("rsa", { modulusLength: 2048 });
const fn = async (data, ip) => (await fetch(`http://127.0.0.1:5001/${P}/europe-west1/appleSiteGir`, { method: "POST", headers: { "Content-Type": "application/json", "X-Forwarded-For": ip || "10.0." + Math.floor(Math.random() * 250) + "." + Math.floor(Math.random() * 250) }, body: JSON.stringify({ data }) })).json();
const jeton = (o = {}, h = {}, imza = anahtar.privateKey) => { const nonce = crypto.randomBytes(24).toString("hex"), t = Math.floor(Date.now() / 1000), g = b({ kid: "K1", alg: "RS256", ...h }) + "." + b({ iss: "https://appleid.apple.com", aud: "com.kulistr.web", exp: t + 3600, iat: t, sub: "000111.yeni.0001", nonce: ozet(nonce), email: "yeni@icloud.com", email_verified: "true", ...o }); return { jeton: g + "." + (imza ? crypto.sign("RSA-SHA256", Buffer.from(g), imza).toString("base64url") : ""), nonce } };
const kim = async t => { const j = await (await fetch(`http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=x`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: t, returnSecureToken: true }) })).json(); return j.idToken ? JSON.parse(Buffer.from(j.idToken.split(".")[1], "base64url").toString()) : null };
const h = r => r && r.error ? r.error.status + ":" + r.error.message : "", say = async () => (await A.listUsers()).users.length;
(async () => {
  await db.doc("_test/appleAnahtar").set({ kid: "K1", jwk: JSON.stringify(anahtar.publicKey.export({ format: "jwk" })) });
  // 1) yeni kişi
  let j = jeton(), r = await fn(j), t = r.result && await kim(r.result.token);
  k("Yeni kişi: hesap açılıyor, e-postası doğrulanmış", r.result && r.result.yeni === true && t && t.email === "yeni@icloud.com" && t.email_verified === true, JSON.stringify(r).slice(0, 300));
  const U = t && t.user_id, au = U && await A.getUser(U); k("Yeni kişi: hesaba Apple bağlandı", au && au.providerData.some(x => x.providerId === "apple.com" && x.uid === "000111.yeni.0001"));
  r = await fn(j); k("Aynı jeton ikinci kez kullanılamaz", /gecersiz/.test(h(r)), JSON.stringify(r));
  r = await fn(jeton()); t = r.result && await kim(r.result.token); k("Aynı kişi tekrar gelince aynı hesaba giriyor", r.result && r.result.yeni === false && t.user_id === U, JSON.stringify(r).slice(0, 200));
  r = await fn(jeton({ email: undefined, email_verified: undefined })); t = r.result && await kim(r.result.token); k("Jetonda mail yoksa da bağlı hesaba giriyor", t && t.user_id === U, h(r));
  // 2) uygulamada Apple ile üye olmuş kişi (gizli e-postayla)
  await A.createUser({ uid: "uyguye", email: "abc@privaterelay.appleid.com", emailVerified: true }); await A.updateUser("uyguye", { providerToLink: { providerId: "apple.com", uid: "000222.uyg.0002", email: "abc@privaterelay.appleid.com" } });
  r = await fn(jeton({ sub: "000222.uyg.0002", email: "abc@privaterelay.appleid.com" })); t = r.result && await kim(r.result.token); k("Uygulamada Apple ile üye olan sitede aynı hesaba giriyor", t && t.user_id === "uyguye", h(r));
  // 3) aynı mail başka yöntemle kayıtlı: kendiliğinden bağlanmaz
  await A.createUser({ uid: "mailuye", email: "eski@gmail.com", emailVerified: true }); let n = await say();
  r = await fn(jeton({ sub: "000333.x.0003", email: "Eski@gmail.com" })); k("Aynı mail başka yöntemle kayıtlıysa girilmiyor, söyleniyor", /ALREADY_EXISTS:var/.test(h(r)) && !(await A.getUser("mailuye")).providerData.some(x => x.providerId === "apple.com"), JSON.stringify(r));
  // 4) geçersiz jetonlar
  const sn = Math.floor(Date.now() / 1000), S = { sub: "000999.kotu.9999", email: "kotu@icloud.com" };
  for (const [ad, x] of [["başka anahtarla imzalı", jeton(S, {}, baska.privateKey)], ["imzasız", jeton(S, {}, null)], ["alg none", jeton(S, { alg: "none" }, null)], ["alg HS256", jeton(S, { alg: "HS256" })], ["bilinmeyen anahtar", jeton(S, { kid: "K2" })], ["başka uygulamaya verilmiş", jeton({ ...S, aud: "com.baska.app" })], ["bizim iPhone uygulamamıza verilmiş", jeton({ ...S, aud: "com.kulistr.app" })], ["alıcı listesi", jeton({ ...S, aud: ["com.kulistr.web"] })], ["başka verici", jeton({ ...S, iss: "https://accounts.google.com" })], ["süresi dolmuş", jeton({ ...S, exp: sn - 5 })], ["eski", jeton({ ...S, iat: sn - 1000 })], ["ileri tarihli", jeton({ ...S, iat: sn + 600 })], ["sub yok", jeton({ ...S, sub: undefined })], ["nonce yok", jeton({ ...S, nonce: undefined })], ["başkasının nonce'u", { ...jeton(S), nonce: crypto.randomBytes(24).toString("hex") }], ["içi değiştirilmiş", (() => { const g = jeton(S), p = g.jeton.split("."); const v = JSON.parse(Buffer.from(p[1], "base64url")); v.sub = "000222.uyg.0002"; return { jeton: [p[0], b(v), p[2]].join("."), nonce: g.nonce } })()], ["boş", {}], ["bozuk", { jeton: "a.b.c".repeat(40), nonce: "a".repeat(48) }]]) { r = await fn(x); k("Kabul edilmiyor: " + ad, /INVALID_ARGUMENT/.test(h(r)) && !r.result, JSON.stringify(r).slice(0, 200)) }
  r = await fn(jeton({ ...S, email_verified: "false" })); k("Doğrulanmamış mailde hesap açılmıyor", /mailsiz/.test(h(r)), JSON.stringify(r)); r = await fn(jeton({ ...S, email: undefined })); k("Maili olmayan yeni kişide hesap açılmıyor", /mailsiz/.test(h(r)), JSON.stringify(r));
  k("Reddedilenlerden hiçbiri hesap açmadı", await say() === n, String(await say()) + "/" + n);
  // 5) kapalı hesap
  await A.updateUser("uyguye", { disabled: true }); r = await fn(jeton({ sub: "000222.uyg.0002", email: "abc@privaterelay.appleid.com" })); k("Kapatılmış hesap giremiyor", /PERMISSION_DENIED:ban/.test(h(r)), JSON.stringify(r));
  await db.doc("bans/" + U).set({ by: "x", ts: Date.now() }); r = await fn(jeton()); k("Banlı hesap giremiyor", /PERMISSION_DENIED:ban/.test(h(r)), JSON.stringify(r).slice(0, 200));
  // 6) deneme sınırı
  let son = ""; for (let i = 0; i < 31; i++) son = h(await fn({ ...jeton(S, {}, baska.privateKey) }, "9.9.9.9")); k("Aynı adresten saatte 30'dan fazla deneme engelleniyor", /RESOURCE_EXHAUSTED/.test(son), son);
  console.log(sorun.length ? "❌ KALAN: " + sorun.join(", ") : "✅ Sitede Apple girişi: hepsi geçti"); process.exit(sorun.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1) });
