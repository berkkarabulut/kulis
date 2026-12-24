// Salt okunur: canlı kural motorunda (Firebase Rules test API) küfür kalıbı çalışıyor mu, yazmalar ne zaman durdu. Kelime, ad ve metin yazdırmaz.
import fs from "node:fs"; import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" }); const db = admin.firestore();
const d = (await db.doc("config/moderation").get()).data(), low = w => w.toLocaleLowerCase("tr");
const ks = [...new Set(d.words.map(w => low(w).trim()).filter(Boolean))].map(k => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
const eski = "(^|[^a-zçğıöşü0-9])(" + ks.join("|") + ")";
console.log("güncelleme", d.updatedAt.toDate().toISOString(), "kelime", d.words.length, "canlı kalıp", d.re.length, "eski tarz kalıp", eski.length);
const { access_token } = await admin.credential.applicationDefault().getAccessToken();
const source = { files: [{ name: "f.rules", content: `rules_version='2'; service cloud.firestore { match /databases/{db}/documents { match /x/{i} { allow create: if !request.resource.data.t.lower().matches('(?s).*' + request.resource.data.re + '.*'); } } }` }] };
async function dene(ad, re, t, exp) {
  const y = await fetch("https://firebaserules.googleapis.com/v1/projects/kulis-1647d:test", { method: "POST", headers: { Authorization: "Bearer " + access_token, "Content-Type": "application/json" },
    body: JSON.stringify({ source, testSuite: { testCases: [{ expectation: exp, request: { path: "/databases/(default)/documents/x/a", method: "create", auth: null, time: new Date().toISOString(), resource: { data: { t, re } } } }] } }) });
  const j = await y.json(); const r = (j.testResults || [])[0];
  console.log("MOTOR", ad, "| beklenen", exp, "|", y.status, r ? r.state : JSON.stringify(j).slice(0, 300), r && r.debugMessages ? JSON.stringify(r.debugMessages).split(re).join("<kalıp>").slice(0, 160).replace(/\(\^.*/s, "<kalıp>") : "");
}
const T = "bugün kendimi çok yalnız hissediyorum", K = "sen orospu musun";
await dene("canlı kalıp, temiz yazı", d.re, T, "ALLOW"); await dene("canlı kalıp, küfür", d.re, K, "DENY");
await dene("eski kalıp, temiz yazı", eski, T, "ALLOW"); await dene("eski kalıp, küfür", eski, K, "DENY");
// sitenin sunucuya göndereceği kalıp: varsayılan liste (sınıra yakın uzun kalıp) ve canlı liste
const { sunucuKalip, DEFAULT_BANNED } = new Function("REMOTE", "localStorage", fs.readFileSync("src/js/14-icerik-filtresi.js", "utf8").split("async function saveBanned")[0] + ";return {sunucuKalip,DEFAULT_BANNED}")(false, { getItem: () => null });
for (const [ad, w] of [["varsayılan liste", DEFAULT_BANNED], ["canlı liste", d.words]]) { const r = sunucuKalip(w);
  await dene(`site kalıbı ${ad} ${r.length}, temiz yazı`, r, T, "ALLOW"); await dene(`site kalıbı ${ad}, 500 harf temiz`, r, "canım sıkıldı, trafik sıkışık. ".repeat(17).slice(0, 500), "ALLOW"); await dene(`site kalıbı ${ad}, küfür`, r, K, "DENY"); }
const bas = new Date(Date.now() - 4 * 36e5), dl = t => { const x = new Date(t.toMillis() + 3 * 36e5).toISOString(); return x.slice(11, 15) + "0"; };
const say = async (ad, q) => { try { const s = await q.get(), c = {}; s.docs.forEach(x => { const a = x.data(); if (a.ts && a.ts.toDate) { const k = dl(a.ts) + (ad === "itiraf" ? (a.anon ? " anonim" : " adla") : ad === "hata" ? " " + String(a.where).slice(0, 14) : ""); c[k] = (c[k] || 0) + 1; } }); for (const k of Object.keys(c).sort()) console.log("SAY", ad, k, c[k]); } catch (e) { console.log("SAY", ad, "okunamadı", String(e.message).slice(0, 90)); } };
await say("itiraf", db.collection("posts").where("ts", ">", bas)); await say("hata", db.collection("errors").where("ts", ">", bas));
await say("yorum", db.collectionGroup("comments").where("ts", ">", bas));
