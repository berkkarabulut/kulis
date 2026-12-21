// iPhone widget özeti (widgetOzet) emülatörde: sayılar doğru mu, kişisel bilgi sızıyor mu, sadece GET mi.
// Kullanım (CI): firebase emulators:exec --only firestore,functions --project kulis-1647d "node tests/sunucu/widget.cjs"
process.env.FIRESTORE_EMULATOR_HOST = "127.0.0.1:8080";
const path = require("path"), admin = require(path.join(__dirname, "../../functions/node_modules/firebase-admin"));
admin.initializeApp({ projectId: "kulis-1647d" }); const db = admin.firestore();
const { Timestamp } = require(require.resolve("firebase-admin/firestore", { paths: [path.join(__dirname, "../../functions")] }));
const kur = require(path.join(__dirname, "../../functions/widget.js"));
const sorun = []; const k = (ad, ok, not = "") => { console.log((ok ? "✅ " : "❌ ") + ad + (not && !ok ? " — " + not : "")); if (!ok) sorun.push(ad); };
const URL = "http://127.0.0.1:5001/kulis-1647d/europe-west1/widgetOzet";

(async () => {
  // Türkiye günü sınırı
  const { trGunBasi } = kur.test;
  const t = Date.parse("2026-12-21T20:59:00Z"); // TR 23:59
  k("TR günü: 23:59 hâlâ 21 Aralık", trGunBasi(t) === Date.parse("2026-12-20T21:00:00Z"));
  k("TR günü: 00:00 yeni gün", trGunBasi(Date.parse("2026-12-21T21:00:00Z")) === Date.parse("2026-12-21T21:00:00Z"));

  const simdi = Date.now(), bugun = trGunBasi(simdi);
  const ts = ms => Timestamp.fromMillis(ms);
  const uyeler = [
    ["u1", { n: "ali", g: "Erkek", createdAt: ts(bugun + 60e3) }],
    ["u2", { n: "ayse", g: "Kadın", createdAt: ts(bugun + 120e3) }],
    ["u3", { n: "zeynep", g: "Kadın", createdAt: ts(bugun + 180e3) }],
    ["u4", { n: "misafir", g: "Erkek", guest: true, createdAt: ts(bugun + 240e3) }], // misafir sayılmaz
    ["u5", { n: "belirsiz", createdAt: ts(bugun + 300e3) }],                         // cinsiyetsiz: toplamda var, e/k'da yok
    ["u6", { n: "dun", g: "Erkek", createdAt: ts(bugun - 3600e3) }],                  // dün: sadece hafta
    ["u7", { n: "alti", g: "Kadın", createdAt: ts(bugun - 6 * 864e5 + 60e3) }],       // 6 gün önce: hafta içinde
    ["u8", { n: "eski", g: "Erkek", createdAt: ts(bugun - 7 * 864e5 - 60e3) }]        // 7 günden eski: sayılmaz
  ];
  for (const [id, v] of uyeler) await db.doc(`users/${id}`).set(v);
  await db.doc("ekip/u1").set({ durum: "bekl" }); await db.doc("ekip/u2").set({ durum: "bekl" });
  await db.doc("ekip/u3").set({ durum: "cevap" }); await db.doc("ekip/u6").set({ durum: "kapali" });

  let r = await fetch(URL); const j = await r.json(); const J = JSON.stringify(j);
  k("200 döner", r.status === 200, String(r.status));
  k("Bugün: 1 erkek, 2 kadın, 4 yeni (misafir hariç)", j.bugun && j.bugun.e === 1 && j.bugun.k === 2 && j.bugun.n === 4, J);
  k("Son 7 gün: 2 erkek, 3 kadın, 6 yeni", j.hafta && j.hafta.e === 2 && j.hafta.k === 3 && j.hafta.n === 6, J);
  k("Toplam üye 8", j.toplam === 8, J);
  k("Bekleyen destek 2 (cevaplanan/kapanan sayılmaz)", j.destek === 2, J);
  k("Zaman var", typeof j.at === "string" && !isNaN(Date.parse(j.at)), J);
  k("Kişisel bilgi yok (takma ad, uid)", !/ali|ayse|zeynep|misafir|u1|u2|"n":"[a-z]/.test(J.replace(/"n":\d+/g, "")), J);
  k("Sadece beklenen alanlar", J && Object.keys(j).sort().join() === "at,bugun,destek,hafta,toplam", Object.keys(j).join());
  k("Önbellek başlığı var", /max-age=300/.test(r.headers.get("cache-control") || ""), r.headers.get("cache-control"));
  r = await fetch(URL, { method: "POST", body: "{}" }); k("POST reddedilir", r.status === 405, String(r.status));
  r = await fetch(URL, { method: "DELETE" }); k("DELETE reddedilir", r.status === 405, String(r.status));

  console.log(sorun.length ? `\n${sorun.length} sorun` : "\nTÜM WIDGET TESTLERİ GEÇTİ");
  process.exit(sorun.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
