// Yönetim paneli > İtiraf katları (28 Aralık 2026, Berk): 1., 100., 500., 1000. itirafı kim yazdı, ne yazdı, o kat nasıl doldu. Sadece yöneticilere açık.
// - Bir kat dolunca o sıradaki itirafın kimliği ve saati onbellek/itirafKat'a bir kez yazılır, sonra eski itiraflar silinse de değişmez.
//   Yazının kendisi saklanmaz, her açılışta itirafın kendisinden okunur: silindiyse, düzenlendiyse ya da yazan hesabını sildiyse panel de onu gösterir.
// - Kulis'in kendi hesabından yazılanlar (resmi) itiraf sayılmaz: ne sırada, ne toplamda, ne özette (Berk, 28 Aralık: "sitenin kendi duyurularını saymayalım").
// - Anonim itirafın yazanı DÖNMEZ (anonOwners'a hiç bakılmaz), panelde sadece "Anonim" yazar.
// - Katın özeti (kadın erkek, ekip payı, tepki...) kat dolduktan 24 saat sonra bir kez sayılır: son itirafların da tepki almaya vakti olsun.
// Masraf: kat başına bir kez o kadar belge okunur, sonraki açılışlarda kat başına tek okuma. "onbellek"i siteden kimse okuyamaz.
const ILK = [1, 100, 500, 1000, 2000, 3000, 4000, 5000, 7500, 10000], G = 864e5;
const kat = i => i < ILK.length ? ILK[i] : 10000 + (i - ILK.length + 1) * 5000;
module.exports = ({ db, onCallK, HttpsError, logger, rolesOf, BEKLE = G }) => {
  const ref = db.doc("onbellek/itirafKat"), posts = db.collection("posts"), ms = v => v && v.toMillis ? v.toMillis() : (typeof v === "number" ? v : 0);
  const tepki = r => Object.values(r || {}).reduce((t, v) => t + (typeof v === "number" ? v : 0), 0);
  async function ozet(once, son) {
    let q = posts.orderBy("ts"); if (once) q = q.where("ts", ">", once.ts);
    const [s, a, m, o] = await Promise.all([q.where("ts", "<=", son.ts).select("uid", "anon", "a.g", "cat", "r", "cm", "resmi").get(), ...["admins", "mods", "moderators"].map(x => db.doc("config/" + x).get())]);
    const ekip = new Set([a, m, o].flatMap(d => (d.exists && d.get("uids")) || [])), l = s.docs.map(d => d.data()).filter(p => p.resmi !== true && p.cat !== "selfie"), n = l.length; if (!n) return null;
    const say = f => l.filter(f).length, y = (x, t) => t ? Math.round(x * 100 / t) : 0, g = x => say(p => !p.anon && p.a && p.a.g === x), k = g("Kadın"), e = g("Erkek"), yr = p => +p.cm || 0;
    return { n, kadin: k + e ? y(k, k + e) : null, ekip: y(say(p => !p.anon && ekip.has(p.uid)), n), anon: y(say(p => p.anon), n), soru: y(say(p => p.cat === "soru"), n),
      tepki: Math.round(l.reduce((t, p) => t + tepki(p.r), 0) * 10 / n) / 10, yorum: Math.round(l.reduce((t, p) => t + yr(p), 0) * 10 / n) / 10, sessiz: y(say(p => !tepki(p.r) && !yr(p)), n) };
  }
  // resmi yazılar atlanınca n. itiraf: önündeki resmi yazı kadar ileri bakılır, yerine oturana kadar
  async function bul(n, RS) {
    for (let atla = 0; ;) {
      const s = (await posts.orderBy("ts").offset(n - 1 + atla).limit(1).select("ts").get()).docs[0]; if (!s) return null;
      const once = RS.filter(t => t <= ms(s.get("ts"))).length; if (once <= atla) return s; atla = once;
    }
  }
  async function hesapla() {
    const simdi = Date.now(), [d, c, c5, rs] = await Promise.all([ref.get(), posts.count().get(), posts.where("ts", ">=", new Date(simdi - 5 * G)).count().get(), Promise.all([posts.where("resmi", "==", true).select("ts", "cat").get(), posts.where("cat", "==", "selfie").select("ts").get()]).then(([a, b]) => ({ docs: [...a.docs.filter(d => d.get("cat") !== "selfie"), ...b.docs].sort((x, y) => ms(x.get("ts")) - ms(y.get("ts"))) }))]); // avatar selfie'leri de sıraya girmez
    const K = (d.exists && d.get("k")) || {}, RS = rs.docs.map(x => ms(x.get("ts"))), toplam = c.data().count - RS.length, yeni = {}, l = [];
    // Kayıtlı kat, itiraflar silinip toplam altına düşse de listede kalır
    let i = 0;
    for (; ; i++) {
      const n = kat(i); let x = K[n];
      if (!x) { if (n > toplam) break; const s = await bul(n, RS); if (!s) break; x = yeni[n] = { pid: s.id, ts: s.get("ts") }; }
      l.push({ n, x });
    }
    for (let j = 0; j < l.length; j++) { const { n, x } = l[j]; if (n > 1 && !x.o && simdi - ms(x.ts) >= BEKLE) { const o = await ozet(j > 1 ? l[j - 1].x : null, x); if (o) { x.o = o; yeni[n] = x; } } }
    if (Object.keys(yeni).length) await ref.set({ k: yeni }, { merge: true }).catch(e => logger.warn("itirafKat-onbellek", String(e && e.message).slice(0, 160)));
    const P = l.length ? await db.getAll(...l.map(({ x }) => posts.doc(x.pid))) : [], U = {};
    const ids = [...new Set(P.filter(p => p.exists && !p.get("anon") && p.get("uid")).map(p => p.get("uid")))];
    if (ids.length) (await db.getAll(...ids.map(u => db.doc("users/" + u)), { fieldMask: ["n", "askida"] })).forEach(u => { if (u.exists) U[u.id] = u.data(); });
    return { toplam, sonraki: kat(i), gunde: Math.round((c5.data().count - RS.filter(t => t >= simdi - 5 * G).length) / 5), katlar: l.map(({ n, x }, j) => {
      const p = P[j], t = { n, ts: ms(x.ts), sure: j ? ms(x.ts) - ms(l[j - 1].x.ts) : 0, o: x.o || null };
      if (!p.exists) return { ...t, durum: "silindi" };
      const v = p.data(), u = v.anon ? null : U[v.uid];
      if (v.askida || (u && u.askida)) return { ...t, durum: "gizli" };
      return { ...t, durum: "var", pid: p.id, anon: !!v.anon, uid: v.anon ? null : v.uid || null, ad: v.anon ? null : (u && u.n) || (v.a && v.a.n) || null,
        tur: v.kart != null ? "kart" : v.cat === "soru" ? "soru" : "itiraf", q: v.q || null, t: String(v.t || ""), ed: !!v.ed, tepki: tepki(v.r), yorum: +v.cm || 0 };
    }) };
  }
  let suren = null;
  return { adminItirafKat: onCallK("adminItirafKat", { enforceAppCheck: false, maxInstances: 1, timeoutSeconds: 120, memory: "512MiB" }, async req => {
    const me = req.auth && req.auth.uid;
    if (!me) throw new HttpsError("unauthenticated", "giris");
    if (!(await rolesOf(me)).admin) throw new HttpsError("permission-denied", "yetki");
    if (!suren) suren = hesapla().finally(() => { suren = null; }); // aynı anda açan iki yönetici aynı hesabı bekler
    return suren;
  }) };
};
