// Yasaklı kelime listesini siteyle aynı kalıba çevirir (24 Aralık 2026: yıldızlı, noktalı yazımlar). Yöneticinin listesi korunur, sadece eksik üç yazım eklenir; "amk" gibi kısaltmalar eklenmez.
import fs from "node:fs"; import admin from "firebase-admin";
const s = fs.readFileSync("src/js/14-icerik-filtresi.js", "utf8").split("async function saveBanned")[0];
const { bannedRegex, DEFAULT_BANNED } = new Function("REMOTE", "localStorage", s + ";return {bannedRegex,DEFAULT_BANNED}")(false, { getItem: () => null });
admin.initializeApp({ projectId: "kulis-1647d" }); const r = admin.firestore().doc("config/moderation"), d = await r.get(), eski = (d.exists && d.get("words")) || DEFAULT_BANNED;
const words = [...new Set([...eski, "orospu", "orospl", "oruspu"])], re = bannedRegex(words); if (re.length >= 20000) throw new Error("çok uzun"); const R = new RegExp(re, "s");
if (!R.test("oro*pluk") || !R.test("orospu") || (!eski.some(w => /^am[kq]/.test(w)) && R.test("of amk"))) throw new Error("kalıp yanlış");
await r.set({ words, re, updatedAt: admin.firestore.FieldValue.serverTimestamp() }); console.log("KELIME", eski.length, "→", words.length, "| kalıp", re.length, "| amk serbest:", !R.test("of amk"), "| amına koyayım serbest:", !R.test("amına koyayım"));
