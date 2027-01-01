"use strict";
// Yorum beğenisi bildirimi (1 Ocak 2027). Berk: "yorumumu beğendiler ama bildirimi gelmedi".
// Yoruma 👍 gelince yorumun sahibine "nox yorumunu beğendi" düşer, dokununca itiraf yorumlarıyla açılır. Siteye dokunmaz, eski sürümlerde de çalışır.
// - 👎 bildirim göndermez, kimin bastığı da söylenmez.
// - Anonim yorumda sahibi anonCmOwners'tan bulunur: bildirim onun kutusuna yazılır, beğenene hiçbir şey dönmez.
// - Bir kişi bir yorum için tek bildirim: belge adı yorum + beğenen, geri alıp yeniden basınca ikincisi yazılmaz.
// - Yorumun sahibi beğeneni engellediyse gitmez. Ayarlar'daki "Tepkiler" kapalıysa telefona gitmez (index.js TUR_AYAR).
// - Yayından önceki beğeniler için bildirim yazılmaz. Test: tests/sunucu/yorum-begeni.cjs
const { onDocumentWritten } = require("firebase-functions/v2/firestore");
module.exports = ({ db, FV, logger }) => ({
  yorumBegeni: onDocumentWritten("posts/{pid}/comments/{cid}/oy/{uid}", async event => {
    const oy = s => (s && s.exists ? s.data().k : null);
    if (oy(event.data.after) !== "up" || oy(event.data.before) === "up") return;
    const { pid, cid, uid } = event.params;
    const [c, o] = await Promise.all([db.doc(`posts/${pid}/comments/${cid}`).get(), db.doc(`anonCmOwners/${cid}`).get()]);
    if (!c.exists) return;
    const x = c.data(), sahip = x.anon ? (o.exists ? o.data().uid : null) : x.uid;
    if (!sahip || sahip === "anon" || sahip === uid) return;
    if ((await db.doc(`users/${sahip}/blocks/${uid}`).get()).exists) return;
    const text = `${x.adm ? "admin " : x.anon ? "anonim " : ""}yorumunu beğendi`;
    await db.doc(`users/${sahip}/notifs/cb_${cid}_${uid}`).create({ from: uid, type: "cmbeg", text, go: { post: pid }, ts: FV.serverTimestamp(), read: false })
      .catch(e => { if (e.code !== 6) logger.error("yorumBegeni", { err: String(e && e.message) }); }); // 6: bu beğeninin bildirimi zaten var
  }),
});
