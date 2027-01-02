// Salt okunur: kurucu görevlerinde 6/6 ve 5/6 olanlar, 3 günden fazladır girmeyenler, kaçına mail gidebilir. Kayıtlar herkese açık: SADECE SAYI yazar; takma adlar sadece isteyenin açabileceği şekilde şifreli çıkar.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d", databaseURL: "https://kulis-1647d-default-rtdb.europe-west1.firebasedatabase.app" });
import crypto from "node:crypto";
const ACIK = `-----BEGIN PUBLIC KEY-----
MIIBojANBgkqhkiG9w0BAQEFAAOCAY8AMIIBigKCAYEAr2IXXGszycB/QIgrg+xT
eRnrCIzWT0ZeaYHfhylAQF1BkHtp54Sj7cW7d2qN9DGUnLjOCsfTxjp+WLboNtXX
Oul3L2ZyNjFPBs7pavMy+7kt1DV8m47LDFM55Bmz/CXfLDLFyHifLmk5ad7kcM0k
Ajc8d+EH4/TTAQhSLYMVM5cCc77ybq0F67SHzdYGmsRRi52Sho62o0i4G0vpc7L/
L4xXwVoX8Tf3uTJQpAUzQw75IPP/v0cBthzf8oTV/A2ZZDomG3uBm5oYfoUyjXtA
m824j0ixCdw5zb+upz8dHt/mLYWZ1GjvPCmguUIJqlXTGwvhPEwHd29PUfBBHliW
VKe1POjBR74lIiLLT3orNyXZ7jbI1gDAXf4ibztkAs49uNVopkcHIUFAa3ZgQkui
kvbl0zgSm+y6hIhWA8T0YfwtrAZXLcI+cU92wh/L4KlYjH+P1zFxoUjXIbuc1okk
fRr2gx7v0XyvqRK4Pd5qgNDK0h6myJK9cLKldvpErjwJAgMBAAE=
-----END PUBLIC KEY-----
`, LISTE = { kazanan: [], eksik: [], mail: [], ulasilamaz: [] };
const db = admin.firestore(), G = 864e5, now = Date.now(), ms = v => v && v.toMillis ? v.toMillis() : +v || 0, gun = t => new Date(t + 108e5).toISOString().slice(0, 10);
const ekip = new Set(); for (const b of ["admins", "mods"]) ((await db.doc("config/" + b).get()).get("uids") || []).forEach(u => ekip.add(u));
const bekle = new Set((await db.collection("ayrilis").select("tur").get()).docs.filter(d => d.get("tur") === "bekle").map(d => d.id));
const ban = new Set((await db.collection("bans").get()).docs.filter(d => { const u = ms(d.get("until")); return !u || u > now }).map(d => d.id));
const hed = new Map(); (await db.collection("premiumHediye").get()).docs.forEach(d => hed.set(d.get("uid"), (hed.get(d.get("uid")) || 0) + (d.get("ay") || 0)));
const gz = (await admin.database().ref("gizliSon").get()).val() || {};
const au = new Map(); let t; do { const r = await admin.auth().listUsers(1000, t); r.users.forEach(u => au.set(u.uid, u)); t = r.pageToken } while (t);
const say = (o, k) => o[k] = (o[k] || 0) + 1, SELF = new Set(["selfie"]);
const us = (await db.collection("users").get()).docs.filter(d => !d.get("guest") && !d.get("resmi") && d.id !== "kulismoderator" && !bekle.has(d.id));
const R = { neden: {}, ban: {}, dag: {}, tam: {}, bes: {}, eksik: {}, eksikGun: {}, uzak: {}, kesisim: {} };
async function bir(d) {
  const id = d.id, v = d.data();
  const [go, push, posts, anon, ref, gf, st, md] = await Promise.all([db.doc(`users/${id}/private/gorev`).get(), db.collection(`users/${id}/push`).limit(1).get(), db.collection("posts").where("uid", "==", id).limit(300).get(), db.collection(`users/${id}/anon`).limit(100).get(), db.doc(`users/${id}/private/ref`).get(), db.doc(`users/${id}/gizli/foto`).get(), db.doc(`users/${id}/settings/main`).get(), db.doc(`mailDurum/${id}`).get()]);
  const g = go.data() || {}, f = gf.data() || {}, s = st.data() || {}, S = new Set(), ek = p => { const x = p.data(); if (x && x.ts && !SELF.has(x.cat) && String(x.t || "").trim().length >= 20) S.add(gun(ms(x.ts))) };
  posts.docs.forEach(ek); if (!anon.empty) (await db.getAll(...anon.docs.map(a => db.doc("posts/" + a.id)))).forEach(ek);
  const ng = (g.gunler || []).length, k = { profil: !!((v.av || f.av) && (v.banner || f.banner) && String(v.bio || "").trim().length >= 5), uygulama: !!g.anaEkran, bildirim: !push.empty, itiraf: S.size >= 3, gun: ng >= 15, paylas: !!g.paylas || ((ref.data() || {}).uids || []).length > 0 };
  const n = Object.values(k).filter(Boolean).length, tam = n === 6 || !!g.tamam, a = au.get(id), son = Math.max(ms(v.lastSeen), +gz[id] || 0);
  const mail = !!(a && a.email && a.emailVerified && !a.disabled) && s.mail !== false && s.mailHaber !== false, b = ban.has(id), e = ekip.has(id), uzak = son && now - son > 3 * G && !(s.songor === false && !gz[id]);
  const gn = son ? Math.floor((now - son) / G) : -1, kay = { n: v.n || "", g: v.g || "", gun: gn, eksik: Object.keys(k).filter(q => !k[q]), giris: ng };
  if (b) say(R.ban, tam ? "6/6" : n === 5 ? "5/6" : "diger"); if (b && uzak) say(R.ban, "3gundurYok");
  if (!e && !b && !v.askida) { if (tam) LISTE.kazanan.push({ ...kay, uzak: !!uzak }); else if (n === 5 && !uzak) LISTE.eksik.push(kay); else if (uzak) (mail && !(md.data() || {}).olu ? LISTE.mail : LISTE.ulasilamaz).push({ ...kay, bes: n === 5 }) }
  if (e || b) { if (tam) say(R.tam, e ? "ekip" : "banli"); else if (n === 5) say(R.bes, e ? "ekip" : "banli"); return }
  say(R.dag, n);
  const grup = tam ? R.tam : n === 5 ? R.bes : null;
  if (grup) { say(grup, "uye"); if (hed.has(id)) say(grup, "hediyeAlmis"); if (!push.empty) say(grup, "bildirimAcik"); if (uzak) say(grup, "3gundurYok"); say(grup, v.g || "?") }
  if (tam && n < 6) say(R.tam, "sonradanEksilen");
  if (!tam && n === 5) { const x = Object.keys(k).find(q => !k[q]); say(R.eksik, x); if (x === "gun") say(R.eksikGun, ng) ; say(R.bes, now - ms(v.createdAt) < 14 * G ? "14gundenYeni" : "14gundenEski") }
  if (uzak && !mail && !v.askida) say(R.neden, !a ? "girisKaydiYok" : a.disabled ? "hesapKapali" : !a.email ? "mailAdresiYok" : !a.emailVerified ? "adresDogrulanmamis" : s.mail === false ? "butunMailleriKapatmis" : "haberMailiniKapatmis");
  if (uzak) { const gn = Math.floor((now - son) / G); say(R.uzak, "toplam"); say(R.uzak, gn < 7 ? "3-6gun" : gn < 14 ? "7-13gun" : "14+gun"); if (mail) { say(R.uzak, "mailGidebilir"); say(R.uzak, "mail_" + (gn < 7 ? "3-6gun" : gn < 14 ? "7-13gun" : "14+gun")) } if (!push.empty) say(R.uzak, "bildirimAcik"); if (hed.has(id)) say(R.uzak, "hediyeAlmis") }
}
for (let i = 0; i < us.length; i += 20) await Promise.all(us.slice(i, i + 20).map(x => bir(x).catch(e => say(R, "hata"))));
console.log("ODUL üye " + us.length + " | hediye alan kişi " + hed.size); for (const [k, v] of Object.entries(R)) console.log("ODUL " + k + " " + JSON.stringify(v));
for (const [q, l] of Object.entries(LISTE)) console.log("ODUL liste " + q + " " + l.length + (q === "mail" ? " (5/6 olan " + l.filter(x => x.bes).length + ")" : q === "kazanan" ? " (3 gündür yok " + l.filter(x => x.uzak).length + ")" : ""));
const ak = crypto.randomBytes(32), iv = crypto.randomBytes(12), c = crypto.createCipheriv("aes-256-gcm", ak, iv), ct = Buffer.concat([c.update(JSON.stringify(LISTE), "utf8"), c.final()]);
const p = [crypto.publicEncrypt({ key: ACIK, oaepHash: "sha256" }, ak), iv, c.getAuthTag(), ct].map(x => x.toString("base64")).join("."); for (let i = 0; i < p.length; i += 3000) console.log("SIFRELI " + p.slice(i, i + 3000));
await new Promise(r => setTimeout(r, 1500)); process.exit(0);
