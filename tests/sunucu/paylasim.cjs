// Panel > Paylaşım takvimi (functions/paylasim-takvim.js): sadece yönetici okuyabiliyor mu, liste yoksa ve bozuksa ne dönüyor. Emülatör gerekmez: node tests/sunucu/paylasim.cjs
class HttpsError extends Error { constructor(k) { super(k); this.code = k } }
let dosya; const rol = { yon: { admin: true }, mod: { mod: true }, uye: {} }, sorun = [];
let genel = {}; const metin = { KS_METIN: ["ks0", "ks1", "ks2", "ks3", "ks4"], KS_OZEL: { "2027-01-02": { bas: "Özel", text: "özel metin" } }, KS_ATLA: ["2027-01-03"], AM_METIN: ["am0", "am1", "am2", "am3", "am4"] };
const { adminPaylasim: f } = require("../../functions/paylasim-takvim.js")({ metin, db: { doc: () => ({ get: async () => ({ exists: true, data: () => genel }) }) }, onCallK: (ad, o, g) => g, HttpsError, logger: { warn() {} }, rolesOf: async u => rol[u], kova: () => ({ file: p => ({ download: async () => { if (p !== "paylasim/takvim.json") throw new Error(p); if (dosya instanceof Error) throw dosya; return [Buffer.from(dosya)] } }) }) });
const k = (ad, ok) => { console.log((ok ? "✅ " : "❌ ") + ad); if (!ok) sorun.push(ad) }, cag = u => f({ auth: u && { uid: u }, data: {} }).catch(e => e.code);
(async () => {
  dosya = JSON.stringify({ guncel: "2027-01-01", l: [{ g: "2027-01-01" }] });
  k("Girişsiz okuyamaz", await cag(null) === "unauthenticated"); k("Üye okuyamaz", await cag("uye") === "permission-denied"); k("Moderatör okuyamaz", await cag("mod") === "permission-denied");
  k("Yönetici listeyi alır", (await cag("yon")).l.filter(x => x.t !== "bildirim").length === 1);
  dosya = Object.assign(new Error("yok"), { code: 404 }); k("Liste daha konmadıysa boş döner", (await cag("yon")).l.every(x => x.t === "bildirim"));
  dosya = "{bozuk"; k("Bozuk liste hata verir, boş liste gibi görünmez", await cag("yon") === "unavailable");
  const B = require("../../functions/paylasim-takvim.js").bildirimler, sim = Date.parse("2027-01-01T23:30:00+03:00"), al = (l, g, s) => l.find(x => x.g === g && x.s === s);
  let l = B(metin, {}, "2027-01-05", sim);
  k("Bildirimler 1 Ocak'tan başlar, bir hafta ilerisine gider", l[0].g === "2027-01-01" && l[l.length - 1].g === "2027-01-08");
  k("Metin gönderen kodla aynı sıradan gelir", al(l, "2027-01-01", "21:00").y === "ks1" && al(l, "2027-01-01", "10:00").y === "am1" && al(l, "2027-01-05", "21:00").y === "ks0");
  k("Özel akşam kendi metniyle, atlanan akşam hiç yok", al(l, "2027-01-02", "21:00").y === "özel metin" && !al(l, "2027-01-03", "21:00") && !!al(l, "2027-01-03", "10:00"));
  k("Takvim daha ilerideyse oraya kadar gider", B(metin, {}, "2027-02-14", sim).pop().g === "2027-02-14");
  k("Ayardan kapatılan çıkmaz", !B(metin, { kulisSaati: false }, "", sim).some(x => x.s === "21:00") && !B(metin, { astroMasa: false }, "", sim).some(x => x.s === "10:00"));
  dosya = JSON.stringify({ l: [] }); genel = { dogumGunu: false }; k("Kapatılan doğum günü düzende yok", !(await cag("yon")).duzen.some(x => x[1] === "İyi ki doğdun"));
  process.exit(sorun.length ? 1 : 0);
})();
