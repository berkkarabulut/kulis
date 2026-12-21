// Trafik düştü mü (21 Ara 2026): son 6 günün ziyaretçi/kayıt/yeni üye sayıları, günün aynı saatine kadar; reklam linkiyle gelen tekil cihaz. Sadece sayı.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore(), ms = x => x && x.toMillis ? x.toMillis() : 0;
const gun = t => new Date(t + 3 * 36e5).toISOString().slice(0, 10), gb = g => Date.parse(g + "T00:00:00+03:00");
const now = Date.now(), saatOf = now - gb(gun(now));
const ekip = new Set([...(((await db.doc("config/admins").get()).data() || {}).uids || []), ...(((await db.doc("config/mods").get()).data() || {}).uids || [])]);
const us = (await db.collection("users").select("createdAt", "guest", "resmi").get()).docs.filter(d => !d.get("guest") && !d.get("resmi") && !ekip.has(d.id));
const out = {};
for (let i = 5; i >= 0; i--) {
  const g = gun(now - i * 864e5), b = gb(g), kesim = b + saatOf;
  const tk = (await db.collection(`istatistik/${g}/tekil`).get()).docs;
  const say = (al, son) => tk.filter(d => { const j = d.id.lastIndexOf("_"); return d.id.slice(0, j) === al && (d.get("ts") || 0) < son; }).length;
  const rek = son => tk.filter(d => /^k_r\d+_/.test(d.id) && (d.get("ts") || 0) < son).length, kayn = son => tk.filter(d => /^k_/.test(d.id) && (d.get("ts") || 0) < son).length;
  const uye = son => us.filter(d => { const c = ms(d.get("createdAt")); return c >= b && c < son; }).length;
  out[g] = { buSaate: { ziyaret: say("misafir", kesim), kayit: say("kayitAc", kesim), reklamLink: rek(kesim), tumLink: kayn(kesim), uye: uye(kesim) }, tamGun: { ziyaret: say("misafir", b + 864e5), reklamLink: rek(b + 864e5), uye: uye(b + 864e5) } };
}
console.log("TRAFIK " + JSON.stringify(out));
