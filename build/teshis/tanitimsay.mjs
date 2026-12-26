// Bu akşam 18:30'da tanıtım bildirimi kaç kişiye gider (sadece sayar, hiçbir şey göndermez)
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore(), TANITIM_BAS = Date.UTC(2026, 11, 22, 21, 0), simdi = Date.UTC(2026, 11, 26, 15, 30);
const trGunNo = t => Math.floor((t + 3 * 36e5) / 864e5);
// Bugün bu üyeye ne gitmeli: "ig", "puan" ya da "" (saf fonksiyon)
function tanitimDurum(d, eski) {
  return { igN: d.igN ?? (eski ? 3 : (d.ig1 ? 1 : 0) + (d.ig2 ? 1 : 0)), igSon: d.igSon ?? (eski ? Date.UTC(2026, 11, 25, 6, 0) : Math.max(d.ig1 || 0, d.ig2 || 0)),
    pN: d.pN ?? (eski ? 2 : d.puan ? 1 : 0), pSon: d.pSon ?? (d.puan || 0), takip: !!(d.takip || d.igTik), puanTik: !!d.puanTik };
}
function tanitimSirasi(gun, x, androidUyg, simdi) {
  if (gun < 1) return "";
  const fark = t => t ? trGunNo(simdi) - trGunNo(t) : 1e6;
  if (fark(Math.max(x.igSon, x.pSon)) < 1) return "";                      // bugün zaten bir tane gitti
  const vade = (n, son, gunler) => n < gunler.length ? gun >= gunler[n] && fark(son) >= 2 : fark(son) >= 7;
  const ig = !x.takip && vade(x.igN, x.igSon, [1, 3, 5]), pu = androidUyg && !x.puanTik && vade(x.pN, x.pSon, [2, 4]);
  if (ig && pu) return x.igN < 3 || x.pN < 2 ? (x.igN <= x.pN ? "ig" : "puan") : (x.igSon <= x.pSon ? "ig" : "puan");
  return ig ? "ig" : pu ? "puan" : "";
}

const us = (await db.collection("users").orderBy("createdAt").get()).docs, c = {}; const art = k => c[k] = (c[k] || 0) + 1;
const bans = new Set((await db.collection("bans").select().get()).docs.map(d => d.id));
for (const u of us) { const v = u.data(), t = v.createdAt.toMillis(); if (v.guest || v.askida || v.resmi || bans.has(u.id)) continue; art("üye");
  const sg = v.lastSeen && v.lastSeen.toMillis ? v.lastSeen.toMillis() : 0; if (sg && simdi - sg > 30 * 864e5) { art("30 gündür yok"); continue; }
  const [ds, ps, st] = await Promise.all([db.doc("tanitim/" + u.id).get(), db.collection(`users/${u.id}/push`).get(), db.doc(`users/${u.id}/settings/main`).get()]);
  const ua = ps.docs.map(p => String(p.get("ua") || "")).filter(a => a.startsWith("kulis-app")), and = ua.some(a => /Android/i.test(a)) && !ua.some(a => /iPhone|iPad|iPod/i.test(a)); if (and) art("Android uygulamalı");
  const x = tanitimDurum(ds.exists ? ds.data() : {}, t < TANITIM_BAS), k = tanitimSirasi(trGunNo(simdi) - trGunNo(t), x, and, simdi); if (x.takip) art("takip demiş");
  if (!k) { art("bugün yok"); continue; } if (st.exists && st.data().n && st.data().n.duyuru === false) { art("duyuru kapalı"); continue; } art("GİDER " + k + (k === "puan" ? " " + (v.g || "?") : "")); }
console.log("TANITIM", JSON.stringify(c));
