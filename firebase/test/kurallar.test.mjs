// Kulis güvenlik kuralları testi: yükleme öncesi Firestore emülatöründe çalışır; bir senaryo bile tutmazsa yükleme durur.
import { initializeTestEnvironment, assertSucceeds, assertFails } from "@firebase/rules-unit-testing";
import { readFileSync } from "node:fs";
import { doc, setDoc, getDoc, updateDoc, addDoc, collection, writeBatch, serverTimestamp, query, where, getDocs, increment, Timestamp } from "firebase/firestore";

const env = await initializeTestEnvironment({ projectId: "demo-kulis", firestore: { rules: readFileSync("firebase/firestore.rules", "utf8") } });
const ctx = uid => env.authenticatedContext(uid, { email_verified: true }).firestore();
const A = ctx("ua"), B = ctx("ub"), C = ctx("uc"), D = ctx("ud");
const anon = env.authenticatedContext("ux", { email_verified: false }).firestore();

await env.withSecurityRulesDisabled(async c => {
  const d = c.firestore();
  for (const [u, g] of [["ua", "Kadın"], ["ub", "Erkek"], ["uc", "Erkek"], ["ud", "Erkek"]]) await setDoc(doc(d, "users", u), { n: "test" + u, g });
  await setDoc(doc(d, "chats/ua_ub"), { members: ["ua", "ub"], status: "open", reqBy: "ua", pm: { ua: Date.now() + 864e5 } });
  await setDoc(doc(d, "chats/ua_uc"), { members: ["ua", "uc"], status: "wait", reqBy: "ua" });
  await setDoc(doc(d, "chats/ua_ud"), { members: ["ua", "ud"], status: "open", reqBy: "ua" });
  await setDoc(doc(d, "users/ud/blocks/ua"), { ts: 1 });
  await setDoc(doc(d, "users/ub/settings/main"), { callVideo: false });
  await setDoc(doc(d, "accessLogs/x"), { uid: "ua", ip: "1.2.3.4" });
  await setDoc(doc(d, "config/admins"), { uids: ["uadmin"] });
  // ua: Kulis Tam (her şey açık); diğerleri ücretsiz
  await setDoc(doc(d, "posts/pr1"), { uid: "ua", t: "eski itiraf metni burada", cat: "ask", r: { bende: 2, saril: 1, yok: 0 }, cm: 0, ts: 1 });
  await setDoc(doc(d, "users/ua/anonBegenen/ub"), { from: "ub", pid: "p1", ts: 1 });
  await setDoc(doc(d, "users/ua/private/premium"), { active: true, until: Date.now() + 864e5 * 30, tier: "tam" });
});

const rl = (d, uid) => doc(d, "users", uid, "meta", "rl");
async function callAs(d, from, to, type = "voice", extra = {}) {
  const ref = doc(collection(d, "calls")), b = writeBatch(d);
  b.set(ref, { from, to, members: [from, to], type, status: "ring", offer: { type: "offer", sdp: "v=0" }, ts: serverTimestamp(), ...extra });
  b.set(rl(d, from), { callAt: serverTimestamp() }, { merge: true });
  await b.commit();
  return ref;
}
let fail = 0;
async function t(name, fn, ok) {
  try { await (ok ? assertSucceeds(fn()) : assertFails(fn())); console.log("OK   " + name); }
  catch (e) { fail++; console.log("HATA " + name + " -> " + (e && e.message)); }
}

// ---- Arama ----
await t("Kabul edilmemiş sohbette arama reddedilir", () => callAs(A, "ua", "uc"), false);
await t("Engelleyen kişiyi arama reddedilir", () => callAs(A, "ua", "ud"), false);
await t("Görüntülüyü kapatmış kişiyi görüntülü arama reddedilir", () => callAs(A, "ua", "ub", "video"), false);
await t("Başkası adına arama reddedilir", () => callAs(C, "ua", "ub"), false);
await t("Doğrulanmamış hesap arayamaz", () => callAs(anon, "ux", "ub"), false);
await t("Fazladan alan reddedilir", () => callAs(A, "ua", "ub", "voice", { hack: 1 }), false);
let ref;
await t("Açık sohbette sesli arama başlar", async () => { ref = await callAs(A, "ua", "ub"); }, true);
await t("10 saniye dolmadan yeni arama reddedilir", () => callAs(A, "ua", "ub"), false);
await t("Arayan aramayı okur", () => getDoc(doc(A, "calls", ref.id)), true);
await t("Aranan aramayı okur", () => getDoc(doc(B, "calls", ref.id)), true);
await t("Üçüncü kişi aramayı okuyamaz", () => getDoc(doc(C, "calls", ref.id)), false);
await t("Aranan gelen aramaları listeler", () => getDocs(query(collection(B, "calls"), where("to", "==", "ub"), where("status", "==", "ring"))), true);
await t("Başkasının gelen aramaları listelenemez", () => getDocs(query(collection(C, "calls"), where("to", "==", "ub"))), false);
await t("Arayan kendi aramasını 'kabul' edemez", () => updateDoc(doc(A, "calls", ref.id), { status: "accept" }), false);
await t("Arayan cevap (answer) yazamaz", () => updateDoc(doc(A, "calls", ref.id), { answer: { type: "answer", sdp: "x" } }), false);
await t("Arayan 'meşgul' yazamaz", () => updateDoc(doc(A, "calls", ref.id), { status: "decline", answer: { mesgul: true } }), false);
await t("Aranan 'cevapsız' işaretleyemez", () => updateDoc(doc(B, "calls", ref.id), { status: "miss" }), false);
await t("Arama türü sonradan değiştirilemez", () => updateDoc(doc(B, "calls", ref.id), { type: "video" }), false);
await t("Arayan bağlantı adayı (fc) ekler", () => addDoc(collection(A, "calls", ref.id, "fc"), { c: "{\"candidate\":\"x\"}" }), true);
await t("Arayan aranan tarafın adaylarına (tc) yazamaz", () => addDoc(collection(A, "calls", ref.id, "tc"), { c: "{}x" }), false);
await t("Üçüncü kişi aday ekleyemez", () => addDoc(collection(C, "calls", ref.id, "fc"), { c: "{}x" }), false);
await t("Aranan cevap verip kabul eder", () => updateDoc(doc(B, "calls", ref.id), { status: "accept", answer: { type: "answer", sdp: "x" } }), true);
await t("Aranan bağlantı adayı (tc) ekler", () => addDoc(collection(B, "calls", ref.id, "tc"), { c: "{\"candidate\":\"y\"}" }), true);
await t("Üçüncü kişi adayları okuyamaz", () => getDocs(collection(C, "calls", ref.id, "fc")), false);
await t("Aranan adayları okur", () => getDocs(collection(B, "calls", ref.id, "fc")), true);
await t("İki taraftan biri aramayı bitirir", () => updateDoc(doc(A, "calls", ref.id), { status: "end" }), true);
await t("Arama silinemez", async () => { const { deleteDoc } = await import("firebase/firestore"); return deleteDoc(doc(A, "calls", ref.id)); }, false);

// ---- Ayarlar ----
await t("Kendi ayarlarını kaydeder", () => setDoc(doc(A, "users/ua/settings/main"), { n: { dm: false, call: true }, quiet: true, qFrom: 23, qTo: 8, callVoice: false, updatedAt: serverTimestamp() }, { merge: true }), true);
await t("Başkasının ayarlarını değiştiremez", () => setDoc(doc(C, "users/ua/settings/main"), { callVoice: true }, { merge: true }), false);
await t("Ayarlara bilinmeyen alan yazılamaz", () => setDoc(doc(A, "users/ua/settings/main"), { admin: true }, { merge: true }), false);
await t("Sessiz saat 0-23 dışında olamaz", () => setDoc(doc(A, "users/ua/settings/main"), { qFrom: 30 }, { merge: true }), false);
await t("Arayan taraf karşının arama iznini okuyabilir", () => getDoc(doc(B, "users/ua/settings/main")), true);
await t("Sesli aramayı kapatan kişi sesli aranamaz", () => callAs(B, "ub", "ua"), false);

// ---- Bildirim, kayıt ----
await t("Cevapsız arama bildirimi bırakılabilir", () => {
  const b = writeBatch(A);
  b.set(doc(collection(A, "users/ub/notifs")), { from: "ua", type: "call", text: "seni sesli aradı", go: null, read: false, ts: serverTimestamp() });
  b.set(rl(A, "ua"), { ntAt: serverTimestamp() }, { merge: true });
  return b.commit();
}, true);
await t("Bilinmeyen bildirim türü reddedilir", () => {
  const b = writeBatch(A);
  b.set(doc(collection(A, "users/ub/notifs")), { from: "ua", type: "hack", text: "x", go: null, read: false, ts: serverTimestamp() });
  b.set(rl(A, "ua"), { ntAt: serverTimestamp() }, { merge: true });
  return b.commit();
}, false);
// Bildirim cümlesi (29 Aralık 2026): üye sadece sitenin kendi cümlelerini bırakabilir. ua-ub sohbeti var, ua-uh yok.
{
  const { readdirSync } = await import("node:fs"), { deleteDoc } = await import("firebase/firestore");
  const D = env.authenticatedContext("uh", { email_verified: true }).firestore();
  const bir = (d, kim, kime, type, text, go = null, ek = {}) => async () => {
    await env.withSecurityRulesDisabled(c => deleteDoc(doc(c.firestore(), `users/${kim}/meta/rl`)));
    const b = writeBatch(d);
    b.set(doc(collection(d, `users/${kime}/notifs`)), { from: kim, type, text, go, read: false, ts: serverTimestamp(), ...ek });
    b.set(rl(d, kim), { ntAt: serverTimestamp() }, { merge: true });
    return b.commit();
  };
  const sohbetli = [["match", "ile eşleştin", { chat: "ua", kesfet: 1 }], ["dm", "mesaj isteğini kabul etti", { chat: "ua" }], ["call", "seni sesli aradı", { chat: "ua" }], ["call", "seni görüntülü aradı", { chat: "ua" }],
    ["perde", "seninle perdeyi açmak istiyor", { chat: "ua" }], ["perde", "perdeyi açtı 🎭 Artık birbirinizi görüyorsunuz.", { chat: "ua" }],
    ["req", "sana mesaj isteği gönderdi: “selam nasılsın”", { tab: "mesajlar" }], ["req", "sana mesaj isteği gönderdi: “" + "ş".repeat(80) + "…”", { tab: "mesajlar" }], ["req", "sana yeni mesaj gönderdi", { tab: "mesajlar" }]];
  for (const [ty, tx, go] of sohbetli) {
    await t(`Bildirim cümlesi geçer: ${ty} ${tx.slice(0, 30)}`, bir(A, "ua", "ub", ty, tx, go), true);
    await t(`Bildirim cümlesi, sohbeti olmayana gitmez: ${ty} ${tx.slice(0, 30)}`, bir(D, "uh", "ub", ty, tx, go), false);
  }
  // tepki cümleleri sitenin kendi listesinden okunur: site değişip kural unutulursa bu test yanar
  const src = readdirSync("src/js").filter(x => x.endsWith(".js")).map(x => readFileSync("src/js/" + x, "utf8")).join("\n");
  const tepki = [...src.match(/const REACT_BILDIRIM=\{([^}]*)\}/)[1].matchAll(/:"([^"]+)"/g)].map(m => m[1]);
  if (tepki.length < 6) { fail++; console.log("HATA tepki cümleleri okunamadı"); }
  for (const tx of tepki) await t("Tepki bildirimi geçer: " + tx, bir(D, "uh", "ub", "react", tx, { post: "p1" }), true);
  await t("Yorum bildirimi geçer", bir(D, "uh", "ub", "cm", "itirafına yorum yaptı: “çok haklısın\nbence de”", { post: "p1" }), true);
  await t("Yoruma cevap bildirimi geçer", bir(D, "uh", "ub", "cm", "yorumuna cevap verdi: “aynen”", { post: "p1" }), true);
  for (const [ty, tx] of [["cm", "hesabın kapanacak, hemen gir"], ["react", "hesabın kapanacak"], ["like", "hesabın kapanacak"], ["dm", "hesabın kapanacak"], ["match", "ile eşleştin. Hesabın kapanacak"], ["call", "hesabın kapanacak"], ["perde", "hesabın kapanacak"], ["req", "hesabın kapanacak"], ["cm", "hesabın kapanacak itirafına yorum yaptı: “x”"]])
    await t(`Uydurma bildirim yazısı reddedilir: ${ty} ${tx.slice(0, 25)}`, bir(A, "ua", "ub", ty, tx), false);
  await t("Bildirime bilinmeyen yönlendirme eklenemez", bir(A, "ua", "ub", "dm", "mesaj isteğini kabul etti", { link: "https://ornek.com" }), false);
  await t("Bildirimde yönlendirme metin olmak zorunda", bir(A, "ua", "ub", "dm", "mesaj isteğini kabul etti", { chat: { a: 1 } }), false);
  await t("Başkası adına bildirim bırakılamaz", bir(A, "ua", "ub", "dm", "mesaj isteğini kabul etti", null, { from: "uc" }), false);
  await t("Engelleyene bildirim gitmez", bir(A, "ua", "ud", "react", "itirafını beğendi", { post: "p1" }), false);
}
await t("5651 erişim kayıtları okunamaz", () => getDoc(doc(A, "accessLogs/x")), false);
await t("Üye kendi cihaz kaydını elle yazamaz", () => setDoc(doc(A, "users/ua/private/cihaz"), { son: "ios_uyg" }), false);
await t("5651 erişim kaydı elle yazılamaz", () => setDoc(doc(A, "accessLogs/y"), { uid: "ua" }), false);
await t("Premium kendine verilemez", () => setDoc(doc(A, "users/ua/private/premium"), { active: true, until: 9e15 }), false);
await t("Öne çıkarma sıradan üyede reddedilir", async () => {
  await env.withSecurityRulesDisabled(c => setDoc(doc(c.firestore(), "posts/p1"), { uid: "ua", t: "deneme itirafı uzun metin", cat: "kimse" }));
  return updateDoc(doc(A, "posts/p1"), { feat: Date.now() + 864e5 });
}, false);

// ---- Fotoğraf / sesli mesaj ve profil görselleri ----
const ST = "https://firebasestorage.googleapis.com/v0/b/kulis-1647d.firebasestorage.app/o/";
const stu = (dir, uid) => `${ST}${dir}%2F${uid}%2Fabc123.jpg?alt=media&token=0f3a9c1e-1111-4a2b-9c3d-abcdef012345`;
const wait = ms => new Promise(r => setTimeout(r, ms));
async function msgAs(d, uid, cid, data, noCount) {
  const b = writeBatch(d);
  b.set(doc(collection(d, "chats", cid, "messages")), { uid, ts: serverTimestamp(), ...data });
  if (!noCount) b.update(doc(d, "chats", cid), { last: "x", lastBy: uid, lastAt: serverTimestamp(), n: increment(1) });
  b.set(rl(d, uid), { msgAt: serverTimestamp() }, { merge: true });
  await b.commit();
}
await wait(1200);
await t("Yazılı mesaj gönderilir", () => msgAs(A, "ua", "ua_ub", { t: "selam" }), true);
await wait(1200);
await t("Fotoğraflı mesaj gönderilir", () => msgAs(A, "ua", "ua_ub", { t: "", img: stu("m", "ua") }), true);
await wait(1200);
await t("Sesli mesaj gönderilir", () => msgAs(A, "ua", "ua_ub", { t: "", aud: stu("m", "ua"), dur: 7 }), true);
await wait(1200);
await t("Boş mesaj reddedilir", () => msgAs(A, "ua", "ua_ub", { t: "" }), false);
await t("Başka sitedeki görsel reddedilir", () => msgAs(A, "ua", "ua_ub", { t: "", img: "https://kotu.site/x.jpg" }), false);
await t("Başkasının klasöründeki dosya reddedilir", () => msgAs(A, "ua", "ua_ub", { t: "", img: stu("m", "ub") }), false);
await t("2 dakikadan uzun ses reddedilir", () => msgAs(A, "ua", "ua_ub", { t: "", aud: stu("m", "ua"), dur: 500 }), false);
await t("Mesaja bilinmeyen alan eklenemez", () => msgAs(A, "ua", "ua_ub", { t: "x", hack: 1 }), false);
await t("Yüklenen gerçek fotoğraf herkese açık profile konamaz (perde arkasında durur)", () => updateDoc(doc(A, "users/ua"), { av: stu("p", "ua") }), false);
await t("Hazır avatar ve kapak kaydedilir", () => updateDoc(doc(A, "users/ua"), { av: "preset:k1", banner: "preset:b2" }), true);
await t("Kendin yap avatarı kaydedilir", () => updateDoc(doc(A, "users/ua"), { av: "preset:y113001001101100c0020001000600200100000100500d000007002004004001003" }), true);
await t("Kendin yap kodunda kod/adres olamaz", () => updateDoc(doc(A, "users/ua"), { av: "preset:y1<svg onload=alert(1)>aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa" }), false);
await t("Kendin yap kodu sınırsız uzayamaz", () => updateDoc(doc(A, "users/ua"), { av: "preset:y1" + "0".repeat(200) }), false);
await t("Dışarıdan görsel bağlantısı profil fotoğrafı olamaz", () => updateDoc(doc(A, "users/ua"), { av: "https://kotu.site/x.jpg" }), false);
await t("Başkasının dosyası kapak olamaz", () => updateDoc(doc(A, "users/ua"), { banner: stu("p", "ub") }), false);
await t("Profil görseli kaldırılabilir", () => updateDoc(doc(A, "users/ua"), { av: null }), true);

// ---- Perde ----
const { deleteDoc } = await import("firebase/firestore");
const pd = (d, id) => doc(d, "perde", id);
const perdeNew = (d, by, members, id) => setDoc(pd(d, id || members.join("_")), { members, by, status: "istek", ts: serverTimestamp() });
const fotoYaz = (u, v) => env.withSecurityRulesDisabled(async c => { const r = doc(c.firestore(), "users", u, "gizli", "foto"); await (v ? setDoc(r, v) : deleteDoc(r)); });
// 26 Aralık 2026: gerçek fotoğrafı olmayan perde açamaz
await t("Fotoğrafı olmayan perde isteği gönderemez", () => perdeNew(A, "ua", ["ua", "ub"]), false);
await fotoYaz("ua", { av: null, banner: "r/ua/kapak.jpg" });
await t("Sadece kapağı olan perde isteği gönderemez", () => perdeNew(A, "ua", ["ua", "ub"]), false);
await fotoYaz("ua", { av: "r/ua/abc.jpg", banner: null });
await t("Açık sohbette perde isteği gönderilir", () => perdeNew(A, "ua", ["ua", "ub"]), true);
await t("Üçüncü kişi perdeyi okuyamaz", () => getDoc(pd(C, "ua_ub")), false);
await t("Karşı taraf perde isteğini okur", () => getDoc(pd(B, "ua_ub")), true);
await t("İsteyen kendi isteğini kabul edemez", () => updateDoc(pd(A, "ua_ub"), { status: "acik", ts: serverTimestamp() }), false);
await t("Üçüncü kişi isteği kabul edemez", () => updateDoc(pd(C, "ua_ub"), { status: "acik", ts: serverTimestamp() }), false);
await t("Fotoğrafı olmayan perde isteğini kabul edemez", () => updateDoc(pd(B, "ua_ub"), { status: "acik", ts: serverTimestamp() }), false);
await fotoYaz("ub", { av: "r/ub/abc.jpg", banner: null }); await fotoYaz("ua", null);
await t("İsteyenin fotoğrafı kalktıysa istek kabul edilemez", () => updateDoc(pd(B, "ua_ub"), { status: "acik", ts: serverTimestamp() }), false);
await fotoYaz("ua", { av: "r/ua/abc.jpg", banner: null });
await t("İsteyen, iki tarafın fotoğrafı varken de kendi isteğini kabul edemez", () => updateDoc(pd(A, "ua_ub"), { status: "acik", ts: serverTimestamp() }), false);
await t("Üçüncü kişi, iki tarafın fotoğrafı varken de kabul edemez", () => updateDoc(pd(C, "ua_ub"), { status: "acik", ts: serverTimestamp() }), false);
await t("Karşı taraf perdeyi açar", () => updateDoc(pd(B, "ua_ub"), { status: "acik", ts: serverTimestamp() }), true);
await t("Açık perdede üye listesi değiştirilemez", () => updateDoc(pd(A, "ua_ub"), { members: ["ua", "uc"] }), false);
await t("Kabul edilmemiş sohbette perde isteği reddedilir", () => perdeNew(A, "ua", ["ua", "uc"]), false);
await t("Engelleyen kişiye perde isteği reddedilir", () => perdeNew(A, "ua", ["ua", "ud"]), false);
await t("Başkası adına perde isteği reddedilir", () => setDoc(pd(C, "ua_ub2"), { members: ["ua", "ub"], by: "ua", status: "istek", ts: serverTimestamp() }), false);
await t("Doğrudan açık perde oluşturulamaz", () => setDoc(pd(A, "ua_ux"), { members: ["ua", "ux"], by: "ua", status: "acik", ts: serverTimestamp() }), false);
await t("Üçüncü kişi perdeyi kapatamaz", () => deleteDoc(pd(C, "ua_ub")), false);
await fotoYaz("ub", null);
await t("Taraflardan biri perdeyi kapatır (fotoğrafı kalmasa da)", () => deleteDoc(pd(B, "ua_ub")), true);
await fotoYaz("ua", null);
await t("Gerçek fotoğraf yolunu kaydeder", () => setDoc(doc(A, "users/ua/gizli/foto"), { av: "r/ua/abc.jpg", banner: null, ts: serverTimestamp() }), true);
await t("Başkası gerçek fotoğraf yolunu okuyamaz", () => getDoc(doc(B, "users/ua/gizli/foto")), false);
await t("Başkasının klasörü gerçek fotoğraf olamaz", () => setDoc(doc(A, "users/ua/gizli/foto"), { av: "r/ub/abc.jpg" }), false);
await t("Başkası gerçek fotoğraf kaydını değiştiremez", () => setDoc(doc(B, "users/ua/gizli/foto"), { av: null }), false);
await t("Perde bildirimi bırakılabilir", () => {
  const b = writeBatch(B);
  b.set(doc(B, "users/ua/notifs/pn1"), { from: "ub", type: "perde", text: "seninle perdeyi açmak istiyor", ts: serverTimestamp() });
  b.set(rl(B, "ub"), { ntAt: serverTimestamp() }, { merge: true });
  return b.commit();
}, true);

// ---- Moderasyon: konuşma şikâyeti, mesaj silme, ban ----
const { deleteField } = await import("firebase/firestore");
await env.withSecurityRulesDisabled(async c => {
  const d = c.firestore();
  await setDoc(doc(d, "config/mods"), { uids: ["umod"] });          // yönetici
  await setDoc(doc(d, "config/moderators"), { uids: ["umdr"] });   // moderatör (11 Aralık 2026'dan beri ayrı rol)
  await setDoc(doc(d, "chats/ua_ub/messages/m1"), { uid: "ub", t: "kötü bir mesaj", ts: 1 });
  await setDoc(doc(d, "chats/ua_ub/messages/m2"), { uid: "ub", t: "", img: "https://x/y.jpg", ts: 2 });
  await setDoc(doc(d, "users/uban"), { n: "banli", g: "Erkek" });
  await setDoc(doc(d, "bans/uban"), { by: "umod", reason: "taciz", ts: 1 });
  // süreli banlar: biri hâlâ sürüyor, birinin süresi dolmuş, biri sınırsız (until: null)
  await setDoc(doc(d, "bans/usure"), { by: "umod", reason: "spam", sure: "1g", until: Timestamp.fromMillis(Date.now() + 864e5), ts: 1 });
  await setDoc(doc(d, "bans/ueski"), { by: "umod", reason: "spam", sure: "1s", until: Timestamp.fromMillis(Date.now() - 60e3), ts: 1 });
  await setDoc(doc(d, "bans/usnr"), { by: "umod", reason: "spam", sure: "sinirsiz", until: null, ts: 1 });
});
const MOD = ctx("umod"), BAN = ctx("uban");
const modDel = { t: "", mod: true, img: deleteField(), aud: deleteField(), dur: deleteField() };
await t("Konuşma şikâyeti sohbet ve mesaj bilgisiyle gönderilir", () => addDoc(collection(A, "reports"), { by: "ua", key: "k:ub", reason: "Tehdit veya şantaj", preview: "x", status: "bekliyor", ts: serverTimestamp(), target: "ub", cid: "ua_ub", mids: ["m1", "m2"], msgs: [{ w: "b", t: "selam", ts: 1 }, { w: "k", t: "kötü", ts: 2, id: "m1" }, { w: "k", t: "", img: "https://x/y.jpg", ts: 3, id: "m2" }] }), true);
await t("Şikâyette 30'dan fazla mesaj kaydı reddedilir", () => addDoc(collection(A, "reports"), { by: "ua", key: "k:ub", reason: "Diğer", status: "bekliyor", ts: serverTimestamp(), msgs: Array.from({ length: 31 }, (_, i) => ({ w: "k", t: "m" + i })) }), false);
await t("Şikâyete bilinmeyen alan eklenemez", () => addDoc(collection(A, "reports"), { by: "ua", key: "k:ub", reason: "Diğer", status: "bekliyor", ts: serverTimestamp(), hack: 1 }), false);
const GU = (u, k = "d") => `https://firebasestorage.googleapis.com/v0/b/kulis-1647d.firebasestorage.app/o/${k}%2F${u}%2Fa1.jpg?alt=media&token=0a1b-2c`, gorlu = gor => () => addDoc(collection(A, "reports"), { by: "ua", key: "k:ub", reason: "Diğer", status: "bekliyor", ts: serverTimestamp(), gor });
await t("Şikâyete kendi yüklediği 1 görüntü eklenir", gorlu([GU("ua")]), true);
await t("Şikâyete 3 görüntü eklenir", gorlu([GU("ua"), GU("ua"), GU("ua")]), true);
await t("Şikâyete 4 görüntü eklenemez", gorlu([GU("ua"), GU("ua"), GU("ua"), GU("ua")]), false);
await t("Şikâyete başkasının klasöründen görüntü eklenemez", gorlu([GU("ua"), GU("ub")]), false);
await t("Şikâyete dışarıdan adres eklenemez", gorlu([GU("ua"), GU("ua"), "https://x.com/a.jpg"]), false);
await t("Şikâyette görüntü alanı liste olmak zorunda", gorlu(GU("ua")), false);
await t("Şikâyet sonuçlanmış olarak gönderilemez", () => addDoc(collection(A, "reports"), { by: "ua", key: "k:ub", reason: "Diğer", status: "kaldirildi", ts: serverTimestamp() }), false);
let rep; await env.withSecurityRulesDisabled(async c => { rep = await addDoc(collection(c.firestore(), "reports"), { by: "ua", key: "k:ub", reason: "Diğer", status: "bekliyor", ts: 1 }); });
await t("Sıradan üye şikâyetleri okuyamaz", () => getDocs(collection(A, "reports")), false);
await t("Moderatör şikâyetleri okur", () => getDocs(collection(MOD, "reports")), true);
await t("Sıradan üye şikâyeti sonuçlandıramaz", () => updateDoc(doc(A, "reports", rep.id), { status: "yoksayildi" }), false);
await t("Moderatör şikâyeti sonuçlandırır", () => updateDoc(doc(MOD, "reports", rep.id), { status: "banlandi", doneBy: "umod", doneAt: serverTimestamp() }), true);
await t("Sıradan üye mesajı 'moderatör sildi' yapamaz", () => updateDoc(doc(A, "chats/ua_ub/messages/m1"), modDel), false);
await t("Moderatör mesaj metnini başka bir şeyle değiştiremez", () => updateDoc(doc(MOD, "chats/ua_ub/messages/m1"), { t: "değiştirildi", mod: true }), false);
await t("Moderatör bildirilen yazılı mesajı siler", () => updateDoc(doc(MOD, "chats/ua_ub/messages/m1"), modDel), true);
await t("Moderatör bildirilen fotoğraflı mesajı siler", () => updateDoc(doc(MOD, "chats/ua_ub/messages/m2"), modDel), true);
await t("Mesaj tamamen silinemez", () => deleteDoc(doc(MOD, "chats/ua_ub/messages/m1")), false);
await t("Kimse ban kaydını elle yazamaz (moderatör de)", () => setDoc(doc(MOD, "bans/ub"), { by: "umod" }), false);
await t("Kendini bandan çıkaramaz", () => deleteDoc(doc(BAN, "bans/uban")), false);
await t("Banlı kişi kendi ban kaydını görür", () => getDoc(doc(BAN, "bans/uban")), true);
await t("Banlı kişi profilleri okuyamaz", () => getDoc(doc(BAN, "users/ua")), false);
await t("Banlı kişi ayar bile yazamaz", () => setDoc(doc(BAN, "users/uban/settings/main"), { quiet: true }, { merge: true }), false);
// ---- Engel (23 Aralık 2026): engellenen kişi, engelleyenin itirafına tepki veremez, yorum yazamaz ----
{
  const { deleteDoc } = await import("firebase/firestore");
  await env.withSecurityRulesDisabled(async c => { const d = c.firestore();
    const r = { begen: 0, bende: 0, saril: 0, yok: 0 };
    await setDoc(doc(d, "posts/eng1"), { uid: "ud", t: "engelleyenin itirafı burada", cat: "ask", r, cm: 0, ts: 1 });
    await setDoc(doc(d, "posts/engAnon"), { uid: "anon", anon: true, t: "anonim itiraf metni burada", cat: "ask", r, cm: 0, ts: 1 });
    await setDoc(doc(d, "posts/engAnon2"), { anon: true, t: "uid alanı olmayan anonim itiraf", cat: "ask", r, cm: 0, ts: 1 });
    await setDoc(doc(d, "posts/eng2"), { uid: "ud", t: "önceden tepki verilmiş itiraf", cat: "ask", r: { ...r, begen: 1 }, cm: 0, ts: 1 });
    await setDoc(doc(d, "posts/eng2/reactions/ua"), { k: "begen", uid: "ua" });
    await setDoc(doc(d, "anonOwners/engAnon"), { uid: "ud" });
    await setDoc(doc(d, "users/ua/engelleyen/ud"), { ts: 1 });
    await setDoc(doc(d, "users/ua/meta/rl"), { cmAt: Timestamp.fromMillis(Date.now() - 6e5) }, { merge: true });
    await setDoc(doc(d, "users/ub/meta/rl"), { cmAt: Timestamp.fromMillis(Date.now() - 6e5) }, { merge: true });
  });
  const tepki = (d, uid, pid) => { const b = writeBatch(d); b.update(doc(d, "posts", pid), { "r.begen": increment(1) }); b.set(doc(d, "posts", pid, "reactions", uid), { k: "begen", uid }); return b.commit(); };
  const yorum = (d, uid, pid) => { const b = writeBatch(d); b.set(doc(collection(d, "posts", pid, "comments")), { uid, t: "yorum metni", ts: serverTimestamp(), a: { n: "test" } }); b.update(doc(d, "posts", pid), { cm: increment(1) }); b.set(rl(d, uid), { cmAt: serverTimestamp() }, { merge: true }); return b.commit(); };
  await t("Engellenen, engelleyenin itirafına tepki veremez", () => tepki(A, "ua", "eng1"), false);
  await t("Engellenen, engelleyenin itirafına yorum yazamaz", () => yorum(A, "ua", "eng1"), false);
  await t("Engellenmeyen aynı itirafa tepki verir", () => tepki(B, "ub", "eng1"), true);
  await t("Engellenmeyen aynı itirafa yorum yazar", () => yorum(B, "ub", "eng1"), true);
  await t("Anonim itirafta engel hata vermez (yazar ele verilmez)", () => tepki(A, "ua", "engAnon"), true);
  await t("uid alanı olmayan anonim itirafa tepki verilir", () => tepki(A, "ua", "engAnon2"), true);
  await t("Engellenen, eskiden verdiği tepkiyi geri alabilir", () => { const b = writeBatch(A); b.update(doc(A, "posts/eng2"), { "r.begen": increment(-1) }); b.delete(doc(A, "posts/eng2/reactions/ua")); return b.commit(); }, true);
  await t("Kişi kendini engelleyenleri okur", () => getDocs(collection(A, "users/ua/engelleyen")), true);
  await t("Başkasını engelleyenler okunamaz", () => getDocs(collection(B, "users/ua/engelleyen")), false);
  await t("Kişi engelleyen kaydını silemez", () => deleteDoc(doc(A, "users/ua/engelleyen/ud")), false);
  await t("Kişi engelleyen kaydı uyduramaz", () => setDoc(doc(A, "users/ub/engelleyen/ua"), { ts: serverTimestamp() }), false);
}

const sikYaz = f => addDoc(collection(A, "reports"), { by: "ua", key: "u:ub", reason: "Diğer", status: "bekliyor", ts: serverTimestamp(), ...f });
await t("Şikâyete açıklama eklenebilir", () => sikYaz({ detay: "Telegram'a çağırıyor" }), true);
await t("500 karakterden uzun açıklama reddedilir", () => sikYaz({ detay: "x".repeat(501) }), false);
await t("Şikâyet 'inceleniyor' olarak gönderilemez", () => sikYaz({ status: "inceleniyor" }), false);
await t("Şikâyetin konusu ve işaretlenen mesajlar kaydedilir", () => sikYaz({ konu: "Yazdığı mesajlar", sec: ["m1", "m2"], detay: "ne olduğunu burada anlattım" }), true);
await t("Çok uzun şikâyet konusu reddedilir", () => sikYaz({ konu: "x".repeat(61) }), false);
await t("10'dan fazla işaretli mesaj reddedilir", () => sikYaz({ konu: "Yazdığı mesajlar", sec: Array.from({ length: 11 }, (_, i) => "m" + i) }), false);
await t("Moderatör kapanan şikâyeti yeniden incelemeye alır", () => updateDoc(doc(MOD, "reports", rep.id), { status: "inceleniyor", incBy: "umod", incAt: serverTimestamp() }), true);
await t("Başkasının adına incelemeye alınamaz", () => updateDoc(doc(MOD, "reports", rep.id), { status: "inceleniyor", incBy: "ua", incAt: serverTimestamp() }), false);
await t("Sıradan üye şikâyeti incelemeye alamaz", () => updateDoc(doc(A, "reports", rep.id), { status: "inceleniyor", incBy: "ua", incAt: serverTimestamp() }), false);
await t("Şikâyet 'gereken yapıldı' diye kapanır", () => updateDoc(doc(MOD, "reports", rep.id), { status: "kapandi", doneBy: "umod", doneAt: serverTimestamp() }), true);
await t("Uydurma durum yazılamaz", () => updateDoc(doc(MOD, "reports", rep.id), { status: "bekliyor", doneBy: "umod", doneAt: serverTimestamp() }), false);
await t("Banlı kişi şikâyet gönderemez", () => addDoc(collection(BAN, "reports"), { by: "uban", key: "u:ua", reason: "Diğer", status: "bekliyor", ts: serverTimestamp() }), false);
await t("Moderatör ban listesini görür", () => getDocs(collection(MOD, "bans")), true);
await t("Süreli ban sürerken hiçbir şey okunamaz", () => getDoc(doc(ctx("usure"), "users/ua")), false);
await t("Süreli ban sürerken ayar yazılamaz", () => setDoc(doc(ctx("usure"), "users/usure/settings/main"), { quiet: true }, { merge: true }), false);
await t("Süresi dolan banlı kişi yeniden okuyabilir", () => getDoc(doc(ctx("ueski"), "users/ua")), true);
await t("Süresi dolan banlı kişi yeniden yazabilir", () => setDoc(doc(ctx("ueski"), "users/ueski/settings/main"), { quiet: true }, { merge: true }), true);
await t("Sınırsız ban (until: null) kalkmaz", () => getDoc(doc(ctx("usnr"), "users/ua")), false);
await t("Süreli banlı kişi kendi ban kaydını (bitiş tarihini) görür", () => getDoc(doc(ctx("usure"), "bans/usure")), true);
await t("Sıradan üye ban listesini göremez", () => getDocs(collection(A, "bans")), false);

// ---- Kulis Ekibi yazışması ----
const ADM_ = ctx("uadmin");
const ekipYaz = (d, from, uid, staff, role, t = "Merhaba, şikâyetin hakkında yazıyoruz", ek = {}) => {
  const b = writeBatch(d), m = { from, staff, t, ts: serverTimestamp(), ...ek }; if (role) m.role = role;
  b.set(doc(collection(d, "ekip", uid, "m")), m);
  b.set(doc(d, "ekip", uid), { uid, last: t.slice(0, 120), lastAt: serverTimestamp(), lastBy: from, lastStaff: staff, staffUnread: !staff, userUnread: staff }, { merge: true });
  if (!staff) b.set(rl(d, from), { msgAt: serverTimestamp() }, { merge: true });
  return b.commit();
};
await t("Kullanıcı ekip yazışmasını kendisi başlatamaz", () => ekipYaz(C, "uc", "uc", false), false);
await t("Sıradan üye başkasına ekip olarak yazamaz", () => ekipYaz(C, "uc", "ub", true, "Moderatör"), false);
// 11 Aralık 2026: config/mods = yönetici (sahiple aynı yetki), config/moderators = moderatör (sadece moderasyon)
await t("Yönetici, Yönetici olarak yazabilir", () => ekipYaz(MOD, "umod", "ub", true, "Yönetici"), true);
// 12 Aralık 2026: yetki verme, hesap silme, site ayarları, harcamalar, hatalar sadece sahipte
await t("Yönetici moderatör listesini değiştirir", () => setDoc(doc(MOD, "config/moderators"), { uids: ["umdr", "uc"], updatedAt: 1 }), true);
// 29 Aralık 2026 (Berk): yönetici eklemek ve çıkarmak sadece sahipte
await t("Yönetici yeni yönetici ekleyemez", () => setDoc(doc(MOD, "config/mods"), { uids: ["umod", "uc"], updatedAt: 1 }), false);
await t("Yönetici başka yöneticiyi çıkaramaz", () => setDoc(doc(MOD, "config/mods"), { uids: [], updatedAt: 1 }), false);
await t("Eski panel: yönetici listesi aynen yeniden yazılırsa geçer", () => setDoc(doc(MOD, "config/mods"), { uids: ["umod"], updatedAt: 1 }), true);
await t("Yönetici sahip listesine dokunamaz", () => setDoc(doc(MOD, "config/admins"), { uids: ["umod"] }), false);
await t("Sahip yönetici ekler", () => setDoc(doc(ADM_, "config/mods"), { uids: ["umod", "uc"], updatedAt: 1 }), true);
await t("Sahip moderatör listesini değiştirir", () => setDoc(doc(ADM_, "config/moderators"), { uids: ["umdr"], updatedAt: 1 }), true);
await t("Sahip yönetici listesini değiştirir", () => setDoc(doc(ADM_, "config/mods"), { uids: ["umod"], updatedAt: 1 }), true);
await t("Yönetici sahibin hesabını silemez", () => deleteDoc(doc(MOD, "users/uadmin")), false);
await env.withSecurityRulesDisabled(async c => { await setDoc(doc(c.firestore(), "users/usil"), { n: "silinecek", g: "Erkek" }); await setDoc(doc(c.firestore(), "users/usil/private/info"), { ad: "x" }); });
await t("Yönetici üye hesabını silemez (sadece sahip)", () => deleteDoc(doc(MOD, "users/usil")), false);
await t("Yönetici üyenin gizli bilgisini silemez", () => deleteDoc(doc(MOD, "users/usil/private/info")), false);
// neden gidiyor (26 Aralık 2026)
const ay = (n, x) => ({ tur: "sil", neden: n, not: "", ts: serverTimestamp(), ...x });
await t("Üye kendi ayrılma sebebini yazar", () => setDoc(doc(A, "ayrilis/ua"), ay("bildirim", { not: "çok bildirim geldi" })), true);
await t("Fikrini değiştirip başka sebeple yeniden yazabilir", () => setDoc(doc(A, "ayrilis/ua"), ay("baska")), true);
await t("Başkasının adına sebep yazılamaz", () => setDoc(doc(A, "ayrilis/ub"), ay("bildirim")), false);
await t("Listede olmayan sebep yazılamaz", () => setDoc(doc(A, "ayrilis/ua"), ay("uydurma")), false);
await t("500 harften uzun açıklama yazılamaz", () => setDoc(doc(A, "ayrilis/ua"), ay("baska", { not: "a".repeat(501) })), false);
await t("Fazladan alan yazılamaz", () => setDoc(doc(A, "ayrilis/ua"), ay("baska", { email: "x" })), false);
await t("Üye kendini askıya aldı diye yazamaz (sunucu yazar)", () => setDoc(doc(A, "ayrilis/ua"), ay("baska", { tur: "aski" })), false);
await t("Üye sebebini geri okuyamaz", () => getDoc(doc(A, "ayrilis/ua")), false);
await t("Üye sebepleri listeleyemez", () => getDocs(collection(A, "ayrilis")), false);
await t("Moderatör sebepleri okuyamaz", () => getDocs(collection(ctx("umdr"), "ayrilis")), false);
await t("Yönetici sebepleri okur", () => getDocs(collection(MOD, "ayrilis")), true);
await t("Üye sebebini silemez", () => deleteDoc(doc(A, "ayrilis/ua")), false);
await t("Yönetici silinenler kaydı açar", () => setDoc(doc(MOD, "silinenler/usil2"), { by: "umod", ts: serverTimestamp() }), true);
await t("Moderatör silinenler kaydı açamaz", () => setDoc(doc(ctx("umdr"), "silinenler/usil3"), { by: "umdr", ts: serverTimestamp() }), false);
await t("Sahip silinenler kaydı açar", () => setDoc(doc(ADM_, "silinenler/usil"), { by: "uadmin", ts: serverTimestamp() }), true);
await t("Sahip üyenin gizli bilgisini siler", () => deleteDoc(doc(ADM_, "users/usil/private/info")), true);
await t("Sahip üye hesabını siler", () => deleteDoc(doc(ADM_, "users/usil")), true);
// denetim kaydı (23 Aralık 2026)
await env.withSecurityRulesDisabled(async c => { await setDoc(doc(c.firestore(), "denetim/d1"), { k: "ban", by: "umod", he: "ua", ts: 1 }); });
await t("Yönetici denetim kaydını okur", () => getDocs(collection(MOD, "denetim")), true);
await t("Sahip denetim kaydını okur", () => getDoc(doc(ADM_, "denetim/d1")), true);
await t("Moderatör denetim kaydını okuyamaz", () => getDocs(collection(ctx("umdr"), "denetim")), false);
await t("Üye denetim kaydını okuyamaz", () => getDocs(collection(A, "denetim")), false);
await t("Üye kendisiyle ilgili satırı da okuyamaz", () => getDoc(doc(A, "denetim/d1")), false);
await t("Yönetici denetim kaydı yazamaz", () => setDoc(doc(MOD, "denetim/d2"), { k: "ban", ts: 1 }), false);
await t("Yönetici denetim kaydını değiştiremez", () => updateDoc(doc(MOD, "denetim/d1"), { k: "x" }), false);
await t("Sahip denetim kaydını silemez", () => deleteDoc(doc(ADM_, "denetim/d1")), false);
await t("Yönetici silinenleri görür", () => getDocs(collection(MOD, "silinenler")), true);
await t("Yönetici hata kayıtlarını görür", () => getDocs(collection(MOD, "errors")), true);
await t("Sahip hata kayıtlarını görür", () => getDocs(collection(ADM_, "errors")), true);
await t("Yönetici mail ayarını değiştirir", () => setDoc(doc(MOD, "config/mail"), { key: "x", gonderen: "a@kulistr.com", updatedAt: 1 }), true);
await t("Moderatör kullanıcıya ekip mesajı atar", () => ekipYaz(MOD, "umod", "ub", true, "Moderatör"), true);
await t("Yönetici kullanıcıya ekip mesajı atar", () => ekipYaz(ADM_, "uadmin", "uc", true, "Yönetici"), true);
await t("Kullanıcı kendi ekip yazışmasını okur", () => getDocs(collection(B, "ekip/ub/m")), true);
await t("Başkası ekip yazışmasını okuyamaz", () => getDocs(collection(C, "ekip/ub/m")), false);
await wait(1200);
await t("Kullanıcı ekibe cevap verir", () => ekipYaz(B, "ub", "ub", false), true);
await wait(1200);
await t("Kullanıcı cevabını ekip mesajı gibi gösteremez", () => ekipYaz(B, "ub", "ub", true, "Moderatör"), false);
await t("Ekip mesajı sonradan değiştirilemez", async () => { const l = await getDocs(collection(MOD, "ekip/ub/m")); return updateDoc(l.docs[0].ref, { t: "değişti" }); }, false);
await t("Moderatör bütün yazışmaları listeler", () => getDocs(collection(MOD, "ekip")), true);
// ---- Moderatör rolü (config/moderators): yayındaki moderatör gibi, gizli bilgi ve ayar yok ----
{
  const MDR = ctx("umdr");
  await env.withSecurityRulesDisabled(async c => { const d = c.firestore();
    await setDoc(doc(d, "chats/ua_ub/messages/m9"), { uid: "ub", t: "bildirilen", ts: 9 });
    await setDoc(doc(d, "dogrulama/ub"), { path: "v/ub/a.jpg", poz: "el sallama", ts: 1, durum: "bekliyor" });
    await setDoc(doc(d, "users/umx/private/info"), { ad: "Gizli", soyad: "Kisi" }); });
  let rep2; await env.withSecurityRulesDisabled(async c => { rep2 = await addDoc(collection(c.firestore(), "reports"), { by: "ua", key: "k:ub", reason: "Diğer", status: "bekliyor", ts: 1 }); });
  await t("Moderatör şikâyetleri okur (moderatör rolü)", () => getDocs(collection(MDR, "reports")), true);
  await t("Moderatör şikâyeti sonuçlandırır (moderatör rolü)", () => updateDoc(doc(MDR, "reports", rep2.id), { status: "kaldirildi", doneBy: "umdr", doneAt: serverTimestamp() }), true);
  await t("Moderatör bildirilen mesajı siler (moderatör rolü)", () => updateDoc(doc(MDR, "chats/ua_ub/messages/m9"), modDel), true);
  await t("Moderatör ban listesini görür (moderatör rolü)", () => getDocs(collection(MDR, "bans")), true);
  await t("Moderatör ekibe Moderatör olarak yazar", () => ekipYaz(MDR, "umdr", "uc", true, "Moderatör"), true);
  await t("Moderatör kendini Yönetici gibi gösteremez", () => ekipYaz(MDR, "umdr", "uc", true, "Yönetici"), false);
  await t("Moderatör yönetici listesine dokunamaz", () => setDoc(doc(MDR, "config/mods"), { uids: ["umod", "umdr"], updatedAt: 1 }), false);
  await t("Moderatör kendi listesine kimseyi ekleyemez", () => setDoc(doc(MDR, "config/moderators"), { uids: ["umdr", "uc"], updatedAt: 1 }), false);
  await t("Moderatör gizli bilgileri (ad-soyad) okuyamaz", () => getDoc(doc(MDR, "users/umx/private/info")), false);
  await t("Moderatör doğrulama selfie başvurusunu göremez", () => getDoc(doc(MDR, "dogrulama/ub")), false);
  await t("Moderatör doğrulama rozeti veremez", () => updateDoc(doc(MDR, "users/ub"), { dg: true }), false);
  await t("Moderatör hesap silemez", () => deleteDoc(doc(MDR, "users/uc")), false);
  await t("Moderatör site ayarlarını değiştiremez", () => setDoc(doc(MDR, "config/genel"), { acilis: false, updatedAt: 1 }), false);
  await t("Moderatör yasaklı kelime listesini değiştiremez", () => setDoc(doc(MDR, "config/moderation"), { re: "", words: [], updatedAt: 1 }), false);
  await t("Moderatör hata kayıtlarını göremez", () => getDocs(collection(MDR, "errors")), false);
  await t("Moderatör şikâyet silemez", () => deleteDoc(doc(MDR, "reports", rep2.id)), false);
  await t("Sıradan üye moderatör listesine kendini ekleyemez", () => setDoc(doc(C, "config/moderators"), { uids: ["uc"], updatedAt: 1 }), false);
}

await t("Sıradan üye yazışma listesini göremez", () => getDocs(collection(A, "ekip")), false);
await t("Kullanıcı okundu işaretler", () => updateDoc(doc(B, "ekip/ub"), { userUnread: false }), true);
// ---- Kulis Destek Ekibi (19 Aralık 2026) ----
const UNA = env.unauthenticatedContext().firestore();
await t("Destek: üye talebinin durumunu değiştiremez", () => updateDoc(doc(B, "ekip/ub"), { durum: "kapali" }), false);
await t("Destek: üye asistan özetini değiştiremez", () => updateDoc(doc(B, "ekip/ub"), { ozet: [] }), false);
await t("Destek: ekip talebi Çözüldü yapar", () => updateDoc(doc(MOD, "ekip/ub"), { durum: "kapali", kapAt: serverTimestamp(), kapBy: "umod" }), true);
await t("Destek: ekip başkası adına kapatamaz", () => updateDoc(doc(MOD, "ekip/ub"), { durum: "kapali", kapAt: serverTimestamp(), kapBy: "uadmin" }), false);
await t("Destek: geçersiz durum yazılamaz", () => updateDoc(doc(MOD, "ekip/ub"), { durum: "hack" }), false);
await t("Destek: ekip asistan özetini değiştiremez", () => updateDoc(doc(MOD, "ekip/ub"), { ozet: [] }), false);
await t("Destek: kapalı talepte üye yine yazabilir", () => ekipYaz(B, "ub", "ub", false, null, "Bir sorum daha var"), true);
await t("Destek: sık sorulanları misafir de okur", () => getDocs(collection(UNA, "destekSSS")), true);
await t("Destek: üye sık sorulan ekleyemez", () => setDoc(doc(B, "destekSSS/x1"), { s: "Soru nedir?", c: "Cevap budur.", git: "", vitrin: false, ekleyen: "ub", ts: serverTimestamp() }), false);
// 28 Aralık 2026: destek adı, ekran görüntüsü, süzgeçsiz yazı
const yavas = async (...a) => { await new Promise(r => setTimeout(r, 320)); return ekipYaz(...a) }; // hız sınırı (250 ms) sonucu karıştırmasın
const GOR = (u, k = "d") => `https://firebasestorage.googleapis.com/v0/b/kulis-1647d.firebasestorage.app/o/${k}%2F${u}%2Fabc_390x844.jpg?alt=media&token=0a1b2c-3d`;
await t("Destek: ekip mesajı destek adıyla gider", () => ekipYaz(MOD, "umod", "ub", true, "Yönetici", "Merhaba", { ad: "Deneme" }), true);
await t("Destek: tek harflik ad gitmez", () => ekipYaz(MOD, "umod", "ub", true, "Yönetici", "Merhaba", { ad: "D" }), false);
await t("Destek: üye kendine destek adı koyamaz", () => yavas(B, "ub", "ub", false, null, "Merhaba", { ad: "Deneme" }), false);
await t("Destek: üye ekran görüntüsü gönderir", () => yavas(B, "ub", "ub", false, null, "Ekran görüntüsü", { img: GOR("ub"), c: "iPhone, uygulama" }), true);
await t("Destek: üye başkasının dosyasını gönderemez", () => yavas(B, "ub", "ub", false, null, "Ekran görüntüsü", { img: GOR("ua") }), false);
await t("Destek: üye başka klasörden dosya gönderemez", () => yavas(B, "ub", "ub", false, null, "Ekran görüntüsü", { img: GOR("ub", "m") }), false);
await t("Destek: üye dış bağlantıyı görüntü diye gönderemez", () => yavas(B, "ub", "ub", false, null, "Ekran görüntüsü", { img: "https://ornek.com/a.jpg" }), false);
await t("Destek: tanınmayan alan yazılamaz", () => yavas(B, "ub", "ub", false, null, "Merhaba", { kapat: true }), false);
await t("Destek adı: ekip kendininkini yazar", () => setDoc(doc(MOD, "destekAd/umod"), { i: "Deneme", by: "umod", ts: serverTimestamp() }), true);
await t("Destek adı: başkası adına yazılmış gibi olmaz", () => setDoc(doc(MOD, "destekAd/umod"), { i: "Deneme", by: "uadmin", ts: serverTimestamp() }), false);
await t("Destek adı: ekip listeyi okur", () => getDocs(collection(MOD, "destekAd")), true);
await t("Destek adı: üye listeyi okuyamaz", () => getDocs(collection(B, "destekAd")), false);
await t("Destek adı: üye yazamaz", () => setDoc(doc(B, "destekAd/ub"), { i: "Deneme", by: "ub", ts: serverTimestamp() }), false);
await t("Destek: ekip sık sorulan ekler", () => setDoc(doc(MOD, "destekSSS/x1"), { s: "Soru nedir?", c: "Cevap budur.", git: "ayarlar", vitrin: true, ekleyen: "umod", ts: serverTimestamp() }), true);
await t("Destek: sık sorulanda fazladan alan olamaz", () => setDoc(doc(MOD, "destekSSS/x2"), { s: "Soru nedir?", c: "Cevap budur.", hack: 1, ekleyen: "umod", ts: serverTimestamp() }), false);
await t("Destek: üye bilinmeyen soruları göremez", () => getDocs(collection(B, "destekBilinmeyen")), false);
await t("Destek: ekip bilinmeyen soruları görür", () => getDocs(collection(MOD, "destekBilinmeyen")), true);
await t("Destek: üye asistan kayıtlarını göremez", () => getDocs(collection(B, "destekLog")), false);
await t("Destek: ekip çevrimiçi bilgisi bırakır", () => setDoc(doc(MOD, "destekDurum/umod"), { ts: serverTimestamp() }), true);
await t("Destek: üye kendini ekip çevrimiçi gösteremez", () => setDoc(doc(B, "destekDurum/ub"), { ts: serverTimestamp() }), false);
await t("Destek: herkes ekibin çevrimiçi olup olmadığını okur", () => getDocs(collection(UNA, "destekDurum")), true);
await t("Destek etiketi: ekip koyar", () => setDoc(doc(MOD, "destekEtiket/ua"), { e: ["Geliştirme gerekiyor"], by: "umod", ts: serverTimestamp() }), true);
await t("Destek etiketi: moderatör de koyar", () => setDoc(doc(ctx("umdr"), "destekEtiket/ua"), { e: ["Geliştirmede", "Hata"], by: "umdr", ts: serverTimestamp() }), true);
await t("Destek etiketi: üye kendi talebinin etiketini göremez", () => getDoc(doc(A, "destekEtiket/ua")), false);
await t("Destek etiketi: üye etiket koyamaz", () => setDoc(doc(A, "destekEtiket/ua"), { e: ["x"], by: "ua", ts: serverTimestamp() }), false);
await t("Destek etiketi: en fazla 6 etiket", () => setDoc(doc(MOD, "destekEtiket/ua"), { e: ["a","b","c","d","e","f","g"], by: "umod", ts: serverTimestamp() }), false);
// Destek adı ve hazır cevaplar (24 Aralık 2026)
{ const MDR = ctx("umdr"), ad = (c, u, o = {}) => setDoc(doc(c, "destekIsim/" + u), { i: "İpek", by: u === "x" ? "umod" : o.kim || "umdr", ts: serverTimestamp(), ...o.ek }), sira = (c, n) => setDoc(doc(c, "destekIsim/_sira"), { n, ts: serverTimestamp() });
await t("Destek adı: moderatör üyeye ad verir", () => ad(MDR, "ua"), true);
await t("Destek adı: verilen ad değiştirilemez", () => ad(MDR, "ua", { ek: { i: "Vera" } }), false);
await t("Destek adı: verilen ad silinemez", () => deleteDoc(doc(MDR, "destekIsim/ua")), false);
await t("Destek adı: listede olmayan ad verilemez", () => ad(MDR, "ub", { ek: { i: "Deniz" } }), false);
await t("Destek adı: başkası adına verilemez", () => ad(MDR, "ub", { kim: "umod" }), false);
await t("Destek adı: üye kendi adını göremez", () => getDoc(doc(A, "destekIsim/ua")), false);
await t("Destek adı: üye ad yazamaz", () => ad(A, "ub", { kim: "ua" }), false);
await t("Destek sırası: 1'den başlar", () => sira(MDR, 1), true);
await t("Destek sırası: birer birer artar", () => sira(MDR, 2), true);
await t("Destek sırası: atlanamaz", () => sira(MDR, 5), false);
await t("Destek sırası: geri alınamaz", () => sira(MDR, 1), false);
await t("Destek sırası: silinemez", () => deleteDoc(doc(MDR, "destekIsim/_sira")), false);
await t("Destek sırası: üye dokunamaz", () => sira(A, 3), false);
await t("Hazır cevap: moderatör okur", () => getDoc(doc(MDR, "config/hazirCevap")), true);
await t("Hazır cevap: moderatör değiştiremez", () => setDoc(doc(MDR, "config/hazirCevap"), { l: [] }), false);
await t("Hazır cevap: üye okuyamaz", () => getDoc(doc(A, "config/hazirCevap")), false); }
await t("Kural kartı: yönetici yazar", () => setDoc(doc(MOD, "config/kural"), { acik: true, b: "Burası hepimizin", t: "Kimseyi ifşa etme, hakaret yok.", v: 2, updatedAt: 1, by: "umod" }), true);
await t("Kural kartı: başkası adına yazılamaz", () => setDoc(doc(MOD, "config/kural"), { acik: true, b: "Başlık", t: "Kimseyi ifşa etme, hakaret yok.", v: 3, updatedAt: 1, by: "uadmin" }), false);
await t("Kural kartı: üye okur", () => getDoc(doc(B, "config/kural")), true);
await t("Kural kartı: moderatör yazamaz", () => setDoc(doc(ctx("umdr"), "config/kural"), { acik: false, b: "xx", t: "kapatıyorum bunu", v: 3, updatedAt: 1, by: "umdr" }), false);
await t("Kural kartı: üye yazamaz", () => setDoc(doc(B, "config/kural"), { acik: false, b: "xx", t: "kapatıyorum bunu", v: 3, updatedAt: 1, by: "ub" }), false);
await t("Kural kartı: fazla alan yazılamaz", () => setDoc(doc(MOD, "config/kural"), { acik: true, b: "Başlık", t: "Kimseyi ifşa etme, hakaret yok.", v: 3, updatedAt: 1, by: "umod", x: 1 }), false);
await t("Astrolog taslağı: ekip yazar", () => setDoc(doc(MOD, "astroTaslak/q1"), { t: "Merhaba, bu hafta…", by: "umod", n: "mod", ts: serverTimestamp() }), true);
await t("Astrolog taslağı: ekip başkası adına yazamaz", () => setDoc(doc(MOD, "astroTaslak/q1"), { t: "x", by: "uadmin", n: "x", ts: serverTimestamp() }), false);
await t("Astrolog taslağı: üye göremez", () => getDoc(doc(B, "astroTaslak/q1")), false);
await t("Astrolog taslağı: üye yazamaz", () => setDoc(doc(B, "astroTaslak/q2"), { t: "x", by: "ub", n: "x", ts: serverTimestamp() }), false);
await t("Astrolog taslağı: ekip okur", () => getDoc(doc(MOD, "astroTaslak/q1")), true);

// ---- Premium sunucuda: mesaj sınırı ve arama paketleri ----
const E = ctx("ue"), F = ctx("uf");
await env.withSecurityRulesDisabled(async c => {
  const d = c.firestore();
  await setDoc(doc(d, "users/ue"), { n: "teste", g: "Erkek" }); await setDoc(doc(d, "users/uf"), { n: "testf", g: "Kadın" });
  await setDoc(doc(d, "chats/ue_uf"), { members: ["ue", "uf"], status: "open", reqBy: "ue", n: 29 });
  await setDoc(doc(d, "chats/ua_ue"), { members: ["ua", "ue"], status: "open", reqBy: "ua", n: 40, pu: Date.now() + 864e5, pm: { ua: Date.now() + 864e5 } });
});
const yazA = (yol, v) => env.withSecurityRulesDisabled(c => setDoc(doc(c.firestore(), yol), v, { merge: true }));
const medya = (k, uid) => ({ t: "", [k]: `https://firebasestorage.googleapis.com/v0/b/kulis-1647d.firebasestorage.app/o/m%2F${uid}%2Fa.jpg?alt=media&token=0000-1111`, ...(k === "aud" ? { dur: 3 } : {}) });
await t("Ücretsiz üye 30. mesajı gönderir", () => msgAs(E, "ue", "ue_uf", { t: "30. mesaj" }), true);
await wait(1200);
await t("Ücretsiz üye 31. mesajı gönderemez", () => msgAs(E, "ue", "ue_uf", { t: "31. mesaj" }), false);
await t("Karşı taraf da 31. mesajı gönderemez (toplam sayılır)", () => msgAs(F, "uf", "ue_uf", { t: "31. mesaj" }), false);
await t("Sayaç artırmadan mesaj atılamaz (sınırı atlatma denemesi)", () => msgAs(E, "ue", "ue_uf", { t: "hile" }, true), false);
await t("Sayaç geri alınamaz", () => updateDoc(doc(E, "chats/ue_uf"), { n: 0 }), false);
await t("Üye sayacın tabanını yazamaz", () => updateDoc(doc(E, "chats/ue_uf"), { n0: 30 }), false);
await t("Üye kendine fotoğraf izni yazamaz", () => updateDoc(doc(E, "chats/ue_uf"), { pm: { ue: 9e15 } }), false);
await t("Üye kendine sınırsız sohbet yazamaz", () => updateDoc(doc(E, "chats/ue_uf"), { pu: 9e15 }), false);
await wait(1200);
await t("Sınırsız sohbette 41. mesaj gider", () => msgAs(A, "ua", "ua_ue", { t: "premium mesaj" }), true);
await t("Ücretsiz taraf da sınırsız sohbette yazar", () => msgAs(E, "ue", "ua_ue", { t: "karşılık" }), true);
await wait(1200);
await t("Ücretsiz taraf sınırsız sohbette fotoğraf atamaz", () => msgAs(E, "ue", "ua_ue", medya("img", "ue")), false);
await t("Ücretsiz taraf sınırsız sohbette ses atamaz", () => msgAs(E, "ue", "ua_ue", medya("aud", "ue")), false);
await t("Ücretsiz taraf karşının fotoğrafını görür", () => getDoc(doc(E, "chats/ua_ue/messages/herhangi")), true);
await t("Ücretsiz üye sesli arama başlatamaz", () => callAs(E, "ue", "uf"), false);
await yazA("chats/ue_uf", { n0: 10 });
await t("Taban ilerleyince ücretsiz üye yeniden yazar", () => msgAs(E, "ue", "ue_uf", { t: "yeni hak" }), true);
await yazA("chats/ue_uf", { n0: 0, pu: Date.now() - 1000 });
await wait(1200);
await t("Sınırsız süresi bitince 31. mesaj yine gitmez", () => msgAs(E, "ue", "ue_uf", { t: "bitti" }), false);
await yazA("users/ue/private/premium", { active: true, until: Date.now() + 864e5, tier: "silver" }); await yazA("chats/ue_uf", { n0: 0, pu: Date.now() + 864e5, pm: { ue: Date.now() + 864e5 } });
await t("Silver fotoğraf atar", () => msgAs(E, "ue", "ue_uf", medya("img", "ue")), true);
await wait(1200);
await t("Silver ses atar", () => msgAs(E, "ue", "ue_uf", medya("aud", "ue")), true);
await t("Silver sesli arama başlatamaz", () => callAs(E, "ue", "uf"), false);
await t("Silver görüntülü arama başlatamaz", () => callAs(E, "ue", "uf", "video"), false);
await wait(1200);
await yazA("itirafDurum/_liste", { snr: false });
await t("Listede l alanı olmasa da mesaj gider", () => msgAs(E, "ue", "ue_uf", { t: "l yok" }), true);
await wait(1200);
await yazA("itirafDurum/_liste", { l: {}, snr: true });
// istek ve beğeni: izin yoksa ücretsiz de Silver da gönderemez, Gold gönderir
await yazA("users/uh1", { n: "h1", g: "Kadın" }); await yazA("users/uh2", { n: "h2", g: "Kadın" }); for (const u of ["ue", "uf", "uh1", "uh2"]) await yazA(`users/${u}/private/info`, { b: { d: 1, m: 1, y: 1996 } });
const begenA = (d, ben, o) => setDoc(doc(d, "likes", ben + "_" + o), { from: ben, to: o, pid: null, ts: serverTimestamp() });
const istekA = (d, ben, o) => { const b = writeBatch(d), m = [ben, o].sort(); b.set(doc(d, "chats", m.join("_")), { members: m, reqBy: ben, status: "wait", match: false, from: null, last: "selam", lastBy: ben, lastAt: serverTimestamp() }); b.set(rl(d, ben), { chAt: serverTimestamp() }, { merge: true }); return b.commit(); };
await t("Premium tacı gizlenir", () => updateDoc(doc(E, "users/ue"), { tg: true }), true);
await t("Taç alanına başka şey yazılamaz", () => updateDoc(doc(E, "users/ue"), { tg: "x" }), false);
await t("Üye kendine Premium tacı takamaz", () => updateDoc(doc(E, "users/ue"), { prem: true }), false);
await t("İzinsiz beğeni yazılamaz", () => begenA(E, "ue", "uh1"), false);
await t("İzinsiz mesaj isteği yazılamaz", () => istekA(E, "ue", "uh1"), false);
await t("Üye kendine izin yazamaz", () => setDoc(doc(E, "users/ue/meta/rl"), { begeniK: "uh1" }, { merge: true }), false);
await yazA("users/ue/meta/rl", { begeniK: "uh1", sohbetK: "uh1" });
await t("İzinli kişiye beğeni gider", () => begenA(E, "ue", "uh1"), true);
await t("İzin başka kişiye geçmez (beğeni)", () => begenA(E, "ue", "uh2"), false);
await t("İzinli kişiye mesaj isteği gider", () => istekA(E, "ue", "uh1"), true);
await t("İzin başka kişiye geçmez (istek)", () => istekA(E, "ue", "uh2"), false);
await yazA("itirafDurum/_liste", { snr: false });
await t("Satış kapalıyken izinsiz beğenilir", () => begenA(E, "ue", "uh2"), true);
await t("Satış kapalıyken izinsiz istek gider", () => istekA(E, "ue", "uh2"), true);
await env.withSecurityRulesDisabled(c => deleteDoc(doc(c.firestore(), "itirafDurum/_liste")));
await yazA("users/ue/private/premium", { active: true, until: Date.now() + 864e5, tier: "tam" });
await t("Gold görüntülü arama başlatır", () => callAs(E, "ue", "uf", "video"), true);
await env.withSecurityRulesDisabled(async c => { await setDoc(doc(c.firestore(), "users/uf/private/premium"), { active: true, until: Date.now() - 1000, tier: "tam" }); });
await t("Süresi dolmuş premium arama başlatamaz", () => callAs(F, "uf", "ue"), false);
await t("Kullanıcı kendine premium yazamaz", () => setDoc(doc(F, "users/uf/private/premium"), { active: true, until: Date.now() + 864e5, tier: "tam" }), false);

// ---- Açılış dönemi: config/genel.acilis açıkken herkes Kulis Tam ----
const M = ctx("um"), N = ctx("un"), YON = ctx("uadmin");
await env.withSecurityRulesDisabled(async c => { const d = c.firestore();
  await setDoc(doc(d, "users/um"), { n: "testm", g: "Erkek" }); await setDoc(doc(d, "users/un"), { n: "testn", g: "Kadın" });
  await setDoc(doc(d, "chats/um_un"), { members: ["um", "un"], status: "open", reqBy: "um", n: 31 });
});
await t("Açılış kapalıyken ücretsiz üye 32. mesajı gönderemez", () => msgAs(M, "um", "um_un", { t: "kapalı" }), false);
await t("Üye açılış anahtarını değiştiremez", () => setDoc(doc(M, "config/genel"), { acilis: true }), false);
await t("Yönetici açılış anahtarını açar", () => setDoc(doc(YON, "config/genel"), { acilis: true, updatedAt: Date.now() }), true);
await t("Açılış anahtarına başka alan yazılamaz", () => setDoc(doc(YON, "config/genel"), { acilis: true, hile: 1 }), false);
await wait(1200);
await t("Açılışta ücretsiz üye 32. mesajı gönderir", () => msgAs(M, "um", "um_un", { t: "açılış" }), true);
await t("Açılışta ücretsiz üye görüntülü arama başlatır", () => callAs(M, "um", "un", "video"), true);
await t("Açılışta da kendine premium yazılamaz", () => setDoc(doc(M, "users/um/private/premium"), { active: true, until: Date.now() + 864e5, tier: "tam" }), false);
await t("Yönetici açılışı kapatır", () => setDoc(doc(YON, "config/genel"), { acilis: false, updatedAt: Date.now() }), true);
await t("Yönetici (sahip değil) açılış anahtarını değiştirir", () => setDoc(doc(ctx("umod"), "config/genel"), { acilis: false, updatedAt: Date.now() }, { merge: true }), true);
await t("Yönetici (sahip değil) herkes-görsün ayarını değiştirir", () => setDoc(doc(ctx("umod"), "config/genel"), { herkesGorsun: true, updatedAt: Date.now() }, { merge: true }), true);
await t("Yönetici (sahip değil) Kulis FM yayınını değiştirir", () => setDoc(doc(ctx("umod"), "config/genel"), { fm: "kendi", updatedAt: Date.now() }, { merge: true }), true);
await t("Yönetici Kulis FM'de 4. kanalı (Karlı Yılbaşı videosu) açar", () => setDoc(doc(ctx("umod"), "config/genel"), { fm: "kar", updatedAt: Date.now() }, { merge: true }), true);
await t("Listede olmayan FM kanalı yazılamaz", () => setDoc(doc(ctx("umod"), "config/genel"), { fm: "uydurma", updatedAt: Date.now() }, { merge: true }), false);
await t("Yönetici FM'le birlikte açılışı da değiştirebilir", () => setDoc(doc(ctx("umod"), "config/genel"), { fm: "", acilis: false, updatedAt: Date.now() }, { merge: true }), true);
await t("Sahip FM'i kapatır", () => setDoc(doc(YON, "config/genel"), { fm: "", updatedAt: Date.now() }, { merge: true }), true);
// 15 Aralık 2026: canlı yayın konusu (fmKonu/fmBas) sunucunun; istemci FM'i değiştirmeye devam eder ama konuyu yazamaz
await env.withSecurityRulesDisabled(c => setDoc(doc(c.firestore(), "config/genel"), { fmKonu: "Sunucunun konusu", fmBas: 1765000000000 }, { merge: true }));
await t("Konu varken yönetici FM kanalını değiştirebilir", () => setDoc(doc(ctx("umod"), "config/genel"), { fm: "kendi", updatedAt: Date.now() }, { merge: true }), true);
await t("Konu varken açılış ayarı değişebilir", () => setDoc(doc(YON, "config/genel"), { acilis: false, updatedAt: Date.now() }, { merge: true }), true);
await t("Yönetici konuyu istemciden yazamaz", () => setDoc(doc(ctx("umod"), "config/genel"), { fmKonu: "uydurma", updatedAt: Date.now() }, { merge: true }), false);
await t("Yönetici yayın başlangıç anını istemciden yazamaz", () => setDoc(doc(ctx("umod"), "config/genel"), { fmBas: 1, updatedAt: Date.now() }, { merge: true }), false);
await env.withSecurityRulesDisabled(c => setDoc(doc(c.firestore(), "config/genel"), { satisBas: 1765000000000, gorevKapali: true }, { merge: true }));
await t("Satış anı varken açılış ayarı değişebilir", () => setDoc(doc(YON, "config/genel"), { acilis: false, updatedAt: Date.now() }, { merge: true }), true);
await t("Görevler kapalıyken FM değişebilir", () => setDoc(doc(YON, "config/genel"), { fm: "", updatedAt: Date.now() }, { merge: true }), true);
await t("Görevleri istemci yeniden açamaz", () => setDoc(doc(YON, "config/genel"), { gorevKapali: false, updatedAt: Date.now() }, { merge: true }), false);
await t("Satış anını istemci yazamaz", () => setDoc(doc(YON, "config/genel"), { satisBas: 1, updatedAt: Date.now() }, { merge: true }), false);
await t("Üye konuyu okuyabilir (radyo penceresinde görünür)", () => getDoc(doc(ctx("ua"), "config/genel")), true);
await t("Bildirim sayacı (config/fmBildirim) istemciden yazılamaz", () => setDoc(doc(YON, "config/fmBildirim"), { gun: "2000-01-01", sayi: 0, son: 0 }), false);
await wait(1200);
await t("Açılış kapanınca sınır geri gelir", () => msgAs(M, "um", "um_un", { t: "tekrar kapalı" }), false);

// ---- Yeni: kimler yazabilir, yazıyor/görüldü, yoruma cevap, kaydetme, doğrulama rozeti ----
const G = ctx("ug"), H = ctx("uh"), I = ctx("ui");
await env.withSecurityRulesDisabled(async c => { const d = c.firestore();
  for (const u of ["ug", "uh", "ui"]) await setDoc(doc(d, "users", u), { n: "test" + u, g: "Erkek" });
  await setDoc(doc(d, "users/uh/settings/main"), { dm: "kimse" });
  await setDoc(doc(d, "users/ui/settings/main"), { dm: "eslesme" });
  await setDoc(doc(d, "chats/ug_ui"), { members: ["ug", "ui"], status: "open", reqBy: "ug" });
  await setDoc(doc(d, "posts/pz"), { uid: "ug", t: "deneme itirafı uzun uzun", cat: "ask", r: { bende: 0, saril: 0, yok: 0 }, cm: 0 });
});
async function istek(d, from, to) {
  const cid = [from, to].sort().join("_"), b = writeBatch(d);
  b.set(doc(d, "chats", cid), { members: [from, to].sort(), reqBy: from, status: "wait", match: false, from: null, last: "selam", lastBy: from, lastAt: serverTimestamp() });
  b.set(rl(d, from), { chAt: serverTimestamp(), msgAt: serverTimestamp() }, { merge: true });
  return b.commit();
}
await t("Mesaj kabul etmeyen (kimse) kişiye istek reddedilir", () => istek(G, "ug", "uh"), false);
await env.withSecurityRulesDisabled(async c => { await setDoc(doc(c.firestore(), "users/ug/meta/rl"), {}); });
await t("Sadece eşleşmelere açık kişiye istek reddedilir", () => istek(H, "uh", "ui"), false);
await t("Ayar: dm değeri sadece herkes/eslesme/kimse olabilir", () => setDoc(doc(G, "users/ug/settings/main"), { dm: "bazen" }, { merge: true }), false);
await t("Ayar: kimler yazabilir kaydedilir", () => setDoc(doc(G, "users/ug/settings/main"), { dm: "eslesme", okundu: false, yaziyor: true }, { merge: true }), true);
await t("Ayar: itiraflar Google'da çıkmasın seçilebilir", () => setDoc(doc(G, "users/ug/settings/main"), { seo: false }, { merge: true }), true);
await t("Ayar: son görülme gizlenebilir", () => setDoc(doc(G, "users/ug/settings/main"), { songor: false }, { merge: true }), true);
await t("Ayar: son görülme sadece doğru/yanlış olabilir", () => setDoc(doc(G, "users/ug/settings/main"), { songor: "gizli" }, { merge: true }), false);
await t("Ayar: okundu sadece doğru/yanlış olabilir", () => setDoc(doc(G, "users/ug/settings/main"), { okundu: "evet" }, { merge: true }), false);
await t("Yazıyor: kendi alanını yazar", () => updateDoc(doc(G, "chats/ug_ui"), { "ty.ug": Date.now() }), true);
await t("Görüldü: kendi alanını yazar", () => updateDoc(doc(I, "chats/ug_ui"), { "seen.ui": Date.now() }), true);
await t("Görüldü: karşı tarafın alanını yazamaz", () => updateDoc(doc(G, "chats/ug_ui"), { "seen.ui": Date.now() }), false);
await t("Yazıyor: sayı olmayan değer reddedilir", () => updateDoc(doc(G, "chats/ug_ui"), { "ty.ug": "x" }), false);
await t("Sohbet dışından yazıyor yazılamaz", () => updateDoc(doc(H, "chats/ug_ui"), { "ty.uh": Date.now() }), false);
async function yorumAs(d, uid, extra) {
  const b = writeBatch(d);
  b.set(doc(collection(d, "posts/pz/comments")), { uid, t: "cevap yorumu", ts: serverTimestamp(), ...extra });
  b.set(rl(d, uid), { cmAt: serverTimestamp() }, { merge: true });
  return b.commit();
}
await t("Yoruma cevap verilir", () => yorumAs(H, "uh", { re: { id: "c1", n: "testug" } }), true);
await t("Cevapta fazladan alan reddedilir", () => yorumAs(I, "ui", { re: { id: "c1", n: "testug", uid: "ug" } }), false);
await t("İtiraf kaydedilir", () => setDoc(doc(G, "users/ug/kayit/pz"), { ts: serverTimestamp() }), true);
await t("Kayıtlı itiraflar okunur", () => getDoc(doc(G, "users/ug/kayit/pz")), true);
await t("Başkasının kayıtlarını okuyamaz", () => getDoc(doc(H, "users/ug/kayit/pz")), false);
await t("Başkası adına kayıt eklenemez", () => setDoc(doc(H, "users/ug/kayit/pz"), { ts: serverTimestamp() }), false);
await t("Üye günlük istatistiği okuyamaz", () => getDoc(doc(G, "istatistik/2026-11-24")), false);
await t("Kimse istatistik yazamaz", () => setDoc(doc(G, "istatistik/2026-11-24"), { misafir: 999 }), false);
await t("Üye tekil sayım kayıtlarını okuyamaz", () => getDoc(doc(G, "istatistik/2026-11-24/tekil/misafir_abc12345")), false);
await t("Yönetici tekil sayım kayıtlarını okur", () => getDoc(doc(YON, "istatistik/2026-11-24/tekil/misafir_abc12345")), true);
await t("Yönetici de tekil sayım yazamaz", () => setDoc(doc(YON, "istatistik/2026-11-24/tekil/misafir_abc12345"), { ts: 1 }), false);
await t("Üye hazır cevapları okuyamaz", () => getDoc(doc(G, "config/hazirCevap")), false);
await t("Üye hazır cevap yazamaz", () => setDoc(doc(G, "config/hazirCevap"), { l: [] }), false);
await t("Yönetici hazır cevap kaydeder", () => setDoc(doc(YON, "config/hazirCevap"), { l: [{ b: "Selam", t: "Merhaba" }], updatedAt: Date.now() }), true);
await t("Yönetici hazır cevapları okur", () => getDoc(doc(YON, "config/hazirCevap")), true);
await t("Hazır cevap: 123 kayıt sığıyor", () => setDoc(doc(YON, "config/hazirCevap"), { l: Array.from({ length: 123 }, (_, i) => ({ k: "k" + i, g: "Konu", b: "Başlık", t: "x".repeat(280), n: "not", i: "", p: 0 })), updatedAt: serverTimestamp() }), true);
await t("Hazır cevap: 300'den fazlası yazılamaz", () => setDoc(doc(YON, "config/hazirCevap"), { l: Array.from({ length: 301 }, () => ({ k: "a", t: "b" })) }), false);
await t("Hazır cevaba başka alan yazılamaz", () => setDoc(doc(YON, "config/hazirCevap"), { l: [], hile: 1 }), false);
await t("Kullanıcı kendine doğrulama rozeti veremez", () => updateDoc(doc(G, "users/ug"), { dg: true }), false);
await t("Moderatör doğrulama rozeti verir", () => updateDoc(doc(ctx("umod"), "users/ug"), { dg: true }), true);
await t("Moderatör rozetle birlikte başka alan değiştiremez", () => updateDoc(doc(ctx("umod"), "users/ug"), { dg: false, n: "hacklendi" }), false);

// ---- Yeni özellikler: ziyaret, anonim soru, seri, doğrulama, mesaj tepkisi/alıntısı, kredi ----
await env.withSecurityRulesDisabled(async c => {
  const d = c.firestore();
  await setDoc(doc(d, "users/ub/sorular/s1"), { t: "en sevdiğin şarkı?", ts: 1 });
  await setDoc(doc(d, "chats/ua_ub/messages/mt"), { uid: "ub", t: "tepki bekleyen", ts: 3 });
  await setDoc(doc(d, "dogrulama/uc"), { path: "v/uc/a.jpg", poz: "iki parmak", ts: 1, durum: "bekliyor" });
});
await t("Eşleş: kendi kaydırdığını kaydeder", () => setDoc(doc(A, "users/ua/kaydir/post123"), { ts: serverTimestamp() }), true);
await t("Eşleş: kendi kaydırdıklarını okur", () => getDoc(doc(A, "users/ua/kaydir/post123")), true);
await t("Eşleş: başkasının kaydırdıkları okunamaz", () => getDoc(doc(B, "users/ua/kaydir/post123")), false);
await t("Eşleş: başkası adına kaydırma yazılamaz", () => setDoc(doc(B, "users/ua/kaydir/post999"), { ts: serverTimestamp() }), false);
await t("Eşleş: kaydırmaya fazladan alan yazılamaz", () => setDoc(doc(A, "users/ua/kaydir/post124"), { ts: serverTimestamp(), x: 1 }), false);
await t("Eşleş: kendi kaydırmasını geri alır (siler)", () => deleteDoc(doc(A, "users/ua/kaydir/post123")), true);
await t("Profil ziyareti iz bırakır", () => setDoc(doc(A, "users/ub/ziyaret/ua"), { ts: serverTimestamp() }), true);
await t("Profil sahibi ziyaretçilerini okur", () => getDoc(doc(B, "users/ub/ziyaret/ua")), true);
await t("Başkasının ziyaretçileri okunamaz", () => getDoc(doc(C, "users/ub/ziyaret/ua")), false);
await t("Başkası adına ziyaret yazılamaz", () => setDoc(doc(C, "users/ub/ziyaret/ua"), { ts: serverTimestamp() }), false);
await t("Ziyarete fazladan bilgi eklenemez", () => setDoc(doc(C, "users/ub/ziyaret/uc"), { ts: serverTimestamp(), n: "sahte" }), false);
await t("Engelleyenin profiline iz bırakılamaz", () => setDoc(doc(A, "users/ud/ziyaret/ua"), { ts: serverTimestamp() }), false);
await t("Ziyaret ayarı (iz) kaydedilir", () => setDoc(doc(A, "users/ua/settings/main"), { iz: false, soru: true }, { merge: true }), true);
await t("Kimse başkasına elle anonim soru yazamaz", () => setDoc(doc(A, "users/ub/sorular/s2"), { t: "sahte", ts: 1 }), false);
await t("Soru sahibi sorularını okur", () => getDoc(doc(B, "users/ub/sorular/s1")), true);
await t("Başkası soruları okuyamaz", () => getDoc(doc(A, "users/ub/sorular/s1")), false);
await t("Soru sahibi cevaplandı işaretler", () => updateDoc(doc(B, "users/ub/sorular/s1"), { cevap: true, pid: "abcdefghij12" }), true);
await t("Soru metni sonradan değiştirilemez", () => updateDoc(doc(B, "users/ub/sorular/s1"), { t: "değişti" }), false);
const bugun = new Date().toISOString().slice(0, 10);
await t("Seri kaydedilir", () => setDoc(doc(A, "seriler/ua"), { gun: bugun, n: 3, en: 5, ts: serverTimestamp() }), true);
await t("Başkasının serisi yazılamaz", () => setDoc(doc(C, "seriler/ua"), { gun: bugun, n: 99, en: 99, ts: serverTimestamp() }), false);
await t("Seri en uzun seriden büyük olamaz", () => setDoc(doc(A, "seriler/ua"), { gun: bugun, n: 9, en: 5, ts: serverTimestamp() }), false);
await t("Doğrulama başvurusu açılır", () => setDoc(doc(A, "dogrulama/ua"), { path: "v/ua/s.jpg", poz: "başparmak yukarı", ts: serverTimestamp(), durum: "bekliyor" }), true);
await t("Kişi kendi başvurusunu onaylayamaz", () => updateDoc(doc(A, "dogrulama/ua"), { durum: "onay", by: "ua", sts: serverTimestamp() }), false);
await t("Başkasının selfie yolu reddedilir", () => setDoc(doc(B, "dogrulama/ub"), { path: "v/ua/s.jpg", poz: "x yap", ts: serverTimestamp(), durum: "bekliyor" }), false);
await t("Moderatör başvuruları okur", () => getDoc(doc(MOD, "dogrulama/uc")), true);
await t("Başkası başvuruyu okuyamaz", () => getDoc(doc(B, "dogrulama/uc")), false);
await t("Moderatör başvuruyu onaylar", () => updateDoc(doc(MOD, "dogrulama/uc"), { durum: "onay", by: "umod", sts: serverTimestamp() }), true);
// sesli mesaj dinlendi (26 Aralık 2026): sadece alıcı, bir kez, sadece "din" alanı
await env.withSecurityRulesDisabled(async c => { const d = c.firestore(); for (const k of ["ses1", "ses2"]) await setDoc(doc(d, "chats/ua_ub/messages/" + k), { uid: "ub", t: "", aud: "https://x/y.wav", dur: 3, ts: 3 }); });
await t("Gönderen kendi sesini 'dinlendi' yapamaz", () => updateDoc(doc(B, "chats/ua_ub/messages/ses1"), { din: serverTimestamp() }), false);
await t("Sohbet dışındaki kişi 'dinlendi' yapamaz", () => updateDoc(doc(C, "chats/ua_ub/messages/ses1"), { din: serverTimestamp() }), false);
await t("'Dinlendi' ile birlikte ses değiştirilemez", () => updateDoc(doc(A, "chats/ua_ub/messages/ses1"), { din: serverTimestamp(), aud: "https://x/z.wav" }), false);
await t("'Dinlendi' zamanı uydurulamaz", () => updateDoc(doc(A, "chats/ua_ub/messages/ses1"), { din: new Date(0) }), false);
await t("Alıcı sesi 'dinlendi' yapar", () => updateDoc(doc(A, "chats/ua_ub/messages/ses1"), { din: serverTimestamp() }), true);
await t("'Dinlendi' ikinci kez yazılamaz", () => updateDoc(doc(A, "chats/ua_ub/messages/ses1"), { din: serverTimestamp() }), false);
await t("Yazı mesajına 'dinlendi' konamaz", () => updateDoc(doc(A, "chats/ua_ub/messages/mt"), { din: serverTimestamp() }), false);
await t("Dinlenen ses moderatörce silinebilir", () => updateDoc(doc(MOD, "chats/ua_ub/messages/ses1"), { t: "", mod: true, aud: deleteField(), dur: deleteField() }), true);
await t("Mesaja emoji tepkisi konur", () => updateDoc(doc(A, "chats/ua_ub/messages/mt"), { "tp.ua": "❤️" }), true);
await t("Listede olmayan tepki reddedilir", () => updateDoc(doc(A, "chats/ua_ub/messages/mt"), { "tp.ua": "💩" }), false);
await t("Başkası adına tepki konamaz", () => updateDoc(doc(A, "chats/ua_ub/messages/mt"), { "tp.ub": "😂" }), false);
// sohbet listesi tepki önizlemesi (ltp)
await t("Kendi tepki önizlemesini sohbete yazar", () => updateDoc(doc(A, "chats/ua_ub"), { ltp: { by: "ua", e: "❤️", mid: "mt", t: "tepki bekleyen", at: serverTimestamp() } }), true);
await t("Başkası adına tepki önizlemesi yazılamaz", () => updateDoc(doc(B, "chats/ua_ub"), { ltp: { by: "ua", e: "❤️", mid: "mt", t: "x", at: serverTimestamp() } }), false);
await t("Başkasının önizlemesi silinemez", () => updateDoc(doc(B, "chats/ua_ub"), { ltp: deleteField() }), false);
await t("Önizlemede listede olmayan emoji reddedilir", () => updateDoc(doc(B, "chats/ua_ub"), { ltp: { by: "ub", e: "💩", mid: "mt", t: "x", at: serverTimestamp() } }), false);
await t("Önizlemede fazladan alan reddedilir", () => updateDoc(doc(B, "chats/ua_ub"), { ltp: { by: "ub", e: "😂", mid: "mt", t: "x", at: serverTimestamp(), z: 1 } }), false);
await t("Önizlemede uzun metin reddedilir", () => updateDoc(doc(B, "chats/ua_ub"), { ltp: { by: "ub", e: "😂", mid: "mt", t: "x".repeat(81), at: serverTimestamp() } }), false);
await t("Önizlemede elle zaman reddedilir", () => updateDoc(doc(B, "chats/ua_ub"), { ltp: { by: "ub", e: "😂", mid: "mt", t: "x", at: Timestamp.fromMillis(Date.now() + 864e5) } }), false);
await t("Karşı taraf kendi tepki önizlemesini yazar", () => updateDoc(doc(B, "chats/ua_ub"), { ltp: { by: "ub", e: "😂", mid: "mt", t: "x", at: serverTimestamp() } }), true);
await t("Kendi önizlemesini siler", () => updateDoc(doc(B, "chats/ua_ub"), { ltp: deleteField() }), true);
await t("Sohbet dışından önizleme yazılamaz", () => updateDoc(doc(C, "chats/ua_ub"), { ltp: { by: "uc", e: "😂", mid: "mt", t: "x", at: serverTimestamp() } }), false);
await t("Tepkiyle birlikte metin değiştirilemez", () => updateDoc(doc(A, "chats/ua_ub/messages/mt"), { "tp.ua": "😂", t: "değişti" }), false);
await t("Sohbet dışındaki kişi tepki koyamaz", () => updateDoc(doc(C, "chats/ua_ub/messages/mt"), { "tp.uc": "😂" }), false);
// yorum beğen / beğenme: sayaç sadece kişinin kendi oyu kadar oynar
{ await env.withSecurityRulesDisabled(c => setDoc(doc(c.firestore(), "posts/poy/comments/c1"), { uid: "ua", t: "yorum", ts: new Date() }));
  const oy = (d, uid, upd, k) => { const b = writeBatch(d); b.update(doc(d, "posts/poy/comments/c1"), upd); if (k) b.set(doc(d, `posts/poy/comments/c1/oy/${uid}`), { k }); return b.commit(); };
  await t("Yorum beğenilir", () => oy(B, "ub", { up: increment(1) }, "up"), true);
  await t("Aynı kişi ikinci kez beğenemez", () => oy(B, "ub", { up: increment(1) }, "up"), false);
  await t("Sayaç elle şişirilemez", () => updateDoc(doc(C, "posts/poy/comments/c1"), { up: increment(5) }), false);
  await t("Beğeniden beğenmemeye geçilir", () => oy(B, "ub", { up: increment(-1), down: increment(1) }, "down"), true);
  await t("Başkası adına oy yazılamaz", () => setDoc(doc(B, "posts/poy/comments/c1/oy/uc"), { k: "up" }), false); }
// kendi mesajını silme (iki taraftan), sadece gönderdikten sonraki 10 dakika içinde
{ const { deleteField: dF } = await import("firebase/firestore");
  await env.withSecurityRulesDisabled(async c => { const d = c.firestore();
    await setDoc(doc(d, "chats/ua_ub/messages/myeni"), { uid: "ub", t: "yeni mesaj", ts: new Date() });
    await setDoc(doc(d, "chats/ua_ub/messages/meski"), { uid: "ub", t: "eski mesaj", ts: new Date(Date.now() - 11 * 60e3) }); });
  await t("Başkasının mesajı silinemez", () => updateDoc(doc(A, "chats/ua_ub/messages/myeni"), { t: "", sil: true }), false);
  await t("Silerken metin başka bir şeyle değiştirilemez", () => updateDoc(doc(B, "chats/ua_ub/messages/myeni"), { t: "değişti", sil: true }), false);
  await t("10 dakikadan eski mesaj silinemez", () => updateDoc(doc(B, "chats/ua_ub/messages/meski"), { t: "", sil: true }), false);
  await t("Kişi kendi mesajını 10 dakika içinde siler", () => updateDoc(doc(B, "chats/ua_ub/messages/myeni"), { t: "", sil: true, tp: dF() }), true);
await t("Silinen mesaj geri getirilemez", () => updateDoc(doc(B, "chats/ua_ub/messages/myeni"), { t: "geri", sil: false }), false);
}
// ekran görüntüsü haberi (25 Aralık 2026): metni sabit, başka içerik taşımaz, alan kişi silemez ve düzenleyemez
{ const SSM = "📸 Ekran görüntüsü aldı", bekle1 = () => new Promise(r => setTimeout(r, 1300));
  const ssYaz = (d, uid, id, ek = {}, cid = "ua_ub") => { const b = writeBatch(d);
    b.set(doc(d, "chats", cid, "messages", id), { uid, t: SSM, ts: serverTimestamp(), ss: true, ...ek });
    b.update(doc(d, "chats", cid), { last: SSM, lastBy: uid, lastAt: serverTimestamp(), n: increment(1) });
    b.set(doc(d, "users", uid, "meta", "rl"), { msgAt: serverTimestamp() }, { merge: true }); return b.commit(); };
  await env.withSecurityRulesDisabled(async c => { const d = c.firestore();
    await setDoc(doc(d, "chats/ub_uc"), { members: ["ub", "uc"], status: "open", reqBy: "ub", n: 40 });
    await setDoc(doc(d, "chats/ub_uc/messages/eskiss"), { uid: "ub", t: SSM, ss: true, ts: new Date() }); });
  await bekle1(); await t("Ekran görüntüsü haberi gider", () => ssYaz(A, "ua", "ss1"), true);
  await bekle1(); await t("Ekran görüntüsü haberinin metni değiştirilemez", () => ssYaz(A, "ua", "ss2", { t: "almadım" }), false);
  await bekle1(); await t("Haberle birlikte fotoğraf ya da alıntı gönderilemez", () => ssYaz(A, "ua", "ss3", { re: { id: "x", t: "y", u: "ub" } }), false);
  await bekle1(); await t("Başkası adına ekran görüntüsü haberi yazılamaz", () => ssYaz(A, "ub", "ss4"), false);
  await bekle1(); await t("Sohbette olmayan haber yazamaz", () => ssYaz(D, "ud", "ss5"), false);
  await bekle1(); await t("Engelleyene haber gitmez", () => ssYaz(A, "ua", "ss6", {}, "ua_ud"), false);
  await bekle1(); await t("Ücretsiz mesaj sınırı dolsa da haber gider", () => ssYaz(B, "ub", "ss7", {}, "ub_uc"), true);
  await t("Alan kişi haberi silemez", () => updateDoc(doc(A, "chats/ua_ub/messages/ss1"), { t: "", sil: true }), false);
  await t("Alan kişi haberi düzenleyemez", () => updateDoc(doc(A, "chats/ua_ub/messages/ss1"), { t: "şaka", ed: serverTimestamp() }), false);
  await t("Haber karşı tarafta okunur", () => getDoc(doc(B, "chats/ua_ub/messages/ss1")), true); }
await wait(1300);
await t("Alıntılı cevap gönderilir", () => msgAs(B, "ub", "ua_ub", { t: "aynen", re: { id: "mt", t: "tepki bekleyen", u: "ub" } }), true);
await wait(1300);
await t("Alıntıda fazladan alan reddedilir", () => msgAs(B, "ub", "ua_ub", { t: "x", re: { id: "mt", t: "y", u: "ub", hack: 1 } }), false);
await t("GIF mesajı gönderilir", () => msgAs(B, "ub", "ua_ub", { t: "", g: "l0MYt5jPR6QX5pnqM" }), true);
await t("Geçersiz GIF kimliği reddedilir", () => msgAs(B, "ub", "ua_ub", { t: "", g: "../evil.gif" }), false);
await t("GIF kimliği adres olamaz", () => msgAs(B, "ub", "ua_ub", { t: "", g: "https://x.com/a" }), false);
await t("Kişi kendine kredi yazamaz", () => setDoc(doc(A, "users/ua/private/kredi"), { oneCikar: 99 }), false);
await t("Kişi kendi kredisini okur", () => getDoc(doc(A, "users/ua/private/kredi")), true);
await t("Üye itirafını kendisi öne çıkaramaz (sunucu yapar)", () => updateDoc(doc(A, "posts/pz"), { feat: Date.now() + 864e5 }), false);

// ---- Güvenlik (Aralık 2026): sayfaya kod sızdırma, mesaj sayacı hilesi, davet bankası ----
const P = ctx("upa"), Q = ctx("upb"), Sx = ctx("upc");
await env.withSecurityRulesDisabled(async c => { const d = c.firestore();
  await setDoc(doc(d, "users/upb"), { n: "testupb", g: "Kadın" });
  await setDoc(doc(d, "users/upc"), { n: "testupc", g: "Erkek", c: "#FF8A65" });
  await setDoc(doc(d, "premiumBanka/upa"), { gun: 7 });
});
const yeniProfil = (d, uid, extra = {}) => { const v = { n: "test" + uid, c: "#FF8A65", s: "koc", g: "Erkek", age: "25-29", bio: "", av: null, banner: null, guest: false, createdAt: serverTimestamp(), lastSeen: serverTimestamp(), ...extra }, b = writeBatch(d); b.set(doc(d, "users", uid), v); b.set(doc(d, "nicks/" + v.n.toLocaleLowerCase("tr")), { uid }); return b.commit(); };
await t("Profil rengine kod yazılamaz (açılışta)", () => yeniProfil(P, "upa", { c: "red;background:url(x)" }), false);
await t("Profil görseline adres yazılamaz (açılışta)", () => yeniProfil(P, "upa", { av: "x\" onerror=\"alert(1)" }), false);
await t("Normal profil açılır", () => yeniProfil(P, "upa"), true);
await t("Profil rengi sonradan koda çevrilemez", () => updateDoc(doc(P, "users/upa"), { c: "#FFF\"><img src=x>" }), false);
await t("Profil rengi başka geçerli renge çevrilir", () => updateDoc(doc(P, "users/upa"), { c: "#7CC4FF" }), true);
async function itirafAs(d, uid, a) {
  const b = writeBatch(d);
  b.set(doc(collection(d, "posts")), { uid, t: "bu bir deneme itirafıdır uzunca", cat: "ask", r: { bende: 0, saril: 0, yok: 0 }, cm: 0, ts: serverTimestamp(), a });
  b.set(rl(d, uid), { postAt: serverTimestamp() }, { merge: true });
  return b.commit();
}
await t("İtiraftaki yazar görseline kod gömülemez", () => itirafAs(Q, "upb", { n: "testupb", c: "#FF8A65", s: "koc", g: "Kadın", age: "", av: "x\" onerror=\"alert(1)" }), false);
await t("İtiraftaki yazar rengine kod gömülemez", () => itirafAs(Q, "upb", { n: "testupb", c: "#000;}</style><script>", s: "koc", g: "Kadın", age: "", av: null }), false);
await t("İtiraftaki yazar özetine fazladan alan eklenemez", () => itirafAs(Q, "upb", { n: "testupb", c: "#FF8A65", s: "koc", g: "Kadın", age: "", av: null, html: "<b>" }), false);
await t("Normal itiraf (yazar özetiyle) paylaşılır", () => itirafAs(Q, "upb", { n: "testupb", c: "#FF8A65", s: "koc", g: "Kadın", age: "", av: "preset:a1" }), true);
// İtiraf silinince 15 dakika sayacı sıfırlanır (20 Aralık 2026): istemci itirafı silerken aynı anda postAt'ı kaldırır
{ const AQ = { n: "testupb", c: "#FF8A65", s: "koc", g: "Kadın", age: "", av: "preset:a1" };
  await t("Sayaç dolmadan ikinci itiraf gitmez", () => itirafAs(Q, "upb", AQ), false);
  const son = (await getDocs(query(collection(Q, "posts"), where("uid", "==", "upb")))).docs[0];
  await t("İtirafı silerken 15 dk sayacı da sıfırlanır", () => { const b = writeBatch(Q); b.delete(son.ref); b.set(rl(Q, "upb"), { postAt: deleteField() }, { merge: true }); return b.commit() }, true);
  await t("Silince yeni itiraf hemen gider", () => itirafAs(Q, "upb", AQ), true);
  await t("Sayaç başkasınınki sıfırlanamaz", () => setDoc(rl(Q, "upa"), { postAt: deleteField() }, { merge: true }), false);
  // İtirafı düzenleme
  const duz = (await getDocs(query(collection(Q, "posts"), where("uid", "==", "upb")))).docs[0].ref;
  await t("Kişi kendi itirafını düzenler", () => updateDoc(duz, { t: "bu düzenlenmiş bir deneme itirafıdır", ed: serverTimestamp() }), true);
  await t("Düzenleme zamanı olmadan metin değişmez", () => updateDoc(duz, { t: "zamansız düzenleme denemesi yapıyorum" }), false);
  await t("Başkasının itirafı düzenlenemez", () => updateDoc(doc(P, "posts", duz.id), { t: "başkasının itirafını değiştirme denemesi", ed: serverTimestamp() }), false);
  await t("Düzenlerken tepki sayısı değiştirilemez", () => updateDoc(duz, { t: "tepki hilesi deneme itirafı uzunca", ed: serverTimestamp(), r: { bende: 99, saril: 0, yok: 0 } }), false);
  await t("Düzenlemede 15 karakterden kısa metin olmaz", () => updateDoc(duz, { t: "kısa", ed: serverTimestamp() }), false);
  await t("Düzenleme zamanı geçmişe yazılamaz", () => updateDoc(duz, { t: "geçmiş zamanlı düzenleme denemesi", ed: new Date(Date.now() - 864e5) }), false);
  // Günün kartı paylaşımı (23 Aralık 2026): kart 0-21, yazı kısa olabilir
  const kartAt = (ek, t = "Ay") => { const b = writeBatch(Q), r = doc(collection(Q, "posts")); b.set(r, { uid: "upb", t, cat: "kimse", r: { bende: 0, saril: 0, yok: 0 }, cm: 0, ts: serverTimestamp(), a: AQ, ...ek }); b.set(rl(Q, "upb"), { postAt: serverTimestamp() }, { merge: true }); return b.commit().then(() => r) };
  await t("Kart paylaşımı da 15 dakikaya tabi", () => kartAt({ kart: 3 }), false);
  await env.withSecurityRulesDisabled(c => deleteDoc(rl(c.firestore(), "upb")));
  for (const [ad, ek, m] of [["78", { kart: 78 }], ["99", { kart: 99 }], ["378", { kart: 378 }], ["400", { kart: 400 }], ["eksi", { kart: -1 }], ["yazı", { kart: "3" }], ["küsurat", { kart: 1.5 }], ["boş (null)", { kart: null }], ["Günün sorusu ile", { kart: 3, cat: "soru" }], ["boş metin", { kart: 3 }, ""], ["501 harf", { kart: 3 }, "a".repeat(501)], ["kartsız kısa metin", {}, "Ay"]]) await t("Geçersiz kart gitmez: " + ad, () => kartAt(ek, m), false);
  let kr; await t("Kısa yazılı kart paylaşılır", async () => { kr = await kartAt({ kart: 377 }) }, true);
  await t("Kartlı itirafa kısa yazı konabilir", () => updateDoc(kr, { t: "Of", ed: serverTimestamp() }), true);
  await t("Paylaşılan kart sonradan değiştirilemez", () => updateDoc(kr, { t: "Of ya", ed: serverTimestamp(), kart: 5 }), false);
  await t("Normal itirafa sonradan kart eklenemez", () => updateDoc(duz, { t: "bu düzenlenmiş bir deneme itirafıdır", ed: serverTimestamp(), kart: 5 }), false);
  await t("Sayaç geri tarihe çekilemez", () => setDoc(rl(Q, "upb"), { postAt: new Date(Date.now() - 36e5) }, { merge: true }), false); }
async function yorumGuv(d, uid, extra) {
  const b = writeBatch(d);
  b.set(doc(collection(d, "posts", "pz", "comments")), { uid, t: "yorum", ts: serverTimestamp(), ...extra });
  b.set(rl(d, uid), { cmAt: serverTimestamp() }, { merge: true });
  return b.commit();
}
await t("Yorumdaki yazar rengine kod gömülemez", () => yorumGuv(Sx, "upc", { a: { n: "testupc", c: "url(x)", s: "koc", g: "Erkek", age: "", av: null } }), false);
await t("Yoruma bilinmeyen alan eklenemez", () => yorumGuv(Sx, "upc", { hack: 1 }), false);
async function sohbetAc(d, from, to, extra = {}) {
  const cid = [from, to].sort().join("_"), b = writeBatch(d);
  b.set(doc(d, "chats", cid), { members: [from, to].sort(), reqBy: from, status: "wait", match: false, from: null, last: "selam", lastBy: from, lastAt: serverTimestamp(), ...extra });
  b.set(rl(d, from), { chAt: serverTimestamp() }, { merge: true });
  return b.commit();
}
await t("Sohbet sayacı eksiden başlatılamaz (ücretsiz sınır hilesi)", () => sohbetAc(Sx, "upc", "upb", { n: -100000 }), false);
await t("Sohbete bilinmeyen alan eklenemez", () => sohbetAc(Sx, "upc", "upb", { hack: 1 }), false);
await t("Normal mesaj isteği açılır", () => sohbetAc(Sx, "upc", "upb"), true);
// mesaj isteğinde bekleme yok: hemen ardından başka birine de istek gidebilir
await t("Art arda başka birine istek gönderilebilir", () => sohbetAc(Sx, "upc", "upa"), true);
await wait(1200);
// istemcinin gerçek akışı: istek açıldıktan sonra ilk mesaj normal mesaj gibi gider (sayaç 1 olur)
await t("İstekten sonra ilk mesaj gider", () => msgAs(Sx, "upc", "upb_upc", { t: "merhaba" }), true);
await t("Kişi kendi Premium bankasını okur", () => getDoc(doc(P, "premiumBanka/upa")), true);
await t("Başkasının Premium bankası okunamaz", () => getDoc(doc(Q, "premiumBanka/upa")), false);
await t("TURN bilgisi istemciden okunamaz", () => getDoc(doc(P, "config/turn")), false);
await t("Diğer ayarlar okunabilir", () => getDoc(doc(P, "config/genel")), true);
await t("Kişi kendine Premium günü yazamaz", () => setDoc(doc(P, "premiumBanka/upa"), { gun: 999 }), false);

// ---- Yasal metin onayı ----
const onay = (d, uid, sur, extra = {}) => setDoc(doc(d, "users", uid, "private", "onay_" + sur), { surum: sur, ts: serverTimestamp(), yol: "guncelleme", ...extra });
await t("Kişi güncel metin onayını kaydeder", () => onay(A, "ua", "2026-12-09"), true);
await t("Kişi kendi onayını okur", () => getDoc(doc(A, "users/ua/private/onay_2026-12-09")), true);
await t("Onay sonradan değiştirilemez", () => updateDoc(doc(A, "users/ua/private/onay_2026-12-09"), { yol: "kayit" }), false);
await t("Onay silinemez", () => deleteDoc(doc(A, "users/ua/private/onay_2026-12-09")), false);
await t("Başkası adına onay yazılamaz", () => onay(B, "ua", "2026-12-10"), false);
await t("Başkasının onayı okunamaz", () => getDoc(doc(B, "users/ua/private/onay_2026-12-09")), false);
await t("Onay tarihi uydurulamaz", () => setDoc(doc(A, "users/ua/private/onay_2026-12-11"), { surum: "2026-12-11", ts: new Date(2020, 1, 1), yol: "kayit" }), false);
await t("Onaya fazladan alan eklenemez", () => onay(A, "ua", "2026-12-12", { premium: true }), false);
await t("Belge adı ile sürüm aynı olmalı", () => setDoc(doc(A, "users/ua/private/onay_2026-12-13"), { surum: "2026-12-14", ts: serverTimestamp(), yol: "kayit" }), false);
await t("Onay adıyla başka gizli belge açılamaz", () => setDoc(doc(A, "users/ua/private/onay_premium"), { surum: "premium", ts: serverTimestamp(), yol: "kayit" }), false);
await t("Kayıtta profil ve onay birlikte yazılır", () => { const b = writeBatch(B); b.set(doc(B, "users/ub/private/info"), { ad: "a" }); b.set(doc(B, "users/ub/private/onay_2026-12-09"), { surum: "2026-12-09", ts: serverTimestamp(), yol: "kayit" }); return b.commit(); }, true);

// ---- Anonim itirafı beğenenler (sadece sunucu yazar, sadece sahibi okur) ----
await t("Sahibi anonim itirafını beğenenleri okur", () => getDocs(collection(A, "users/ua/anonBegenen")), true);
await t("Beğenen kişi sahibin listesini okuyamaz (anonimlik)", () => getDoc(doc(B, "users/ua/anonBegenen/ub")), false);
await t("Başkası listeyi okuyamaz", () => getDocs(collection(C, "users/ua/anonBegenen")), false);
await t("İstemci kendi listesine beğeni yazamaz", () => setDoc(doc(A, "users/ua/anonBegenen/uc"), { from: "uc", pid: "p1", ts: 1 }), false);
await t("İstemci başkasının listesine beğeni yazamaz", () => setDoc(doc(B, "users/ua/anonBegenen/ub"), { from: "ub", pid: "p2", ts: 1 }), false);

// ---- Tepkiler (yeni: Güldüm, Sevindim; eski itiraflarda bu alanlar yok) ----
const tepki = (d, uid, yeni, eski, art = 1) => { const b = writeBatch(d), u = {}; if (eski) u["r." + eski] = increment(-1); if (yeni) u["r." + yeni] = increment(art); b.update(doc(d, "posts/pr1"), u); const rr = doc(d, "posts/pr1/reactions/" + uid); if (yeni) b.set(rr, { k: yeni, uid }); else b.delete(rr); return b.commit(); };
await t("Eski itirafa 'Güldüm' tepkisi verilir", () => tepki(B, "ub", "guldum"), true);
await t("'Güldüm'den 'Sevindim'e geçilir", () => tepki(B, "ub", "sevindim", "guldum"), true);
await t("Tepki geri alınır", () => tepki(B, "ub", null, "sevindim"), true);
await t("Sayaç 2 artırılamaz", () => tepki(C, "uc", "guldum", null, 2), false);
await t("Bilinmeyen tepki türü reddedilir", () => tepki(C, "uc", "hack"), false);
await t("Eski tepkiler hâlâ çalışır", () => tepki(C, "uc", "saril"), true);
await t("'Beğen' (kalp) tepkisi verilir", () => tepki(D, "ud", "begen"), true);
// 2 Ocak 2027: liste sunucudan gelir; anonim itirafın yazanı buradan bulunmasın
await t("Kişi kendi tepkisini okur", () => getDoc(doc(D, "posts/pr1/reactions/ud")), true);
await t("Kişi vermediği tepkiyi de sorabilir (belge yok)", () => getDoc(doc(B, "posts/pr1/reactions/ub")), true);
await t("Başkasının tepkisi doğrudan okunamaz", () => getDoc(doc(B, "posts/pr1/reactions/ud")), false);
await t("Tepkiler topluca okunamaz", () => getDocs(collection(B, "posts/pr1/reactions")), false);
await t("Üye tepki verenler satırını yazamaz", () => updateDoc(doc(B, "posts/pr1"), { tv: [{ u: "ub", k: "begen" }] }), false);
await t("İtirafın sahibi de satırı yazamaz", () => updateDoc(doc(D, "posts/eng1"), { tv: [] }), false);

// ---- Mesaj düzenleme (15 dakika, sadece kendi yazı mesajı) ----
await env.withSecurityRulesDisabled(async c => {
  const d = c.firestore(), simdi = Timestamp.now(), eski = Timestamp.fromMillis(Date.now() - 20 * 60e3);
  await setDoc(doc(d, "chats/ua_ub/messages/me1"), { uid: "ua", t: "merhaba", ts: simdi });
  await setDoc(doc(d, "chats/ua_ub/messages/me2"), { uid: "ua", t: "eski mesaj", ts: eski });
  await setDoc(doc(d, "chats/ua_ub/messages/me3"), { uid: "ua", t: "", ts: simdi, img: "https://x/y.jpg" });
  await setDoc(doc(d, "chats/ua_ub/messages/me4"), { uid: "ua", t: "", ts: simdi, sil: true });
  await setDoc(doc(d, "chats/ua_ud/messages/me5"), { uid: "ua", t: "selam", ts: simdi });
});
const duz = (d, cid, mid, t, x = {}) => updateDoc(doc(d, "chats", cid, "messages", mid), { t, ed: serverTimestamp(), ...x });
await t("Kendi mesajını düzenler", () => duz(A, "ua_ub", "me1", "merhaba nasılsın"), true);
await t("Başkasının mesajı düzenlenemez", () => duz(B, "ua_ub", "me1", "hack"), false);
await t("15 dakikayı geçen mesaj düzenlenemez", () => duz(A, "ua_ub", "me2", "yeni"), false);
await t("Fotoğraflı mesaj düzenlenemez", () => duz(A, "ua_ub", "me3", "yazı"), false);
await t("Silinmiş mesaj düzenlenemez", () => duz(A, "ua_ub", "me4", "geri"), false);
await t("Düzenlemede boş metin reddedilir", () => duz(A, "ua_ub", "me1", ""), false);
await t("Düzenlemede başka alan değişemez", () => duz(A, "ua_ub", "me1", "x", { uid: "ub" }), false);
await t("Düzenleme zamanı uydurulamaz", () => updateDoc(doc(A, "chats/ua_ub/messages/me1"), { t: "y", ed: Timestamp.fromMillis(1) }), false);
await t("Engelleyen kişiye giden mesaj düzenlenemez", () => duz(A, "ua_ud", "me5", "selam!"), false);
await t("Tepki hâlâ çalışır", () => updateDoc(doc(B, "chats/ua_ub/messages/me1"), { "tp.ub": "❤️" }), true);
await t("Silme hâlâ çalışır", () => updateDoc(doc(A, "chats/ua_ub/messages/me1"), { t: "", sil: true, tp: deleteField() }), true);

// ---- Sohbet ayarları: sabitle / arşiv / sessiz ----
const sa = (d, uid, cid, v) => setDoc(doc(d, "users", uid, "sohbetAyar", cid), { ...v, ts: serverTimestamp() }, { merge: true });
await t("Sohbeti sabitler", () => sa(A, "ua", "ua_ub", { sb: true }), true);
await t("Sohbeti arşivler ve sessize alır", () => sa(A, "ua", "ua_ub", { ar: true, ss: true }), true);
await t("Kendi ayarını okur", () => getDoc(doc(A, "users/ua/sohbetAyar/ua_ub")), true);
// 24 Aralık 2026: en son gördüğüm an (g) ve izlediğim son perde (senkron/ana.pz) hesapta durur, sadece sahibi yazar ve okur
await t("Gördüğüm anı kendi ayarıma yazarım", () => sa(A, "ua", "ua_ub", { g: 1766570000000 }), true);
await t("Gördüğüm an sayı olmalı", () => sa(A, "ua", "ua_ub", { g: "simdi" }), false);
await t("Başkası adına gördüm yazılamaz", () => sa(B, "ua", "ua_ub", { g: 1766570000000 }), false);
await t("İzlediğim son perdeyi yazarım", () => setDoc(doc(A, "users/ua/senkron/ana"), { pz: 1766570000000, ts: serverTimestamp() }, { merge: true }), true);
await t("İzlenen perde sayı olmalı", () => setDoc(doc(A, "users/ua/senkron/ana"), { pz: true, ts: serverTimestamp() }, { merge: true }), false);
const rz = (d, v) => setDoc(doc(d, "users/ua/senkron/rozet"), { ts: serverTimestamp(), ...v });
await t("Simgedeki sayı: kendi sayımı yazarım", () => rz(A, { n: 3, k: "site" }), true);
await t("Simgedeki sayı: sıfırlarım", () => rz(A, { n: 0, k: "site" }), true);
await t("Simgedeki sayı: eksi ya da çok büyük olmaz", () => rz(A, { n: -1, k: "site" }), false);
await t("Simgedeki sayı: 1000 olmaz", () => rz(A, { n: 1000, k: "site" }), false);
await t("Simgedeki sayı: sunucu gibi yazamam", () => rz(A, { n: 3, k: "sunucu" }), false);
await t("Simgedeki sayı: fazladan alan olmaz", () => rz(A, { n: 3, k: "site", x: 1 }), false);
await t("Simgedeki sayı: başkası yazamaz", () => rz(B, { n: 3, k: "site" }), false);
await t("Başkasının izlediği perde okunamaz", () => getDoc(doc(B, "users/ua/senkron/ana")), false);
await t("Başkasının izlediği perde yazılamaz", () => setDoc(doc(B, "users/ua/senkron/ana"), { pz: 1, ts: serverTimestamp() }, { merge: true }), false);
await t("Başkası ayarı okuyamaz", () => getDoc(doc(B, "users/ua/sohbetAyar/ua_ub")), false);
await t("Başkası adına ayar yazılamaz", () => sa(B, "ua", "ua_ub", { sb: false }), false);
await t("Ayarda bilinmeyen alan reddedilir", () => sa(A, "ua", "ua_ub", { hack: 1 }), false);
await t("Ayarda yanlış tür reddedilir", () => sa(A, "ua", "ua_ub", { sb: "evet" }), false);

// ---- Profil: ilgi alanları ve şarkı ----
await t("İlgi alanları kaydedilir", () => updateDoc(doc(A, "users/ua"), { ilgi: ["muzik", "film", "kahve"] }), true);
await t("5'ten fazla ilgi alanı reddedilir", () => updateDoc(doc(A, "users/ua"), { ilgi: ["a1", "b2", "c3", "d4", "e5", "f6"] }), false);
await t("Geçersiz ilgi etiketi reddedilir", () => updateDoc(doc(A, "users/ua"), { ilgi: ["müzik <b>"] }), false);
await t("Şarkı kaydedilir", () => updateDoc(doc(A, "users/ua"), { sarki: "Sezen Aksu - Gidiyorum" }), true);
await t("Çok uzun şarkı reddedilir", () => updateDoc(doc(A, "users/ua"), { sarki: "x".repeat(61) }), false);
await t("Başkasının ilgi alanı değiştirilemez", () => updateDoc(doc(B, "users/ua"), { ilgi: ["film"] }), false);
await t("Profil düzenleme hâlâ çalışır", () => updateDoc(doc(A, "users/ua"), { bio: "merhaba" }), true);
// ---- Anonim yorum (11 Aralık 2026): sunucu yazar; sahibi silebilir, kimse kim olduğunu okuyamaz ----
{
  await env.withSecurityRulesDisabled(async c => { const d = c.firestore();
    await setDoc(doc(d, "posts/pan"), { uid: "ub", t: "anonim yorum testi itirafı", cat: "ask", r: { bende: 0, saril: 0, yok: 0 }, cm: 2 });
    await setDoc(doc(d, "posts/pan/comments/ac1"), { uid: "anon", anon: true, t: "anonim yorum", ts: new Date(), a: { n: "Anonim" } });
    await setDoc(doc(d, "posts/pan/comments/ac2"), { uid: "anon", anon: true, t: "başkasının anonim yorumu", ts: new Date(), a: { n: "Anonim" } });
    await setDoc(doc(d, "anonCmOwners/ac1"), { uid: "ua", pid: "pan" });
    await setDoc(doc(d, "anonCmOwners/ac2"), { uid: "uc", pid: "pan" });
    await setDoc(doc(d, "users/ua/anonCm/ac1"), { pid: "pan" }); });
  await t("Anonim yorumun sahibi kimseye görünmez (anonCmOwners okunamaz)", () => getDoc(doc(B, "anonCmOwners/ac1")), false);
  await t("Anonim yorum sahipliği yazılamaz", () => setDoc(doc(A, "anonCmOwners/ac9"), { uid: "ua", pid: "pan" }), false);
  await t("İstemci kendisi anonim yorum yazamaz (uid anon)", () => setDoc(doc(A, "posts/pan/comments/ac9"), { uid: "anon", anon: true, t: "sahte", ts: serverTimestamp() }), false);
  await t("Kişi kendi anonim yorum listesini okur", () => getDocs(collection(A, "users/ua/anonCm")), true);
  await t("Başkasının anonim yorum listesi okunamaz", () => getDocs(collection(B, "users/ua/anonCm")), false);
  await t("Başkasının anonim yorumu silinemez", () => deleteDoc(doc(A, "posts/pan/comments/ac2")), false);
  await t("Kendi anonim yorumunu siler", () => deleteDoc(doc(A, "posts/pan/comments/ac1")), true);
  await t("Moderatör anonim yorumu siler", () => deleteDoc(doc(MOD, "posts/pan/comments/ac2")), true);
}

// ---- Yorum silme: itirafın sahibi kendi itirafındaki yorumları ve alt yorumları (cevapları) silebilir (13 Aralık 2026) ----
{
  await env.withSecurityRulesDisabled(async c => { const d = c.firestore();
    await setDoc(doc(d, "posts/psil"), { uid: "ua", t: "yorum silme testi itirafı", cat: "ask", r: { bende: 0, saril: 0, yok: 0 }, cm: 4 });
    await setDoc(doc(d, "posts/psil/comments/s1"), { uid: "ub", t: "B'nin yorumu", ts: new Date() });
    await setDoc(doc(d, "posts/psil/comments/s2"), { uid: "uc", t: "C'nin cevabı", ts: new Date(), re: { id: "s1", n: "ub" } });
    await setDoc(doc(d, "posts/psil/comments/s3"), { uid: "uc", t: "C'nin ikinci yorumu", ts: new Date() });
    await setDoc(doc(d, "posts/psil/comments/s4"), { uid: "anon", anon: true, t: "anonim yorum", ts: new Date(), a: { n: "Anonim" } });
    await setDoc(doc(d, "anonCmOwners/s4"), { uid: "ud", pid: "psil" });
    // anonim itiraf: uid "anon", gerçek sahibi anonOwners'ta
    await setDoc(doc(d, "posts/pasil"), { uid: "anon", anon: true, t: "anonim itiraf yorum silme", cat: "ask", r: { bende: 0, saril: 0, yok: 0 }, cm: 1 });
    await setDoc(doc(d, "posts/pasil/comments/as1"), { uid: "ub", t: "anonim itirafa yorum", ts: new Date() });
    await setDoc(doc(d, "anonOwners/pasil"), { uid: "ua" }); });
  await t("Başka bir üye (itiraf sahibi değil) başkasının yorumunu silemez", () => deleteDoc(doc(D, "posts/psil/comments/s1")), false);
  await t("Yorumu yazan da başkasının cevabını silemez", () => deleteDoc(doc(B, "posts/psil/comments/s2")), false);
  await t("İtirafın sahibi başkasının yorumunu siler", () => deleteDoc(doc(A, "posts/psil/comments/s1")), true);
  await t("İtirafın sahibi başkasının cevabını (alt yorum) siler", () => deleteDoc(doc(A, "posts/psil/comments/s2")), true);
  await t("İtirafın sahibi anonim yorumu siler", () => deleteDoc(doc(A, "posts/psil/comments/s4")), true);
  await t("Yorumu yazan kendi yorumunu hâlâ siler", () => deleteDoc(doc(C, "posts/psil/comments/s3")), true);
  await t("Anonim itirafın yorumunu başkası silemez", () => deleteDoc(doc(C, "posts/pasil/comments/as1")), false);
  await t("Anonim itirafın gerçek sahibi yorumu siler", () => deleteDoc(doc(A, "posts/pasil/comments/as1")), true);
  await t("Silinen yorum sayısı 1 azaltılabilir", () => updateDoc(doc(A, "posts/psil"), { cm: 3 }), true);
  await t("Anonim itirafın gerçek sahibi itirafı düzenler", () => updateDoc(doc(A, "posts/pasil"), { t: "anonim itirafın düzenlenmiş hali", ed: serverTimestamp() }), true);
  await t("Anonim itirafı başkası düzenleyemez", () => updateDoc(doc(C, "posts/pasil"), { t: "anonim itirafı ele geçirme denemesi", ed: serverTimestamp() }), false);
}

// ---- Takma ad: 15 günde en fazla 2 değişiklik (11 Aralık 2026) ----
{
  await env.withSecurityRulesDisabled(async c => { await setDoc(doc(c.firestore(), "users/unk"), { n: "ilkad", g: "Kadın", createdAt: 1 }); });
  const NK = ctx("unk");
  const adDegis = async (n, sahteA) => { const d = (await getDoc(doc(NK, "users/unk"))).data(), b = writeBatch(NK); b.update(doc(NK, "users/unk"), { n, nA: sahteA !== undefined ? sahteA : (d.nB || null), nB: serverTimestamp() }); b.set(doc(NK, "nicks/" + n.toLocaleLowerCase("tr")), { uid: "unk" }); return b.commit(); };
  await t("Takma ad sayaçsız değiştirilemez", () => updateDoc(doc(NK, "users/unk"), { n: "sayacsiz" }), false);
  await t("Takma ad 1. değişiklik", () => adDegis("ikinciad"), true);
  await t("Sayaç geriye çekilemez (nA uydurma)", () => adDegis("hileli", null), false);
  await t("Takma ad 2. değişiklik", () => adDegis("ucuncuad"), true);
  await t("15 gün dolmadan 3. değişiklik reddedilir", () => adDegis("dorduncuad"), false);
  await t("Takma ad değişmeden sayaç elle oynanamaz", () => updateDoc(doc(NK, "users/unk"), { nA: null, nB: null }), false);
  await t("Ad değişmeden profil düzenlenir", () => updateDoc(doc(NK, "users/unk"), { bio: "selam" }), true);
  await env.withSecurityRulesDisabled(async c => { await updateDoc(doc(c.firestore(), "users/unk"), { nA: Timestamp.fromMillis(Date.now() - 16 * 864e5) }); });
  await t("Eski değişiklik 15 günü geçince yeni hak açılır", () => adDegis("besinciad"), true);
  // gerçek istemci akışı: kullanıcı belgesi + nicks (yeni ad oluştur, eskisini sil) tek pakette, canlıdaki gibi dolu belge
  await env.withSecurityRulesDisabled(async c => { const d = c.firestore();
    await setDoc(doc(d, "users/unk2"), { n: "eskiad", g: "Erkek", s: "balik", c: "#FF8A65", av: "preset:e1", banner: null, bio: "", age: null, guest: false, createdAt: Timestamp.now(), lastSeen: Timestamp.now() });
    await setDoc(doc(d, "nicks/eskiad"), { uid: "unk2" });
    await setDoc(doc(d, "config/moderation"), { re: "(^|[^a-zçğıöşü0-9])(küfür)", words: ["küfür"] }); });
  const NK2 = ctx("unk2");
  await t("Gerçek akış: ad + nicks paketi geçer", () => { const b = writeBatch(NK2); b.update(doc(NK2, "users/unk2"), { n: "yeniad", nA: null, nB: serverTimestamp() }); b.set(doc(NK2, "nicks/yeniad"), { uid: "unk2" }); b.delete(doc(NK2, "nicks/eskiad")); return b.commit(); }, true);
  // 23 Aralık 2026: başkasının adı ve ekip adları alınamaz (siteyi atlayıp doğrudan yazsa bile)
  await env.withSecurityRulesDisabled(async c => { const d = c.firestore(); await setDoc(doc(d, "nicks/çiğdem"), { uid: "ub" }); await setDoc(doc(d, "nicks/ışık"), { uid: "ub" }); });
  const uye = (uid, n, ayir = n.toLocaleLowerCase("tr")) => { const f = ctx(uid), b = writeBatch(f); b.set(doc(f, "users/" + uid), { n, g: "Kadın", s: "koc", c: "#FF8A65", createdAt: serverTimestamp(), lastSeen: serverTimestamp() }); b.set(doc(f, "users/" + uid + "/private/info"), { ad: "x" }); if (ayir) b.set(doc(f, "nicks/" + ayir), { uid }); return b.commit(); };
  let nu = 0; for (const n of ["yenikisi", "ŞULE İpek", "IŞIL_Çağ", "Ömer.Ünal-1", "ğüneş", "Âsude", "Мария"]) await t("Üyelik geçer: " + n, () => uye("nku" + nu++, n), true);
  await t("Alınmış adla (Çiğdem) üye olunamaz", () => uye("nkx1", "Çiğdem"), false);
  await t("Ad ayırmadan üye olunamaz", () => uye("nkx2", "Çiğdem", null), false);
  await t("Büyük harfle kopya (IŞIK) alınamaz", () => uye("nkx3", "IŞIK", null), false);
  await t("Başka ad ayırıp alınmış ad yazılamaz", () => uye("nkx4", "Çiğdem", "baskabirad"), false);
  for (const n of ["Kulis Ekibi", "KULİS", "Kulıs Destek", "Moderatör", "yönetici1", "Admin"]) await t("Ekip adı alınamaz: " + n, () => uye("nkx5", n), false);
  // 27 Aralık 2026: yeni alınan takma adda 31 geçemez; eskiden alınmış ad durur, sahibi profilini düzenler ve başka ada geçer
  for (const n of ["31ci", "ali31", "a31b", "69cu", "ali69", "a69b"]) await t("Adda 31 ve 69 geçemez (kayıt): " + n, () => uye("nkx6", n), false);
  for (const n of ["ali1245", "1a2b4c5", "a1.2.4.5", "2024ali", "çağ2000", "123", "1000", "1.2", "12_4", "4-5"]) await t("4 rakamlı ya da sadece rakam olan ad alınamaz: " + n, () => uye("nkx6", n), false);
  let nr = 0; for (const n of ["ali136", "1a2b4", "007bond", "ç123", "a.1.2", "ömer06", "Ali 12"]) await t("En fazla 3 rakamlı, harfli ad serbest: " + n, () => uye("nkr" + nr++, n), true);
  // 1 Ocak 2027 (Berk): şehir adı ve emoji alınamaz; eskiden alınmış ad durur
  for (const n of ["ankara", "Ankara", "ANKARA", "ankara06", "06ankara", "ankaralı", "İstanbul", "ISTANBUL", "istanbul_34", "an.ka.ra", "1zmir", "ank4ra", "izmirli", "bursa.kizi", "muğla", "mugla", "Çanakkale", "eskişehir", "urfali", "van", "vanlı", "van65", "v.a.n", "Ordu", "ordulu", "muş", "Kars", "aydın", "ağrı", "rizeli", "uşaklı", "bolu14", "deli_van"]) await t("Şehir adı alınamaz: " + n, () => uye("nkx7", n), false);
  for (const n of ["ayse😊", "😊😊😊", "ali❤️", "kedi🐱", "1️⃣ali", "ali:)", "ツali", "★ali"]) await t("Emojili ya da işaretli ad alınamaz: " + n, () => uye("nkx7", n), false);
  let ns = 0; for (const n of ["nirvana", "kervan", "gümüş", "duygu", "ordunun", "aydınlık", "yumuşak", "karşıda", "çağrı", "krize", "boluna", "denizlion", "tokatçı", "kiliseli", "sessizgece", "vanilya", "karsu", "deniz", "şiirtadı"]) await t("İçinde şehir adına benzeyen harfler geçen ad serbest: " + n, () => uye("nks" + ns++, n), true);
  await env.withSecurityRulesDisabled(async c => { const d = c.firestore(); for (const [u, n] of [["nksh1", "ankaralı"], ["nksh2", "ayse😊"]]) { await setDoc(doc(d, "users/" + u), { n, g: "Kadın", s: "balik", c: "#FF8A65", bio: "", createdAt: Timestamp.now(), lastSeen: Timestamp.now() }); await setDoc(doc(d, "nicks/" + n), { uid: u }); } });
  for (const u of ["nksh1", "nksh2"]) await t("Eskiden şehirli ya da emojili adı olan profilini düzenler: " + u, () => updateDoc(doc(ctx(u), "users/" + u), { bio: "selam" }), true);
  await t("Eskiden şehirli adı olan başka ada geçer", () => { const f = ctx("nksh1"), b = writeBatch(f); b.update(doc(f, "users/nksh1"), { n: "yepyeni", nA: null, nB: serverTimestamp() }); b.set(doc(f, "nicks/yepyeni"), { uid: "nksh1" }); b.delete(doc(f, "nicks/ankaralı")); return b.commit(); }, true);
  await t("Üye sonradan şehir adına geçemez", () => { const b = writeBatch(NK2); b.update(doc(NK2, "users/unk2"), { n: "izmirli", nA: null, nB: serverTimestamp() }); b.set(doc(NK2, "nicks/izmirli"), { uid: "unk2" }); return b.commit(); }, false);
  await t("Üye sonradan 4 rakamlı ada geçemez", () => { const b = writeBatch(NK2); b.update(doc(NK2, "users/unk2"), { n: "yeni2024", nA: null, nB: serverTimestamp() }); b.set(doc(NK2, "nicks/yeni2024"), { uid: "unk2" }); return b.commit(); }, false);
  await t("Üye sonradan 31'li ada geçemez", () => { const b = writeBatch(NK2); b.update(doc(NK2, "users/unk2"), { n: "yeni31", nA: null, nB: serverTimestamp() }); b.set(doc(NK2, "nicks/yeni31"), { uid: "unk2" }); return b.commit(); }, false);
  await env.withSecurityRulesDisabled(async c => { const d = c.firestore(); await setDoc(doc(d, "users/unk3"), { n: "eski31", g: "Erkek", s: "balik", c: "#FF8A65", bio: "", createdAt: Timestamp.now(), lastSeen: Timestamp.now() }); await setDoc(doc(d, "nicks/eski31"), { uid: "unk3" }); });
  await env.withSecurityRulesDisabled(async c => { const d = c.firestore(); await setDoc(doc(d, "users/unk4"), { n: "20042004", g: "Kadın", s: "balik", c: "#FF8A65", bio: "", createdAt: Timestamp.now(), lastSeen: Timestamp.now() }); await setDoc(doc(d, "nicks/20042004"), { uid: "unk4" }); });
  const NK3 = ctx("unk3"), NK4 = ctx("unk4");
  await t("Eskiden sadece rakam adı olan profilini düzenler", () => updateDoc(doc(NK4, "users/unk4"), { bio: "selam" }), true);
  await t("Eskiden sadece rakam adı olan başka ada geçer", () => { const b = writeBatch(NK4); b.update(doc(NK4, "users/unk4"), { n: "yeniadim", nA: null, nB: serverTimestamp() }); b.set(doc(NK4, "nicks/yeniadim"), { uid: "unk4" }); b.delete(doc(NK4, "nicks/20042004")); return b.commit(); }, true);
  await t("Eskiden 31'li adı olan profilini düzenler", () => updateDoc(doc(NK3, "users/unk3"), { bio: "selam" }), true);
  await t("Eskiden 31'li adı olan başka ada geçer", () => { const b = writeBatch(NK3); b.update(doc(NK3, "users/unk3"), { n: "temizad", nA: null, nB: serverTimestamp() }); b.set(doc(NK3, "nicks/temizad"), { uid: "unk3" }); b.delete(doc(NK3, "nicks/eski31")); return b.commit(); }, true);
  await t("Üye sonradan alınmış ada geçemez", () => updateDoc(doc(NK2, "users/unk2"), { n: "çiğdem", nA: null, nB: serverTimestamp() }), false);
  await t("Kullanmadığı adı ayıramaz", () => setDoc(doc(NK2, "nicks/bosad"), { uid: "unk2" }), false);
  // 31 Aralık 2026: i ile ı aynı sayılır; eski benzer adlar durur
  await env.withSecurityRulesDisabled(async c => { const d = c.firestore(); await setDoc(doc(d, "adIz/efedemir"), { s: { efedemir: "ub" }, u: ["ub"] }); await setDoc(doc(d, "nicks/efedemir"), { uid: "ub" }); await setDoc(doc(d, "adIz/ikizim"), { s: { ikizim: "unk5", "ikızim": "unk6" }, u: ["unk5", "unk6"] });
    for (const [u, n] of [["unk5", "ikizim"], ["unk6", "ikızim"]]) { await setDoc(doc(d, "users/" + u), { n, g: "Erkek", s: "balik", c: "#FF8A65", bio: "", createdAt: Timestamp.now(), lastSeen: Timestamp.now() }); await setDoc(doc(d, "nicks/" + n), { uid: u }); } });
  for (const n of ["efedemır", "EFEDEMIR", "Efedemır"]) await t("i/ı benzeri alınamaz (kayıt): " + n, () => uye("nkb0", n), false);
  await env.withSecurityRulesDisabled(async c => { await setDoc(doc(c.firestore(), "adIz/isikli"), { s: { "isıklı": "ub" }, u: ["ub"] }); });
  await t("ı'lı ad varken i'lisi de alınamaz", () => uye("nkb1", "isikli"), false);
  for (const [i, n] of ["efedemirr", "ışıltı", "çiğdemce", "kaya"].entries()) await t("Benzeri olmayan ad serbest: " + n, () => uye("nkc" + i, n), true);
  await t("Üye sonradan i/ı benzeri ada geçemez", () => { const b = writeBatch(NK2); b.update(doc(NK2, "users/unk2"), { n: "efedemır", nA: null, nB: serverTimestamp() }); b.set(doc(NK2, "nicks/efedemır"), { uid: "unk2" }); return b.commit(); }, false);
  for (const u of ["unk5", "unk6"]) await t("Eski benzer adın sahibi profilini düzenler: " + u, () => updateDoc(doc(ctx(u), "users/" + u), { bio: "selam" }), true);
  const N6 = ctx("unk6"); await t("Eski benzer adın sahibi başka ada geçer", () => { const b = writeBatch(N6); b.update(doc(N6, "users/unk6"), { n: "bambaska", nA: null, nB: serverTimestamp() }); b.set(doc(N6, "nicks/bambaska"), { uid: "unk6" }); b.delete(doc(N6, "nicks/ikızim")); return b.commit(); }, true);
  await t("Kişi kendi adının i/ı hâline geçer", () => { const f = ctx("unk5"), b = writeBatch(f); b.update(doc(f, "users/unk5"), { n: "ikızim", nA: null, nB: serverTimestamp() }); b.set(doc(f, "nicks/ikızim"), { uid: "unk5" }); b.delete(doc(f, "nicks/ikizim")); return b.commit(); }, true);
  await t("Benzer ad kaydını üye okur", () => getDoc(doc(NK2, "adIz/efedemir")), true);
  await t("Benzer ad kaydını üye yazamaz", () => setDoc(doc(NK2, "adIz/efedemir"), { u: ["unk2"] }), false);
  await t("Benzer ad listesini üye çekemez", () => getDocs(collection(NK2, "adIz")), false);
  await t("Alkış kesesi üyeye kapalı", () => getDoc(doc(NK2, "alkisKese/unk2")), false);
  await env.withSecurityRulesDisabled(async c => { const d = c.firestore(); await setDoc(doc(d, "sohbetArsiv/ua_ub_1"), { members: ["ua", "ub"] }); await setDoc(doc(d, "sohbetArsiv/ua_ub_1/m/m1"), { uid: "ua", t: "eski mesaj" }); });
  for (const [ad, u] of [["sohbetin üyesi", "ua"], ["başka üye", "uc"], ["moderatör", "umdr"], ["yönetici", "umod"]]) { await t("Silinen sohbetin kopyasını okuyamaz: " + ad, () => getDoc(doc(ctx(u), "sohbetArsiv/ua_ub_1")), false); await t("Kopyadaki mesajı okuyamaz: " + ad, () => getDoc(doc(ctx(u), "sohbetArsiv/ua_ub_1/m/m1")), false); }
  await t("Askıdaki anonim yazılar üyeye kapalı", () => getDoc(doc(NK2, "askidaAnon/p_x")), false);
}

// ---------- Kulis Hikâyeleri ----------
{
  const HU = "https://firebasestorage.googleapis.com/v0/b/kulis-1647d.firebasestorage.app/o/h%2F";
  const hk = (uid, ek = {}) => Object.assign({ tur: "foto", url: HU + uid + "%2Fa.jpg?alt=media", sure: 5, metin: "", by: uid, ts: serverTimestamp(), bitis: Timestamp.fromMillis(Date.now() + 24 * 3600e3) }, ek);
  const YON = ctx("umod"), UYE = ctx("ua"), MDR = ctx("umdr");
  await t("Yönetici hikâye ekler", () => setDoc(doc(YON, "hikayeler/h1"), hk("umod")), true);
  await t("Üye hikâye ekleyemez", () => setDoc(doc(UYE, "hikayeler/h2"), hk("ua")), false);
  await t("Moderatör hikâye ekleyemez", () => setDoc(doc(MDR, "hikayeler/h3"), hk("umdr")), false);
  await t("Yönetici başkasının klasöründeki dosyayla ekleyemez", () => setDoc(doc(YON, "hikayeler/h4"), hk("umod", { url: HU + "ua%2Fa.jpg" })), false);
  await t("Hikâye 25 saatten uzun olamaz", () => setDoc(doc(YON, "hikayeler/h5"), hk("umod", { bitis: Timestamp.fromMillis(Date.now() + 48 * 3600e3) })), false);
  await t("Fazla alan eklenemez", () => setDoc(doc(YON, "hikayeler/h6"), hk("umod", { x: 1 })), false);
  await t("Üye hikâyeyi okur", () => getDoc(doc(UYE, "hikayeler/h1")), true);
  await t("Giriş yapmamış okuyamaz", () => getDoc(doc(env.unauthenticatedContext().firestore(), "hikayeler/h1")), false);
  await t("Üye hikâyeyi değiştiremez", () => updateDoc(doc(UYE, "hikayeler/h1"), { metin: "x" }), false);
  await t("Yönetici de değiştiremez (sadece siler)", () => updateDoc(doc(YON, "hikayeler/h1"), { metin: "x" }), false);
  await t("Üye hikâyeyi silemez", () => deleteDoc(doc(UYE, "hikayeler/h1")), false);
  await t("Yönetici hikâyeyi siler", () => deleteDoc(doc(YON, "hikayeler/h1")), true);
  await t("Üye kendi görüldü kaydını yazar", () => setDoc(doc(UYE, "hikayeGor/nasil_profil/k/ua"), { ts: serverTimestamp(), n: "aa" }), true);
  await t("Görüldü kaydı ikinci kez yazılamaz", () => setDoc(doc(UYE, "hikayeGor/nasil_profil/k/ua"), { ts: serverTimestamp(), n: "aa" }), false);
  await t("Başkası adına görüldü yazılamaz", () => setDoc(doc(UYE, "hikayeGor/nasil_profil/k/ub"), { ts: serverTimestamp(), n: "bb" }), false);
  await t("Görüldü kaydına fazla alan eklenemez", () => setDoc(doc(MDR, "hikayeGor/nasil_bildirim/k/umdr"), { ts: serverTimestamp(), n: "x", gizli: 1 }), false);
  await t("Üye görenler listesini okuyamaz", () => getDocs(collection(UYE, "hikayeGor/nasil_profil/k")), false);
  await t("Moderatör görenler listesini okuyamaz", () => getDocs(collection(MDR, "hikayeGor/nasil_profil/k")), false);
  await t("Yönetici görenler listesini okur", () => getDocs(collection(YON, "hikayeGor/nasil_profil/k")), true);
}

// ---------- Tek görünümlük fotoğraf ----------
{
  await env.withSecurityRulesDisabled(async c => { const d = c.firestore();
    for (const id of ["tk1", "tk2"]) await setDoc(doc(d, "chats/ua_ub/messages/" + id), { uid: "ua", t: "", img: "https://x/y.jpg", tek: true, ts: Timestamp.now() });
    await setDoc(doc(d, "chats/ua_ub/messages/nrm"), { uid: "ua", t: "", img: "https://x/z.jpg", ts: Timestamp.now() }); });
  const GA = ctx("ua"), GB = ctx("ub"), GC = ctx("uc");
  await t("Gönderen kendi tek görünümlüğünü 'açıldı' yapamaz", () => updateDoc(doc(GA, "chats/ua_ub/messages/tk1"), { img: deleteField(), acildi: serverTimestamp() }), false);
  await t("Sohbet dışından biri açamaz", () => updateDoc(doc(GC, "chats/ua_ub/messages/tk1"), { img: deleteField(), acildi: serverTimestamp() }), false);
  await t("Alıcı açarken başka alan değiştiremez", () => updateDoc(doc(GB, "chats/ua_ub/messages/tk1"), { img: deleteField(), acildi: serverTimestamp(), t: "x" }), false);
  await t("Alıcı açarken fotoğrafı bırakamaz", () => updateDoc(doc(GB, "chats/ua_ub/messages/tk1"), { acildi: serverTimestamp() }), false);
  await t("Alıcı tek görünümlük fotoğrafı açar (bağlantı silinir)", () => updateDoc(doc(GB, "chats/ua_ub/messages/tk1"), { img: deleteField(), acildi: serverTimestamp() }), true);
  await t("Açılan tek görünümlük ikinci kez açılamaz", () => updateDoc(doc(GB, "chats/ua_ub/messages/tk1"), { acildi: serverTimestamp() }), false);
  await t("Normal fotoğrafa bu yolla dokunulamaz", () => updateDoc(doc(GB, "chats/ua_ub/messages/nrm"), { img: deleteField(), acildi: serverTimestamp() }), false);
}

// ---------- Geliştirme istekleri ----------
{
  const IY = ctx("umod"), IU = ctx("ua"), IM = ctx("umdr");
  const ist = (uid, ek = {}) => Object.assign({ t: "Profilde müzik olsun", by: uid, n: "x", ts: serverTimestamp(), d: "yeni" }, ek);
  await t("Yönetici geliştirme isteği yazar", () => setDoc(doc(IY, "gelistirmeIstek/i1"), ist("umod")), true);
  await t("Üye geliştirme isteği yazamaz", () => setDoc(doc(IU, "gelistirmeIstek/i2"), ist("ua")), false);
  await t("Moderatör geliştirme isteği yazamaz", () => setDoc(doc(IM, "gelistirmeIstek/i3"), ist("umdr")), false);
  await t("Başkası adına istek yazılamaz", () => setDoc(doc(IY, "gelistirmeIstek/i4"), ist("ua")), false);
  await t("İstek 'yapıldı' olarak açılamaz", () => setDoc(doc(IY, "gelistirmeIstek/i5"), ist("umod", { d: "yapildi" })), false);
  await t("Üye istekleri okuyamaz", () => getDocs(collection(IU, "gelistirmeIstek")), false);
  await t("Moderatör istekleri okuyamaz", () => getDocs(collection(IM, "gelistirmeIstek")), false);
  await t("Yönetici istekleri okur", () => getDocs(collection(IY, "gelistirmeIstek")), true);
  await t("Yönetici durumu değiştirir", () => updateDoc(doc(IY, "gelistirmeIstek/i1"), { d: "yapilacak", dBy: "umod", dTs: serverTimestamp() }), true);
  await t("Durum dışında alan değiştirilemez", () => updateDoc(doc(IY, "gelistirmeIstek/i1"), { t: "başka", d: "yapildi", dBy: "umod", dTs: serverTimestamp() }), false);
  await t("Geçersiz durum yazılamaz", () => updateDoc(doc(IY, "gelistirmeIstek/i1"), { d: "bilmem", dBy: "umod", dTs: serverTimestamp() }), false);
  await t("Üye durumu değiştiremez", () => updateDoc(doc(IU, "gelistirmeIstek/i1"), { d: "olmaz", dBy: "ua", dTs: serverTimestamp() }), false);
  await t("Yönetici kendi isteğini siler", () => deleteDoc(doc(IY, "gelistirmeIstek/i1")), true);
}

// ---------- Harcamalar ----------
{
  const HY = ctx("uadmin"), HU = ctx("ua"), HM = ctx("umdr"), HYON = ctx("umod");
  const hr = (uid, ek = {}) => Object.assign({ tarih: "2026-11-23", kalem: "Google Play hesabı", kat: "magaza", tl: 1062.5, dvz: "USD", orj: 25, tahmini: false, by: uid, ts: serverTimestamp() }, ek);
  await t("Sahip harcama ekler", () => setDoc(doc(HY, "harcamalar/h1"), hr("uadmin")), true);
  await t("Üye harcama ekleyemez", () => setDoc(doc(HU, "harcamalar/h2"), hr("ua")), false);
  await t("Moderatör harcama ekleyemez", () => setDoc(doc(HM, "harcamalar/h3"), hr("umdr")), false);
  await t("Üye harcamaları göremez", () => getDocs(collection(HU, "harcamalar")), false);
  await t("Moderatör harcamaları göremez", () => getDocs(collection(HM, "harcamalar")), false);
  await t("Yönetici (sahip değil) harcama ekler", () => setDoc(doc(HYON, "harcamalar/h7"), hr("umod")), true);
  await t("Yönetici (sahip değil) harcamaları görür", () => getDocs(collection(HYON, "harcamalar")), true);
  await t("Sahip harcamaları görür", () => getDocs(collection(HY, "harcamalar")), true);
  await t("Eksi tutar yazılamaz", () => setDoc(doc(HY, "harcamalar/h4"), hr("uadmin", { tl: -5 })), false);
  await t("Bilinmeyen tür yazılamaz", () => setDoc(doc(HY, "harcamalar/h5"), hr("uadmin", { kat: "bilmem" })), false);
  await t("Yanlış tarih yazılamaz", () => setDoc(doc(HY, "harcamalar/h6"), hr("uadmin", { tarih: "23.11.2026" })), false);
  await t("Sahip harcamayı düzeltir", () => setDoc(doc(HY, "harcamalar/h1"), hr("uadmin", { tl: 1100, tahmini: true, kat: "pazarlama" })), true);
  await t("Sahip harcamayı siler", () => deleteDoc(doc(HY, "harcamalar/h1")), true);
}


// ---- Hesabımı askıya al ----
{
  const AA = ctx("uaa"), AS = ctx("uas");
  await env.withSecurityRulesDisabled(async c => {
    const d = c.firestore();
    await setDoc(doc(d, "users/uaa"), { n: "testaa", g: "Erkek" });
    await setDoc(doc(d, "users/uas"), { n: "testas", g: "Kadın", askida: true });
    await setDoc(doc(d, "askida/uas"), { ts: 1 });
    await setDoc(doc(d, "chats/uaa_uas"), { members: ["uaa", "uas"], status: "open", reqBy: "uaa" });
  });
  await t("Askıdaki listesi giriş yapmış herkese açık", () => getDoc(doc(AA, "askida/uas")), true);
  await t("Kimse askıdaki listesine kendi yazamaz", () => setDoc(doc(AA, "askida/uaa"), { ts: 1 }), false);
  await t("Kimse kendini askıdan kendi çıkaramaz (askida/ silinemez)", () => deleteDoc(doc(AS, "askida/uas")), false);
  await t("Profilde askida alanı istemciden yazılamaz", () => updateDoc(doc(AA, "users/uaa"), { askida: true }), false);
  await t("Askıdaki kişiye mesaj atılamaz", () => addDoc(collection(AA, "chats/uaa_uas/messages"), { uid: "uaa", t: "selam", ts: serverTimestamp() }), false);
  await t("Askıdaki kişiye mesaj isteği açılamaz", () => setDoc(doc(C, "chats/uas_uc"), { members: ["uas", "uc"], reqBy: "uc", status: "wait", from: "x", last: "selam", lastBy: "uc", lastAt: 1 }), false);
}


// Silinen eşleşme: 30 gün yeniden eşleşme ve mesaj isteği yok (13 Aralık 2026)
{
  const EA = ctx("uesa"), EB = ctx("uesb"), EC = ctx("uesc");
  const esMatch = (d, from, to) => { const cid = [from, to].sort().join("_"); return setDoc(doc(d, "chats", cid), { members: [from, to].sort(), reqBy: from, status: "open", match: true, from: null, last: null, lastBy: from, lastAt: serverTimestamp() }); };
  await env.withSecurityRulesDisabled(async c => {
    const d = c.firestore();
    await setDoc(doc(d, "eslesBitis/uesa_uesb"), { members: ["uesa", "uesb"], by: "uesa", ts: 1, until: Timestamp.fromMillis(Date.now() + 30 * 864e5) });
    await setDoc(doc(d, "eslesBitis/uesa_uesc"), { members: ["uesa", "uesc"], by: "uesa", ts: 1, until: Timestamp.fromMillis(Date.now() - 864e5) });
    await setDoc(doc(d, "likes/uesb_uesa"), { from: "uesb", to: "uesa", pid: null, ts: 1 });
    await setDoc(doc(d, "likes/uesc_uesa"), { from: "uesc", to: "uesa", pid: null, ts: 1 });
  });
  await t("Biten eşleşme kaydını iki taraf da okuyabilir", () => getDoc(doc(EB, "eslesBitis/uesa_uesb")), true);
  await t("Biten eşleşme kaydını başkası okuyamaz", () => getDoc(doc(EC, "eslesBitis/uesa_uesb")), false);
  await t("Biten eşleşme kaydı istemciden yazılamaz", () => setDoc(doc(EA, "eslesBitis/uesa_uesb"), { members: ["uesa", "uesb"], until: Timestamp.fromMillis(0) }), false);
  await t("Biten eşleşme kaydı istemciden silinemez", () => deleteDoc(doc(EB, "eslesBitis/uesa_uesb")), false);
  await t("Kendine bekleme kaydı uyduramaz", () => setDoc(doc(EC, "eslesBitis/uesa_uesc"), { members: ["uesa", "uesc"], until: Timestamp.fromMillis(Date.now() + 864e5) }), false);
  await t("30 gün dolmadan eski eşleşmesini yeniden beğenemez", () => setDoc(doc(EA, "likes/uesa_uesb"), { from: "uesa", to: "uesb", pid: null, ts: serverTimestamp() }), false);
  await env.withSecurityRulesDisabled(c => setDoc(doc(c.firestore(), "likes/uesa_uesb"), { from: "uesa", to: "uesb", pid: null, ts: 1 }));
  await t("30 gün dolmadan iki taraf beğenmiş olsa bile eşleşme açılamaz", () => esMatch(EA, "uesa", "uesb"), false);
  await t("30 gün dolmadan karşı taraf da eşleşme açamaz", () => esMatch(EB, "uesb", "uesa"), false);
  await t("30 gün dolmadan mesaj isteği atılamaz", () => sohbetAc(EB, "uesb", "uesa"), false);
  await t("30 gün dolmadan öbür taraf da mesaj isteği atamaz", () => sohbetAc(EA, "uesa", "uesb"), false);
  await t("30 gün dolunca yeniden beğenebilir", () => setDoc(doc(EA, "likes/uesa_uesc"), { from: "uesa", to: "uesc", pid: null, ts: serverTimestamp() }), true);
  await t("30 gün dolunca karşılıklı beğeniyle yeniden eşleşir", () => esMatch(EA, "uesa", "uesc"), true);
  // Reddedilen mesaj isteği (24 Aralık 2026): kim = reddedilen; sadece o istek atamaz
  { const RA = ctx("ureda"), RB = ctx("uredb");
    const yaz = until => env.withSecurityRulesDisabled(c => setDoc(doc(c.firestore(), "eslesBitis/ureda_uredb"), { members: ["ureda", "uredb"], by: "ureda", kim: "uredb", ts: 1, until: Timestamp.fromMillis(until) }));
    await yaz(Date.now() + 30 * 864e5);
    await t("Reddedilen kişi 30 gün dolmadan yeniden istek atamaz", () => sohbetAc(RB, "uredb", "ureda"), false);
    await t("Reddedilen kişi yine de beğenebilir", () => setDoc(doc(RB, "likes/uredb_ureda"), { from: "uredb", to: "ureda", pid: null, ts: serverTimestamp() }), true);
    await t("Reddeden kişi kendisi istek atabilir", () => sohbetAc(RA, "ureda", "uredb"), true);
    await env.withSecurityRulesDisabled(c => deleteDoc(doc(c.firestore(), "chats/ureda_uredb")));
    await yaz(Date.now() - 1000);
    await t("Red süresi dolunca yeniden istek atabilir", () => sohbetAc(RB, "uredb", "ureda"), true); }
  await t("Bekleme kaydı olmayan biriyle normal mesaj isteği açılır", () => sohbetAc(EC, "uesc", "uesb"), true);
}


// ---- Niyetim ve yaş aralığı ----
{
  const YA = ctx("uya"), YB = ctx("uyb"), YC = ctx("uyc");
  const yil = new Date().getFullYear();
  await env.withSecurityRulesDisabled(async c => {
    const d = c.firestore();
    await setDoc(doc(d, "users/uya"), { n: "testya", g: "Kadın" });
    await setDoc(doc(d, "users/uyb"), { n: "testyb", g: "Erkek" });
    await setDoc(doc(d, "users/uyc"), { n: "testyc", g: "Erkek" });
    await setDoc(doc(d, "users/uya/settings/main"), { yasMin: 24, yasMax: 45 });
    await setDoc(doc(d, "users/uyb/private/info"), { ad: "a", b: { d: 1, m: 1, y: yil - 30 } });
    await setDoc(doc(d, "users/uyc/private/info"), { ad: "a", b: { d: 1, m: 1, y: yil - 20 } });
  });
  await t("Niyet: iki geçerli değer yazılır", () => updateDoc(doc(YB, "users/uyb"), { niyet: ["sirdas", "muhabbet"] }), true);
  await t("Niyet: üç değer reddedilir", () => updateDoc(doc(YB, "users/uyb"), { niyet: ["sirdas", "muhabbet", "kulak"] }), false);
  await t("Niyet: bilinmeyen değer reddedilir", () => updateDoc(doc(YB, "users/uyb"), { niyet: ["sevgili"] }), false);
  // Yaşadığı şehir (31 Aralık 2026): asıl kayıt uyeSehir, gizliyse başka üye hiçbir yerden okuyamaz
  await t("Şehir: üye gizli şehrini yazar", () => setDoc(doc(YB, "uyeSehir/uyb"), { il: "Eskişehir", gor: false, ts: serverTimestamp() }), true);
  await t("Şehir: üye kendi kaydını okur", () => getDoc(doc(YB, "uyeSehir/uyb")), true);
  await t("Şehir: başka üye okuyamaz", () => getDoc(doc(A, "uyeSehir/uyb")), false);
  await t("Şehir: başka üye listeleyemez", () => getDocs(collection(A, "uyeSehir")), false);
  await t("Şehir: moderatör okuyamaz", () => getDoc(doc(ctx("umdr"), "uyeSehir/uyb")), false);
  await t("Şehir: yönetici listeyi okur", () => getDocs(collection(MOD, "uyeSehir")), true);
  await t("Şehir: başkasınınki yazılamaz", () => setDoc(doc(A, "uyeSehir/uyb"), { il: "Ankara", gor: true, ts: serverTimestamp() }), false);
  await t("Şehir: fazladan alan reddedilir", () => setDoc(doc(YB, "uyeSehir/uyb"), { il: "Ankara", gor: true, x: 1, ts: serverTimestamp() }), false);
  await t("Şehir: bağlantı ya da numara yazılamaz", () => setDoc(doc(YB, "uyeSehir/uyb"), { il: "0555 111", gor: true, ts: serverTimestamp() }), false);
  await t("Şehir: profilde gösterilir", () => updateDoc(doc(YB, "users/uyb"), { sehir: "Yurt dışı" }), true);
  await t("Şehir: profilden kaldırılır", () => updateDoc(doc(YB, "users/uyb"), { sehir: "" }), true);
  await t("Şehir: profile html yazılamaz", () => updateDoc(doc(YB, "users/uyb"), { sehir: "<b>x</b>" }), false);
  await t("Şehir: üye kaydını siler", () => deleteDoc(doc(YB, "uyeSehir/uyb")), true);
  await t("Yaş aralığı kaydedilir", () => setDoc(doc(YB, "users/uyb/settings/main"), { yasMin: 20, yasMax: 60 }), true);
  await t("Yaş aralığı 18 altı reddedilir", () => setDoc(doc(YB, "users/uyb/settings/main"), { yasMin: 16 }), false);
  await t("Ters yaş aralığı reddedilir", () => setDoc(doc(YB, "users/uyb/settings/main"), { yasMin: 40, yasMax: 30 }), false);
  const istek = (d, from) => setDoc(doc(d, "chats/" + (from < "uya" ? from + "_uya" : "uya_" + from)), { members: [from, "uya"], reqBy: from, status: "wait", from: "x", last: "selam", lastBy: from, lastAt: 1 });
  await t("Aralık içindeki (30) kişi mesaj isteği atabilir", () => { const b = writeBatch(YB); b.set(doc(YB, "chats/uya_uyb"), { members: ["uyb", "uya"], reqBy: "uyb", status: "wait", from: "x", last: "selam", lastBy: "uyb", lastAt: 1 }); b.set(doc(YB, "users/uyb/meta/rl"), { chAt: serverTimestamp() }, { merge: true }); return b.commit(); }, true);
  await t("Aralık dışındaki (20) kişi mesaj isteği atamaz", () => { const b = writeBatch(YC); b.set(doc(YC, "chats/uya_uyc"), { members: ["uyc", "uya"], reqBy: "uyc", status: "wait", from: "x", last: "selam", lastBy: "uyc", lastAt: 1 }); b.set(doc(YC, "users/uyc/meta/rl"), { chAt: serverTimestamp() }, { merge: true }); return b.commit(); }, false);
}


// ---- Geleceğe mektup ----
{
  const MK = ctx("umk"), MX = ctx("umx");
  await env.withSecurityRulesDisabled(async c => {
    const d = c.firestore();
    await setDoc(doc(d, "users/umk"), { n: "testmk", g: "Erkek" });
    await setDoc(doc(d, "users/umk/mektup/eskiMektup0001"), { ac: Timestamp.fromMillis(Date.now() - 864e5), ts: 1, renk: "nar", simge: "K", sor: true });
    await setDoc(doc(d, "users/umk/mektupIc/eskiMektup0001"), { t: "geçmişten selam" });
    await setDoc(doc(d, "users/umk/mektup/yeniMektup0001"), { ac: Timestamp.fromMillis(Date.now() + 30 * 864e5), ts: 1, renk: "nar", simge: "K", sor: false });
    await setDoc(doc(d, "users/umk/mektupIc/yeniMektup0001"), { t: "henüz açılmamalı" });
  });
  const yaz = (db, ac, ekstra = {}) => { const b = writeBatch(db), id = "mektupTest" + Math.random().toString(36).slice(2, 10);
    b.set(doc(db, "users/umk/mektup/" + id), { ac: Timestamp.fromMillis(ac), ts: serverTimestamp(), renk: "nar", simge: "K", sor: true, ...ekstra });
    b.set(doc(db, "users/umk/mektupIc/" + id), { t: "bir yıl sonra okuyacağım mektup" });
    b.set(doc(db, "mektupSaati/umk_" + id), { uid: "umk", ac: Timestamp.fromMillis(ac) }); return b.commit(); };
  await t("Mektup: 3 ay sonrasına mühürlenir", () => yaz(MK, Date.now() + 90 * 864e5), true);
  await t("Mektup: geçmiş tarihe mühürlenemez", () => yaz(MK, Date.now() - 864e5), false);
  await t("Mektup: bilinmeyen mühür rengi reddedilir", () => yaz(MK, Date.now() + 90 * 864e5, { renk: "pembe" }), false);
  await t("Mektup: başkası adına yazılamaz", () => yaz(MX, Date.now() + 90 * 864e5), false);
  await t("Mektup: açılmamış mektubun metni okunamaz", () => getDoc(doc(MK, "users/umk/mektupIc/yeniMektup0001")), false);
  await t("Mektup: açılış zamanı gelenin metni okunur", () => getDoc(doc(MK, "users/umk/mektupIc/eskiMektup0001")), true);
  await t("Mektup: mühür bilgileri (geri sayım) okunur", () => getDocs(collection(MK, "users/umk/mektup")), true);
  await t("Mektup: başkası mühürleri göremez", () => getDocs(collection(MX, "users/umk/mektup")), false);
  await t("Mektup: açılan mektuba cevap yazılır", () => updateDoc(doc(MK, "users/umk/mektup/eskiMektup0001"), { cevap: "evet", okundu: true }), true);
  await t("Mektup: açılmamış mektubun tarihi değiştirilemez", () => updateDoc(doc(MK, "users/umk/mektup/yeniMektup0001"), { ac: Timestamp.fromMillis(Date.now()) }), false);
}

// ---- Sohbet oyunları ve oyun kartı mesajı ----
{
  await env.withSecurityRulesDisabled(async c => {
    const d = c.firestore();
    for (const u of ["oyA", "oyB", "oyC"]) await setDoc(doc(d, "users", u), { n: "oyuncu" + u, g: "Kadın" });
    await setDoc(doc(d, "chats/oyA_oyB"), { members: ["oyA", "oyB"], status: "open", reqBy: "oyA", n: 0 });
    await setDoc(doc(d, "chats/oyA_oyC"), { members: ["oyA", "oyC"], status: "wait", reqBy: "oyA", n: 0 });
  });
  const OA = ctx("oyA"), OB = ctx("oyB"), OC = ctx("oyC");
  const G = (d, id) => doc(d, "chats/oyA_oyB/oyunlar/" + id);
  const yeni = (ek = {}) => ({ k: "xox", by: "oyA", to: "oyB", du: "davet", sira: "oyA", st: "{\"b\":\"_________\"}", kaz: "", v: 0, ts: serverTimestamp(), at: serverTimestamp(), ...ek });
  const gun = (d, id, ek) => updateDoc(G(d, id), { at: serverTimestamp(), ...ek });
  await t("Oyun: açık sohbette davet oluşturulur", () => setDoc(G(OA, "g1"), yeni()), true);
  await t("Oyun: başkası adına davet oluşturulamaz", () => setDoc(G(OA, "g2"), yeni({ by: "oyB", to: "oyA" })), false);
  await t("Oyun: sohbette olmayan kişiye davet olmaz", () => setDoc(G(OA, "g3"), yeni({ to: "oyC" })), false);
  await t("Oyun: sohbet dışındaki kişi oyun açamaz", () => setDoc(G(OC, "g4"), yeni({ by: "oyC" })), false);
  await t("Oyun: bilinmeyen oyun türü reddedilir", () => setDoc(G(OA, "g5"), yeni({ k: "poker" })), false);
  await t("Oyun: fazladan alan reddedilir", () => setDoc(G(OA, "g6"), yeni({ hack: 1 })), false);
  await t("Oyun: aktif başlatılamaz (önce davet)", () => setDoc(G(OA, "g7"), yeni({ du: "aktif" })), false);
  await t("Oyun: bekleyen istekte oyun açılamaz", () => setDoc(doc(OA, "chats/oyA_oyC/oyunlar/g8"), yeni({ to: "oyC" })), false);
  await t("Oyun: sohbet dışındaki kişi oyunu okuyamaz", () => getDoc(G(OC, "g1")), false);
  await t("Oyun: taraflar oyunu okur", () => getDoc(G(OB, "g1")), true);
  await t("Oyun: daveti eden kendi davetini kabul edemez", () => gun(OA, "g1", { du: "aktif", v: 1 }), false);
  await t("Oyun: davet edilen kabul eder", () => gun(OB, "g1", { du: "aktif", v: 1 }), true);
  await t("Oyun: sırası olmayan hamle yapamaz", () => gun(OB, "g1", { st: "{\"b\":\"_X_______\"}", sira: "oyA", v: 2 }), false);
  await t("Oyun: sırası olan hamle yapar", () => gun(OA, "g1", { st: "{\"b\":\"X________\"}", sira: "oyB", v: 2 }), true);
  await t("Oyun: hamle sonrası sıra karşıya geçer, aynı kişi ikinci hamleyi yapamaz", () => gun(OA, "g1", { st: "{\"b\":\"XX_______\"}", sira: "oyB", v: 3 }), false);
  await t("Oyun: oyunun türü değiştirilemez", () => gun(OB, "g1", { k: "dort", v: 3 }), false);
  await t("Oyun: davet eden değiştirilemez", () => gun(OB, "g1", { by: "oyB", v: 3 }), false);
  await t("Oyun: 8000 karakterden uzun durum reddedilir", () => gun(OB, "g1", { st: "x".repeat(8001), sira: "oyA", v: 3 }), false);
  await t("Oyun: hamle ve bitiş yazılır", () => gun(OB, "g1", { st: "{\"b\":\"XO_______\"}", sira: "", du: "bitti", kaz: "oyB", v: 3 }), true);
  await t("Oyun: bitmiş oyun değiştirilemez", () => gun(OA, "g1", { st: "{}", v: 4 }), false);
  await t("Oyun: bitmiş oyun yeniden açılamaz", () => gun(OA, "g1", { du: "aktif", v: 4 }), false);
  await t("Oyun: oyun silinemez", () => deleteDoc(G(OA, "g1")), false);
  await t("Oyun: ikinci davet oluşturulur", () => setDoc(G(OB, "g9"), yeni({ by: "oyB", to: "oyA", sira: "" })), true);
  await t("Oyun: davet edilen reddeder", () => gun(OA, "g9", { du: "red", v: 1 }), true);
  await t("Oyun: reddedilen davet kabul edilemez", () => gun(OA, "g9", { du: "aktif", v: 2 }), false);
  await t("Oyun: üçüncü davet oluşturulur", () => setDoc(G(OA, "g10"), yeni({ k: "bumu", sira: "" })), true);
  await t("Oyun: davet edilen iptal edemez (reddeder)", () => gun(OB, "g10", { du: "iptal", v: 1 }), false);
  await t("Oyun: davet eden davetini geri çeker", () => gun(OA, "g10", { du: "iptal", v: 1 }), true);
  await t("Oyun: aynı anda oynanan oyunda iki taraf da yazar", async () => {
    await setDoc(G(OA, "g11"), yeni({ k: "bumu", sira: "" }));
    await gun(OB, "g11", { du: "aktif", v: 1 });
    await gun(OA, "g11", { st: "{\"c\":{\"oyA\":\"a\"}}", v: 2 });
    await gun(OB, "g11", { st: "{\"c\":{\"oyA\":\"a\",\"oyB\":\"b\"}}", v: 3 });
  }, true);
  await t("Oyun: süren oyundan iki taraf da çıkabilir", () => gun(OB, "g11", { du: "iptal", v: 4 }), true);
  await env.withSecurityRulesDisabled(async c => setDoc(doc(c.firestore(), "config/moderation"), { re: "kufurkelime" }));
  await t("Oyun: yasaklı kelime oyun durumuna yazılamaz", async () => {
    await setDoc(G(OA, "g12"), yeni({ k: "yalan", sira: "" }));
    await gun(OB, "g12", { du: "aktif", v: 1 });
    await gun(OA, "g12", { st: "{\"y\":\"kufurkelime\"}", v: 2 });
  }, false);
  // 24 Aralık 2026: gizlenmiş küfür kalıbı (src/js/14-icerik-filtresi.js) kurallarda da çalışır; "amk" serbest, normal kelimeler takılmaz
  { const kaynak = (await import("node:fs")).readFileSync(new URL("../../src/js/14-icerik-filtresi.js", import.meta.url), "utf8").split("async function saveBanned")[0];
    const { bannedRegex, DEFAULT_BANNED } = new Function("REMOTE", "localStorage", kaynak + ";return {bannedRegex,DEFAULT_BANNED}")(false, { getItem: () => null });
    await env.withSecurityRulesDisabled(async c => { const d = c.firestore(); await setDoc(doc(d, "config/moderation"), { re: bannedRegex(DEFAULT_BANNED), words: DEFAULT_BANNED });
      await setDoc(doc(d, "users/kfkfkf"), { n: "kelimeci", g: "Kadın", s: "koc", c: "#FF8A65", av: null, banner: null, bio: "", createdAt: Timestamp.now(), lastSeen: Timestamp.now() }); });
    const KF = ctx("kfkfkf"), yaz = t => updateDoc(doc(KF, "users/kfkfkf"), { bio: t });
    for (const m of ["of amk ya", "amına koyayım böyle işin", "SIKIŞIK trafikte sıkıldım", "o..... neyse boşver", "klasik işler, osmanlı, yarın", "k**** gibi"]) await t("Kelime serbest: " + m, () => yaz(m), true);
    for (const m of ["orospu", "OROSPU çocuğu", "oro*pluk", "o.r.o.s.p.u", "0r0spu", "or**pu", "orosspu"]) await t("Kelime yasak: " + m, () => yaz(m), false); }
  // 24 Aralık 2026 kazası: canlıdaki kural motoru 4096 karakterden uzun kalıbı reddeder, emülatör etmez. Uzunluğu burada biz ararız.
  { const kaynak = (await import("node:fs")).readFileSync(new URL("../../src/js/14-icerik-filtresi.js", import.meta.url), "utf8").split("async function saveBanned")[0];
    const { sunucuKalip, DEFAULT_BANNED } = new Function("REMOTE", "localStorage", kaynak + ";return {sunucuKalip,DEFAULT_BANNED}")(false, { getItem: () => null });
    for (const w of [DEFAULT_BANNED, [...DEFAULT_BANNED, "uzunkelimebir", "uzunkelimeiki", "uzunkelimeuc", "uzunkelimedort", "uzunkelimebes"]]) if (("(?s).*" + sunucuKalip(w) + ".*").length > 4096 || !new RegExp(sunucuKalip(w), "s").test("orospu")) throw new Error("küfür kalıbı canlı kuralların sınırını aşıyor");
    const uzunluk = (n, ok) => t("Yönetici " + n + " karakterlik kalıp " + (ok ? "kaydeder" : "kaydedemez"), () => setDoc(doc(ctx("uadmin"), "config/moderation"), { re: "a".repeat(n), words: [], updatedAt: 1 }), ok);
    await uzunluk(4001, false); await uzunluk(4000, true); }
  await env.withSecurityRulesDisabled(async c => setDoc(doc(c.firestore(), "config/moderation"), { re: "" }));
  // oyun kartı mesajı
  await wait(1200);
  await t("Oyun kartı: davet mesajı gönderilir", () => msgAs(OA, "oyA", "oyA_oyB", { t: "🎮 XOX oynamaya çağırdı", oy: { id: "g1", k: "xox", tip: "davet" } }), true);
  await wait(1200);
  await t("Oyun kartı: sonuç mesajı gönderilir", () => msgAs(OB, "oyB", "oyA_oyB", { t: "🎮 XOX bitti", oy: { id: "g1", k: "xox", tip: "sonuc" } }), true);
  await wait(1200);
  await t("Oyun kartı: bilinmeyen tür reddedilir", () => msgAs(OA, "oyA", "oyA_oyB", { t: "x", oy: { id: "g1", k: "poker", tip: "davet" } }), false);
  await t("Oyun kartı: fazladan alan reddedilir", () => msgAs(OA, "oyA", "oyA_oyB", { t: "x", oy: { id: "g1", k: "xox", tip: "davet", hack: 1 } }), false);
  await t("Oyun kartı: fotoğrafla birlikte olamaz", () => msgAs(OA, "oyA", "oyA_oyB", { t: "x", img: stu("m", "oyA"), oy: { id: "g1", k: "xox", tip: "davet" } }), false);
  await t("Oyun kartı: boş metinle gönderilemez", () => msgAs(OA, "oyA", "oyA_oyB", { t: "", oy: { id: "g1", k: "xox", tip: "davet" } }), false);
  // sohbet serisi: sadece sunucu yazar
  await t("Seri: kullanıcı sohbet serisini değiştiremez", () => updateDoc(doc(OA, "chats/oyA_oyB"), { seri: { n: 99, gun: "2026-12-15" } }), false);
  await t("Seri: kullanıcı kurtarma hakkını kendisi yazamaz", () => setDoc(doc(OA, "users/oyA/meta/seriKurtar"), { ay: "2000-01" }), false);
}


// ---- Cihazlar arası senkron kaydı ve alkış okuma (22 Aralık 2026) ----
{
  const S = (d, u, k = "ana") => doc(d, "users", u, "senkron", k), arr = n => Array.from({ length: n }, (_, i) => "p:" + i);
  await env.withSecurityRulesDisabled(async c => { await setDoc(doc(c.firestore(), "posts/pr1/alkis/ub"), { n: 2 }) });
  await t("Senkron: kişi kendi kaydını yazar", () => setDoc(S(A, "ua"), { zil: 5, gizli: ["p:x"], hk: ["h1"], ts: serverTimestamp() }), true);
  await t("Senkron: kişi kendi kaydını okur", () => getDoc(S(A, "ua")), true);
  await t("Senkron: parça parça güncellenir", () => setDoc(S(A, "ua"), { zil: 9, ts: serverTimestamp() }, { merge: true }), true);
  await t("Senkron: başkası okuyamaz", () => getDoc(S(B, "ua")), false);
  await t("Senkron: başkası yazamaz", () => setDoc(S(B, "ua"), { zil: 5, ts: serverTimestamp() }), false);
  await t("Senkron: fazladan alan reddedilir", () => setDoc(S(A, "ua"), { hack: 1, ts: serverTimestamp() }), false);
  await t("Senkron: çok uzun liste reddedilir", () => setDoc(S(A, "ua"), { gizli: arr(501), ts: serverTimestamp() }), false);
  await t("Senkron: başka belge adı reddedilir", () => setDoc(S(A, "ua", "baska"), { zil: 5, ts: serverTimestamp() }), false);
  await t("Alkış: kişi kendi alkış kaydını okur", () => getDoc(doc(B, "posts/pr1/alkis/ub")), true);
  await t("Alkış: başkasının kaydını okuyamaz", () => getDoc(doc(A, "posts/pr1/alkis/ub")), false);
  await t("Alkış: kişi kendisi yazamaz", () => setDoc(doc(B, "posts/pr1/alkis/ub"), { n: 5 }), false);
}

// İtirafını silip yayında itirafı kalmayan üye (27 Aralık 2026): itirafDurum/{uid} varsa eşleşemez, istek atamaz ve alamaz, mesaj yazamaz
{
  const S = ctx("ukil"), N = ctx("unor"), Y = 864e5, u = ["ukil", "unor", "udig"];
  await env.withSecurityRulesDisabled(async c => { const d = c.firestore();
    for (const x of u) { await setDoc(doc(d, "users", x), { n: x, g: "Erkek" }); await setDoc(doc(d, `users/${x}/private/info`), { b: { d: 1, m: 1, y: 1996 } }); await setDoc(doc(d, `users/${x}/settings/main`), { yasMin: 20, yasMax: 40 });
      await setDoc(doc(d, "bans", x), { until: Timestamp.fromMillis(Date.now() - Y) }); }
    await setDoc(doc(d, "itirafDurum/ukil"), { ts: 1 }); await setDoc(doc(d, "itirafDurum/_liste"), { l: { ukil: true } });
    await setDoc(doc(d, "chats/ukil_uw"), { members: ["ukil", "uw"], status: "open", reqBy: "uw", n: 0 });
    await setDoc(doc(d, "chats/ukil_uz"), { members: ["ukil", "uz"], status: "wait", reqBy: "uz", n: 1 });
    for (const k of ["udig_unor", "ukil_unor", "udig_ukil"]) await setDoc(doc(d, "eslesBitis", k), { members: k.split("_"), until: Timestamp.fromMillis(Date.now() - Y) }); });
  const istek = (d, ben, o) => { const b = writeBatch(d), m = [ben, o].sort(); b.set(doc(d, "chats", m.join("_")), { members: m, reqBy: ben, status: "wait", match: false, from: null, last: "selam", lastBy: ben, lastAt: serverTimestamp() }); b.set(rl(d, ben), { chAt: serverTimestamp() }, { merge: true }); return b.commit(); };
  const mesaj = (d, ben, cid) => { const b = writeBatch(d); b.set(doc(collection(d, "chats", cid, "messages")), { uid: ben, t: "selam", ts: serverTimestamp() }); b.update(doc(d, "chats", cid), { last: "selam", lastBy: ben, lastAt: serverTimestamp(), n: increment(1) }); b.set(rl(d, ben), { msgAt: serverTimestamp() }, { merge: true }); return b.commit(); };
  const begen = (d, ben, o) => setDoc(doc(d, "likes", ben + "_" + o), { from: ben, to: o, pid: null, ts: serverTimestamp() });
  await t("İtirafsız kilidi: kilitli üye mesaj isteği atamaz", () => istek(S, "ukil", "udig"), false);
  await t("İtirafsız kilidi: kilitli üyeye istek atılamaz", () => istek(N, "unor", "ukil"), false);
  await t("İtirafsız kilidi: kilitli olmayanlar arasında istek gider (yaş, eski ban ve bekleme kayıtları varken de)", () => istek(N, "unor", "udig"), true);
  await t("İtirafsız kilidi: kilitli üye beğenemez", () => begen(S, "ukil", "udig"), false);
  await t("İtirafsız kilidi: kilitli üye beğenilemez", () => begen(N, "unor", "ukil"), false);
  await t("İtirafsız kilidi: kilitli olmayan beğenebilir", () => begen(N, "unor", "udig"), true);
  await t("İtirafsız kilidi: kilitli üye eski sohbetine yazamaz", () => mesaj(S, "ukil", "ukil_uw"), false);
  await t("İtirafsız kilidi: karşı taraf eski sohbete yazabilir", () => mesaj(ctx("uw"), "uw", "ukil_uw"), true);
  await t("İtirafsız kilidi: kilitli üye isteği kabul edemez", () => updateDoc(doc(S, "chats/ukil_uz"), { status: "open" }), false);
  await t("İtirafsız kilidi: kilitli üye arama başlatamaz", () => callAs(S, "ukil", "uw"), false);
  await t("İtirafsız kilidi: kişi kendi durumunu okur", () => getDoc(doc(S, "itirafDurum/ukil")), true);
  await t("İtirafsız kilidi: başkası okuyamaz", () => getDoc(doc(N, "itirafDurum/ukil")), false);
  await t("İtirafsız kilidi: listeyi kimse okuyamaz", () => getDoc(doc(S, "itirafDurum/_liste")), false);
  await t("İtirafsız kilidi: kişi kilidini kendisi kaldıramaz", () => setDoc(doc(S, "itirafDurum/ukil"), {}), false);
  // hiç yazmamış üye (_liste.y, 31 Aralık 2026): kendisi yazamaz, ama ona istek ve beğeni gelir
  await env.withSecurityRulesDisabled(async c => { const d = c.firestore(); await setDoc(doc(d, "itirafDurum/_liste"), { l: {}, y: { ukil: true } }); await setDoc(doc(d, "itirafDurum/ukil"), { ts: 1, hic: true });
    for (const k of ["udig_unor", "ukil_unor", "udig_ukil"]) await deleteDoc(doc(d, "chats", k)); await deleteDoc(doc(d, "likes/unor_udig")); for (const x of ["unor", "uw"]) await deleteDoc(doc(d, `users/${x}/meta/rl`)); }); // hız sınırı sayaçları
  await t("Hiç yazmamış: mesaj isteği atamaz", () => istek(S, "ukil", "udig"), false);
  await t("Hiç yazmamış: eski sohbetine yazamaz", () => mesaj(S, "ukil", "ukil_uw"), false);
  await t("Hiç yazmamış: isteği kabul edemez", () => updateDoc(doc(S, "chats/ukil_uz"), { status: "open" }), false);
  await t("Hiç yazmamış: beğenemez", () => begen(S, "ukil", "udig"), false);
  await t("Hiç yazmamış: arama başlatamaz", () => callAs(S, "ukil", "uw"), false);
  await t("Hiç yazmamış: ona istek atılabilir", () => istek(N, "unor", "ukil"), true);
  await t("Hiç yazmamış: beğenilebilir", () => begen(N, "unor", "ukil"), true);
  await t("Hiç yazmamış: karşı taraf ona yazabilir", () => mesaj(ctx("uw"), "uw", "ukil_uw"), true);
  await env.withSecurityRulesDisabled(async c => { await setDoc(doc(c.firestore(), "itirafDurum/_liste"), { l: {}, y: { baskasi: true } }); });
  await t("İtirafsız kilidi kalkınca: eski sohbetine yazabilir", () => mesaj(S, "ukil", "ukil_uw"), true);
  await t("İtirafsız kilidi kalkınca: isteği kabul edebilir", () => updateDoc(doc(S, "chats/ukil_uz"), { status: "open" }), true);
  await t("İtirafsız kilidi kalkınca: istek atabilir", () => istek(S, "ukil", "udig"), true);
}

// Belge okuma sınırı (27 Aralık 2026): kurallar sınıra dayanınca istek ara sıra, rastgele reddediliyordu. En çok belge okuyan hâller 12'şer kez denenir, biri bile düşmemeli.
{
  const Y = 864e5; let no = 0; await env.withSecurityRulesDisabled(async c => { const x = c.firestore(); await setDoc(doc(x, "itirafDurum/_liste"), { l: { baskasi: true } }); });
  const dene = async (ad, kur, yap, haller) => { for (const [hal, ban, bit] of [["olağan", 0, 0], ["süresi dolmuş ban", 1, 0], ["süresi dolmuş bekleme", 0, 1], ["ikisi de", 1, 1]].filter(h => !haller || haller.includes(h[0]))) { let red = 0; for (let i = 0; i < 12; i++) { const ters = i % 2, a = (ters ? "zb" : "za") + no, b = (ters ? "za" : "zb") + no; no++; const m = [a, b].sort(), cid = m.join("_"), d = ctx(a);
      await env.withSecurityRulesDisabled(async c => { const x = c.firestore();
        for (const u of [a, b]) { await setDoc(doc(x, "users", u), { n: u }); await setDoc(doc(x, `users/${u}/private/info`), { b: { d: 1, m: 1, y: 1996 } }); await setDoc(doc(x, `users/${u}/settings/main`), { yasMin: 20, yasMax: 40 }); if (ban) await setDoc(doc(x, "bans", u), { until: Timestamp.fromMillis(Date.now() - Y) }); }
        if (bit) await setDoc(doc(x, "eslesBitis", cid), { members: m, until: Timestamp.fromMillis(Date.now() - Y) }); if (kur) await kur(x, a, b, m, cid); });
      try { await yap(d, a, b, m, cid); } catch (e) { red++; } }
    if (red) { fail++; console.log(`HATA Okuma sınırı: ${ad}, ${hal} -> 12 denemenin ${red} tanesi reddedildi`); } else console.log(`OK   Okuma sınırı: ${ad}, ${hal}`); } };
  const satis = async (x, a, b) => { await setDoc(doc(x, "itirafDurum/_liste"), { snr: true }, { merge: true }); await setDoc(doc(x, `users/${a}/meta/rl`), { sohbetK: b, begeniK: b }); };
  const acik = x => setDoc(doc(x, "itirafDurum/_liste"), { snr: false }, { merge: true });
  for (const [hl, kur] of [["satış açık, izinli", satis], ["açılış dönemi", acik]]) {
  await dene("mesaj isteği, " + hl, kur, (d, a, b, m, cid) => { const w = writeBatch(d); w.set(doc(d, "chats", cid), { members: m, reqBy: a, status: "wait", match: false, from: null, last: "selam", lastBy: a, lastAt: serverTimestamp() }); w.set(rl(d, a), { chAt: serverTimestamp() }, { merge: true }); return w.commit(); });
  await dene("beğeni, " + hl, kur, (d, a, b) => setDoc(doc(d, "likes", a + "_" + b), { from: a, to: b, pid: null, ts: serverTimestamp() }));
  }
  await dene("eşleşme sohbeti", async (x, a, b) => { await setDoc(doc(x, "likes", a + "_" + b), { from: a, to: b, ts: 1 }); await setDoc(doc(x, "likes", b + "_" + a), { from: b, to: a, ts: 1 }); }, (d, a, b, m, cid) => setDoc(doc(d, "chats", cid), { members: m, reqBy: a, status: "open", match: true, from: null, last: null, lastBy: a, lastAt: serverTimestamp() }));
  await dene("kayıt, i'li ad", null, (d, a) => { const n = "ışıl" + a.replace(/\d+/, x => [...x].map(y => "abcdefghjk"[y]).join("")), u = "y" + a, f = ctx(u), z = writeBatch(f); z.set(doc(f, "users", u), { n, c: "#FF8A65", s: "koc", g: "Erkek", age: "25-29", bio: "", av: null, banner: null, guest: false, createdAt: serverTimestamp(), lastSeen: serverTimestamp() }); z.set(doc(f, "users", u, "private/info"), { ad: "x" }); z.set(doc(f, "users", u, "private/dogum"), { saat: null, il: "Ankara", yak: false, bilmiyor: true, ts: serverTimestamp() }); z.set(doc(f, "users", u, "private/onay_2026-12-24"), { surum: "2026-12-24", ts: serverTimestamp(), yol: "kayit" }); z.set(doc(f, "nicks", n), { uid: u }); return z.commit(); }, ["olağan"]);
  const mesaj = (d, a, b, m, cid) => { const w = writeBatch(d); w.set(doc(collection(d, "chats", cid, "messages")), { uid: a, t: "selam", ts: serverTimestamp() }); w.update(doc(d, "chats", cid), { last: "selam", lastBy: a, lastAt: serverTimestamp(), n: increment(1) }); w.set(rl(d, a), { msgAt: serverTimestamp() }, { merge: true }); return w.commit(); };
  const acilis = v => async (x, a, b, m, cid) => { await setDoc(doc(x, "config/genel"), { acilis: v }, { merge: true }); await setDoc(doc(x, `users/${a}/private/premium`), { active: true, until: Date.now() + Y, tier: "tam" }); await setDoc(doc(x, "chats", cid), { members: m, status: "open", reqBy: b, n: 31, ...(v ? {} : { pu: Date.now() + Y, pm: { [a]: Date.now() + Y } }) }); };
  await dene("mesaj, açılış dönemi", acilis(true), mesaj);
  const nb = (ty, tx) => (d, a, b) => { const w = writeBatch(d); w.set(doc(collection(d, "users", b, "notifs")), { from: a, type: ty, text: tx, go: null, read: false, ts: serverTimestamp() }); w.set(rl(d, a), { ntAt: serverTimestamp() }, { merge: true }); return w.commit(); };
  await dene("bildirim, mesaj isteği", async (x, a, b, m, cid) => setDoc(doc(x, "chats", cid), { members: m, reqBy: a, status: "wait" }), nb("req", "sana mesaj isteği gönderdi: “selam”"));
  await dene("bildirim, yorum", null, nb("cm", "itirafına yorum yaptı: “selam”"));
  await dene("mesaj, Premium üye", acilis(false), mesaj); // Premium artık sohbet belgesinden okunuyor, süresi dolmuş banla da takılmaz
  const foto = (d, a, b, m, cid) => { const w = writeBatch(d); w.set(doc(collection(d, "chats", cid, "messages")), { uid: a, t: "", img: `https://firebasestorage.googleapis.com/v0/b/kulis-1647d.firebasestorage.app/o/m%2F${a}%2Fa.jpg?alt=media&token=0000-1111`, ts: serverTimestamp() }); w.update(doc(d, "chats", cid), { last: "📷", lastBy: a, lastAt: serverTimestamp(), n: increment(1) }); w.set(rl(d, a), { msgAt: serverTimestamp() }, { merge: true }); return w.commit(); };
  await dene("fotoğraf, Premium üye", acilis(false), foto);
}

await env.cleanup();
console.log(fail ? `\n${fail} senaryo TUTMADI, yükleme durduruldu.` : "\nTüm senaryolar tamam.");
process.exit(fail ? 1 : 0);
