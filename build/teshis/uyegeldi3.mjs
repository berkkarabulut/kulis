// Hatalar + silinen hesaplar + gün gün aynı saate kadar üyelik. Sadece sayı, ad ya da yazı yazdırmaz.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore(), S = 36e5, tr = t => new Date(t + 3 * S), gun = t => tr(t).toISOString().slice(0, 10), saat = t => tr(t).getUTCHours() + tr(t).getUTCMinutes() / 60, simdi = Date.now(), ss = saat(simdi);
const ms = v => v && v.toMillis ? v.toMillis() : (typeof v === "number" ? v : 0), P = (...a) => console.log("R", ...a);
const bas = new Date(gun(simdi - 8 * 24 * S) + "T00:00:00+03:00");
const us = (await db.collection("users").where("createdAt", ">=", bas).get()).docs.filter(d => !d.get("guest")).map(d => ({ t: ms(d.get("createdAt")), g: d.get("g") }));
const si = (await db.collection("silinenler").get()).docs.map(d => d.data()).map(d => ({ t: ms(d.ts), uye: ms(d.uye), g: d.g, kim: d.kim, neden: d.neden || "", son: ms(d.son) }));
P("silinen toplam", si.length, "kendisi", si.filter(x => x.kim !== "yonetici").length, "yönetici", si.filter(x => x.kim === "yonetici").length);
for (let i = 8; i >= 0; i--) {
  const g = gun(simdi - i * 24 * S), a = us.filter(x => gun(x.t) === g), s = si.filter(x => gun(x.t) === g), sk = si.filter(x => x.uye && gun(x.uye) === g), k = x => x.filter(y => y.g === "Kadın").length;
  P(g, "duran üye", a.length, "| o gün üye olup sonra silinen", sk.length, "| o gün GERÇEK kayıt", a.length + sk.length, "| aynı saate kadar", a.filter(x => saat(x.t) < ss).length + sk.filter(x => saat(x.uye) < ss).length, "| o gün silen", s.length, "(kendi", s.filter(x => x.kim !== "yonetici").length, "K", k(s) + ")");
}
const son = si.filter(x => x.t > simdi - 8 * 24 * S && x.kim !== "yonetici"), sure = {}; son.forEach(x => { const h = x.uye ? (x.t - x.uye) / S : -1; const b = h < 0 ? "?" : h < 1 ? "ilk 1 saat" : h < 24 ? "ilk gün" : h < 72 ? "1-3 gün" : "3+ gün"; sure[b] = (sure[b] || 0) + 1; });
P("son 8 gün kendi silenlerin üyelik süresi", JSON.stringify(sure));
P("bugün silenler:", si.filter(x => gun(x.t) === gun(simdi)).map(x => tr(x.t).toISOString().slice(11, 16) + " " + (x.g || "?")[0] + " " + x.kim + " " + (x.uye ? Math.round((x.t - x.uye) / S) + "sa üye" : "?") + " " + (x.neden || "sebepsiz")).join(" ; "));
const nd = {}; si.forEach(x => { if (x.neden) nd[x.neden] = (nd[x.neden] || 0) + 1; }); P("sebepler", JSON.stringify(nd));
const ay = await db.collection("ayrilis").get(); P("ayrilis bekleyen", JSON.stringify(ay.docs.reduce((o, d) => { const k = d.get("tur"); o[k] = (o[k] || 0) + 1; return o; }, {})));
P("askıda hesap", (await db.collection("askida").count().get()).data().count, "| ban", (await db.collection("bans").count().get()).data().count);
P("bugün üyeler", us.filter(x => gun(x.t) === gun(simdi)).map(x => tr(x.t).toISOString().slice(11, 16) + (x.g || "?")[0]).sort().join(" "));
const er = (await db.collection("errors").get()).docs.map(d => d.data()); P("errors kayıt toplam", er.length, "son 24 saat", er.filter(x => ms(x.ts) > simdi - 24 * S).length);
const E = {}; er.filter(x => ms(x.ts) > simdi - 48 * S).forEach(x => { const ua = String(x.ua || ""), k = gun(ms(x.ts)).slice(8) + " " + String(tr(ms(x.ts)).toISOString().slice(11, 13)) + "h " + x.where + " | " + (/iPhone|iPad/.test(ua) ? "iOS" : /Android/.test(ua) ? "And" : "pc") + " | " + String(x.msg || "").replace(/[A-Za-z0-9]{20,}/g, "<id>").replace(/https?:\/\/\S+/g, "<url>").replace(/[“"].*?[”"]/g, "<yazı>").slice(0, 110); E[k] = (E[k] || 0) + 1; });
Object.entries(E).sort().slice(-40).forEach(([k, n]) => P("hata", n + "x", k));
const d = (await db.doc("istatistik/" + gun(simdi)).get()).data() || {}, sa = d.sa || {};
for (const k of ["misafir_t", "misafir", "webview", "duvar", "kayitAc", "gTik", "gOk", "gHata", "aTik", "aOk", "aHata", "kodIste", "kodGitti", "kodHata", "kodGirdi", "obAdim1", "obAdim4", "obBitti", "obHata", "uygKurulum", "iosKurulum", "k_r5", "k_r12", "k_r15"]) if (sa[k]) P("saat", k, d[k] || "", JSON.stringify(Object.fromEntries(Object.entries(sa[k]).sort().filter(([h]) => h >= "08"))));
