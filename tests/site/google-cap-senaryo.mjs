// Android uygulaması Google girişi: capGoogleCred senaryoları (Credential Manager hatası → klasik seçici)
// Çalıştır: node tests/site/google-cap-senaryo.mjs
import { readFileSync } from "node:fs";
const src = readFileSync(new URL("../../src/kulis-db.js", import.meta.url), "utf8");
const bas = src.indexOf("const capIptal = ");
const son = src.indexOf("const IS_CAP_DB = ");
if (bas < 0 || son < 0) { console.error("capGoogleCred kodu bulunamadı"); process.exit(1); }
const kod = src.slice(bas, son);

let gecti = 0, kaldi = 0;
const kontrol = (ad, ok, ek) => { if (ok) { gecti++; console.log("✔", ad); } else { kaldi++; console.log("✘", ad, ek || ""); } };

async function senaryo(ad, cevaplar, bekle) {
  const cagrilar = [];
  const FA = {
    async signInWithGoogle(o) {
      cagrilar.push(o === undefined ? "yeni" : (o && o.useCredentialManager === false ? "klasik" : JSON.stringify(o)));
      const c = cevaplar.shift();
      if (c instanceof Error) throw c;
      return c;
    }
  };
  const window = { Capacitor: { Plugins: { FirebaseAuthentication: FA } } };
  const GoogleAuthProvider = { credential: t => ({ token: t }) };
  const f = new Function("window", "GoogleAuthProvider", kod + "\nreturn capGoogleCred;")(window, GoogleAuthProvider);
  let sonuc, hata;
  try { sonuc = await f(); } catch (e) { hata = e; }
  const ok = bekle(sonuc, hata, cagrilar);
  kontrol(ad, ok, JSON.stringify({ sonuc, hata: hata && { m: hata.message, c: hata.code }, cagrilar }));
}

const tok = t => ({ credential: { idToken: t } });
const E = m => new Error(m);

await senaryo("Yeni seçici çalışıyor → tek çağrı, token gelir", [tok("A")],
  (s, h, c) => s && s.token === "A" && !h && c.join() === "yeni");
await senaryo("No credentials available → klasik seçici açılır, giriş olur", [E("No credentials available"), tok("B")],
  (s, h, c) => s && s.token === "B" && !h && c.join() === "yeni,klasik");
await senaryo("Başka bir Credential Manager hatası → yine klasik seçici denenir", [E("During begin sign in, failure response from one tap: 16"), tok("C")],
  (s, h, c) => s && s.token === "C" && c.join() === "yeni,klasik");
await senaryo("Kişi yeni seçiciyi kapattı → klasik açılmaz, sessiz iptal", [E("activity is cancelled by the user.")],
  (s, h, c) => h && h.code === "auth/popup-closed-by-user" && c.join() === "yeni");
await senaryo("Klasik seçicide geri bastı (12501) → sessiz iptal", [E("No credentials available"), E("12501: ")],
  (s, h, c) => h && h.code === "auth/popup-closed-by-user" && c.join() === "yeni,klasik");
await senaryo("İkisi de hata → ikinci hatanın mesajı gösterilir, iptal sayılmaz", [E("No credentials available"), E("10: ")],
  (s, h, c) => h && h.message === "10: " && h.code !== "auth/popup-closed-by-user" && c.join() === "yeni,klasik");
await senaryo("Klasik seçici boş cevap → iptal sayılır (eski davranış)", [E("No credentials available"), {}],
  (s, h, c) => h && h.code === "auth/popup-closed-by-user");
await senaryo("Yeni seçici token'sız cevap → iptal (eski davranış), klasik denenmez", [{}],
  (s, h, c) => h && h.code === "auth/popup-closed-by-user" && c.join() === "yeni");
await senaryo("Hata nesnesi değil düz yazı fırlatırsa da çökmez", ["No credentials available", tok("D")].map((x, i) => i === 0 ? Object.assign(E(""), { message: undefined, code: "NoCredential" }) : x),
  (s, h, c) => s && s.token === "D" && c.join() === "yeni,klasik");

console.log(`\n${gecti} geçti, ${kaldi} kaldı`);
process.exit(kaldi ? 1 : 0);
