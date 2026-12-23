// Denetim merkezi canlıda çalışıyor mu: sadece sayı ve işlem türü yazar. Ad, kimlik, metin YAZDIRMAZ.
import { initializeApp } from "firebase-admin/app"; import { getFirestore } from "firebase-admin/firestore"; import { getDatabase } from "firebase-admin/database";
initializeApp({ projectId: "kulis-1647d", databaseURL: "https://kulis-1647d-default-rtdb.europe-west1.firebasedatabase.app" });
const db = getFirestore(), say = l => l.reduce((o, k) => (o[k] = (o[k] || 0) + 1, o), {});
const s = await db.collection("denetim").get(), k = s.docs.map(d => d.data());
console.log("denetim kaydı:", k.length, JSON.stringify(say(k.map(x => x.k + (x.by ? " +yapan" : " -yapansız") + (x.he ? " +hedef" : "")))));
console.log("90 gün işareti eksik:", k.filter(x => !x.sil).length, "| anonimde hedef yazılmış:", k.filter(x => (x.d || []).some(z => z.a === "Yazan" && /Anonim/.test(z.v)) && x.he).length);
const uids = async d => ((await db.doc("config/" + d).get()).data() || {}).uids || [];
try {
  const rt = getDatabase(), a = Object.values((await rt.ref("denetim/akis").get()).val() || {});
  console.log("canlı akış:", a.length, JSON.stringify(say(a.map(x => x.k + (x.u ? " +üye" : "")))));
  console.log("kimlik içermemesi gerekende kimlik var:", a.filter(x => /^(anon|m_)/.test(x.k) && x.u).length, "| en eski (dk):", a.length ? Math.round((Date.now() - Math.min(...a.map(x => x.ts))) / 6e4) : 0);
  const y = Object.keys((await rt.ref("fmYetki").get()).val() || {}), bek = [...new Set([...await uids("admins"), ...await uids("mods")])];
  console.log("canlı akışı okuyabilen:", y.length, "| yönetici sayısı:", bek.length, "| listede olmayan yönetici:", bek.filter(u => !y.includes(u)).length, "| yetkisiz:", y.filter(u => !bek.includes(u)).length);
  const n = Object.values((await rt.ref("nerede").get()).val() || {}); console.log("ekranı bilinen üye:", n.length, JSON.stringify(say(n.flatMap(o => Object.values(o).map(x => x.e)))));
} catch (e) { console.log("RTDB okunamadı:", String(e.message).slice(0, 200)); }
process.exit(0);
