// Ekibin sildiği itiraflar en çok hangi sebeple silinmiş (28 Aralık 2026). Salt okunur; sadece sayı yazar, metin, ad ve kimlik YAZDIRMAZ.
import { initializeApp } from "firebase-admin/app"; import { getFirestore } from "firebase-admin/firestore";
initializeApp({ projectId: "kulis-1647d" });
const db = getFirestore(), say = l => JSON.stringify(Object.entries(l.reduce((o, k) => (o[k] = (o[k] || 0) + 1, o), {})).sort((a, b) => b[1] - a[1]));
const al = (x, a) => ((x.d || []).find(z => z.a === a) || {}).v || "";
const TUR = { iletisim: /instagram|insta\b|\big\b|snap|telegram|whats|wp\b|tiktok|discord|@\w{3,}|(?:\d[\s.-]?){10,}/i, cinsel: /seks|sex|sevi[sş]|azg[ıi]n|[çc][ıi]plak|cinsel|fantezi|yatak|tek gecelik|fwb/i, hakaret: /orospu|pi[çc]\b|[sş]erefsiz|gerizekal|aptal|salak|yav[sş]ak|kahpe|ibne/i, tanisma: /tan[ıi][sş]|yaz(?:s[ıi]n|abilir|[ıi]n)|arayan|ar[ıi]yorum|dm\b/i, sehirYas: /\b(?:1[89]|[2-5]\d)\s*(?:ya[sş]|[ek]\b|erkek|kad[ıi]n)/i, para: /para|iban|[üu]cret|\btl\b/i, reklam: /https?:|www\.|\.com|link|takip/i };
const s = (await db.collection("denetim").get()).docs.map(d => d.data()), it = s.filter(x => x.k === "itirafSil");
console.log("SI denetim türleri", say(s.map(x => x.k)));
console.log("SI ekibin sildiği itiraf", it.length, "| anonim", it.filter(x => al(x, "Yazan") === "Anonim").length);
console.log("SI sebep", say(it.map(x => al(x, "Sebep") || "(sebep yok)")));
console.log("SI kelimeye göre, bir yazı birden fazla gruba girebilir", say(it.flatMap(x => { const t = al(x, "Metin"), l = Object.keys(TUR).filter(k => TUR[k].test(t)); return l.length ? l : [t ? "hiçbiri" : "metin yok"] })));
console.log("SI sebep x kelime", say(it.flatMap(x => Object.keys(TUR).filter(k => TUR[k].test(al(x, "Metin"))).map(k => (al(x, "Sebep") || "-") + " / " + k))));
console.log("SI uzunluk", say(it.map(x => { const n = al(x, "Metin").length; return n < 40 ? "<40" : n < 120 ? "40-120" : "120+" })));
console.log("SI uyarı sebebi", say(s.filter(x => x.k === "uyar").map(x => al(x, "Sebep") || "-")));
console.log("SI silinen yorum sebebi", say(s.filter(x => x.k === "yorumSil").map(x => al(x, "Sebep") || "-")));
try { const r = (await db.collection("reports").get()).docs.map(d => d.data()).filter(x => /^p:/.test(x.key || "")); console.log("SI itiraf şikâyeti", r.length, say(r.map(x => (x.reason || "-") + " / " + (x.status || "-")))) } catch (e) { console.log("SI şikâyet okunamadı", String(e.message).slice(0, 120)) }
process.exit(0);
