// Google Play'in uygulamayı deneyen robot hesapları ve 27-28 Aralık kayıtlarının dağılımı. Sadece sayı yazar.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore(), G = 864e5;
let hepsi = [], t; do { const x = await admin.auth().listUsers(1000, t); hepsi.push(...x.users); t = x.pageToken; } while (t);
const ekle = (o, k) => { o[k] = (o[k] || 0) + 1; }, tr = s => new Date(Date.parse(s) + 3 * 3600e3).toISOString();
const robot = e => /@cloudtestlabaccounts\.com$/.test(e) ? "testlab" : /^[a-z]+\.\d{4,6}@gmail\.com$/.test(e) ? "ad.rakam" : /^[a-z]+\.[a-z]+\.\d{3,6}@gmail\.com$/.test(e) ? "ad.ad.rakam" : "";
const R = {}, H = {}, D = {};
for (const u of hepsi) {
  const e = (u.email || "").toLowerCase(), r = robot(e), z = tr(u.metadata.creationTime), g = z.slice(0, 10), yeni = Date.now() - Date.parse(u.metadata.creationTime) < 6 * G;
  if (!r && !yeni) continue;
  const [p, it] = await Promise.all([db.doc(`users/${u.uid}`).get(), db.collection("posts").where("uid", "==", u.uid).count().get()]);
  const sure = Date.parse(u.metadata.lastRefreshTime || u.metadata.lastSignInTime) - Date.parse(u.metadata.creationTime);
  if (r) { const k = `${r} ${g}`, o = (R[k] ||= {}); ekle(o, "hesap"); ekle(o, p.exists ? "profil" : "yarim"); if (it.data().count) ekle(o, "itiraf"); if (sure < 36e5) ekle(o, "1saatte_kayboldu"); ekle(o, "saat" + z.slice(11, 13)); }
  if (yeni) {
    const o = (D[g] ||= {}); ekle(o, "hesap"); ekle(o, p.exists ? "profil" : "yarim"); if (it.data().count) ekle(o, "itiraf"); if (sure < 36e5) ekle(o, "1saatte_kayboldu"); if (p.exists) ekle(o, "cins_" + (p.get("g") || p.get("c") || p.get("gender") || "?"));
    if (/[çğıöşü]/i.test(u.displayName || "") ) ekle(o, "adinda_turkce_harf");
    ekle((H[g] ||= {}), z.slice(11, 13));
  }
}
for (const k of Object.keys(R).sort()) console.log("ROBOT", k, JSON.stringify(R[k]));
for (const g of Object.keys(D).sort()) console.log("GUN", g, JSON.stringify(D[g]), "| saat:", Object.entries(H[g]).sort().map(x => x.join("=")).join(" "));
