// 22-26 Aralık: hangi kapıdan kaçı bitiriyor. Sadece sayı.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore(), S = 36e5, tr = t => new Date(t + 3 * S), gun = t => tr(t).toISOString().slice(0, 10), P = (...a) => console.log("R", ...a);
const G = {}; const ek = (g, k, b) => { const o = (G[g] ||= {})[k] ||= [0, 0]; o[0]++; if (b) o[1]++; };
for (let i = 4; i >= 0; i--) {
  const g = gun(Date.now() - i * 24 * S), K = {};
  (await db.collection(`istatistik/${g}/tekil`).get()).docs.forEach(d => { const j = d.id.lastIndexOf("_"); (K[d.id.slice(j + 1)] ||= {})[d.id.slice(0, j)] = d.get("ts") || 1; });
  for (const x of Object.values(K)) {
    const b = !!x.obBitti, yeni = x.obAdim0 || x.obAdim1 || x.obAdim2;
    if (x.webview && x.kayitAc) ek(g, "insta: kayıt açan", b);
    if (x.webview && x.tarayiciAc) ek(g, "insta: Google için tarayıcıya giden", b);
    if (x.webview && x.kodIste) ek(g, "insta: e-posta kodu isteyen", b);
    if (x.tgGeldi) ek(g, "tarayıcıya varan", b);
    if (x.uygKurulum) { ek(g, "Android ilk açılış", b); if (x.gTik) ek(g, "Android Google'a basan (2. sayı bitiren)", b); if (x.gTik) ek(g, "Android Google'a basan (2. sayı Google tamam)", !!x.gOk); }
    if (x.iosKurulum) { ek(g, "iPhone ilk açılış", b); if (x.aTik) ek(g, "iPhone Apple'a basan (2. sayı Apple tamam)", !!x.aOk); if (x.gTik) ek(g, "iPhone Google'a basan (2. sayı Google tamam)", !!x.gOk); if (x.obAdim0 && x.aOk) ek(g, "iPhone Apple sonrası ad-soyad ekranı gören", b); }
    if (x.kodGitti) ek(g, "kod maili giden (2. sayı kodu giren)", !!x.kodGirdi);
    if (yeni) ek(g, "forma giren", b);
  }
}
const T = {}; Object.values(G).forEach(o => Object.entries(o).forEach(([k, [a, b]]) => { (T[k] ||= [0, 0])[0] += a; T[k][1] += b; }));
for (const [k, v] of Object.entries(T)) P(k.padEnd(52), "TOPLAM", v.join("/"), "|", Object.entries(G).map(([g, o]) => g.slice(8) + ":" + (o[k] || [0, 0]).join("/")).join(" "));
process.exit(0);
