// Bir kerelik bakım (23 Aralık 2026). Kimsenin adını, numarasını yazdırmaz, sadece sayı. Tekrar çalıştırılabilir.
//  1) users/{uid}/private/sahne.kese.kisi silinir  2) askıdaki hesapların işaretli anonim yazıları askidaAnon'a taşınır
//  3) yöneticilerin giriş jetonuna yon damgası konur  4) takma adı ayrılmamış eski üyelerin adı ayrılır (çakışma varsa dokunulmaz)
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore(), FV = admin.firestore.FieldValue;
const us = (await db.collection("users").get()).docs;
let sil = 0, kalan = 0;
for (const u of us) { const r = db.doc(`users/${u.id}/private/sahne`), d = await r.get(); if (d.exists && d.data().kese && d.data().kese.kisi !== undefined) { await r.update({ "kese.kisi": FV.delete() }); sil++; } }
for (const u of us) { const d = await db.doc(`users/${u.id}/private/sahne`).get(); if (d.exists && d.data().kese && d.data().kese.kisi !== undefined) kalan++; }
console.log("BAKIM üye:", us.length, "| temizlenen alkış kaydı:", sil, "| kalan:", kalan);

let tas = 0; const ask = (await db.collection("askida").get()).docs;
for (const a of ask) {
  const l = (await db.collection(`users/${a.id}/anon`).get()).docs.map(d => ["p_" + d.id, `posts/${d.id}`]);
  (await db.collection(`users/${a.id}/anonCm`).get()).docs.forEach(d => { if (d.get("pid")) l.push(["c_" + d.id, `posts/${d.get("pid")}/comments/${d.id}`]); });
  for (const [id, yol] of l) tas += await db.runTransaction(async tx => { const r = db.doc(yol), d = await tx.get(r); if (!d.exists) return 0; const veri = d.data(); delete veri.askida;
    tx.set(db.doc(`askidaAnon/${id}`), { uid: a.id, yol, veri, ts: FV.serverTimestamp() }); tx.delete(r); return 1; });
}
const isaretli = (await db.collection("posts").where("askida", "==", true).get()).docs.filter(d => d.get("anon") || !d.get("t")).length;
console.log("BAKIM askıda hesap:", ask.length, "| saklanan anonim yazı:", tas, "| işaretli kalan:", isaretli);

const L = async d => ((await db.doc("config/" + d).get()).data() || {}).uids || [];
let dam = 0; const yon = [...new Set([...await L("admins"), ...await L("mods")])];
for (const u of yon) { try { const c = (await admin.auth().getUser(u)).customClaims || {}; if (!c.yon) await admin.auth().setCustomUserClaims(u, { ...c, yon: true }); dam++; } catch (e) { console.log("BAKIM damga konamadı:", e.code); } }
console.log("BAKIM yönetici damgası:", dam, "/", yon.length);

let var_ = 0, ekle = 0, cak = 0;
for (const u of us) { const n = u.get("n"); if (typeof n !== "string" || !n || n.includes("/")) continue; const r = db.doc("nicks/" + n.toLocaleLowerCase("tr")), d = await r.get(); if (!d.exists) { await r.set({ uid: u.id }); ekle++; } else if (d.get("uid") === u.id) var_++; else cak++; }
console.log("BAKIM takma ad ayrılmış:", var_, "| yeni ayrılan:", ekle, "| aynı adı kullanan ikinci kişi:", cak);
const benzer = us.filter(u => /kul[iı]s|moderat|y[öo]netici|y[öo]netim|destek ekib|^admin$/.test(String(u.get("n") || "").toLocaleLowerCase("tr"))).length;
console.log("BAKIM ekip adına benzeyen takma ad:", benzer);
let dg = 0, sf = 0, sayfa; do { const r = await admin.auth().listUsers(1000, sayfa); r.users.forEach(u => { if (!u.emailVerified && u.email) { dg++; if (u.providerData.some(p => p.providerId === "password")) sf++; } }); sayfa = r.pageToken; } while (sayfa);
console.log("BAKIM maili doğrulanmamış hesap:", dg, "| bunlardan şifreli:", sf);
