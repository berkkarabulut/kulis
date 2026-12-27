// Anlık durum (çevrimiçi / yazıyor) kuralları testi: Realtime Database emülatöründe çalışır; tutmazsa yükleme durur.
import { initializeTestEnvironment, assertSucceeds, assertFails } from "@firebase/rules-unit-testing";
import { readFileSync } from "node:fs";
import { ref, set, get, remove, serverTimestamp, query, orderByChild, equalTo, limitToLast } from "firebase/database";

const env = await initializeTestEnvironment({ projectId: "demo-kulis", database: { rules: readFileSync("firebase/database.rules.json", "utf8") } });
const db = (uid, ver = true) => env.authenticatedContext(uid, { email_verified: ver }).database();
const A = db("ua"), B = db("ub"), C = db("uc"), X = db("ux", false), Z = env.unauthenticatedContext().database();
let fail = 0;
async function t(name, fn, ok) {
  try { await (ok ? assertSucceeds(fn()) : assertFails(fn())); console.log("OK   " + name); }
  catch (e) { fail++; console.log("HATA " + name + " -> " + (e && e.message)); }
}
// çevrimiçi durumu
await t("Kendi durumunu yazar", () => set(ref(A, "durum/ua"), { on: true, ts: serverTimestamp() }), true);
await t("Başkasının durumunu yazamaz", () => set(ref(B, "durum/ua"), { on: false, ts: serverTimestamp() }), false);
await t("Doğrulanmamış hesap yazamaz", () => set(ref(X, "durum/ux"), { on: true, ts: serverTimestamp() }), false);
await t("Fazladan alan reddedilir", () => set(ref(A, "durum/ua"), { on: true, ts: serverTimestamp(), ip: "1.2.3.4" }), false);
await t("on doğru/yanlış olmalı", () => set(ref(A, "durum/ua"), { on: "evet", ts: serverTimestamp() }), false);
await t("Gelecek tarihli zaman reddedilir", () => set(ref(A, "durum/ua"), { on: true, ts: Date.now() + 864e5 }), false);
await t("Üye başkasının durumunu okur", () => get(ref(B, "durum/ua")), true);
await t("Giriş yapmamış kimse durumu okuyamaz", () => get(ref(Z, "durum/ua")), false);
await t("Bütün durum listesi okunamaz", () => get(ref(B, "durum")), false);
await t("Durumunu gizlemek için siler", () => remove(ref(A, "durum/ua")), true);
// yazıyor
await t("Kendi sohbetinde yazıyor işareti koyar", () => set(ref(A, "yaz/ua_ub/ua"), serverTimestamp()), true);
await t("Ses kaydediyor işareti (eksi zaman) konur", () => set(ref(A, "yaz/ua_ub/ua"), -Date.now()), true);
await t("Karşı taraf yazıyor bilgisini okur", () => get(ref(B, "yaz/ua_ub")), true);
await t("Sohbet dışından okunamaz", () => get(ref(C, "yaz/ua_ub")), false);
await t("Başkası adına yazıyor konamaz", () => set(ref(B, "yaz/ua_ub/ua"), serverTimestamp()), false);
await t("Dahil olmadığı sohbete yazıyor konamaz", () => set(ref(C, "yaz/ua_ub/uc"), serverTimestamp()), false);
// baktığı sohbet (sadece sunucu okur)
await t("Baktığı sohbeti yazar", () => set(ref(A, "bakiyor/ua/oturum1"), { c: "ua_ub", ts: serverTimestamp() }), true);
await t("Başkası adına baktığı sohbet yazılamaz", () => set(ref(B, "bakiyor/ua/oturum2"), { c: "ua_ub", ts: serverTimestamp() }), false);
await t("Doğrulanmamış hesap baktığı sohbeti yazamaz", () => set(ref(X, "bakiyor/ux/o1"), { c: "x", ts: serverTimestamp() }), false);
await t("Baktığı sohbet: fazladan alan reddedilir", () => set(ref(A, "bakiyor/ua/oturum1"), { c: "ua_ub", ts: serverTimestamp(), x: 1 }), false);
await t("Baktığı sohbet: gelecek tarih reddedilir", () => set(ref(A, "bakiyor/ua/oturum1"), { c: "ua_ub", ts: Date.now() + 864e5 }), false);
await t("Kimse başkasının baktığı sohbeti okuyamaz", () => get(ref(B, "bakiyor/ua")), false);
await t("Kendi kaydını da okuyamaz (sadece sunucu)", () => get(ref(A, "bakiyor/ua")), false);
await t("Sohbetten çıkınca kaydı siler", () => remove(ref(A, "bakiyor/ua/oturum1")), true);
await t("Yazıyor işareti kaldırılır", () => remove(ref(A, "yaz/ua_ub/ua")), true);
// denetim merkezi: hangi ekranda + canlı akış (sadece yönetici okur; fmYetki listesini sunucu yazar)
await env.withSecurityRulesDisabled(async c => { await set(ref(c.database(), "fmYetki/uy"), true); await set(ref(c.database(), "denetim/akis/x1"), { t: "itiraf", k: "itiraf", u: "ua", ts: 1 }); });
const Y = db("uy"), Y2 = db("uy", false);
await t("Bulunduğu ekranı yazar", () => set(ref(A, "nerede/ua/o1"), { e: "akis", ts: serverTimestamp() }), true);
await t("Başkası adına ekran yazılamaz", () => set(ref(B, "nerede/ua/o2"), { e: "akis", ts: serverTimestamp() }), false);
await t("Bilinmeyen ekran adı reddedilir", () => set(ref(A, "nerede/ua/o1"), { e: "x<b>", ts: serverTimestamp() }), false);
await t("Ekran kaydına fazladan alan konamaz", () => set(ref(A, "nerede/ua/o1"), { e: "akis", ts: serverTimestamp(), c: "ub" }), false);
await t("Doğrulanmamış hesap ekran yazamaz", () => set(ref(X, "nerede/ux/o1"), { e: "akis", ts: serverTimestamp() }), false);
await t("Üye kimin nerede olduğunu okuyamaz", () => get(ref(B, "nerede")), false);
await t("Üye başka birinin ekranını okuyamaz", () => get(ref(B, "nerede/ua")), false);
await t("Yönetici kimin nerede olduğunu okur", () => get(ref(Y, "nerede")), true);
await t("Yönetici canlı akışı okur", () => get(ref(Y, "denetim/akis")), true);
await t("Doğrulanmamış yönetici canlı akışı okuyamaz", () => get(ref(Y2, "denetim/akis")), false);
await t("Yönetici canlı akışı türe göre süzer", () => get(query(ref(Y, "denetim/akis"), orderByChild("t"), equalTo("itiraf"), limitToLast(5))), true);
await t("Üye canlı akışı süzerek de okuyamaz", () => get(query(ref(A, "denetim/akis"), orderByChild("t"), equalTo("itiraf"), limitToLast(5))), false);
await t("Üye canlı akışı okuyamaz", () => get(ref(A, "denetim/akis")), false);
await t("Üye canlı akıştaki kendi satırını da okuyamaz", () => get(ref(A, "denetim/akis/x1")), false);
await t("Giriş yapmamış kimse canlı akışı okuyamaz", () => get(ref(Z, "denetim/akis")), false);
await t("Üye canlı akışa yazamaz", () => set(ref(A, "denetim/akis/x2"), { t: "a", k: "b", ts: 1 }), false);
await t("Yönetici canlı akışa yazamaz, silemez", () => remove(ref(Y, "denetim/akis/x1")), false);
await t("Üye kendini yönetici listesine yazamaz", () => set(ref(A, "fmYetki/ua"), true), false);
await t("Ekrandan çıkınca kaydı siler", () => remove(ref(A, "nerede/ua/o1")), true);
// son görülmesini kapatan üyenin saati: üyeler okuyamaz, sadece yönetici okur (27 Aralık 2026)
await t("Gizli son görülme: kendi saatini yazar", () => set(ref(A, "gizliSon/ua"), serverTimestamp()), true);
await t("Gizli son görülme: başkası adına yazılamaz", () => set(ref(B, "gizliSon/ua"), serverTimestamp()), false);
await t("Gizli son görülme: doğrulanmamış hesap yazamaz", () => set(ref(X, "gizliSon/ux"), serverTimestamp()), false);
await t("Gizli son görülme: gelecek tarih reddedilir", () => set(ref(A, "gizliSon/ua"), Date.now() + 864e5), false);
await t("Gizli son görülme: ekran adı gibi başka bilgi yazılamaz", () => set(ref(A, "gizliSon/ua"), { e: "akis", ts: 1 }), false);
await t("Gizli son görülme: başka üye okuyamaz", () => get(ref(B, "gizliSon/ua")), false);
await t("Gizli son görülme: üye bütün listeyi okuyamaz", () => get(ref(A, "gizliSon")), false);
await t("Gizli son görülme: girişsiz okunamaz", () => get(ref(Z, "gizliSon")), false);
await t("Gizli son görülme: yönetici okur", () => get(ref(Y, "gizliSon")), true);
await t("Gizli son görülme: ayarı açınca kendi kaydını siler", () => remove(ref(A, "gizliSon/ua")), true);
await t("Kök okunamaz", () => get(ref(A, "/")), false);

await env.cleanup();
console.log(fail ? `\n${fail} durum senaryosu TUTMADI, yükleme durduruldu.` : "\nTüm durum senaryoları tamam.");
process.exit(fail ? 1 : 0);
