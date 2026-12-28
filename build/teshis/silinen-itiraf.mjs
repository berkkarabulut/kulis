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
// "Diğer" ile silinenler: ekibin notunda ve metinde hangi tür söz geçiyor, sadece sayı
const NOT = { "itiraf değil": /itiraf de[ğg]il|itiraf niteli|itiraf olma|ger[çc]ek itiraf|itiraf i[çc]er/i, "anlamsız/boş": /anlams[ıi]z|bo[şs]|rastgele|k[ıi]sa|yetersiz/i, "deneme": /deneme|test/i, "tanışma/arayış": /tan[ıi][şs]|aray[ıi][şs]|ilan|partner|mesaj/i, "tekrar": /tekrar|ayn[ıi]|spam|birden fazla/i, "cinsel": /cinsel|m[üu]stehcen|uygunsuz/i, "saygı/hakaret": /sayg|hakaret|k[üu]f[üu]r|argo/i, "zarar/intihar": /zarar|intihar|[öo]l[üu]m/i, "yaş": /ya[şs]|re[şs]it/i, "kişi/ifşa": /if[şs]a|ki[şs]isel|isim|ba[şs]kas/i, "siyaset/din": /siyas|politik|din[iî]/i, "yalan/kulis": /kulis|site|uygulama|reklam/i };
const MET = { "selam/hal hatır": /^\s*(?:selam|merhaba|slm|mrb|naber|nas[ıi]ls|g[üu]nayd|iyi (?:geceler|ak[şs]am)|hey|sa\b|as\b)/i, "deneme": /\b(?:deneme|test|asd\w*|qwe\w*)\b/i, "harf yığını": /(.)\1{4,}|^[^aeıioöuü\s]{6,}$/i, "birini arıyor": /ar[ıi]yorum|arayan|var m[ıi]|yok mu|isteyen|yazs[ıi]n|tan[ıi][şs]|sohbet|konu[şs]al[ıi]m|gelsin|k[ıi]z\b|k[ıi]zlar|bayan|erkek|kad[ıi]n/i, "cinsel ima": /sevi[şs]|azd|azg|sik|yarra|am[ıi]?\b|g[öo]t|meme|yatak|[öo]p(?:[üu]|mek)|dudak|ate[şs]li|mast|31\b|porno|fetis|ayak|seks|sex/i, "küfür": /\bamk\b|\baq\b|orosp|\bpi[çc]|siktir|\bmal\b|salak|aptal|[şs]erefsiz|gerizek|lan\b/i, "can sıkıntısı": /can[ıi]m s[ıi]k|s[ıi]k[ıi]l[dıi]|uyku|uyuyam/i, "kendine zarar": /intihar|[öo]lmek|ya[şs]amak istem|kendimi [öo]ld/i, "kulis hakkında": /kulis|uygulama|\bsite|[üu]ye/i, "para": /para|zengin|sponsor|\btl\b/i, "soru": /\?\s*$/ };
const grup = (m, t) => { const l = Object.keys(m).filter(k => m[k].test(t)); return l.length ? l : [t ? "hiçbiri" : "yok"] };
const dg = it.filter(x => /Topluluk/.test(al(x, "Sebep")));
console.log("SI diğer: ekip notu", say(dg.flatMap(x => grup(NOT, al(x, "Not")))));
console.log("SI diğer: metin", say(dg.flatMap(x => grup(MET, al(x, "Metin")))));
console.log("SI diğer: kelime sayısı", say(dg.map(x => { const n = al(x, "Metin").split(/\s+/).filter(Boolean).length; return n <= 3 ? "1-3" : n <= 6 ? "4-6" : n <= 15 ? "7-15" : "15+" })));
console.log("SI tümü: metin", say(it.flatMap(x => grup(MET, al(x, "Metin")))));
console.log("SI tümü: sebep x metin", say(it.flatMap(x => grup(MET, al(x, "Metin")).map(k => al(x, "Sebep").slice(0, 12) + " / " + k))));
console.log("SI silinen farklı metin sayısı", new Set(it.map(x => al(x, "Metin").toLocaleLowerCase("tr").trim())).size, "| yazarı belli olanlarda farklı üye", new Set(it.filter(x => x.he).map(x => x.he)).size);
try { const r = (await db.collection("reports").get()).docs.map(d => d.data()).filter(x => /^p:/.test(x.key || "")); console.log("SI itiraf şikâyeti", r.length, say(r.map(x => (x.reason || "-") + " / " + (x.status || "-")))) } catch (e) { console.log("SI şikâyet okunamadı", String(e.message).slice(0, 120)) }
process.exit(0);
