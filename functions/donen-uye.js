// Yönetim paneli > Geri dönenler (2 Ocak 2027). Berk: "giren hep son üyelerse sıkıntı var" ve "giren kişiler sitede ortalama ne kadar kalıyor".
// adminGeriDonen: SADECE toplam sayı döner, hiçbir üye kimliği dönmez. Yöneticilere açık.
// - Giriş günü: users/{uid}/private/gorev.gunler (Türkiye günü, 27 Kasım 2026'dan beri), bugün için ayrıca son görülme (gizleyenler gizliSon'dan).
// - Bir şey yapan: itiraf, mesaj, istek, yorum, tepki, Eşleş beğenisi, oyun, arama, selfie, hikâye, astrolog sorusu. Denetim akışından ve giriş kayıtlarından.
//   Denetim akışındaki "denetim" ve "sorun" satırlarında u işlemi yapan değil, hakkında işlem yapılan üye olabilir; bu yüzden sadece YAPAN listesi sayılır.
// - Sitede geçen süre tahmindir: üyenin hareketleri arasında en fazla ARA dakika varsa arası sitede geçmiş sayılır. Sessizce okuyanı eksik sayar.
// Ekip, misafir, resmi hesap ve silinmeyi bekleyen hesap sayılmaz.
// Masraf: sonuç 30 dakika saklanır (onbellek/geriDonen). Biten günün özeti bir kez hesaplanıp onbellek/geriDonenGun'de durur, o günün kayıtları bir daha okunmaz.
const G = 864e5, TR = 3 * 36e5, ARA = 10 * 6e4, TAZE = 30 * 6e4, SURUM = 2, GERI = 6, SAKLA = 30;
// hareket -> ne yaptığı. Sıra panelde kullanılır (TUR): itiraf, mesaj, yorum, tepki, Eşleş beğenisi, diğer.
const YAPAN = { itiraf: 0, soruCevap: 0, mesaj: 1, istek: 1, yorum: 2, tepki: 3, begeni: 4, selfie: 5, hikayeUye: 5, oyun: 5, sesli: 5, goruntulu: 5, soru: 5, ekSoru: 5 }, KAYIT = { itiraf: 0, mesaj: 1, yorum: 2, arama: 5 }, TUR = 6;
const DILIM = [[0, 0], [1, 6], [7, 13], [14, 1e9]]; // üyelik yaşı, gün
const no = t => Math.floor((t + TR) / G), ad = D => new Date(D * G).toISOString().slice(0, 10), bas = D => D * G - TR;
// zamanlar (ms) -> sitede geçen süre (ms)
function sure(l) { l.sort((a, b) => a - b); let t = 0; for (let i = 1; i < l.length; i++) if (l[i] - l[i - 1] <= ARA) t += l[i] - l[i - 1]; return t; }
// M: Map uid -> {kay: kayıt günü, c: kayıt anı, s: Set giriş günleri}; olay: [uid, ms, ne yaptığı (0-5) ya da -1]. Bir günün özeti.
// s24 verilirse gün yerine o andan beri geçen süre: giren, o arada hareketi görünen üye; ilk dilim o arada üye olan.
// d: üyelik yaşına göre [üye, giren, yapan]; t: ne yaptığına göre kişi sayısı; k: üye olduğu gün -> [giren, yapan]
function gunOzet(M, D, olay, s24) {
  const z = new Map(), y = new Map();
  for (const [u, t, is] of olay) { if (!M.has(u) || (s24 ? t < s24 : no(t) !== D)) continue; if (!z.has(u)) z.set(u, []); z.get(u).push(t); if (is >= 0) { if (!y.has(u)) y.set(u, new Set()); y.get(u).add(is); } }
  const d = DILIM.map(() => [0, 0, 0]), t = Array(TUR).fill(0), k = {}, sr = [];
  for (const [u, m] of M) {
    let yas = D - m.kay; if (yas < 0) continue;
    if (s24) yas = m.c >= s24 ? 0 : Math.max(1, yas);
    const x = d[DILIM.findIndex(([a, b]) => yas >= a && yas <= b)]; x[0]++;
    if (!z.has(u) && (s24 || !m.s.has(D))) continue;
    const g = ad(m.kay), q = k[g] || (k[g] = [0, 0]);
    x[1]++; q[0]++; if (y.has(u)) { x[2]++; q[1]++; y.get(u).forEach(i => t[i]++); } sr.push(sure(z.get(u) || []));
  }
  sr.sort((a, b) => a - b);
  const dk = v => Math.round(v / 6e4);
  return { d, t, k, ort: sr.length ? dk(sr.reduce((a, b) => a + b, 0) / sr.length) : 0, orta: sr.length ? dk(sr[sr.length >> 1]) : 0 };
}
function genel(M, B) {
  const L = [...M.values()], ara = (m, D) => { if (!m.s.has(D)) return -1; let e = -1; for (const x of m.s) if (x < D && x > e) e = x; return e < 0 ? -1 : D - e - 1; };
  const son = m => { let e = m.kay; for (const x of m.s) if (x > e) e = x; return e; };
  // ilk üyeden bugüne her gün: kaç üye geldi, hangi saatlerde (00-06, 06-12, 12-18, 18-24), sonra kaçı girdi
  const satir = K => { const k = L.filter(m => m.kay === K), g = D => D > K && D <= B ? k.filter(m => m.s.has(D)).length : null; return [ad(K), k.length, g(K + 1), g(B - 1), g(B), K < B ? k.filter(m => son(m) === K).length : null]; }, ilk = Math.max(B - 400, Math.min(B - 7, ...L.map(m => m.kay)));
  const hep = Array.from({ length: B - ilk + 1 }, (_, i) => satir(ilk + i));
  return {
    hep, saat: Array.from({ length: 8 }, (_, i) => B - 7 + i).map(K => { const q = [0, 0, 0, 0]; L.forEach(m => { if (m.kay === K && m.c) q[Math.min(3, Math.floor((m.c - bas(K)) / (6 * 36e5)))]++; }); return [ad(K), ...q]; }),
    uzak: [3, 7, 10, 14].map(n => [n, L.filter(m => ara(m, B) >= n).length, L.filter(m => [0, 1, 2, 3, 4, 5, 6].some(i => ara(m, B - i) >= n)).length, L.filter(m => B - son(m) - 1 >= n).length]),
    kayit: hep.slice(-8), // açık kalan eski panel bunu çizer
    tutma: [1, 2, 3, 4, 5, 6, 7].map(n => { const t = L.filter(m => m.kay + n < B && B - m.kay <= 30); return [n, t.length, t.filter(m => m.s.has(m.kay + n)).length]; })
  };
}
module.exports = ({ db, FTS, onCallK, HttpsError, logger, rolesOf, gizliSon = async () => ({}), rt }) => {
  const ms = v => v && v.toMillis ? v.toMillis() : (typeof v === "number" ? v : 0), sonRef = db.doc("onbellek/geriDonen"), gunRef = db.doc("onbellek/geriDonenGun");
  const oku = (d, bosu) => { if (d.exists && d.get("s") === SURUM) { try { return JSON.parse(d.get("j")); } catch (e) { /* baştan hesaplanır */ } } return bosu; };
  // bir günün hareketleri; okunamazsa hata verir, eksik sayı "gerçek" diye gösterilmez
  async function hareket(a, b) {
    const [g, ak] = await Promise.all([
      db.collection("accessLogs").where("ts", ">=", FTS.fromMillis(a)).where("ts", "<", FTS.fromMillis(b)).select("uid", "act", "ts").get(),
      Promise.race([rt().ref("denetim/akis").orderByChild("ts").startAt(a).endAt(b - 1).get(), new Promise((_, h) => setTimeout(() => h(new Error("akış zaman aşımı")), 40000).unref())])]);
    const ne = (o, k) => Object.prototype.hasOwnProperty.call(o, k) ? o[k] : -1, o = g.docs.map(d => [d.get("uid"), ms(d.get("ts")), ne(KAYIT, d.get("act"))]);
    Object.values(ak.val() || {}).forEach(x => { if (x && x.u && (ne(YAPAN, x.k) >= 0 || x.k === "uye")) o.push([x.u, x.ts, ne(YAPAN, x.k)]); });
    return o;
  }
  async function hesapla() {
    const simdi = Date.now(), B = no(simdi), S24 = simdi - G;
    const [us, ek, sil, gz, eski] = await Promise.all([
      db.collection("users").select("createdAt", "lastSeen", "guest", "resmi").get(), Promise.all(["admins", "mods"].map(k => db.doc("config/" + k).get())),
      db.collection("ayrilis").where("tur", "==", "bekle").select().get(), gizliSon(), gunRef.get()]);
    const disi = new Set(["kulismoderator", ...ek.flatMap(d => (d.exists && d.get("uids")) || []), ...sil.docs.map(d => d.id)]), M = new Map(), bugunku = [];
    us.docs.forEach(d => {
      const c = ms(d.get("createdAt")); if (!c || d.get("guest") || d.get("resmi") || disi.has(d.id)) return;
      const kay = no(c), s = new Set([kay]); for (const t of [c, ms(d.get("lastSeen")), gz[d.id] || 0]) if (t) { s.add(no(t)); if (t >= S24 && t <= simdi) bugunku.push([d.id, t, -1]); }
      M.set(d.id, { kay, c, s });
    });
    const id = [...M.keys()];
    for (let i = 0; i < id.length; i += 200) (await db.getAll(...id.slice(i, i + 200).map(u => db.doc(`users/${u}/private/gorev`)), { fieldMask: ["gunler"] })).forEach((d, j) => { const l = d.exists && d.get("gunler"); if (Array.isArray(l)) l.forEach(x => { if (/^\d{4}-\d\d-\d\d$/.test(x)) M.get(id[i + j]).s.add(Date.parse(x) / G); }); });
    const gunler = oku(eski, {}); let yeni = false;
    for (let D = B - GERI; D < B; D++) if (!gunler[ad(D)]) { gunler[ad(D)] = gunOzet(M, D, await hareket(bas(D), bas(D) + G)); yeni = true; }
    for (const k of Object.keys(gunler)) if (k < ad(B - SAKLA)) { delete gunler[k]; yeni = true; }
    if (yeni) await gunRef.set({ s: SURUM, j: JSON.stringify(gunler) }).catch(e => logger.warn("geriDonen-gun", String(e && e.message).slice(0, 160)));
    const bugun = [...bugunku, ...await hareket(S24, simdi + 1)]; for (const [u, t] of bugun) if (M.has(u) && no(t) === B) M.get(u).s.add(B);
    return { at: simdi, gun: [...Object.entries(gunler).sort().map(([g, x]) => ({ g, ...x })), { g: ad(B), ...gunOzet(M, B, bugun) }], s24: gunOzet(M, B, bugun, S24), ...genel(M, B) };
  }
  let suren = null;
  return { adminGeriDonen: onCallK("adminGeriDonen", { enforceAppCheck: false, maxInstances: 1, timeoutSeconds: 300, memory: "1GiB" }, async req => {
    const me = req.auth && req.auth.uid;
    if (!me) throw new HttpsError("unauthenticated", "giris");
    if (!(await rolesOf(me)).admin) throw new HttpsError("permission-denied", "yetki");
    const d = await sonRef.get(), o = oku(d, null);
    if (o && Date.now() - o.at < TAZE && no(o.at) === no(Date.now())) return o;
    if (!suren) suren = hesapla().then(async r => { await sonRef.set({ s: SURUM, j: JSON.stringify(r) }).catch(e => logger.warn("geriDonen-onbellek", String(e && e.message).slice(0, 160))); return r; }).finally(() => { suren = null; }); // aynı anda açan iki yönetici aynı hesabı bekler
    return suren;
  }) };
};
Object.assign(module.exports, { gunOzet, genel, sure, no, ad });
