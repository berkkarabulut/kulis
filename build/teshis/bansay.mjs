// Salt okunur: kaç ayrı üye banlandı (şu an banlı, süresi bitmiş, kaldırılmış). Ad, kimlik, açıklama yazmaz, sadece sayı.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore(), say = l => { const o = {}; l.forEach(x => { o[x || "yok"] = (o[x || "yok"] || 0) + 1; }); return JSON.stringify(o); };
const B = (await db.collection("bans").get()).docs, D = (await db.collection("denetim").where("k", "in", ["ban", "banKaldir", "banBitti"]).get()).docs;
const KAT = ["Taciz", "Tehdit", "Cinsel", "İfşa", "Hakaret", "Para", "Sahte", "Reklam", "Yaş", "Çocuk", "İletişim"], kat = r => KAT.find(k => String(r || "").toLocaleLowerCase("tr").includes(k.toLocaleLowerCase("tr"))) || "Diğer";
const kal = new Set(D.filter(d => d.get("k") === "banKaldir").map(d => d.get("he"))), simdi = new Set(B.map(d => d.id));
const hep = new Set([...simdi, ...D.filter(d => d.get("k") === "ban" || d.get("k") === "banBitti").map(d => d.get("he"))].filter(Boolean));
const g = {}, ids = [...hep]; if (ids.length) (await db.getAll(...ids.map(u => db.doc("users/" + u)), { fieldMask: ["g"] })).forEach(x => { g[x.id] = x.exists ? x.get("g") : "hesap yok"; });
console.log("BAN şu an banlı", B.length, "| süresiz", B.filter(d => !d.get("until")).length, "| süre", say(B.map(d => d.get("sure"))));
console.log("BAN bugüne kadar ayrı üye", hep.size, "| sonradan kaldırılan (şu an banlı değil)", [...kal].filter(u => !simdi.has(u)).length);
console.log("BAN cinsiyet, şu an", say(B.map(d => g[d.id])), "| bugüne kadar", say(ids.map(u => g[u])));
console.log("BAN sebep, şu an", say(B.map(d => kat(d.get("reason")))));
