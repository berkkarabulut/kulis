// Akış takılması: kaç kişide, hangi cihaz, hangi sürüm, saat saat (sadece okur; ad, kimlik ve içerik yazmaz)
import admin from "firebase-admin"; admin.initializeApp({ projectId: "kulis-1647d" }); const db = admin.firestore();
const T = admin.firestore.Timestamp, bas = Date.now() - 5 * 864e5;
const [a, m] = await Promise.all(["admins", "mods"].map(x => db.doc("config/" + x).get()));
const ekip = new Set([...(a.data()?.uids || []), ...(m.data()?.uids || [])]), no = new Map();
const s = await db.collection("errors").where("ts", ">=", T.fromMillis(bas)).orderBy("ts", "desc").limit(1500).get();
console.log("AKIS toplam hata kaydı (5 gün)", s.size);
const tr = t => new Date(t.toMillis() + 3 * 36e5).toISOString(), say = {}, gun = {}, cih = {}, sur = {}, kisi = {}, saat = {};
const cihaz = u => (/iPad/.test(u) ? "iPad" : /iPhone/.test(u) ? "iPhone" : /Android/.test(u) ? "Android" : "PC") + " " + (/KulisApp|; wv\)/.test(u) || (/iPhone|iPad/.test(u) && !/Safari/.test(u)) ? "uygulama" : "tarayıcı") + " " + ((u.match(/OS (\d+_\d+)/) || u.match(/Android (\d+)/) || u.match(/Chrome\/(\d+)/) || [])[1] || "");
const art = (o, k) => o[k] = (o[k] || 0) + 1;
s.docs.forEach((d, i) => { const v = d.data(), u = String(v.ua || ""), z = tr(v.ts), g = z.slice(5, 10); if (!no.has(v.uid)) no.set(v.uid, "kişi" + (no.size + 1) + (ekip.has(v.uid) ? "(EKİP)" : ""));
  art(say, g + " " + v.where);
  if (i < 60) console.log("AKIS satır", z.slice(5, 19), no.get(v.uid), cihaz(u), v.v || "", v.where, "|", String(v.msg).replace(/yazar=.*/, "").replace(/[A-Za-z0-9]{28}/g, "<k>").slice(0, 130));
  if (v.where === "bekci") { art(gun, g + " " + String(v.msg).match(/bekçi (\d)/)?.[1] + ". deneme"); art(cih, cihaz(u)); art(sur, v.v || "?"); art(kisi, no.get(v.uid)); art(saat, z.slice(5, 13)); } });
for (const [ad, o] of Object.entries({ "gün+yer": say, "bekçi gün": gun, "bekçi cihaz": cih, "bekçi sürüm": sur, "bekçi kişi": kisi, "bekçi saat": saat })) Object.entries(o).sort((x, y) => ad.includes("cihaz") || ad.includes("kişi") ? y[1] - x[1] : x[0] < y[0] ? -1 : 1).forEach(([k, n]) => console.log("AKIS [" + ad + "]", k, n));
const al = await db.collection("alarm").get(); al.docs.forEach(d => { const v = d.data(); console.log("AKIS alarm", d.id, "kişi:", Object.keys(v.kisi || {}).length, "son:", v.son ? new Date(v.son + 3 * 36e5).toISOString() : "-", "kapalı:", v.kapali || "-"); });

// canlı akış kaydı (7 gün saklanır): hata listesi panelden temizlense de sayı burada durur
import { execSync } from "node:child_process";
try { const o = execSync(`gcloud logging read 'resource.type="cloud_run_revision" AND resource.labels.service_name="alarmhata" AND httpRequest.status>=200 AND timestamp>="${new Date(bas - 3 * 864e5).toISOString()}"' --project kulis-1647d --limit 3000 --format='value(timestamp)'`, { maxBuffer: 1e8 }).toString().trim().split("\n").filter(Boolean); const h = {}; o.forEach(z => art(h, new Date(new Date(z).getTime() + 3 * 36e5).toISOString().slice(5, 13))); Object.keys(h).sort().forEach(k => console.log("AKIS [hata sayısı saat]", k, h[k])); } catch (e) { console.log("AKIS log okunamadı", String(e.message).slice(0, 100)); }

const { getDatabaseWithUrl } = await import("firebase-admin/database");
try { const r = getDatabaseWithUrl("https://kulis-1647d-default-rtdb.europe-west1.firebasedatabase.app"), q = (await r.ref("denetim/akis").orderByChild("ts").startAt(Date.now() - 7 * 864e5).once("value")).val() || {}; const L = Object.values(q), H = L.filter(x => x.k === "hata"), yer = {}, k2 = {}, s2 = {}, akt = {};
  console.log("AKIS canlı kayıt", L.length, "hata", H.length);
  const kn = u => { if (!no.has(u)) no.set(u, "kişi" + (no.size + 1) + (ekip.has(u) ? "(EKİP)" : "")); return no.get(u); };
  L.forEach(x => { if (x.u) { const g = new Date(x.ts + 3 * 36e5).toISOString().slice(5, 10); (akt[g] = akt[g] || new Set()).add(x.u); } });
  Object.keys(akt).sort().forEach(g => console.log("AKIS [aktif üye]", g, akt[g].size));
  const cihazi = {}; for (const u of new Set(H.filter(x => x.x === "bekci" && x.u).map(x => x.u))) { const p = await db.collection(`users/${u}/push`).orderBy("ts", "desc").limit(1).get().catch(() => null); cihazi[u] = p && p.size ? cihaz(String(p.docs[0].data().ua || "")) : "bilinmiyor"; }
  H.forEach(x => { const z = new Date(x.ts + 3 * 36e5).toISOString(); art(yer, z.slice(5, 10) + " " + x.x); if (x.x === "bekci") { art(k2, kn(x.u) + " " + (cihazi[x.u] || "")); art(s2, z.slice(5, 13)); } });
  for (const [ad, o] of Object.entries({ "gün+yer": yer, "takılan": k2, "takılma saati": s2 })) Object.entries(o).sort((a, b) => ad === "takılan" ? b[1] - a[1] : a[0] < b[0] ? -1 : 1).forEach(([k, n]) => console.log("AKIS [" + ad + "]", k, n));
  H.filter(x => x.x === "bekci").sort((a, b) => b.ts - a.ts).slice(0, 40).forEach(x => console.log("AKIS takılma", new Date(x.ts + 3 * 36e5).toISOString().slice(5, 19), kn(x.u), cihazi[x.u] || ""));
} catch (e) { console.log("AKIS rtdb okunamadı", String(e.message).slice(0, 160)); }
process.exit(0);
