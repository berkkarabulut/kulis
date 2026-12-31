// Benzer takma ad kaydını (adIz) var olan adlardan kurar. Tekrar çalıştırmak zararsız. Sadece sayı yazar, ad yazmaz.
import admin from "firebase-admin";
import { createRequire } from "node:module";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore(), { yenile } = createRequire(import.meta.url)("../../functions/benzer-ad.js")({ db });
const l = (await db.collection("nicks").get()).docs; let yazilan = 0;
for (let i = 0; i < l.length; i += 10) for (const r of await Promise.all(l.slice(i, i + 10).map(d => yenile(d.id)))) if (r) yazilan++;
const z = (await db.collection("adIz").get()).docs, adli = z.reduce((t, d) => t + Object.keys(d.data().s).length, 0);
console.log("ADIZ", JSON.stringify({ takmaAd: l.length, i_li: yazilan, kayit: z.length, kayittakiAd: adli, ayniHesapDisiBenzer: z.filter(d => d.data().u.length > 1).length }));
if (adli !== yazilan) { console.log("ADIZ sayılar tutmuyor"); process.exit(1); }
