// Bir kerelik: admin modu açılmadan önceki denetim kayıtlarını (24 Aralık 2026'dan beri) kalıcı sayaca ekler. Sayılmış kayıt (say: true) atlanır, tekrar koşması zararsız.
// Sadece toplam sayı yazar, ad ve kimlik yazmaz.
import admin from "firebase-admin";
import { createRequire } from "node:module";
const { sayaca, TUR } = createRequire(import.meta.url)("../../functions/admin-sayac.js");
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore(), s = await db.collection("denetim").select("k", "by", "say").get(), l = s.docs.filter(d => TUR[d.get("k")] && d.get("by") && !d.get("say"));
let n = 0; for (const d of l) if (await sayaca(db, d.ref)) n++;
const a = await db.collection("adminSayac").get(); let t = 0; a.docs.forEach(d => ["ban", "uyari", "silinen", "sikayet"].forEach(k => { t += (d.get("top") || {})[k] || 0; }));
console.log("ADMIN SAYAC | eklenen", n, "| sayacı olan kişi", a.size, "| toplam iş", t);
