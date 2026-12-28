// Sesli mesajlar: dosya biçimi, adres açılıyor mu (salt okur). Mesaj metni, ses içeriği, üye adı ya da numarası yazdırmaz.
import admin from "firebase-admin";
admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore();
const G = 14, bas = Date.now() - G * 864e5;
const ch = await db.collection("chats").where("lastAt", ">", new Date(bas)).get().catch(async () => db.collection("chats").get());
const l = [];
for (let i = 0; i < ch.docs.length; i += 40) await Promise.all(ch.docs.slice(i, i + 40).map(async c => {
  const s = await c.ref.collection("messages").orderBy("aud").select("aud", "dur", "ts", "uid").get().catch(e => { console.log("okunamadı", e.code); return { docs: [] }; });
  s.docs.forEach(d => l.push({ ...d.data(), c: c.id }));
}));
l.sort((a, b) => (b.ts?.toMillis?.() || 0) - (a.ts?.toMillis?.() || 0));
console.log("SES sohbet", ch.size, "sesli mesaj", l.length);
const say = {};
for (const m of l.slice(0, 60)) {
  let o = "";
  try {
    const r = await fetch(m.aud, { headers: { Range: "bytes=0-4095", Origin: "https://kulistr.com" } });
    const b = Buffer.from(await r.arrayBuffer()), t = b.toString("latin1");
    const bic = t.slice(4, 8) === "ftyp" ? "mp4/" + t.slice(8, 12) : b.readUInt32BE(0) === 0x1a45dfa3 ? "webm" : t.slice(0, 4) === "OggS" ? "ogg" : "?";
    const kod = /mp4a/.test(t) ? "aac" : /Opus/i.test(t) ? "opus" : "?";
    const u = await db.collection("users").doc(m.uid).collection("private").doc("info").get().catch(() => null);
    o = `${r.status} ${r.headers.get("content-type")} ${bic} ${kod} boy=${r.headers.get("content-range")} cors=${r.headers.get("access-control-allow-origin")}`;
    say[`${r.status} ${r.headers.get("content-type")} ${bic} ${kod}`] = (say[`${r.status} ${r.headers.get("content-type")} ${bic} ${kod}`] || 0) + 1;
  } catch (e) { o = "HATA " + e.message }
  console.log("SES", m.ts?.toDate?.().toISOString(), "dur=" + m.dur, o);
}
console.log("SES TOPLAM", JSON.stringify(say));
const e = await db.collection("errors").orderBy("ts", "desc").limit(300).get();
e.docs.forEach(d => { const v = d.data(), s = JSON.stringify([v.where, String(v.msg || "").replace(/\s*yazar=.*/s, "")]); if (/ses|audio|mic|mikrofon|media|play/i.test(s)) console.log("SES HATAKAYDI", v.ts?.toDate?.().toISOString(), /iPhone|iPad/.test(v.ua) ? "iOS" : /Android/.test(v.ua) ? "Android" : "PC", s.slice(0, 240)); });
