// Son 14 günde açılan hesaplar bot mu: giriş yolu, e-posta alanı sınıfı, davranış, ortak cihaz. Sadece sayı yazar; adres, ad, numara yazmaz.
import admin from "firebase-admin";
import { promises as dns } from "node:dns";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore(), G = 864e5, bas = Date.now() - 14 * G;
const BUYUK = /@(gmail\.com|googlemail\.com|hotmail\.com|hotmail\.com\.tr|outlook\.com|outlook\.com\.tr|live\.com|msn\.com|icloud\.com|me\.com|yahoo\.com|yandex\.com|privaterelay\.appleid\.com)$/;
const gun = ms => new Date(ms + 3 * 3600e3).toISOString().slice(0, 10);
const r = await fetch("https://raw.githubusercontent.com/disposable-email-domains/disposable-email-domains/main/disposable_email_blocklist.conf");
const gec = new Set(r.ok ? (await r.text()).split("\n").map(x => x.trim()).filter(Boolean) : []);
console.log("geçici mail listesi:", gec.size, "alan");
const gecici = d => { const p = d.split("."); for (let i = 0; i < p.length - 1; i++) if (gec.has(p.slice(i).join("."))) return true; return false; };
let hepsi = [], t; do { const x = await admin.auth().listUsers(1000, t); hepsi.push(...x.users); t = x.pageToken; } while (t);
const ekle = (o, k, n = 1) => { o[k] = (o[k] || 0) + n; };
const tumGec = hepsi.filter(u => u.email && gecici(u.email.split("@")[1].toLowerCase()));
console.log("bütün hesaplar:", hepsi.length, "| geçici mail:", tumGec.length);
const yeni = hepsi.filter(u => Date.parse(u.metadata.creationTime) >= bas);
const cih = {}; for (const d of (await db.collection("cihazKim").get()).docs) for (const h of Object.keys(d.get("l") || {})) (cih[h] ||= new Set()).add(d.id);
const cok = Object.values(cih).map(s => s.size).filter(n => n > 1); console.log("birden çok hesabın girdiği cihaz:", cok.length, "| hesap sayıları:", cok.sort((a, b) => b - a).slice(0, 15).join(","));
const gt = {}, alan = {}, mxs = {}, S = {};
for (const u of yeni) {
  const e = (u.email || "").toLowerCase(), d = e.split("@")[1] || "", l = e.split("@")[0], yol = (u.providerData[0] || {}).providerId || "kod";
  const sinif = !d ? "mailsiz" : gecici(d) ? "GECICI" : d === "privaterelay.appleid.com" ? "apple-gizli" : BUYUK.test(e) ? "buyuk" : "diger";
  const g = gun(Date.parse(u.metadata.creationTime)); (gt[g] ||= {}); ekle(gt[g], "toplam"); ekle(gt[g], yol); ekle(gt[g], sinif);
  if (sinif === "GECICI" || sinif === "diger") ekle(alan, d);
  if (sinif === "diger" && !(d in mxs)) mxs[d] = await dns.resolveMx(d).then(m => m.map(x => x.exchange.split(".").slice(-2).join("."))[0] || "yok").catch(() => "yok");
  const [p, it, sh] = await Promise.all([db.doc(`users/${u.uid}`).get(), db.collection("posts").where("uid", "==", u.uid).count().get(), db.collection("chats").where("members", "array-contains", u.uid).count().get()]);
  const k = `${yol}/${sinif}`, o = (S[k] ||= {});
  ekle(o, "hesap"); if (p.exists) ekle(o, "profil"); else ekle(o, "yarim"); if (it.data().count) ekle(o, "itiraf"); if (sh.data().count) ekle(o, "sohbet");
  if (p.exists && !it.data().count && !sh.data().count && Date.parse(u.metadata.lastRefreshTime || u.metadata.lastSignInTime) - Date.parse(u.metadata.creationTime) < 36e5) ekle(o, "girip_kaybolan");
  if (u.disabled) ekle(o, "kapali");
  if (/^[a-z]{8,}\d{4,}$|\d{6,}/.test(l)) ekle(o, "uzun_rakamli_ad"); if ((l.match(/\./g) || []).length >= 3 || l.includes("+")) ekle(o, "nokta_arti_hilesi");
}
for (const g of Object.keys(gt).sort()) console.log("GUN", g, JSON.stringify(gt[g]));
for (const k in S) console.log("SINIF", k, JSON.stringify(S[k]));
// alan adı sadece geçici listedeyse ya da en az 2 hesapta geçiyorsa yazılır (tek kişinin özel alanı yazılmaz)
for (const [d, n] of Object.entries(alan).sort((a, b) => b[1] - a[1])) console.log("ALAN", gecici(d) || n > 1 ? d : "(tek, ." + d.split(".").pop() + ")", n, gecici(d) ? "GECICI" : "mx=" + mxs[d]);
const kod = await db.collection("epostaKod").where("ts", ">=", admin.firestore.Timestamp.fromMillis(bas)).get(), ko = {}, ka = {};
for (const x of kod.docs) { const e = String(x.get("email")), d = e.split("@")[1] || ""; const s = gecici(d) ? "GECICI" : BUYUK.test(e) ? "buyuk" : "diger"; ekle(ko, s); if (s === "GECICI") ekle(ka, d); }
console.log("KOD ISTEYIP GIRMEYEN", JSON.stringify(ko), JSON.stringify(ka));
for (let i = 0; i < 7; i++) { const g = gun(Date.now() - i * G), x = await db.doc(`istatistik/appcheck_${g}`).get(); const f = (x.exists && x.get("eksikFn")) || {}; console.log("APPCHECK", g, "ok", x.get("ok") || 0, "eksik", x.get("eksik") || 0, "kodGonder", f.epostaKoduGonder || 0, "kodGir", f.epostaKoduGir || 0, "kayitKontrol", f.kayitKontrol || 0); }
