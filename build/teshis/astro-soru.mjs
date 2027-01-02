// (2 Ocak 2027) Salt okunur: Kulis Astroloğu'na soru gelmiyor mu, gelemiyor mu. Gün gün soru, istek sonucu, sabah bildirimi, kelime süzgeci. Kişisel bilgi ve soru metni yazmaz, sadece sayı.
import { execFileSync } from "node:child_process"; import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" }); const db = admin.firestore();
const TR = ms => new Date(ms + 3 * 36e5).toISOString(), gun = ms => TR(ms).slice(0, 10), ms = v => v && v.toMillis ? v.toMillis() : 0;
const [ar, ac, us, mod, cfg] = await Promise.all([db.collection("astroArsiv").get(), db.collection("astro").get(), db.collection("users").select("createdAt", "guest").get(), db.doc("config/moderation").get(), db.doc("config/genel").get()]);
const T = {}, al = g => T[g] = T[g] || { soru: 0, ek: 0, ilk: 0, yeniUye: 0, yeniUyeSoran: 0 }, kat = {}, gor = new Set();
us.docs.forEach(d => { const t = ms(d.get("createdAt")); if (d.get("guest") || !t) return; kat[d.id] = t; if (t > Date.now() - 21 * 864e5) al(gun(t)).yeniUye++; });
const L = ar.docs.map(d => d.data()).sort((a, b) => ms(a.ts) - ms(b.ts));
for (const x of L) { const t = ms(x.ts), g = al(gun(t)); g.soru++; if (!gor.has(x.uid)) { gor.add(x.uid); g.ilk++; } if (kat[x.uid] && gun(kat[x.uid]) === gun(t)) g.yeniUyeSoran++; if (x.ek) al(gun(ms(x.ek.ts))).ek++; }
Object.keys(T).sort().forEach(g => console.log("GUN", g, JSON.stringify(T[g])));
console.log("SON5", L.slice(-5).map(x => TR(ms(x.ts)).slice(0, 16) + " " + x.durum).join(" | "));
console.log("TOPLAM arşiv", L.length, "soran kişi", gor.size, "| açık belge", ac.size, "| bekleyen", ac.docs.filter(d => d.get("durum") === "bekl").length);
const re = mod.exists && mod.get("re"); if (re) { const r = new RegExp(re, "s"); console.log("SUZGEC eski sorulardan bugün takılacak olan", L.filter(x => r.test(String(x.metin || "").toLocaleLowerCase("tr"))).length, "/", L.length); }
console.log("AYAR", JSON.stringify(Object.fromEntries(Object.entries(cfg.data() || {}).filter(([k]) => /astro/i.test(k)))).slice(0, 300));
const ack = await db.doc("config/appcheck").get(); console.log("APPCHECK zorla", ack.exists && ack.get("zorla") === true);
const log = (f, n, fmt) => { try { return execFileSync("gcloud", ["logging", "read", f, "--project", "kulis-1647d", "--limit", String(n), "--format=" + fmt], { encoding: "utf8", maxBuffer: 5e7 }).trim().split("\n").filter(Boolean); } catch (e) { console.log("LOG okunamadı", String(e.message).slice(0, 200)); return []; } };
const bas = new Date(Date.now() - 16 * 864e5).toISOString(), S = {};
for (const s of ["astrosor", "astroek"]) for (const l of log(`resource.type="cloud_run_revision" AND resource.labels.service_name="${s}" AND httpRequest.requestMethod="POST" AND timestamp>="${bas}"`, 3000, "value(timestamp,httpRequest.status)")) { const [t, k] = l.split("\t"), a = `${gun(Date.parse(t))} ${s} ${k}`; S[a] = (S[a] || 0) + 1; }
Object.keys(S).sort().forEach(k => console.log("ISTEK", k, S[k]));
log(`resource.type="cloud_run_revision" AND resource.labels.service_name=("astrosor" OR "astroek") AND severity>=WARNING AND timestamp>="${bas}"`, 60, "value(timestamp,resource.labels.service_name,severity,jsonPayload.message,jsonPayload.fn,jsonPayload.err,textPayload)").forEach(l => console.log("UYARI", l.replace(/[A-Za-z0-9]{28}/g, "<uid>").replace(/\t+/g, " | ").slice(0, 260)));
log(`resource.type="cloud_run_revision" AND resource.labels.service_name="astromasa" AND (jsonPayload.message:* OR severity>=WARNING) AND timestamp>="${bas}"`, 60, "value(timestamp,severity,jsonPayload)").reverse().forEach(l => console.log("MASA", l.replace(/[A-Za-z0-9]{28}/g, "<uid>").slice(0, 300)));
// bugünkü sessizlik olağan mı: önceki günlerde 14:51-20:00 arası kaç soru gelmiş, gündüz en uzun aralar, aynı saatte sitede hareket var mı
const sa = t => +TR(t).slice(11, 13) + +TR(t).slice(14, 16) / 60, bugun = gun(Date.now()), zm = L.map(x => ms(x.ts)).filter(t => gun(t) >= "2026-12-20"), ss = sa(Date.now());
const gl = [...new Set(zm.map(gun))]; console.log("PENCERE 14:52-" + ss.toFixed(1), gl.map(g => g.slice(5) + ":" + zm.filter(t => gun(t) === g && sa(t) > 14.87 && sa(t) <= ss).length).join(" "));
console.log("AYNI SAATE KADAR", gl.map(g => g.slice(5) + ":" + zm.filter(t => gun(t) === g && sa(t) <= ss).length).join(" "));
const ara = []; for (let i = 1; i < zm.length; i++) if (gun(zm[i]) === gun(zm[i - 1]) && sa(zm[i - 1]) >= 9) ara.push([(zm[i] - zm[i - 1]) / 36e5, TR(zm[i - 1]).slice(5, 16), TR(zm[i]).slice(11, 16)]);
console.log("GUNDUZ ARA", ara.sort((a, b) => b[0] - a[0]).slice(0, 8).map(a => a[0].toFixed(1) + "sa (" + a[1] + "→" + a[2] + ")").join(" | "));
const t0 = Date.parse(bugun + "T14:52:00+03:00"), k = Object.values(kat), pen = g => { const b = Date.parse(g + "T14:52:00+03:00"), s = b + (Date.now() - t0); return k.filter(t => t >= b && t <= s).length; };
console.log("YENI UYE aynı pencere", gl.map(g => g.slice(5) + ":" + pen(g)).join(" "));
for (const c of ["posts", "itiraf", "confessions"]) { const s = await db.collection(c).where("ts", ">=", admin.firestore.Timestamp.fromMillis(t0)).get().catch(() => null); if (s) console.log("ITIRAF", c, "14:52'den beri", s.size); }
for (const s of ["astrosor"]) log(`resource.type="cloud_run_revision" AND resource.labels.service_name="${s}" AND timestamp>="${new Date(t0 - 36e5).toISOString()}"`, 40, "value(timestamp,httpRequest.requestMethod,httpRequest.status,severity,jsonPayload.message)").forEach(l => console.log("SONISTEK", l.replace(/\t+/g, " | ")));
