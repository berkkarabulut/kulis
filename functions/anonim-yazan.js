// Anonim itirafın yazanı (28 Aralık 2026, Berk: "simgeye tıklayınca profiline girebilelim, sadece adminler").
// Sadece yönetici (config/admins, config/mods) sorabilir. Moderatör, üye ve girişsiz soramaz. Tek itirafın sahibinin uid'i döner, liste dönmez.
// cid gelirse o itirafın altındaki anonim yorumun yazanı döner (29 Aralık 2026, Berk: denetim için). Yorum başka itirafınsa boş döner.
module.exports = ({ db, onCallK, HttpsError, rolesOf }) => ({
  adminAnonYazan: onCallK("adminAnonYazan", { enforceAppCheck: false, maxInstances: 2 }, async req => {
    const me = req.auth && req.auth.uid, pid = req.data && req.data.pid;
    if (!me) throw new HttpsError("unauthenticated", "giris");
    if (!(await rolesOf(me)).admin) throw new HttpsError("permission-denied", "yetki");
    if (typeof pid !== "string" || !/^[A-Za-z0-9_-]{1,60}$/.test(pid)) throw new HttpsError("invalid-argument", "pid");
    const cid = req.data.cid;
    if (cid != null) {
      if (typeof cid !== "string" || !/^[A-Za-z0-9_-]{1,60}$/.test(cid)) throw new HttpsError("invalid-argument", "cid");
      const c = await db.doc(`anonCmOwners/${cid}`).get();
      return { uid: (c.exists && c.get("pid") === pid && c.get("uid")) || null };
    }
    const o = await db.doc(`anonOwners/${pid}`).get();
    return { uid: (o.exists && o.get("uid")) || null };
  }),
});
