// Anonim itirafın yazanı (28 Aralık 2026, Berk: "simgeye tıklayınca profiline girebilelim, sadece adminler").
// Sadece yönetici (config/admins, config/mods) sorabilir. Moderatör, üye ve girişsiz soramaz. Tek itirafın sahibinin uid'i döner, liste dönmez.
module.exports = ({ db, onCallK, HttpsError, rolesOf }) => ({
  adminAnonYazan: onCallK("adminAnonYazan", { enforceAppCheck: false, maxInstances: 2 }, async req => {
    const me = req.auth && req.auth.uid, pid = req.data && req.data.pid;
    if (!me) throw new HttpsError("unauthenticated", "giris");
    if (!(await rolesOf(me)).admin) throw new HttpsError("permission-denied", "yetki");
    if (typeof pid !== "string" || !/^[A-Za-z0-9_-]{1,60}$/.test(pid)) throw new HttpsError("invalid-argument", "pid");
    const o = await db.doc(`anonOwners/${pid}`).get();
    return { uid: (o.exists && o.get("uid")) || null };
  }),
});
