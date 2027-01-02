// Salt okunur, SADECE SAYI: kapanış hediyesi alanların mail durumu
import admin from "firebase-admin"; import crypto from "node:crypto";
admin.initializeApp({ projectId: "kulis-1647d" }); const db = admin.firestore(), R = {}, say = k => R[k] = (R[k] || 0) + 1;
for (const d of (await db.collection("premiumHediye").get()).docs.filter(d => d.id.startsWith("gorev_"))) { const u = d.get("uid"); say("hediye_" + d.get("by"));
  const [b, m, s, n] = await Promise.all([db.doc("premiumBanka/" + u).get(), db.doc("mailDurum/" + u).get(), db.doc(`users/${u}/settings/main`).get(), db.doc(`users/${u}/notifs/kurucu_odul`).get()]);
  if (!n.exists) say("bildirimYok"); if (!(b.get("gun") >= 30)) say("gunEksik"); if (b.get("gun") > 30) say("30danFazla");
  if (s.get("mail") === false || s.get("mailHaber") === false) { say("mailKapali"); continue }
  const a = await admin.auth().getUser(u).catch(() => null), e = a && a.email ? crypto.createHash("sha256").update("posta:" + a.email.trim().toLowerCase()).digest("hex").slice(0, 40) : "x", g = (await db.doc("mailGecersiz/" + e).get()).data(), olu = g && (g.sert === true || (g.y || 0) >= 3);
  say(olu ? "adresOlu" : m.get("kurucuOdul") ? "mailIsaretli" : "mailGeriAlindi"); if (!olu && !m.get("kurucuOdul")) say("uzanti_" + String(a && a.email).split("@")[1]) }
console.log("ODULMAIL " + JSON.stringify(R)); process.exit(0);
