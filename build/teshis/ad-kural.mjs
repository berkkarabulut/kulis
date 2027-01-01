// Salt okunur: takma adı yeni kurala uymayan üyeler (4 ve üstü rakam ya da sadece rakam). Sadece sayı yazar, ad yazmaz.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore(), ms = v => v && v.toMillis ? v.toMillis() : (typeof v === "number" ? v : 0);
const us = (await db.collection("users").get()).docs, bans = new Map((await db.collection("bans").get()).docs.map(d => [d.id, d.data()]));
const banli = id => { const b = bans.get(id); return !!b && !(ms(b.until) && ms(b.until) <= Date.now()) };
const RAKAM = n => /^[0-9._-]*[0-9][0-9._-]*$/.test(n), COK = n => /([0-9].*){4}/s.test(n), P = 15 * 864e5, s = { toplam: us.length, cok: 0, sadece: 0, uymayan: 0, gidecek: 0, banli: 0, askida: 0, misafirResmi: 0, hakYok: 0, otuzBirAltmisDokuz: 0, anahtar: {} };
for (const u of us) { const v = u.data(), n = String(v.n || ""); if (/31|69/.test(n)) s.otuzBirAltmisDokuz++; const a = RAKAM(n), b = COK(n); if (!a && !b) continue; s.uymayan++; if (a) s.sadece++; if (b) s.cok++;
  for (const k of Object.keys(v)) if (["askida", "guest", "resmi", "silBekle", "silinecek", "sil", "gizli"].includes(k)) s.anahtar[k + "=" + (typeof v[k])] = (s.anahtar[k + "=" + (typeof v[k])] || 0) + 1;
  if (banli(u.id)) { s.banli++; continue } if (v.askida) { s.askida++; continue } if (v.guest || v.resmi) { s.misafirResmi++; continue }
  s.gidecek++; if (ms(v.nA) && Date.now() - ms(v.nA) < P) s.hakYok++; }
console.log("ADKURAL", JSON.stringify(s));
// canlı kural motoru yeni kalıbı kabul ediyor mu
import fs from "node:fs";
const { access_token } = await admin.credential.applicationDefault().getAccessToken(), kural = fs.readFileSync("firebase/firestore.rules", "utf8");
const satir = kural.split("\n").filter(l => /function (nickId|adSade|adKisaIl|adSehir|adHarf|adBizden)\(/.test(l)).join("\n").replace(" || isMod()", "");
const source = { files: [{ name: "f.rules", content: `rules_version='2'; service cloud.firestore { match /databases/{db}/documents { ${satir}\n match /x/{i} { allow create: if adBizden(request.resource.data.n); } } }` }] };
for (const [n, e] of [["ali136", "ALLOW"], ["007bond", "ALLOW"], ["ömer06", "ALLOW"], ["ali", "ALLOW"], ["ali1245", "DENY"], ["1a2b4c5", "DENY"], ["123", "DENY"], ["1.2", "DENY"], ["ali31", "DENY"], ["Kulis", "DENY"], ["admin", "DENY"], ...["ankara", "Ankara", "ANKARA", "ankara06", "06ankara", "ankaralı", "İstanbul", "ISTANBUL", "istanbul_34", "an.ka.ra", "1zmir", "ank4ra", "izmirli", "bursa.kizi", "muğla", "mugla", "Çanakkale", "eskişehir", "urfali", "van", "vanlı", "van65", "v.a.n", "Ordu", "ordulu", "muş", "Kars", "aydın", "ağrı", "rizeli", "uşaklı", "bolu14", "deli_van", "ayse😊", "😊😊😊", "ali❤️", "kedi🐱", "1️⃣ali", "ali:)", "ツali", "★ali"].map(x => [x, "DENY"]), ...["nirvana", "kervan", "gümüş", "duygu", "ordunun", "aydınlık", "yumuşak", "karşıda", "çağrı", "krize", "boluna", "denizlion", "tokatçı", "kiliseli", "sessizgece", "vanilya", "karsu", "deniz", "şiirtadı"].map(x => [x, "ALLOW"])]) {
  const y = await fetch("https://firebaserules.googleapis.com/v1/projects/kulis-1647d:test", { method: "POST", headers: { Authorization: "Bearer " + access_token, "Content-Type": "application/json" }, body: JSON.stringify({ source, testSuite: { testCases: [{ expectation: e, request: { path: "/databases/(default)/documents/x/a", method: "create", auth: null, time: new Date().toISOString(), resource: { data: { n } } } }] } }) });
  const j = await y.json(), r = (j.testResults || [])[0]; console.log("MOTOR", n, e, r ? r.state : JSON.stringify(j).slice(0, 300)); }
