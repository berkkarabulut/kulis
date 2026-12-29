// iPhone'da gelen arama sinyali (emülatörde): Apple'ın yerine sahte sunucu dinler. Sinyal doğru kişiye, doğru içerikle gidiyor mu;
// gitmezse düz bildirime dönülüyor mu; "hâlâ çalıyor mu" sorusu hiçbir şeyi değiştirmiyor mu.
process.env.FIRESTORE_EMULATOR_HOST = "127.0.0.1:8080";
const path = require("path"), http2 = require("http2"), crypto = require("crypto"), fs = require("fs"), admin = require(path.join(__dirname, "../../functions/node_modules/firebase-admin"));
admin.initializeApp({ projectId: "kulis-1647d" }); const db = admin.firestore(), FV = admin.firestore.FieldValue;
const sorun = [], k = (ad, ok, not = "") => { console.log((ok ? "✅ " : "❌ ") + ad + (not && !ok ? " — " + not : "")); if (!ok) sorun.push(ad); }, bekle = ms => new Promise(r => setTimeout(r, ms));
const acik = crypto.createPublicKey(fs.readFileSync("/tmp/apns-acik.pem")), gelen = []; let cevap = () => [200, ""];
const S = http2.createServer(); S.on("stream", (st, h) => { let g = ""; st.on("data", d => { g += d; }); st.on("end", () => { gelen.push({ h, g: JSON.parse(g || "{}") }); const [kod, y] = cevap(h); if (!kod) return; st.respond({ ":status": kod }); st.end(y); }); });
const T = c => c.repeat(64), ua = "kulis-app Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) KulisIOS/12";
let no = 0; const ara = async (o = {}) => { const id = "voipdeneme" + String(++no).padStart(6, "0"); await db.doc("calls/" + id).set({ from: "ali", to: "ayse", members: ["ali", "ayse"], type: "voice", status: "ring", offer: { type: "offer", sdp: "x" }, ts: FV.serverTimestamp(), ...o }); for (let i = 0; i < 40 && !gelen.some(x => x.g.call === id); i++) await bekle(250); return id; };
(async () => {
  await new Promise(r => S.listen(9443, "127.0.0.1", r));
  await db.doc("users/ali").set({ n: "geceyarisi" }); await db.doc("users/ayse").set({ n: "ayse" }); await db.doc("config/mail").set({ gizli: "deneme-gizli" });
  const p = t => db.doc("users/ayse/push/" + t);
  await p("ios14").set({ ua, voip: T("a") });
  let id = await ara(), x = gelen.find(y => y.g.call === id);
  k("Sinyal gitti", !!x);
  if (x) {
    k("Adres ve başlıklar doğru", x.h[":path"] === "/3/device/" + T("a") && x.h["apns-topic"] === "com.kulistr.app.voip" && x.h["apns-push-type"] === "voip" && x.h["apns-priority"] === "10", JSON.stringify(x.h));
    const j = String(x.h.authorization).slice(7).split("."); k("İmza doğru", crypto.verify("sha256", Buffer.from(j[0] + "." + j[1]), { key: acik, dsaEncoding: "ieee-p1363" }, Buffer.from(j[2], "base64url")) && JSON.parse(Buffer.from(j[1], "base64url")).iss === "4P74N46L9B");
    k("İçerik doğru: kim, tür, bağlantı, zaman", x.g.kim === "geceyarisi" && x.g.tur === "voice" && x.g.link === "https://kulistr.com/?call=" + id && Math.abs(Date.now() - x.g.ts) < 20000, JSON.stringify(x.g));
    const u = new URL(x.g.red), yerel = "http://127.0.0.1:5001/kulis-1647d/europe-west1/aramaReddet" + u.search, sor = async (a, m = "POST") => { const r = await fetch(a, { method: m }); return [r.status, await r.text()]; }, d = async () => (await db.doc("calls/" + id).get()).data().status;
    let r = await sor(yerel + "&d=1"); k("Durum sorusu: çalıyor", r[0] === 200 && r[1] === "ring" && await d() === "ring", r.join());
    k("Durum sorusu imzasız cevap vermiyor", (await sor(yerel.replace(/t=[a-f0-9]{4}/, "t=0000") + "&d=1"))[0] === 403);
    k("GET ile çalışmıyor", (await sor(yerel, "GET"))[0] === 405 && await d() === "ring");
    r = await sor(yerel); k("Reddet aramayı reddediyor", r[0] === 204 && await d() === "decline", r.join());
    r = await sor(yerel + "&d=1"); k("Durum sorusu: bitmiş", r[1] === "decline", r.join());
  }
  id = await ara({ type: "video" }); x = gelen.find(y => y.g.call === id); k("Görüntülü arama türüyle gidiyor", x && x.g.tur === "video");
  await db.doc("users/ayse/settings/main").set({ n: { call: false } }); let n = gelen.length; id = "voipdenemekapali1"; await db.doc("calls/" + id).set({ from: "ali", to: "ayse", members: ["ali", "ayse"], type: "voice", status: "ring", offer: {}, ts: FV.serverTimestamp() }); await bekle(5000);
  k("Arama bildirimini kapatana sinyal gitmiyor", gelen.length === n); await db.doc("users/ayse/settings/main").delete();
  await p("ios13").set({ ua }); await p("android").set({ ua: "kulis-app ar1 Mozilla/5.0 (Linux; Android 15)" }); await p("bozuk").set({ ua, voip: "../../x" }); n = gelen.length; await ara(); await bekle(3000);
  k("Eski iPhone, Android ve bozuk anahtar Apple'a gitmiyor", gelen.length === n + 1, String(gelen.length - n));
  await p("ios13").delete(); await p("android").delete(); await p("bozuk").delete();
  cevap = () => [410, '{"reason":"Unregistered"}']; await ara(); for (let i = 0; i < 20 && (await p("ios14").get()).get("voip"); i++) await bekle(300);
  let e = await p("ios14").get(); k("Ölü anahtar siliniyor, bildirim kaydı duruyor", !e.exists || !e.get("voip")); console.log("kayıt duruyor:", e.exists);
  await p("ios14").set({ ua, voip: T("b") }); cevap = () => [403, '{"reason":"InvalidProviderToken"}']; await ara(); await bekle(3000); e = await p("ios14").get(); k("Bizden kaynaklı hatada anahtar silinmiyor", !e.exists || e.get("voip") === T("b"), JSON.stringify(e.data() || null));
  console.log(sorun.length ? "❌ KALAN: " + sorun.join(", ") : "✅ iPhone arama sinyali: hepsi geçti"); process.exit(sorun.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
