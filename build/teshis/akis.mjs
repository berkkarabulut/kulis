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
