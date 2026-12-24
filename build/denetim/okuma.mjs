// Düzenli okuma turu (24 Aralık 2026, Berk: "canlı olarak girip okuyacak, inceleyecek şekilde").
// Ekip günde birkaç kez yeni itirafları, yorumları, takma adları ve profil yazılarını okur; kurala uymayanı Şikâyetler'e düşürür. Silmez, banlamaz.
// - ÖZEL MESAJ VE SOHBET FOTOĞRAFI OKUNMAZ. Kimin yazdığı da verilmez (itiraf ve yorumda sadece metin; anonimin yazarı hiçbir yerde geçmez).
// - Depo ve iş kayıtları herkese açık: metinler kayda ASLA açık yazılmaz. Okuyan tarafın tek kullanımlık anahtarıyla şifrelenir; işaretler de sunucunun anahtarıyla şifreli gelir.
// Kullanım: MOD=oku ANAHTAR=<base64 SPKI>  |  MOD=isaretle PAKET=<base64>
import crypto from "node:crypto"; import admin from "firebase-admin"; import { pathToFileURL } from "node:url";
const EN_COK = 400;
export const SEBEP = { cinsel: "Cinsel içerik", hakaret: "Hakaret veya nefret söylemi", taciz: "Taciz veya rahatsız etme", tehdit: "Tehdit veya şantaj", ifsa: "Başkasını ifşa ediyor", iletisim: "İletişim bilgisi paylaşıyor",
  reklam: "Spam veya reklam", para: "Para veya kişisel bilgi istiyor", yas: "18 yaşından küçük olabilir", zarar: "Kendine zarar verme riski", diger: "Topluluk Kuralları'na uymuyor olabilir" };
const OAEP = { padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: "sha256" };
export function sifrele(acikB64, o) {
  const k = crypto.randomBytes(32), iv = crypto.randomBytes(12), c = crypto.createCipheriv("aes-256-gcm", k, iv), v = Buffer.concat([c.update(JSON.stringify(o), "utf8"), c.final()]);
  const pub = crypto.createPublicKey({ key: Buffer.from(acikB64, "base64"), format: "der", type: "spki" });
  return Buffer.from(JSON.stringify({ k: crypto.publicEncrypt({ key: pub, ...OAEP }, k).toString("base64"), i: iv.toString("base64"), g: c.getAuthTag().toString("base64"), v: v.toString("base64") })).toString("base64"); }
export function coz(ozelB64, paket) {
  const p = JSON.parse(Buffer.from(paket, "base64").toString()), b = x => Buffer.from(x, "base64"), oz = crypto.createPrivateKey({ key: b(ozelB64), format: "der", type: "pkcs8" });
  const d = crypto.createDecipheriv("aes-256-gcm", crypto.privateDecrypt({ key: oz, ...OAEP }, b(p.k)), b(p.i)); d.setAuthTag(b(p.g));
  return JSON.parse(Buffer.concat([d.update(b(p.v)), d.final()]).toString("utf8")); }
export const anahtarUret = () => { const a = crypto.generateKeyPairSync("rsa", { modulusLength: 3072 }); return { acik: a.publicKey.export({ format: "der", type: "spki" }).toString("base64"), ozel: a.privateKey.export({ format: "der", type: "pkcs8" }).toString("base64") }; };
const iz = s => crypto.createHash("sha256").update(s).digest("hex").slice(0, 16), ms = v => v && v.toMillis ? v.toMillis() : +v || 0;

export async function oku(db, acik) {
  const d = (await db.doc("onbellek/okumaTuru").get()).data() || {}, l = [], S = { itiraf: 0, yorum: 0, profil: 0 };
  // Yeni ya da düzenlenmiş yazıyı metnin izinden anlar (düzenleme tarihi değiştirmediği için tarihe bakmak yetmez)
  const gez = (docs, eski, t, kim, alan) => { const e = eski ? JSON.parse(eski) : {}, y = {};
    docs.forEach(x => { const v = {}; alan.forEach(k => { v[k] = x.get(k) || ""; }); const h = iz(JSON.stringify(v));
      if (e[x.id] === h) { y[x.id] = h; return; }
      if (S[kim] >= EN_COK) { if (e[x.id]) y[x.id] = e[x.id]; return; } // sığmayan bir sonraki tura kalır
      y[x.id] = h; S[kim]++; l.push(t === "p" ? { t, id: x.id, x: v.t } : { t, id: x.id, ...v }); }); return JSON.stringify(y); };
  const ps = (await db.collection("posts").orderBy("ts", "desc").limit(4000).select("t", "cm", "ts").get()).docs, us = (await db.collection("users").select("n", "bio", "sarki").get()).docs;
  const izp = gez(ps, d.izp, "p", "itiraf", ["t"]), izu = gez(us, d.izu, "u", "profil", ["n", "bio", "sarki"]);
  // yorum düzenlenemiyor: tarihe bakmak yeter. Alt koleksiyon dizini gerekmesin diye itiraf itiraf okunur.
  const son = d.c || 0, yl = [], cl = ps.filter(p => (p.get("cm") || 0) > 0);
  for (let i = 0; i < cl.length; i += 40) (await Promise.all(cl.slice(i, i + 40).map(p => p.ref.collection("comments").where("ts", ">", admin.firestore.Timestamp.fromMillis(son)).get()))).forEach((q, j) => q.docs.forEach(x => yl.push({ ts: ms(x.get("ts")), o: { t: "c", id: x.id, pid: cl[i + j].id, x: x.get("t") || "" } })));
  yl.sort((a, b) => a.ts - b.ts); const yo = yl.slice(0, EN_COK); yo.forEach(x => l.push(x.o)); S.yorum = yo.length;
  let sk = await db.doc("onbellek/okumaAnahtar").get(); if (!sk.exists) { await sk.ref.create(anahtarUret()).catch(() => {}); sk = await sk.ref.get(); }
  const tur = crypto.randomBytes(6).toString("hex");
  // nerede kalındığı ancak "isaretle" gelince ilerler: okuma yarım kalırsa aynı yazılar bir sonraki turda yeniden gelir
  await db.doc("onbellek/okumaBekleyen").set({ tur, c: yo.length ? yo.at(-1).ts : son, izp, izu });
  return { sayi: S, sunucu: sk.get("acik"), paket: sifrele(acik, { tur, devam: Object.values(S).some(n => n >= EN_COK), l }) };
}
export async function isaretle(db, paket) {
  const sk = await db.doc("onbellek/okumaAnahtar").get(), o = coz(sk.get("ozel"), paket), b = await db.doc("onbellek/okumaBekleyen").get();
  if (!b.exists || b.get("tur") !== o.tur) throw new Error("tur eşleşmiyor");
  const kim = /^[A-Za-z0-9_-]{5,60}$/, S = { yeni: 0, once: 0, yok: 0, hatali: 0 };
  for (const x of (o.l || []).slice(0, 100)) {
    if (!["p", "c", "u"].includes(x.t) || !kim.test(x.id || "") || !SEBEP[x.s] || (x.t === "c" && !kim.test(x.pid || ""))) { S.hatali++; continue; }
    const ref = x.t === "p" ? db.doc("posts/" + x.id) : x.t === "u" ? db.doc("users/" + x.id) : db.doc(`posts/${x.pid}/comments/${x.id}`), d = await ref.get();
    if (!d.exists) { S.yok++; continue; }
    const v = d.data(), anon = v.anon === true || v.uid === "anon", metin = x.t === "u" ? [v.n, v.bio, v.sarki].filter(Boolean).join(" · ") : v.t || "", ad = x.t === "u" ? v.n : anon ? "Anonim" : (v.a && v.a.n) || "?";
    const r = { key: x.t === "c" ? `c:${x.pid}:0` : `${x.t}:${x.id}`, reason: SEBEP[x.s], konu: { p: "İtirafı", c: "Yorumu", u: "Adı ya da hakkında yazısı" }[x.t], ekip: true, status: "bekliyor", ts: admin.firestore.FieldValue.serverTimestamp(),
      preview: `${{ p: "İtiraf", c: "Yorum", u: "Profil" }[x.t]}: ${String(ad).replace(/\|/g, " ")} | ${metin}`.slice(0, 600), detay: String(x.not || "Okuma turunda işaretlendi.").replace(/\s+/g, " ").slice(0, 300), ...(x.t === "c" ? { cid: x.id } : {}) };
    if (x.t === "u") r.target = x.id; else if (!anon && v.uid) r.target = v.uid; // anonimin yazarı kayda girmez
    // aynı metin ikinci kez işaretlenmez; metin değiştiyse yeni kayıt açılır
    try { await db.doc(`reports/tur_${x.t}_${x.id}_${iz(metin).slice(0, 8)}`).create(r); S.yeni++; } catch (e) { if (e.code === 6) S.once++; else throw e; }
  }
  const { tur, ...ileri } = b.data(); await db.doc("onbellek/okumaTuru").set({ ...ileri, bitti: Date.now() }); await b.ref.delete();
  return S;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  admin.initializeApp({ projectId: "kulis-1647d" }); const db = admin.firestore();
  if (process.env.MOD === "oku") { const r = await oku(db, process.env.ANAHTAR); console.log("KDT_SAYI " + JSON.stringify(r.sayi)); console.log("KDT_SUNUCU " + r.sunucu); (r.paket.match(/.{1,4000}/g) || []).forEach((x, i) => console.log(`KDT_P${String(i).padStart(4, "0")} ${x}`)); console.log("KDT_SON"); }
  else if (process.env.MOD === "isaretle") console.log("KDT_SONUC " + JSON.stringify(await isaretle(db, process.env.PAKET)));
  else throw new Error("MOD");
}
