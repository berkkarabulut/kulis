// Panel > Paylaşım takvimi (functions/paylasim-takvim.js): sadece yönetici okuyabiliyor mu, liste yoksa ve bozuksa ne dönüyor. Emülatör gerekmez: node tests/sunucu/paylasim.cjs
class HttpsError extends Error { constructor(k) { super(k); this.code = k } }
let dosya; const rol = { yon: { admin: true }, mod: { mod: true }, uye: {} }, sorun = [];
const { adminPaylasim: f } = require("../../functions/paylasim-takvim.js")({ onCallK: (ad, o, g) => g, HttpsError, logger: { warn() {} }, rolesOf: async u => rol[u], kova: () => ({ file: p => ({ download: async () => { if (p !== "paylasim/takvim.json") throw new Error(p); if (dosya instanceof Error) throw dosya; return [Buffer.from(dosya)] } }) }) });
const k = (ad, ok) => { console.log((ok ? "✅ " : "❌ ") + ad); if (!ok) sorun.push(ad) }, cag = u => f({ auth: u && { uid: u }, data: {} }).catch(e => e.code);
(async () => {
  dosya = JSON.stringify({ guncel: "2027-01-01", l: [{ g: "2027-01-01" }] });
  k("Girişsiz okuyamaz", await cag(null) === "unauthenticated"); k("Üye okuyamaz", await cag("uye") === "permission-denied"); k("Moderatör okuyamaz", await cag("mod") === "permission-denied");
  k("Yönetici listeyi alır", (await cag("yon")).l.length === 1);
  dosya = Object.assign(new Error("yok"), { code: 404 }); k("Liste daha konmadıysa boş döner", (await cag("yon")).l.length === 0);
  dosya = "{bozuk"; k("Bozuk liste hata verir, boş liste gibi görünmez", await cag("yon") === "unavailable");
  process.exit(sorun.length ? 1 : 0);
})();
