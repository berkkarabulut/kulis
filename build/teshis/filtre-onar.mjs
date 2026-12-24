// ACİL ONARIM (24 Aralık 2026): config/moderation.re Firestore kurallarının 4096 karakter sınırını aşınca bütün itiraf/yorum yazmaları reddedildi.
// Kelime listesine dokunmaz; sadece kalıbı düz (kısa) hâline çevirir. Önce canlı kural motorunda dener, geçmezse yazmaz.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" }); const ref = admin.firestore().doc("config/moderation"), d = (await ref.get()).data();
const ks = [...new Set(d.words.map(w => w.toLocaleLowerCase("tr").trim()).filter(Boolean))].map(k => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")), re = "(^|[^a-zçğıöşü0-9])(" + ks.join("|") + ")";
const { access_token } = await admin.credential.applicationDefault().getAccessToken();
const source = { files: [{ name: "f.rules", content: `rules_version='2'; service cloud.firestore { match /databases/{db}/documents { match /x/{i} { allow create: if !request.resource.data.t.lower().matches('(?s).*' + request.resource.data.re + '.*'); } } }` }] };
async function dene(re) {
  const L = [["bugün kendimi çok yalnız hissediyorum", "ALLOW"], ["Merhaba, kimse yok mu?", "ALLOW"], ["canım çok sıkıldı, trafik sıkışık", "ALLOW"], ["of amk ya", "ALLOW"], ["sen orospu musun", "DENY"], ["OROSPU", "DENY"]];
  const y = await fetch("https://firebaserules.googleapis.com/v1/projects/kulis-1647d:test", { method: "POST", headers: { Authorization: "Bearer " + access_token, "Content-Type": "application/json" },
    body: JSON.stringify({ source, testSuite: { testCases: L.map(([t, e]) => ({ expectation: e, request: { path: "/databases/(default)/documents/x/a", method: "create", auth: null, time: new Date().toISOString(), resource: { data: { t, re } } } })) } }) });
  const r = ((await y.json()).testResults || []).map(x => x.state === "SUCCESS" && !x.debugMessages); console.log("MOTOR", r.join(" ")); return r.length === L.length && r.every(Boolean);
}
if (!(await dene(re))) throw new Error("kısa kalıp motorda geçmedi, yazılmadı");
await ref.update({ re, updatedAt: admin.firestore.FieldValue.serverTimestamp() });
const s = (await ref.get()).data(); console.log("ONARILDI boy", d.re.length, "→", s.re.length, "| kelime", d.words.length, "→", s.words.length, "| son kontrol", await dene(s.re));
