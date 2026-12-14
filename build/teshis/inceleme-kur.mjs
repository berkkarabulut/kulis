// Meta inceleme girişini açar ya da kapatır (incelemeGiris/ayar). Açınca rastgele 6 haneli kod üretir, kodu SADECE Berk'in
// mailine gönderir (bu kayda ve GitHub çıktısına kodun kendisi yazılmaz). Hesap durumunu (yönetici mi, profil var mı) da maile yazar.
// Açmak/kapatmak için ISLEM'i değiştirip main'e gönder; "Meta inceleme girişi" iş akışı kendiliğinden çalışır.
import admin from "firebase-admin";
import crypto from "crypto";
const ISLEM = "ac";          // "ac" ya da "kapat"
const HESAP = "kulistrinfo@gmail.com";
const GUN = 30;              // açık kalacağı gün
// Berk'in mail adresinin özeti (adres herkese açık repoda yazmasın): yöneticiler arasından bu adres bulunur
const BERK = "5e9116226d2fd567ad138b9d270fa4d5944408622c1ee4d5a87c702ea9aa6d53";

admin.initializeApp({ projectId: "kulis-1647d" });
const db = admin.firestore();
const ozet = s => crypto.createHash("sha256").update(String(s)).digest("hex");
const ref = db.doc("incelemeGiris/ayar");

if (ISLEM === "kapat") {
  await ref.set({ acik: false, kapandi: Date.now() }, { merge: true });
  console.log("İnceleme girişi KAPATILDI");
  process.exit(0);
}

// Hesabın durumu
const au = await admin.auth().getUserByEmail(HESAP).catch(() => null);
const [a, m1, m2] = await Promise.all(["admins", "mods", "moderators"].map(d => db.doc("config/" + d).get()));
const liste = d => (d.exists && d.data().uids) || [];
const yetkili = !!(au && [a, m1, m2].some(d => liste(d).includes(au.uid)));
let profil = null, itiraf = 0;
if (au) {
  const p = await db.doc(`users/${au.uid}`).get();
  profil = p.exists ? (p.data().n || "(takma ad yok)") : null;
  itiraf = (await db.collection("posts").where("uid", "==", au.uid).count().get()).data().count;
}
console.log("hesap var:", !!au, "| e-posta doğrulanmış:", !!(au && au.emailVerified), "| profil var:", !!profil, "| itiraf:", itiraf, "| yönetici/moderatör:", yetkili);

// Kod
const kod = String(crypto.randomInt(100000, 1e6)), tuz = crypto.randomBytes(16).toString("hex");
const bitis = Date.now() + GUN * 864e5;
await ref.set({ acik: true, email: HESAP, h: ozet(tuz + ":" + kod), tuz, bitis, yanlis: 0, girisSay: 0, kuruldu: Date.now() });
console.log("İnceleme girişi AÇILDI, bitiş:", new Date(bitis).toISOString().slice(0, 10));

// Berk'e mail
const mail = (await db.doc("config/mail").get()).data() || {};
let berk = null;
for (const uid of liste(a)) { const u = await admin.auth().getUser(uid).catch(() => null); if (u && u.email && ozet(u.email.toLowerCase()) === BERK) { berk = u.email; break; } }
if (!berk || !mail.key || !mail.gonderen) { console.log("UYARI: mail gönderilemedi (adres ya da mail ayarı yok)"); process.exit(1); }
const durum = [
  au ? "Hesap var" : "Hesap yok (ilk girişte açılır, kayıt ekranını doldurmaları gerekir)",
  profil ? `Profil var, takma ad: ${profil}` : "Profil yok",
  `İtiraf sayısı: ${itiraf}`,
  yetkili ? "DİKKAT: Bu hesap yönetici ya da moderatör. Bu haliyle sabit kodla GİRİLEMEZ. Önce panelden yetkisini al." : "Yönetici ya da moderatör değil, giriş açık.",
];
const metin = `Meta inceleme kodu: ${kod}\n\nHesap: ${HESAP}\nNasıl girilir: kulistr.com > E-posta ile giriş > ${HESAP} > Kod gönder > bu kodu yaz.\nBu hesaba kod maili gitmez, kod ${new Date(bitis).toLocaleDateString("tr-TR")} tarihine kadar geçerli.\n\n${durum.join("\n")}`;
const r = await fetch("https://api.brevo.com/v3/smtp/email", {
  method: "POST",
  headers: { "api-key": mail.key, "content-type": "application/json", accept: "application/json" },
  body: JSON.stringify({ sender: { name: "Kulis", email: mail.gonderen }, to: [{ email: berk }], subject: "Meta inceleme kodu", textContent: metin, tags: ["inceleme"] })
});
console.log("Berk'e mail:", r.ok ? "gönderildi" : "GÖNDERİLEMEDİ " + r.status);
process.exit(r.ok ? 0 : 1);
