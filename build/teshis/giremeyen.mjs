// Son 6 günde kaydı yarım kalanlar: kaçına hatırlatma gitti, kaçı döndü, kaçı boşta (sadece sayı; hiçbir şey göndermez, yazmaz)
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore(), gun = ms => ms ? new Date(ms + 108e5).toISOString().slice(5, 10) : "?", sinir = Date.now() - 6 * 864e5;
const hs = await db.collection("hatirlatma").get(), ht = {}; let ornek = null;
hs.docs.forEach(d => { const x = d.data(); ornek = ornek || Object.keys(x).join(); const t = x.ts && x.ts.toMillis ? x.ts.toMillis() : +x.ts || 0; if (t > sinir) { const k = gun(t) + " " + (x.tur || "?"); ht[k] = (ht[k] || 0) + 1; } });
console.log("GIR hatirlatma toplam", hs.size, "alanlar", ornek, JSON.stringify(ht));
const crypto = await import("node:crypto"), ids = new Set(hs.docs.map(d => d.id));
const izler = s => [crypto.createHash("sha256").update("hatirlat:" + s).digest("hex").slice(0, 40)];
const A = {}; let s;
do { const r = await admin.auth().listUsers(1000, s); s = r.pageToken;
  for (const u of r.users) { const c = Date.parse(u.metadata.creationTime); if (!(c > sinir)) continue; if ((await db.doc(`users/${u.uid}`).get()).exists) continue;
    const e = (u.email || "").toLowerCase(), p = (u.providerData[0] || {}).providerId || "kod", k = `${gun(c)} ${p} ${!e ? "mailsiz" : /privaterelay/.test(e) ? "gizli-mail" : "mailli"} ${[u.uid, ...izler(e)].some(x => ids.has(x)) ? "hatirlatma-gitti" : "GITMEDI"} ${Date.now() - c < 36e5 ? "1saatten-yeni" : ""}`; A[k] = (A[k] || 0) + 1; }
} while (s);
console.log("GIR A hesabı var, profili yok:", JSON.stringify(A, null, 0));
const B = {}; for (const d of (await db.collection("epostaKod").get()).docs) { const v = d.data(), t = v.ts && v.ts.toMillis ? v.ts.toMillis() : 0; if (!v.email || t < sinir) continue; const e = v.email.toLowerCase();
  const au = await admin.auth().getUserByEmail(e).catch(() => null); if (au) continue; const sag = (e.split("@")[1] || "");
  const k = `${gun(t)} ${/^(gmail|hotmail|outlook|live|icloud|yahoo|yandex)\./.test(sag) ? "bilinen" : "diger"} ${[d.id, ...izler(e)].some(x => ids.has(x)) ? "hatirlatma-gitti" : "GITMEDI"} ${Date.now() - t < 36e5 ? "1saatten-yeni" : ""}`; B[k] = (B[k] || 0) + 1; }
console.log("GIR B kod istedi, hiç girmedi:", JSON.stringify(B));
let don = 0, donmedi = 0; const son = new Set(hs.docs.filter(d => { const t = d.get("ts"); return t && t.toMillis && t.toMillis() > sinir; }).map(d => d.id)); s = undefined;
do { const r = await admin.auth().listUsers(1000, s); s = r.pageToken; for (const u of r.users) { const e = (u.email || "").toLowerCase(); if (!son.has(izler(e)[0])) continue; (await db.doc(`users/${u.uid}`).get()).exists ? don++ : donmedi++; } } while (s);
console.log("GIR C son 6 günde hatırlatma alan", son.size, "sonradan üye olan", don);
