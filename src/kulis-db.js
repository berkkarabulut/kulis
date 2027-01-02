// Kulis veritabanı katmanı: Firebase Auth + Firestore
// Site (index.html) bu dosyadaki window.KDB fonksiyonlarıyla gerçek veriye ulaşır.
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.8.0/firebase-app.js";
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from "https://www.gstatic.com/firebasejs/12.8.0/firebase-app-check.js";
import {
  initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, browserPopupRedirectResolver, onAuthStateChanged, signInAnonymously, GoogleAuthProvider, signInWithPopup,
  sendSignInLinkToEmail, isSignInWithEmailLink, signInWithEmailLink, signOut, linkWithPopup,
  deleteUser, reauthenticateWithPopup, connectAuthEmulator, signInWithCustomToken,
  signInWithCredential, linkWithCredential, reauthenticateWithCredential,
  signInWithRedirect, getRedirectResult, OAuthProvider, revokeAccessToken
} from "https://www.gstatic.com/firebasejs/12.8.0/firebase-auth.js";
import {
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager, persistentSingleTabManager,
  doc, getDoc, setDoc, addDoc, updateDoc, deleteDoc, collection, query, where, orderBy, limit, limitToLast, startAfter,
  onSnapshot, serverTimestamp, arrayUnion, increment, writeBatch, getDocs, deleteField, connectFirestoreEmulator, documentId, Timestamp, runTransaction,
  enableNetwork, disableNetwork, getDocFromServer, getDocsFromServer, getDocFromCache, getCountFromServer
} from "https://www.gstatic.com/firebasejs/12.8.0/firebase-firestore.js";
// Açılışta gerekmeyen Firebase parçaları (bildirim, sunucu fonksiyonları, dosya yükleme) ilk kullanıldıklarında indirilir
const gecYukle = u => { let p; return () => p || (p = import(u)); };
const fbMsg = gecYukle("https://www.gstatic.com/firebasejs/12.8.0/firebase-messaging.js");
const fbFns = gecYukle("https://www.gstatic.com/firebasejs/12.8.0/firebase-functions.js");
const fbSt = gecYukle("https://www.gstatic.com/firebasejs/12.8.0/firebase-storage.js");
// test: ?emu ile açılınca dosyalar da yerel depolama emülatörüne gider (canlıda hiçbir şey yapmaz)
async function fbStE() { const m = await fbSt(); if (typeof EMU !== "undefined" && EMU && !fbStE.ok) { fbStE.ok = true; try { m.connectStorageEmulator(m.getStorage(app), "127.0.0.1", 9199); } catch (e) {} } return m; }
// Anlık durum (çevrimiçi / yazıyor): Realtime Database, bağlantı kopunca kendiliğinden "çevrimdışı" yazar
const fbRt = gecYukle("https://www.gstatic.com/firebasejs/12.8.0/firebase-database.js");
const RTDB_URL = "https://kulis-1647d-default-rtdb.europe-west1.firebasedatabase.app";
let rtInst = null;
const rt = async () => { if (KDB.isTest || !KDB.uid) return null; const m = await fbRt(); if (!rtInst) { rtInst = m.getDatabase(app, RTDB_URL); if (EMU) m.connectDatabaseEmulator(rtInst, "127.0.0.1", 9000); } return { m, d: rtInst }; };
let fnsInst = null;
// sunucu fonksiyonunu çağır (europe-west1)
// Giriş kodu çağrıları: Firebase kütüphanesini ve güvenlik doğrulamasını (App Check) beklemeden doğrudan sunucuya gider.
// Instagram'ın uygulama içi tarayıcısında doğrulama takılınca istek hiç çıkmıyordu. Bu iki fonksiyon doğrulama istemiyor.
const dogrudanFn = async (name, data, ms = 20000) => {
  // emülatör testleri de aynı yolu dener (22 Aralık 2026)
  const kok = EMU ? "http://127.0.0.1:5001/kulis-1647d/europe-west1" : "https://europe-west1-kulis-1647d.cloudfunctions.net";
  const ctl = typeof AbortController === "function" ? new AbortController() : null, t = ctl ? setTimeout(() => ctl.abort(), ms) : 0;
  try {
    let r;
    try { r = await fetch(`${kok}/${name}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ data }), signal: ctl ? ctl.signal : undefined }); }
    catch (e) { const x = new Error(e && e.name === "AbortError" ? "zaman" : "ag"); x.code = "functions/unavailable"; throw x; }
    const j = await r.json().catch(() => ({}));
    if (j && j.error) { const x = new Error(j.error.message || "hata"); x.code = "functions/" + String(j.error.status || "internal").toLowerCase().replace(/_/g, "-"); x.details = j.error.details; throw x; }
    if (!r.ok || !j || !("result" in j)) { const x = new Error("sunucu"); x.code = "functions/internal"; throw x; }
    return { data: j.result };
  } finally { if (t) clearTimeout(t); }
};
const callFn = async (name, data, opts) => { const m = await fbFns(); if (!fnsInst) { fnsInst = m.getFunctions(app, "europe-west1"); if (EMU) m.connectFunctionsEmulator(fnsInst, "127.0.0.1", 5001); } return m.httpsCallable(fnsInst, name, opts)(data); };

// Capacitor uygulaması: native Google girişi eklentisi (@capacitor-firebase/authentication, skipNativeAuth)
const capGoogle = () => { try { return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform() && window.Capacitor.Plugins && window.Capacitor.Plugins.FirebaseAuthentication); } catch (e) { return false; } };
// Kişi hesap seçiciyi kendisi kapattıysa (Credential Manager: "cancelled by the user", klasik seçici: 12501) hata gösterme
const capIptal = e => { try { return /cancel|12501|iptal/i.test(String((e && (e.message || e.code || e.errorMessage)) || e || "")); } catch (x) { return false; } };
const capIptalHata = () => Object.assign(new Error("Google girişi iptal edildi"), { code: "auth/popup-closed-by-user" });
// iPhone uygulamasında Google girişi KulisIOS/12 ile çalışıyor (1.3). Daha eski pakette Google parçası yok ve eklenti hiç cevap vermiyor.
const iosGoogleYok = () => { try { return window.Capacitor.getPlatform() === "ios" && +((navigator.userAgent.match(/KulisIOS\/(\d+)/) || [])[1] || 0) < 12; } catch (e) { return false; } };
async function capGoogleCred() {
  if (iosGoogleYok()) throw Object.assign(new Error("Bu iPhone sürümünde Google yok"), { code: "kulis/ios-google-yok" });
  const FA = window.Capacitor.Plugins.FirebaseAuthentication;
  let r;
  try { r = await FA.signInWithGoogle(); }
  catch (e) {
    if (capIptal(e)) throw capIptalHata();
    if (capIOS()) throw e; // ikinci deneme Android'in klasik seçicisi içindir, iPhone'da Google sayfasını baştan açardı
    // Yeni Google seçicisi (Credential Manager) bazen pencereyi hiç açmadan "No credentials available" diyor:
    // telefonda Google hesabı yoksa, seçici az önce birkaç kez kapatıldıysa ya da Play Hizmetleri eskiyse.
    // O zaman klasik Google hesap seçiciyle bir kez daha dene (orada "hesap ekle" de var).
    try { r = await FA.signInWithGoogle({ useCredentialManager: false }); }
    catch (e2) { if (capIptal(e2)) throw capIptalHata(); throw e2 || e; }
  }
  const t = r && r.credential && r.credential.idToken;
  if (!t) throw Object.assign(new Error("Google girişi iptal edildi"), { code: "auth/popup-closed-by-user" });
  return GoogleAuthProvider.credential(t);
}
// iPhone uygulaması: Apple ile giriş (sadece iOS'ta, @capacitor-firebase/authentication, skipNativeAuth).
// Apple gizli e-posta verebilir; Firebase "her e-postaya tek hesap" kuralında aynı mail başka yöntemle kayıtlıysa
// auth/account-exists-with-different-credential döner, site bunu "Google ya da e-postayla gir" diye anlatır.
const capIOS = () => { try { return !!(window.Capacitor && window.Capacitor.getPlatform && window.Capacitor.getPlatform() === "ios" && window.Capacitor.Plugins && window.Capacitor.Plugins.FirebaseAuthentication); } catch (e) { return false; } };
const appleIptalHata = () => Object.assign(new Error("Apple girişi iptal edildi"), { code: "auth/popup-closed-by-user" });
async function capAppleSonuc() {
  const FA = window.Capacitor.Plugins.FirebaseAuthentication;
  let r;
  try { r = await FA.signInWithApple({ scopes: ["email", "name"] }); }
  catch (e) { if (/cancel|1001|iptal/i.test(String((e && (e.message || e.code)) || e || ""))) throw appleIptalHata(); throw e; }
  const c = r && r.credential;
  if (!c || !c.idToken) throw appleIptalHata();
  return { cred: new OAuthProvider("apple.com").credential({ idToken: c.idToken, rawNonce: c.nonce }), kod: c.authorizationCode || null };
}
const SITE_SURUM = (() => { try { return String(document.querySelector('meta[name="kulis-ver"]').content).slice(0, 20); } catch (e) { return ""; } })();
const IS_CAP_DB = () => { try { return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()); } catch (e) { return false; } };
const capPush = () => { try { return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform() && window.Capacitor.Plugins && window.Capacitor.Plugins.FirebaseMessaging); } catch (e) { return false; } };
// iPhone 1.4: telefonun arama anahtarı (KulisArama.swift). Bildirim kaydının yanında durur; yoksa ya da eski sürümse kayıt eskisi gibi yazılır
const voipAnahtar = async () => { try { const P = window.Capacitor.getPlatform() === "ios" && window.Capacitor.isPluginAvailable("KulisArama") && window.Capacitor.Plugins.KulisArama; if (!P) return {};
  const r = await Promise.race([P.durum(), new Promise(r => setTimeout(r, 2500))]), v = r && r.anahtar; return /^[a-f0-9]{64,200}$/.test(v || "") ? { voip: v } : {}; } catch (e) { return {}; } };
// Sadece https://kulistr.com adresine git (javascript: vb. şemaları ve başka alan adlarını reddet)
const guvenliKulisUrl = u => { try { const x = new URL(u); return x.origin === "https://kulistr.com" ? x.href : ""; } catch (e) { return ""; } };
// Uygulamada bildirime dokununca ilgili yere git. Sayfa YENİDEN YÜKLENMEZ (23 Aralık 2026): açılırken yeniden yüklenince iPhone'da veri deposu
// takılıp akış boş kalıyordu. Site kodu daha yüklenmediyse bağlantı saklanır, h1-akis-bekcisi.js açılınca devam eder.
const bildirimdenAc = l => { try { sessionStorage.setItem("kulis_blink", JSON.stringify({ l, t: Date.now() })); } catch (x) {} if (typeof window.bildirimAc === "function") window.bildirimAc(l); };
try { if (capPush()) window.Capacitor.Plugins.FirebaseMessaging.addListener("notificationActionPerformed", e => { try { const l = guvenliKulisUrl(e && e.notification && e.notification.data && e.notification.data.link); if (l) bildirimdenAc(l); } catch (x) {} }); } catch (e) {}
// Uygulamada kulistr.com linkleri (ör. e-postadaki giriş linki) uygulamanın içinde açılsın
try { if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App) {
  const CA = window.Capacitor.Plugins.App;
  CA.addListener("appUrlOpen", e => { try { const u = guvenliKulisUrl(e && e.url); if (u) { try { sessionStorage.setItem("kulis_acilan", u); } catch (y) {} if (/[?&]call=/.test(u)) bildirimdenAc(u); else location.href = u; } } catch (x) {} });
  // Uygulama kapalıyken linkle açıldıysa (ör. e-posta giriş linki) o adrese git; aynı linki bir kez işle
  CA.getLaunchUrl().then(r => { try { const u = guvenliKulisUrl(r && r.url); let once = ""; try { once = sessionStorage.getItem("kulis_acilan") || ""; } catch (y) {} if (u && once !== u && location.href !== u) { try { sessionStorage.setItem("kulis_acilan", u); } catch (y) {} if (/[?&]call=/.test(u)) bildirimdenAc(u); else location.href = u; } } catch (x) {} }).catch(() => {});
} } catch (e) {}

// /beta/ adresi ayrı test veritabanını kullanır; canlı kullanıcıların verisine dokunmaz
const IS_TEST = /\/beta\//.test(location.pathname);
const app = initializeApp(IS_TEST ? {
  apiKey: "AIzaSyBSjtqmNe7zLRyAkqLBP_ksoeuXXvKKkLQ",
  authDomain: "kulis-test.firebaseapp.com",
  projectId: "kulis-test",
  storageBucket: "kulis-test.firebasestorage.app",
  messagingSenderId: "631677972627",
  appId: "1:631677972627:web:d65bd63a3b9f4c5c509d66"
} : {
  apiKey: "AIzaSyDA7rTiYY8NZHbnXAoUt7u0LiWyXlPolDg",
  // Google giriş penceresinde "kulistr.com" görünsün: giriş yardımcı dosyaları kulistr.com/__/auth altında duruyor
  // (derle.yml koyuyor). Uygulamada (Capacitor) ve başka adreslerde Firebase'in kendi adresi kullanılır.
  authDomain: location.hostname === "kulistr.com" ? "kulistr.com" : "kulis-1647d.firebaseapp.com",
  projectId: "kulis-1647d",
  storageBucket: "kulis-1647d.firebasestorage.app",
  messagingSenderId: "165708007413",
  appId: "1:165708007413:web:7dd69b4ef7c40f01fb82bc"
});
// App Check: istekler gerçekten kulistr.com'daki uygulamadan mı geliyor (görünmez reCAPTCHA, kullanıcıya soru sormaz).
// Beta ve yerel bot testinde kapalı. Jeton 7 gün geçerli (Firebase konsolunda ayarlı), yarısında yenilenir.
const EMU0 = location.hostname === "localhost";
if (!IS_TEST && !EMU0) { try { initializeAppCheck(app, { provider: new ReCaptchaEnterpriseProvider("6LdbqzAuAAAAAL2UI2Z7pSpmg8n7wsr7Uj83LYHD"), isTokenAutoRefreshEnabled: true }); } catch (e) { console.warn("appcheck", e); } }
// Google giriş penceresi altyapısı (~130 KB) açılışta değil, sadece "Google ile giriş"e basınca yüklensin
// popupRedirectResolver burada verilir ki Google penceresinin altyapısı sayfa açılırken hazırlansın.
// Verilmezse ilk tıklamada önce arka planda yükleme yapılıyor, pencere geç açılıyor ve telefonda (özellikle iPhone Safari) engelleniyordu.
const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence], popupRedirectResolver: browserPopupRedirectResolver });
// Telefonda Google girişi yönlendirmeyle yapılır; dönüşte hata olduysa site gösterebilsin diye saklanır
const redirectSonuc = getRedirectResult(auth).catch(e => ({ hata: e && e.code || String(e) }));
auth.languageCode = "tr";
let db;
// Reklam engelleyici, antivirüs ya da kurumsal ağ normal bağlantıyı bozarsa site "uzun sorgu" moduna geçer (kulis_lp)
const LP = (() => { try { return localStorage.getItem("kulis_lp") === "1"; } catch (e) { return false; } })();
const fsOpts = LP ? { experimentalForceLongPolling: true } : {};
// akış bekçisi (h1): telefondaki veri deposu takıldıysa bu oturumda depo kullanılmaz, her şey doğrudan sunucudan gelir. Uygulama kapanıp açılınca normale döner.
// (25 Aralık 2026) Deposu takılan telefonda sorun aynı gün tekrar ediyordu: takılan telefon 24 saat depoyu hiç beklemeden açılır (kulis_depo: {t: son takılma, n: kaç kez}).
// (25 Aralık 2026 gece) Anahtar değişti: 22:12 ile bu düzeltme arasında sadece YAVAŞ olan telefonlar da "takıldı" diye işaretlenmişti, o işaretler geçersiz.
// (26 Aralık 2026 akşam) 24 saat yetmedi: aynı telefon ertesi gün yine takılıyordu. İlk takılmada 7 gün, ikincide 30 gün depo beklenmez.
// (27 Aralık 2026) Yine değişti: asıl sebep düzeldi (aşağıda TEK_SAYFA), önceden işaretlenen telefonlar kopyalarını yeniden kullansın.
const DEPO_K = "kulis_depo3"; try { localStorage.removeItem("kulis_depo"); localStorage.removeItem("kulis_depo2"); } catch (e) {}
const depoOku = () => { try { const d = JSON.parse(localStorage.getItem(DEPO_K) || "null"); return d && d.t > 0 && d.t <= Date.now() && d.n > 0 ? d : null; } catch (e) { return null; } };
const BELLEK = (() => { try { if (sessionStorage.getItem("kulis_bellek") === "1") return true; } catch (e) {} const d = depoOku(); return !!d && Date.now() - d.t < (d.n > 1 ? 30 : 7) * 864e5; })();
// (27 Aralık 2026) Takılmanın asıl sebebi bulundu: Android arka plandaki uygulamayı haber vermeden öldürüyor. Çok sekmeli kipte kütüphane ölen oturumu
// 30 dakika "başka sekmede hâlâ açık" sayıyor, yeni açılışta onun bütün dinlemelerini kopyadan tek tek baştan hesaplıyor, o bitene kadar hiçbir şeye cevap
// vermiyordu (ucuz telefonda 5 saniyeden uzun). Uygulamada zaten tek sayfa var: orada tek sekme kipi kullanılır, eski oturumun işi üstlenilmez.
// Tarayıcıda birden fazla sekme açılabildiği için orada çok sekmeli kip kalır. Test: tests/site/oldurulen-uygulama.mjs
const TEK_SAYFA = (() => { try { return IS_CAP_DB() && window.Capacitor.getPlatform() === "android"; } catch (e) { return false; } })();
// ölen her oturumdan telefonda bir kayıt kalıyordu, tek sekme kipi bunları okumaz: silinir
if (TEK_SAYFA) try { Object.keys(localStorage).filter(k => /^firestore_(clients|targets|mutations)_/.test(k)).forEach(k => localStorage.removeItem(k)); } catch (e) {}
try { db = BELLEK ? initializeFirestore(app, fsOpts) : initializeFirestore(app, { ...fsOpts, localCache: persistentLocalCache({ tabManager: TEK_SAYFA ? persistentSingleTabManager({ forceOwnership: true }) : persistentMultipleTabManager() }) }); }
catch (e) { db = initializeFirestore(app, fsOpts); }
// Otomatik bot testi: sadece kendi bilgisayarda (localhost) ve ?emu ile açılınca Firebase'in yerel test ortamına bağlanır.
// Canlı sitede (kulistr.com) bu satırlar hiçbir şey yapmaz.
const EMU = location.hostname === "localhost" && new URLSearchParams(location.search).has("emu");
if (EMU) { connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true }); connectFirestoreEmulator(db, "127.0.0.1", 8080); window.__emuGiris = t => signInWithCustomToken(auth, t); }

const VAPID = "BPuLRxoQfvz2-ml5JWzJFQd9qrKd-q7bXD-gtYbJOeg0gqxuoVL7MyQbZrEaXHOnaN9N_kK7d10PE4NDakgDcdo";
const ms = t => (t && t.toMillis) ? t.toMillis() : (typeof t === "number" ? t : Date.now());
const chatId = (a, b) => a < b ? a + "_" + b : b + "_" + a;
// Bu cihazın rastgele numarası (27 Aralık 2026): banlanan kişi aynı cihazdan yeni hesap açamasın. Kişiyle ilgili bilgi taşımaz.
function cihazNo() {
  try { let n = localStorage.getItem("kulis_no"); if (!/^[a-f0-9]{32}$/.test(n || "")) { n = [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, "0")).join(""); localStorage.setItem("kulis_no", n); } return n; } catch (e) { return ""; }
}
const unsubs = {};
function stop(key) { if (unsubs[key]) { unsubs[key](); delete unsubs[key]; } }
function stopAll() { Object.keys(unsubs).forEach(stop); }
// Hız sınırı damgası: sunucu kuralları her itiraf/yorum/mesajla birlikte bu belgenin güncellenmesini ister
const rlRef = () => doc(db, "users", auth.currentUser.uid, "meta", "rl");
let notifSira = Promise.resolve(), notifSon = 0; // bildirim sırası (notify)
const stamp = (b, ...keys) => b.set(rlRef(), Object.fromEntries(keys.map(k => [k, serverTimestamp()])), { merge: true });

// ---------- Mesaj kuyruğu (20 Aralık 2026) ----------
// Sunucu iki mesaj arasında en az 1 sn ister (meta/rl msgAt). Hızlı yazınca ya da iPhone'da bağlantı kopukken biriken mesajlar
// bağlantı gelince art arda gidince ilki dışındakiler sessizce reddediliyor, ekranda gitmiş gibi duruyordu.
// Artık: sohbet mesajları sırayla gider (bir önceki sunucuya ulaşmadan ve 1,1 sn geçmeden sonraki yazılmaz), hız sınırına
// takılan mesaj 2 kez daha denenir, sunucuya ulaşmayan mesajda saat simgesi, hiç gidemeyende "Gönderilemedi · Tekrar dene" görünür.
// Sırada bekleyen yazı mesajları cihazda da saklanır: sayfa kapanırsa kaybolmaz, sonra "Gönderilemedi" olarak döner.
const MK = { zincir: Promise.resolve(), sonOk: 0, bek: [], dinle: null, onay: new Set() };
// (21 Aralık 2026) Sunucu yazmayı onayladığı halde mesaj dinleyicisi sunucuyla daha eşitlenmediyse (iPhone, yeniden bağlanma)
// Firestore mesajı "bekliyor" sayıyor; sohbet listesinde tik varken içeride saat kalıyordu. Onaylanan kimlikler burada tutulur.
const MK_LS = "kulis_bekleyen";
const uyku = n => new Promise(r => setTimeout(r, n));
// (27 Aralık 2026) localStorage telefonda diske 5 saniyede bir, sık yazılınca daha da geç iniyor. O arada uygulama öldürülürse (Android arka planda sürekli
// yapıyor) sıradakiler kayboluyordu: internet yokken yazılan 3 mesajdan sadece ilki gidiyordu. Sıranın aynısı artık IndexedDB'ye de yazılır, o hemen diske iner.
// Açılışta ikisinden YENİ olan geçerlidir (z: yazış sırası, hep artar). Eski kopyadaki gitmiş ya da silinmiş mesaj böylece geri gelmez.
const MK_ZK = "kulis_bekleyen_z", MKD = { z: 0, ilk: 0, db: null, okundu: null, sirada: false };
try { MKD.z = MKD.ilk = +localStorage.getItem(MK_ZK) || 0; } catch (e) {}
const mkPaket = () => MK.bek.map(x => ({ k: x.k, cid: x.cid, t: x.t, re: x.re || null, g: x.g || null, ...(x.ss ? { ss: true } : {}), at: x.at, sahip: x.sahip }));
function mkKaydet() {
  // (21 Aralık 2026) sunucu onaylayana kadar saklanır (yazıldı olsa bile): sayfa hemen kapanırsa telefonun yerel kuyruğu
  // yazmayı kaydetmeden kapanabiliyordu ve mesaj kayboluyordu. Mesaj kimliği sabit (k), iki kez gitmesi imkânsız.
  MKD.z = Math.max(Date.now(), MKD.z + 1);
  try { localStorage.setItem(MK_LS, JSON.stringify(mkPaket())); localStorage.setItem(MK_ZK, String(MKD.z)); } catch (e) {}
  mkDiskeYaz();
}
const mkDiskAc = () => MKD.db || (MKD.db = new Promise((ok, no) => { const q = indexedDB.open("kulis-kuyruk", 1); q.onupgradeneeded = () => q.result.createObjectStore("sira"); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }));
// ilk okuma bitmeden yazılmaz: diskte duran sıra okunmadan ezilmesin. Yazarken her zaman o anki sıra yazılır.
// iPhone arka plandayken disk bağlantısını koparabiliyor: kopmuşsa yeniden açılıp bir kez daha yazılır.
function mkDiskeYaz(ikinci) {
  if (MKD.sirada || !MKD.okundu) return; MKD.sirada = true;
  const olmadi = () => { MKD.sirada = false; MKD.db = null; if (!ikinci) mkDiskeYaz(true); };
  MKD.okundu.then(mkDiskAc).then(d => { const t = d.transaction("sira", "readwrite"); t.onabort = olmadi; t.objectStore("sira").put({ z: MKD.z, l: mkPaket() }, "bek"); MKD.sirada = false; }).catch(olmadi);
}
function mkYukle() {
  try { const l = JSON.parse(localStorage.getItem(MK_LS) || "[]"); if (Array.isArray(l)) l.forEach(x => { if (x && x.k && x.cid && !MK.bek.some(y => y.k === x.k)) MK.bek.push({ ...x, geri: true }); }); } catch (e) {}
}
function mkDiskBirlestir(d) {
  if (!d || !Array.isArray(d.l)) { if (MK.bek.length) mkKaydet(); return; }
  MKD.z = Math.max(MKD.z, +d.z || 0); if (!(d.z > MKD.ilk)) return;
  const l = d.l.filter(x => x && x.k && x.cid), var1 = new Set(l.map(x => x.k)), cid = new Set();
  MK.bek = MK.bek.filter(x => { if (!x.geri || var1.has(x.k)) return true; cid.add(x.cid); return false; });
  l.forEach(x => { if (!MK.bek.some(y => y.k === x.k)) { MK.bek.push({ ...x, geri: true }); cid.add(x.cid); } });
  if (!cid.size) return; MK.bek.sort((a, b) => (a.at || 0) - (b.at || 0)); mkKaydet(); cid.forEach(mkTazele);
}
mkYukle();
MKD.okundu = (async () => { try { const d = await mkDiskAc(); mkDiskBirlestir(await new Promise((ok, no) => { const q = d.transaction("sira").objectStore("sira").get("bek"); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); })); } catch (e) {} })();
// (21 Aralık 2026) sayfa/uygulama kapanırken sırada kalan mesajlar açılınca kendiliğinden gönderilir (WhatsApp gibi);
// eskiden "Gönderilemedi" olarak kalıp elle "Tekrar dene" bekliyordu. Girişten sonra bir kez çağrılır.
let mkYenidenYapildi = false;
try { onAuthStateChanged(auth, u => { if (u) setTimeout(() => { try { mkYenidenGonder(); } catch (e) {} }, 1500); }); } catch (e) {}
function mkYenidenGonder() {
  if (mkYenidenYapildi || !auth.currentUser) return; mkYenidenYapildi = true;
  // diskteki sıra okunsun diye beklenir (birkaç ms). Disk takılırsa 4 sn sonra eldekiler gider, disk açılınca kalanlar da gider.
  Promise.race([MKD.okundu, uyku(4000)]).then(mkGeriGonder); MKD.okundu.then(mkGeriGonder);
}
function mkGeriGonder() {
  if (!auth.currentUser) return;
  MK.bek.filter(x => x.geri && x.sahip === auth.currentUser.uid).forEach(x => {
    x.geri = false; x.hata = false; mkGonder(() => mesajYaz(x.cid, x.t, x.re, x.g, x.k, x.ss), x).catch(() => {});
  });
}
function mkTazele(cid) { try { if (MK.dinle && MK.dinle.cid === cid) MK.dinle.yeniden(); } catch (e) {} }
// Premium sınırı (2 Ocak 2027). KDB.sinirli: satış açık (açılış dönemi kapalı). Sohbetin 30 mesajı dolduysa ya da fotoğraf/ses atılacaksa
// sunucuya sorulur (sohbetHak): Premium varsa sohbete birkaç günlük izin yazar, yoksa { code: "sinir" } hatası döner ve site Premium ekranını açar.
const SOH = {};
// en fazla 4 saniye beklenir: bağlantı takılıysa mesaj sırada kalmasın
const hakSor = (ad, v) => Promise.race([callFn(ad, v), new Promise((_, no) => setTimeout(() => no(new Error("zaman")), 4000))]);
async function hakHazir(cid, medya) {
  const c = SOH[cid]; if (!KDB.sinirli || !cid || !c) return true;
  const s = Date.now() + 5000, u = KDB.uid;
  if (medya ? (c.pm || {})[u] > s : (c.n || 0) - (c.n0 || 0) < 30 || (c.pu || 0) > s) return true;
  if ((c.atla || 0) > Date.now()) return true;
  let r; try { r = (await hakSor("sohbetHak", { cid })).data || {}; } catch (e) { c.atla = Date.now() + 60000; return true; } // sunucuya ulaşılamadı: kural karar verir
  if (r.pu) c.pu = r.pu; if (r.pm) c.pm = r.pm; if (r.n0 != null) c.n0 = r.n0;
  return medya ? !!(r.pm && r.pm[u] > s) : !!r.ok;
}
function mkGonder(is, kayit, varYol, oda) {
  const calis = async () => {
    if (!(await hakHazir(kayit ? kayit.cid : varYol ? varYol[0] : oda, !!varYol)) && !(kayit && kayit.ss)) {
      if (kayit) { MK.bek = MK.bek.filter(x => x !== kayit); mkKaydet(); mkTazele(kayit.cid); }
      throw Object.assign(new Error("sinir"), { code: "sinir" });
    }
    for (let deneme = 0; ; deneme++) {
      // sunucu iki mesaj arasında 0,25 sn ister; onaydan 0,3 sn sonra sıradaki gider. Reddedilirse (eski kural 1 sn) 1,1 sn beklenir.
      // telefonun saati geri alınırsa (elle ya da kendiliğinden) fark büyür, mesaj o kadar bekliyordu: bekleme hiçbir zaman gereken aradan uzun olmaz (22 Aralık 2026)
      const ara = deneme ? 900 + Math.random() * 700 : 300, bekle = Math.min(ara, MK.sonOk + ara - Date.now()); if (bekle > 0) await uyku(bekle);
      // Aynı hesap iki cihazda aynı anda yazıyorsa ikisi de aynı hız sınırına takılabilir: bekleme rastgele, deneme 5 kez (22 Aralık 2026,
      // 3 denemede arada bir mesaj "gönderilemedi" kalıyordu)
      let zam = null;
      try {
        const p = is();
        if (kayit) { kayit.yazildi = true; kayit.hata = false; }
        // bağlantı sessizce kopmuşsa (iPhone arka plan) onay gelmez: 8 sn'de bağlantıyı bir kez tazele
        zam = setTimeout(() => { try { if (navigator.onLine !== false) KDB.baglantiTazele(); } catch (e) {} }, 8000);
        const id = await p; clearTimeout(zam);
        MK.sonOk = Date.now();
        if (typeof id === "string") { MK.onay.add(id); if (MK.onay.size > 300) MK.onay.delete(MK.onay.values().next().value); }
        if (kayit) { MK.bek = MK.bek.filter(x => x !== kayit); mkKaydet(); }
        if (typeof id === "string" && kayit) mkTazele(kayit.cid); else if (typeof id === "string" && MK.dinle) try { MK.dinle.yeniden(); } catch (e) {}
        return;
      } catch (e) {
        clearTimeout(zam);
        if (kayit) { kayit.yazildi = false; }
        if (kayit && e && e.code === "permission-denied") {
          try { const d = await getDocFromServer(doc(db, "chats", kayit.cid, "messages", kayit.k)); if (d.exists() && d.data().uid === KDB.uid) { MK.sonOk = Date.now(); MK.onay.add(kayit.k); MK.bek = MK.bek.filter(x => x !== kayit); mkKaydet(); mkTazele(kayit.cid); return; } } catch (x) {}
        }
        // fotoğraf/ses: yazma sunucuya ulaşmış ama bağlantı tazelenirken ikinci kez gönderilip hız kuralına takılmış olabilir.
        // Belge sunucuda varsa gitmiş sayılır, yeniden yazılmaz (21 Aralık dayanıklılık testi: aynı fotoğraf iki kez gidiyordu)
        if (!kayit && varYol && e && e.code === "permission-denied") {
          try { const d = await getDocFromServer(doc(db, "chats", varYol[0], "messages", varYol[1])); if (d.exists() && d.data().uid === KDB.uid) { MK.sonOk = Date.now(); MK.onay.add(varYol[1]); try { MK.dinle && MK.dinle.yeniden(); } catch (x) {} return; } } catch (x) {}
        }
        if (e && e.code === "permission-denied" && deneme < 4) { MK.sonOk = Date.now(); continue; }
        // ekran görüntüsü haberi gidemezse sessizce bırakılır: üyeye "Gönderilemedi · Tekrar dene" gösterilmez
        if (kayit && kayit.ss) { MK.bek = MK.bek.filter(x => x !== kayit); mkKaydet(); mkTazele(kayit.cid); return; }
        console.warn("mesaj gidemedi", e && e.code, e && String(e.message || "").slice(0, 160));
        if (kayit) { kayit.hata = true; mkKaydet(); mkTazele(kayit.cid); if (e && typeof e === "object") e.yerel = kayit.k; }
        throw e;
      }
    }
  };
  const p = MK.zincir.then(calis, calis);
  MK.zincir = p.catch(() => {});
  return p;
}
// dinleyiciye giden listeye, sunucuya daha yazılmamış (sırada ya da gidemeyen) yazı mesajlarını ekle
function mkEkle(cid, list) {
  // açılışta aynı mesaj Firestore'un kendi kuyruğundan da gelebilir: listede varsa ikinci kez çizilmez
  const ek = MK.bek.filter(x => x.cid === cid && !x.yazildi && (!x.sahip || x.sahip === KDB.uid) && !list.some(m => m.id === x.k))
    .map(x => ({ id: undefined, uid: KDB.uid, t: x.t, ts: x.at, ...(x.re ? { re: x.re } : {}), ...(x.g ? { g: x.g } : {}), ...(x.ss ? { ss: true } : {}), bekl: !x.hata, hata: !!x.hata, yerel: x.k }));
  return ek.length ? list.concat(ek) : list;
}
async function mesajYaz(cid, t, re, g, id, ss) {
  const b = writeBatch(db), ref = id ? doc(db, "chats", cid, "messages", id) : doc(collection(db, "chats", cid, "messages"));
  b.set(ref, { uid: KDB.uid, t, ts: serverTimestamp(), ...(re ? { re } : {}), ...(g ? { g } : {}), ...(ss ? { ss: true } : {}) });
  // sohbet sayacı: sunucu, ücretsiz üyelikte sohbet başına mesaj sınırını buna göre uygular
  b.update(doc(db, "chats", cid), { last: g ? "🎞️ GIF" : t.slice(0, 120), lastBy: KDB.uid, lastAt: serverTimestamp(), n: increment(1) });
  stamp(b, "msgAt");
  await b.commit();
  return ref.id;
}

const uyeSatir = d => { const x = d.data(); return { id: d.id, ...x, createdAt: x.createdAt ? ms(x.createdAt) : 0, lastSeen: x.lastSeen ? ms(x.lastSeen) : 0 }; };
// Dinleyici hata alınca Firestore onu bir daha açmaz. Telefon uykudan yeni kalkmışken giriş anahtarı yenilenemezse sunucu "yetki yok" der ve akış,
// sohbetler, bildirimler o oturumda bir daha gelmezdi (23 Aralık 2026). Anahtar yenilenip en fazla 5 kez, araları açılarak yeniden denenir.
function yenidenDinle(ac, d) {
  const u = auth.currentUser; if (!u || d >= 5) return;
  setTimeout(async () => { try { await auth.currentUser.getIdToken(true); } catch (e) {} if (auth.currentUser && auth.currentUser.uid === u.uid) ac(); }, [1000, 3000, 8000, 20000, 60000][d]);
}
// ---------- Akış: canlı dinlenen son itiraflar + kaydırdıkça gelen eskiler (24 Aralık 2026) ----------
const AK_CANLI = 150, AKE = { uid: null, canli: [], eski: [], son: null, bitti: false, yay() {} };
const itSatir = d => ({ id: d.id, ...d.data(), ts: ms(d.data().ts) });
const KDB = {
  ready: true,
  isTest: IS_TEST,
  get uid() { return auth.currentUser ? auth.currentUser.uid : null; },
  get user() { return auth.currentUser; },

  // ---------- Giriş ----------
  onAuth(cb) { return onAuthStateChanged(auth, cb); },
  async google() {
    // Capacitor uygulamasında Google kendi penceresini WebView içinde açtırmıyor: telefonun Google hesap seçicisi kullanılır
    if (capGoogle()) {
      const cred = await capGoogleCred();
      if (auth.currentUser && auth.currentUser.isAnonymous) {
        try { return (await linkWithCredential(auth.currentUser, cred)).user; } catch (e) { /* hesap zaten varsa normal giriş */ }
      }
      return (await signInWithCredential(auth, cred)).user;
    }
    const p = new GoogleAuthProvider(); p.setCustomParameters({ prompt: "select_account" });
    // Telefon tarayıcısı: açılır pencere yerine aynı sekmede Google'a git, seçince geri dön (pencere engellenmez)
    const yonlendir = () => { try { sessionStorage.setItem("kulis_gr", String(Date.now())); } catch (e) { } return signInWithRedirect(auth, p).then(() => new Promise(() => { })); };
    if (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) return yonlendir();
    if (auth.currentUser && auth.currentUser.isAnonymous) {
      try { return (await linkWithPopup(auth.currentUser, p, browserPopupRedirectResolver)).user; } catch (e) { /* hesap zaten varsa normal giriş */ }
    }
    try { return (await signInWithPopup(auth, p, browserPopupRedirectResolver)).user; }
    catch (e) { if (e && e.code === "auth/popup-blocked") return yonlendir(); throw e; }
  },
  // Apple ile giriş: sadece iPhone uygulamasında var (Apple, Google girişi olan iOS uygulamalarında şart koşuyor)
  appleVar() { return capIOS(); },
  async apple() {
    if (!capIOS()) throw Object.assign(new Error("Apple ile giriş sadece iPhone uygulamasında"), { code: "auth/operation-not-supported-in-this-environment" });
    const { cred } = await capAppleSonuc();
    if (auth.currentUser && auth.currentUser.isAnonymous) {
      try { return (await linkWithCredential(auth.currentUser, cred)).user; } catch (e) { /* hesap zaten varsa normal giriş */ }
    }
    return (await signInWithCredential(auth, cred)).user;
  },
  // Sitede Apple ile giriş: pencereyi g4-kapi.js açar. Jetonu kendi sunucumuz doğrular (functions: appleSiteGir), Firebase sitenin Apple kaydını kabul etmiyor
  async appleWeb(jeton, nonce) { const r = await dogrudanFn("appleSiteGir", { jeton, nonce }); const u = (await signInWithCustomToken(auth, r.data.token)).user; try { await u.reload(); } catch (e) {} return auth.currentUser || u; },
  googleDonus() { return redirectSonuc; },
  async anon() { return (await signInAnonymously(auth)).user; },
  get email() { return (auth.currentUser && auth.currentUser.email) || ""; },
  async sendLink(email) {
    // Uygulamadan istendiyse linke işaret koy: link telefonda tarayıcıda açılırsa "uygulamada aç" butonu çıksın
    // Önce kendi alan adımızdan (Brevo, kulistr.com) gönder: Hotmail/Outlook Firebase'in kendi mailini çoğu zaman teslim etmiyor.
    // Sunucu tarafı ayarlı değilse ya da hata verirse Firebase'in kendi mailine düş. Çok sık istekte hatayı aynen yukarı ilet.
    let gitti = false;
    if (location.hostname === "kulistr.com" || location.hostname === "www.kulistr.com") {
      try { await callFn("girisMaili", { email, app: IS_CAP_DB(), url: location.origin + location.pathname + (IS_CAP_DB() ? "?app=1" : "") }); gitti = true; }
      catch (e) { const c = String((e && (e.code || e.message)) || ""); if (/resource-exhausted/.test(c)) { const x = new Error("cok"); x.code = "auth/quota-exceeded"; throw x; } }
    }
    if (!gitti) {
      const url = location.origin + location.pathname + (IS_CAP_DB() ? "?app=1" : "");
      await sendSignInLinkToEmail(auth, email, { url, handleCodeInApp: true });
    }
    localStorage.setItem("kulis_mail", email);
  },
  isLink() { return isSignInWithEmailLink(auth, location.href); },
  async finishLink(emailFallback) {
    const email = localStorage.getItem("kulis_mail") || emailFallback;
    if (!email) throw new Error("no-email");
    const r = await signInWithEmailLink(auth, email, location.href);
    localStorage.removeItem("kulis_mail");
    history.replaceState(null, "", location.pathname);
    return r.user;
  },
  // Çıkınca bu telefonun bildirim kaydı da kalkar (1 Ocak 2027): eski hesabın bildirimi ve simgedeki sayısı telefona düşmeye devam ediyordu.
  // Anahtar cihazda durur: yeniden girince refreshPush kendiliğinden kaydeder. İnternet yoksa çıkış 1,5 saniyeden fazla beklemez. Test: tests/site/rozet.mjs
  async signOut() {
    stopAll();
    try { const t = localStorage.getItem("kulis_push"), u = auth.currentUser;
      if (t && u) await Promise.race([deleteDoc(doc(db, "users", u.uid, "push", t)), new Promise(r => setTimeout(r, 1500))]); } catch (e) {}
    await signOut(auth);
  },

  // ---------- Profil ----------
  async getProfile(uid) {
    const s = await Promise.race([getDoc(doc(db, "users", uid)), new Promise((_, rej) => setTimeout(() => rej(Object.assign(new Error("zaman aşımı"), { code: "timeout" })), 9000))]);
    return s.exists() ? { id: s.id, ...s.data() } : null;
  },
  longPolling: LP,
  // Yedek yol: profili Firestore'un düz REST adresinden oku (SDK bağlantısı engellendiğinde teşhis için)
  async profileExistsREST(uid) {
    const t = await auth.currentUser.getIdToken();
    const r = await fetch(`https://firestore.googleapis.com/v1/projects/kulis-1647d/databases/(default)/documents/users/${uid}?mask.fieldPaths=n`, { headers: { Authorization: "Bearer " + t } });
    if (r.status === 404) return false;
    if (!r.ok) throw Object.assign(new Error("rest " + r.status), { code: "rest-" + r.status });
    return true;
  },
  async nickFree(n) { if (/kul[iı]s|moderat|y[öo]netici|y[öo]netim|destek ekib|^admin$|31|69|([0-9].*){4}|^[0-9._-]*[0-9][0-9._-]*$/.test(n.toLocaleLowerCase("tr"))) return false; const s = await getDoc(doc(db, "nicks", n.toLocaleLowerCase("tr"))); if (s.exists() && s.data().uid !== KDB.uid) return false;
    // i ile ı aynı sayılır (functions/benzer-ad.js). Kayıt okunamazsa üyelik takılmaz, son sözü sunucu kuralı söyler.
    const iz = n.toLocaleLowerCase("tr").replace(/ı/g, "i"); if (!iz.includes("i")) return true;
    const a = await getDoc(doc(db, "adIz", iz)).catch(() => null); return !(a && a.exists()) || (a.data().u || []).includes(KDB.uid); },
  // yasaklı kelime listesi, kayıtta takma ad yazılırken bakılır (listenModeration üyelikten sonra başlar)
  async kelimeListe() { const s = await getDoc(doc(db, "config", "moderation")); return s.exists() ? s.data() : null; },
  // kayda başlarken: bu cihaz ya da e-posta banlı birinin mi (functions/yeniden.js). {engel} dönerse kayıt durur.
  async kayitKontrol() { return (await callFn("kayitKontrol", { no: cihazNo() }, { timeout: 7000 })).data || {}; },
  async createProfile(pub, priv, surum) {
    const uid = KDB.uid, b = writeBatch(db);
    b.set(doc(db, "users", uid), { ...pub, createdAt: serverTimestamp(), lastSeen: serverTimestamp() });
    const { dogum, ...privAsil } = priv || {};
    b.set(doc(db, "users", uid, "private", "info"), privAsil);
    if (dogum && dogum.il) b.set(doc(db, "users", uid, "private", "dogum"), { saat: dogum.saat || null, il: dogum.il, yak: !!dogum.yak, bilmiyor: !dogum.saat, ts: serverTimestamp() });
    if (surum) b.set(doc(db, "users", uid, "private", "onay_" + surum), { surum, ts: serverTimestamp(), yol: "kayit" });
    b.set(doc(db, "nicks", pub.n.toLocaleLowerCase("tr")), { uid });
    await b.commit();
  },
  // takma ad değiştirme hakkı: 15 günde en fazla 2. {kalan, acilis(ms): bir sonraki hakkın açılacağı zaman}
  async nickHak() {
    const s = await getDoc(doc(db, "users", KDB.uid)), d = s.exists() ? s.data() : {};
    const a = d.nA && d.nA.toMillis ? d.nA.toMillis() : 0, bb = d.nB && d.nB.toMillis ? d.nB.toMillis() : 0, P = 15 * 864e5, now = Date.now();
    const sayi = [a, bb].filter(x => x && now - x < P).length;
    return { kalan: 2 - sayi, acilis: sayi >= 2 ? a + P : (sayi === 1 ? (a && now - a < P ? a : bb) + P : 0), nB: d.nB || null };
  },
  async updateProfile(fields, oldNick) {
    const uid = KDB.uid, b = writeBatch(db);
    if (fields.n && oldNick && fields.n !== oldNick) { const s = await getDoc(doc(db, "users", uid)); fields = { ...fields, nA: (s.exists() && s.data().nB) || null, nB: serverTimestamp() }; }
    b.update(doc(db, "users", uid), fields);
    if (fields.n && oldNick && fields.n.toLocaleLowerCase("tr") !== oldNick.toLocaleLowerCase("tr")) {
      b.set(doc(db, "nicks", fields.n.toLocaleLowerCase("tr")), { uid });
      b.delete(doc(db, "nicks", oldNick.toLocaleLowerCase("tr")));
    }
    await b.commit();
    // kurucu görevi "Profilini tamamla" hemen yeniden sayılsın
    try { if (typeof window.gorevGetir === "function") setTimeout(() => window.gorevGetir(false, true), 1200); } catch (e) {}
  },
  // Yasal metin onayı: bu sürüm onaylanmış mı / onayı kaydet (users/{uid}/private/onay_<sürüm>)
  async onayVarMi(surum) { const r = await getDoc(doc(db, "users", KDB.uid, "private", "onay_" + surum)); return r.exists(); },
  async onayVer(surum) { await setDoc(doc(db, "users", KDB.uid, "private", "onay_" + surum), { surum, ts: serverTimestamp(), yol: "guncelleme" }); },
  async getPrivate() { const s = await Promise.race([getDoc(doc(db, "users", KDB.uid, "private", "info")), new Promise((_, rej) => setTimeout(() => rej(Object.assign(new Error("zaman aşımı"), { code: "timeout" })), 8000))]); return s.exists() ? s.data() : null; },
  // Gerçek üye sayısı (21 Ara 2026): listenUsers en yeni 200 kişiyi getiriyor, panelin "Toplam üye"si 200'de takılıyordu
  // yönetici: iki an arasında paylaşılan itiraf sayısı (Rekorlar ekranı; belgeleri indirmez, sadece sayar)
  async itirafSay(bas, bit) { const r = await getCountFromServer(query(collection(db, "posts"), where("ts", ">=", new Date(bas)), where("ts", "<", new Date(bit)))); return r.data().count; },
  async uyeSayisi() { const r = await getCountFromServer(collection(db, "users")); return r.data().count; },
  listenUsers(cb) {
    stop("users");
    // 21 Ara 2026: en yeni 200 kayıt yerine en son giren 300 kişi (eski ama aktif üyeler Keşfet'ten düşmesin)
    unsubs.users = onSnapshot(query(collection(db, "users"), orderBy("lastSeen", "desc"), limit(300)),
      s => cb(s.docs.map(uyeSatir), s.metadata.fromCache || s.metadata.hasPendingWrites), e => console.warn("users", e));
  },
  // Yönetim paneli için bütün üyeler (21 Ara 2026): listenUsers en yeni 200 kişiyle sınırlı, eski üyeler panelde görünmüyordu
  async tumUyeler() { const s = await getDocs(query(collection(db, "users"), orderBy("createdAt", "desc"))); return s.docs.map(uyeSatir); },
  // Hesabı ve kullanıcının bütün verisini sil (Google Play hesap silme zorunluluğu)
  async deleteEverything() {
    const uid = KDB.uid; if (!uid) return;
    stopAll();
    const wipe = async q => { const s = await getDocs(q).catch(() => null); if (s) for (const d of s.docs) await deleteDoc(d.ref).catch(() => {}); };
    await wipe(query(collection(db, "posts"), where("uid", "==", uid)));
    const an = await getDocs(collection(db, "users", uid, "anon")).catch(() => null);
    if (an) for (const d of an.docs) { await deleteDoc(doc(db, "posts", d.id)).catch(() => {}); await deleteDoc(d.ref).catch(() => {}); }
    await wipe(collection(db, "users", uid, "push"));
    await wipe(query(collection(db, "likes"), where("from", "==", uid)));
    await wipe(query(collection(db, "chats"), where("members", "array-contains", uid)));
    await wipe(collection(db, "users", uid, "notifs"));
    await wipe(collection(db, "users", uid, "blocks"));
    await wipe(collection(db, "users", uid, "kayit"));
    await wipe(collection(db, "users", uid, "kaydir"));
    await wipe(collection(db, "users", uid, "sohbetAyar"));
    await deleteDoc(doc(db, "users", uid, "settings", "main")).catch(() => {});
    await deleteDoc(doc(db, "users", uid, "gizli", "foto")).catch(() => {});
    await wipe(query(collection(db, "perde"), where("members", "array-contains", uid)));
    await KDB.deleteAccount();
    const u = auth.currentUser;
    // Apple ile girmiş kişi: Apple'daki "Apple ile giriş" bağlantısını da kopar (App Store kuralı). Olmazsa silme yine sürer.
    if (u && capIOS() && u.providerData.some(p => p.providerId === "apple.com")) {
      try { const { cred, kod } = await capAppleSonuc(); await reauthenticateWithCredential(u, cred); if (kod) await revokeAccessToken(auth, kod); } catch (e) { /* iptal ettiyse ya da olmadıysa silmeye devam */ }
    }
    try { await deleteUser(u); }
    catch (e) {
      if (e.code === "auth/requires-recent-login" && u.providerData.some(p => p.providerId === "google.com")) {
        if (capGoogle()) await reauthenticateWithCredential(u, await capGoogleCred());
        else await reauthenticateWithPopup(u, new GoogleAuthProvider(), browserPopupRedirectResolver);
        await deleteUser(u);
      } else if (e.code === "auth/requires-recent-login" && u.providerData.some(p => p.providerId === "apple.com") && capIOS()) {
        const { cred } = await capAppleSonuc();
        await reauthenticateWithCredential(u, cred);
        await deleteUser(u);
      } else { await signOut(auth); }
    }
  },
  // Yönetici: bir kullanıcının profilini ve itiraflarını sil
  async adminDeleteUser(uid, nick) {
    await setDoc(doc(db, "silinenler", uid), { by: KDB.uid, ts: serverTimestamp() }).catch(() => {});  // "yönetici sildi" işareti
    const s = await getDocs(query(collection(db, "posts"), where("uid", "==", uid)));
    for (const d of s.docs) await deleteDoc(d.ref);
    await deleteDoc(doc(db, "users", uid, "private", "info")).catch(() => {});
    if (nick) await deleteDoc(doc(db, "nicks", nick.toLocaleLowerCase("tr"))).catch(() => {});
    await deleteDoc(doc(db, "users", uid));
  },
  async adminPrivate(uid) { const [s, c] = await Promise.all([getDoc(doc(db, "users", uid, "private", "info")), getDoc(doc(db, "uyeSehir", uid)).catch(() => null)]); return s.exists() ? { ...s.data(), sehir: c && c.exists() ? c.data() : null } : null; },
  // Yaşadığı şehir (31 Aralık 2026): asıl kayıt uyeSehir/{uid} (sahibi ve yönetim okur). users.sehir sadece üye gözüksün derse dolar.
  async sehirOku() { const s = await getDoc(doc(db, "uyeSehir", KDB.uid)); return s.exists() ? { il: s.data().il, gor: s.data().gor === true } : null; },
  async sehirKaydet(x) {
    const b = writeBatch(db), r = doc(db, "uyeSehir", KDB.uid);
    if (x && x.il) b.set(r, { il: x.il, gor: !!x.gor, ts: serverTimestamp() }); else b.delete(r);
    b.update(doc(db, "users", KDB.uid), { sehir: x && x.il && x.gor ? x.il : "" });
    await b.commit();
  },
  // yönetim: şehir şehir üye sayısı { toplam, gor, l: [[il, sayı]], kim: { il: [[uid, gözüküyor mu]] } }
  async sehirListe() { const s = await getDocs(collection(db, "uyeSehir")), m = {}, kim = {}; let gor = 0; s.docs.forEach(d => { const x = d.data(); m[x.il] = (m[x.il] || 0) + 1; (kim[x.il] = kim[x.il] || []).push([d.id, x.gor === true]); if (x.gor) gor++; }); return { toplam: s.size, gor, kim, l: Object.entries(m).sort((a, b) => b[1] - a[1]) }; },
  // "son görülme" zamanını güncelle
  touch() { if (KDB.uid) return updateDoc(doc(db, "users", KDB.uid), { lastSeen: serverTimestamp() }).catch(() => {}); },
  // Son görülmesini kapatan üyenin giriş saati (27 Aralık 2026): herkesin okuduğu users belgesine değil, sadece yöneticilerin okuduğu yere yazılır
  async gizliTouch() { try { const x = await rt(); if (x && KDB.uid) await x.m.set(x.m.ref(x.d, "gizliSon/" + KDB.uid), x.m.serverTimestamp()); } catch (e) {} },
  async gizliSil() { try { const x = await rt(); if (x && KDB.uid) await x.m.remove(x.m.ref(x.d, "gizliSon/" + KDB.uid)); } catch (e) {} },
  gizliSonDinle(cb) { return KDB._denDinle("gizliSon", cb); },
  async deleteAccount() {
    const uid = KDB.uid; const me = await KDB.getProfile(uid);
    const b = writeBatch(db);
    if (me && me.n) b.delete(doc(db, "nicks", me.n.toLocaleLowerCase("tr")));
    b.delete(doc(db, "users", uid, "private", "info"));
    b.delete(doc(db, "users", uid));
    await b.commit();
  },

  // ---------- İtiraflar ----------
  listenPosts(cb, _d = 0) {
    stop("posts");
    if (AKE.uid !== KDB.uid) { AKE.uid = KDB.uid; AKE.canli = []; AKE.eski = []; AKE.son = null; AKE.bitti = false; }
    AKE.yay = () => cb([...AKE.canli, ...AKE.eski]);
    unsubs.posts = onSnapshot(query(collection(db, "posts"), orderBy("ts", "desc"), limit(AK_CANLI)),
      // bağlantı yokken Firestore "boş liste" verir: akış boş sanılıp "Burası henüz boş" yazmasın, bekçi de durmasın (23 Aralık 2026)
      s => { _d = 0; if (s.empty && s.metadata.fromCache) { getDocsFromServer(query(collection(db, "posts"), limit(1))).then(x => { if (x.empty) cb([]); }).catch(() => {}); return; }
        const l = s.docs.map(itSatir), v = new Set(l.map(p => p.id)), alt = l.length ? l[l.length - 1].ts : 0;
        // eskiler yüklenmişken yeni itiraf gelince canlı listenin sonundaki dışarıda kalır: kaybolmasın, eskilere geçer. Silinen geçmez (o, listenin sonundan daha yeni olur).
        if (AKE.eski.length && l.length >= AK_CANLI) AKE.canli.forEach(p => { if (!v.has(p.id) && p.ts && p.ts <= alt) AKE.eski.unshift(p); });
        const g = new Set(); AKE.eski = AKE.eski.filter(p => !v.has(p.id) && !g.has(p.id) && g.add(p.id));
        AKE.canli = l; if (!AKE.eski.length) { AKE.son = s.docs[s.docs.length - 1] || null; if (!s.metadata.fromCache) AKE.bitti = l.length < AK_CANLI; }
        AKE.yay(); }, e => { console.warn("posts", e); yenidenDinle(() => KDB.listenPosts(cb, _d + 1), _d); });
  },
  // Akışın sonuna gelince daha eski itiraflar (24 Aralık 2026): canlı dinlenmez, bir kez okunur. Dönen: { idler, bitti }
  async eskiItiraflar(n = 30) {
    if (!KDB.uid || !AKE.son) return { idler: [], bitti: AKE.bitti };
    if (AKE.bitti) return { idler: [], bitti: true };
    const u = KDB.uid, s = await getDocsFromServer(query(collection(db, "posts"), orderBy("ts", "desc"), startAfter(AKE.son), limit(n)));
    if (KDB.uid !== u) return { idler: [], bitti: false };
    const v = new Set([...AKE.canli, ...AKE.eski].map(p => p.id)), l = s.docs.map(itSatir).filter(p => !v.has(p.id));
    AKE.eski.push(...l); if (s.docs.length) AKE.son = s.docs[s.docs.length - 1]; AKE.bitti = s.docs.length < n;
    if (l.length) AKE.yay();
    return { idler: l.map(p => p.id), bitti: AKE.bitti };
  },
  akisEskiMi(pid) { return AKE.eski.some(p => p.id === pid); },
  // eski itirafta tepki sayısı sunucuyu beklemeden artar/azalır; gerçek sayı yazma bitince eskiTazele ile gelir
  eskiTepki(pid, yeni, eski) {
    const p = AKE.eski.find(x => x.id === pid); if (!p) return;
    p.r = { ...(p.r || {}) }; if (eski) p.r[eski] = Math.max(0, (p.r[eski] || 0) - 1); if (yeni) p.r[yeni] = (p.r[yeni] || 0) + 1;
    AKE.yay();
  },
  // eski itiraf canlı dinlenmediği için tepki, yorum, düzenleme ve silmeden sonra bir kez yeniden okunur
  async eskiTazele(pid) {
    if (!KDB.akisEskiMi(pid)) return;
    let s; try { s = await getDoc(doc(db, "posts", pid)); } catch (e) { if (e && e.code !== "unavailable") console.warn("eskiTazele", e && e.code); return; }
    const i = AKE.eski.findIndex(p => p.id === pid); if (i < 0) return;
    if (s.exists()) AKE.eski[i] = itSatir(s); else AKE.eski.splice(i, 1);
    AKE.yay();
  },
  // (19 Aralık 2026) Profilim için kişinin bütün itirafları: akış sadece son 150 itirafı dinliyor, eskiler oradan düşüyordu.
  // Adıyla yazılanlar uid ile, anonimler users/{uid}/anon listesindeki id'lerle (30'arlı gruplar) getirilir.
  async benimItiraflar(anonIds) {
    if (!KDB.uid) return [];
    const m = d => ({ id: d.id, ...d.data(), ts: ms(d.data().ts) });
    const out = (await getDocs(query(collection(db, "posts"), where("uid", "==", KDB.uid), limit(500)))).docs.map(m);
    const ids = [...new Set(anonIds || [])].slice(0, 300);
    for (let i = 0; i < ids.length; i += 30) {
      try { (await getDocs(query(collection(db, "posts"), where(documentId(), "in", ids.slice(i, i + 30))))).docs.forEach(d => out.push(m(d))); } catch (e) { console.warn("anonItiraf", e && e.code); }
    }
    return out;
  },
  // son itiraf zamanı (anonim dahil, sunucu da buraya yazar): hata mesajının doğru olması için
  async sonItirafMs() { try { const s = await getDoc(rlRef()); const v = s.exists() && s.data().postAt; return v && v.toMillis ? v.toMillis() : 0; } catch (e) { return 0; } },
  // en az bir itirafı var mı (normal ya da anonim, silinmiş olsa da yazmış sayılır): itiraf kapısı için
  async itirafVarMi() {
    if (!KDB.uid) return null;
    if (await KDB.sonItirafMs()) return true;
    const [a, b] = await Promise.all([
      getDocs(query(collection(db, "posts"), where("uid", "==", KDB.uid), where("cat", "in", ["ask", "aile", "arkadas", "is", "okul", "kimse", "soru"]), limit(1))), // avatar selfie'si itiraf sayılmaz
      getDocs(query(collection(db, "users", KDB.uid, "anon"), limit(1)))
    ]);
    return !a.empty || !b.empty;
  },
  // true: itirafım kalmadı, "hic": hiç yazmadım (sunucu yazar: functions/itiraf-durum.js). Okunamazsa kimse kilitlenmez
  listenItirafDurum(cb) { stop("itirafDurum"); unsubs.itirafDurum = onSnapshot(doc(db, "itirafDurum", KDB.uid), s => cb(s.exists() ? (s.data().hic ? "hic" : true) : false), e => { console.warn("itirafDurum", e && e.code); cb(false); }); },
  // Avatar selfie'si, üye hikâyesi, takip: functions/kare.js
  async kareIs(is, o) { return (await callFn("kareIs", { is, ...(o || {}) })).data; },
  async addPost(p, author) {
    const b = writeBatch(db), ref = doc(collection(db, "posts"));
    b.set(ref, {
      uid: KDB.uid, t: p.t, cat: p.cat, ...(p.q ? { q: String(p.q).slice(0, 200) } : {}), ...(Number.isInteger(p.kart) ? { kart: p.kart } : {}), r: { bende: 0, saril: 0, yok: 0 }, cm: 0, ts: serverTimestamp(),
      a: author // yazarın o anki herkese açık bilgileri (takma ad, burç, renk…)
    });
    stamp(b, "postAt");
    await b.commit();
    return ref.id;
  },
  // İtirafı düzenle: sadece metin, "düzenlendi" zamanıyla (kural: sadece sahibi)
  editPost(pid, t) { return updateDoc(doc(db, "posts", pid), { t, ed: serverTimestamp() }); },
  // İtiraf silinince: silinen, 15 dakika sayacını başlatan son itirafsa sayaç da sıfırlanır (yenisi hemen yazılabilir).
  // Kurallar postAt alanının kaldırılmasına zaten izin veriyor; başka bir şey değişmez. (20 Aralık 2026)
  async deletePost(pid) {
    const pRef = doc(db, "posts", pid);
    let sifirla = false;
    try {
      const [p, r] = await Promise.all([getDoc(pRef), getDoc(rlRef())]);
      const ms = v => v && v.toMillis ? v.toMillis() : 0;
      const pt = p.exists() ? ms(p.data().ts) : 0, rt = r.exists() ? ms(r.data().postAt) : 0;
      sifirla = !!(pt && rt && Math.abs(pt - rt) < 15000 && Date.now() - rt < 15 * 60e3);
    } catch (e) {}
    if (!sifirla) return deleteDoc(pRef);
    const b = writeBatch(db);
    b.delete(pRef);
    b.set(rlRef(), { postAt: deleteField() }, { merge: true });
    try { await b.commit(); } catch (e) { await deleteDoc(pRef); }
  },
  // yorum oyu: k = "up" | "down" | null (geri al); eski = önceki oyum
  async yorumOy(pid, cid, k, eski) {
    const b = writeBatch(db), cref = doc(db, "posts", pid, "comments", cid), oref = doc(db, "posts", pid, "comments", cid, "oy", KDB.uid);
    const upd = {};
    if (eski && eski !== k) upd[eski] = increment(-1);
    if (k && k !== eski) upd[k] = increment(1);
    if (!Object.keys(upd).length) return;
    b.update(cref, upd);
    if (k) b.set(oref, { k }); else b.delete(oref);
    await b.commit();
  },
  async benimOylarim(pid, cids) { const r = await Promise.all(cids.map(c => getDoc(doc(db, "posts", pid, "comments", c, "oy", KDB.uid)).then(s => [c, s.exists() ? s.data().k : null]).catch(() => [c, undefined]))); return Object.fromEntries(r.filter(x => x[1] !== undefined)); },
  async anonBegen(pid) { return (await callFn("anonBegen", { pid })).data; },
  async tepkiVerenler(pid) { return (await callFn("tepkiVerenler", { pid })).data.l || []; },
  async benimTepkim(pid) { const s = await getDoc(doc(db, "posts", pid, "reactions", KDB.uid)); return s.exists() ? s.data().k || null : null; },
  // (22 Aralık 2026) cihazlar arası aynı: alkışladıklarım, zilde görülen son an, gizlediklerim, izlediğim hikâyeler
  async benimAlkisim(pid) { const s = await getDoc(doc(db, "posts", pid, "alkis", KDB.uid)); return s.exists() ? s.data().n || 0 : 0; },
  listenSenkron(cb) { stop("senkron"); unsubs.senkron = onSnapshot(doc(db, "users", KDB.uid, "senkron", "ana"), s => { if (s.exists()) cb(s.data()); }, e => console.warn("senkron", e.code)); },
  senkronYaz(d) { const v = { ts: serverTimestamp() }; if (d.zil) v.zil = Math.round(d.zil); if (d.pz) v.pz = Math.round(d.pz); if (d.gizli && d.gizli.length) v.gizli = arrayUnion(...d.gizli); if (d.hk && d.hk.length) v.hk = arrayUnion(...d.hk);
    return setDoc(doc(db, "users", KDB.uid, "senkron", "ana"), v, { merge: true }); },
  // simgedeki sayı (h5-rozet.js)
  listenRozet(cb) { stop("rozet"); unsubs.rozet = onSnapshot(doc(db, "users", KDB.uid, "senkron", "rozet"), s => cb(s.exists() ? s.data() : null), e => console.warn("rozet", e.code)); },
  rozetYaz(n) { return setDoc(doc(db, "users", KDB.uid, "senkron", "rozet"), { n: Math.max(0, Math.min(999, Math.round(n))), k: "site", ts: serverTimestamp() }); },
  // okunan sohbetin (etiket) ya da hepsinin bekleyen telefon bildirimini kaldırır: Android'de simgedeki sayı/nokta bunlardan gelir
  async bildirimKaldir(etiket) {
    if (!capPush()) { try { const r = await navigator.serviceWorker.getRegistration(); (await r.getNotifications(etiket ? { tag: etiket } : {})).forEach(n => n.close()); } catch (e) {} return; }
    const M = window.Capacitor.Plugins.FirebaseMessaging;
    if (!etiket) return M.removeAllDeliveredNotifications();
    const { notifications } = await M.getDeliveredNotifications(), l = (notifications || []).filter(n => n.tag === etiket || n.id === etiket);
    if (l.length) await M.removeDeliveredNotifications({ notifications: l });
  },
  async react(pid, newK, oldK) {
    const b = writeBatch(db), pref = doc(db, "posts", pid), rref = doc(db, "posts", pid, "reactions", KDB.uid);
    const upd = {};
    if (oldK) upd["r." + oldK] = increment(-1);
    if (newK) upd["r." + newK] = increment(1);
    if (Object.keys(upd).length) b.update(pref, upd);
    if (newK) b.set(rref, { k: newK, uid: KDB.uid }); else b.delete(rref);
    await b.commit();
  },
  listenComments(pid, cb) {
    stop("cm");
    unsubs.cm = onSnapshot(query(collection(db, "posts", pid, "comments"), orderBy("ts", "asc"), limitToLast(200)),
      s => cb(s.docs.map(d => ({ id: d.id, ...d.data(), ts: ms(d.data().ts) }))), e => console.warn("cm", e));
  },
  stopComments() { stop("cm"); },
  async addComment(pid, t, author, re) {
    const b = writeBatch(db), c = { uid: KDB.uid, t, ts: serverTimestamp(), a: author };
    if (re && re.id && re.n) c.re = { id: String(re.id).slice(0, 40), n: String(re.n).slice(0, 20) };
    b.set(doc(collection(db, "posts", pid, "comments")), c);
    b.update(doc(db, "posts", pid), { cm: increment(1) });
    stamp(b, "cmAt");
    await b.commit();
  },
  // anonim yorum: sunucu yazar, kimliğin görünmez
  async anonYorum(pid, t, re) { const r = await callFn("anonimYorum", { pid, t, re: re && re.id ? { id: String(re.id) } : null }); return r.data; },
  listenMyAnonCm(cb) { stop("anonCm"); unsubs.anonCm = onSnapshot(collection(db, "users", KDB.uid, "anonCm"), s => cb(s.docs.map(d => d.id)), e => cb([])); },
  async deleteComment(pid, cid) {
    const b = writeBatch(db);
    b.delete(doc(db, "posts", pid, "comments", cid));
    b.update(doc(db, "posts", pid), { cm: increment(-1) });
    await b.commit();
  },

  // ---------- Bildirimler ----------
  notify(toUid, type, text, go) {
    if (!toUid || toUid === KDB.uid) return Promise.resolve();
    const ben = KDB.uid, yaz = () => {
      const b = writeBatch(db);
      b.set(doc(collection(db, "users", toUid, "notifs")), { from: ben, type, text: String(text).slice(0, 200), go: go || null, read: false, ts: serverTimestamp() });
      stamp(b, "ntAt");
      return b.commit();
    }, bekle = n => new Promise(r => setTimeout(r, n));
    // Sunucu iki bildirim arasında en az 2 sn ister (meta/rl ntAt). Tepkinin hemen ardından yorum yazınca ikincisi sessizce düşüyordu:
    // bildirimler sıraya girer, arada 2,2 sn bırakılır, sınıra takılan bir kez daha denenir (22 Aralık 2026).
    const is = notifSira.then(async () => {
      const kalan = Math.min(2200, notifSon + 2200 - Date.now()); if (kalan > 0) await bekle(kalan);
      if (KDB.uid !== ben) return;
      try { notifSon = Date.now(); await yaz() }
      catch (e) { if (e && e.code === "permission-denied") { await bekle(2400); if (KDB.uid !== ben) return; await yaz() } else throw e }
      finally { notifSon = Date.now() }
    }).catch(e => console.warn("notif", e));
    notifSira = Promise.race([is, bekle(8000)]); // bağlantı kopuksa sıradakiler takılıp kalmasın
    return is;
  },
  listenNotifs(cb, _d = 0) {
    stop("notifs");
    unsubs.notifs = onSnapshot(query(collection(db, "users", KDB.uid, "notifs"), orderBy("ts", "desc"), limit(60)),
      s => cb(s.docs.map(d => ({ id: d.id, ...d.data(), ts: ms(d.data().ts) }))), e => { console.warn("notifs", e); yenidenDinle(() => KDB.listenNotifs(cb, _d + 1), _d); });
  },
  // Silinmiş tek bir bildirim bütün paketi düşürüyordu, hiçbiri okundu olmuyordu: paket olmazsa tek tek yazılır (24 Aralık 2026)
  async markNotifsRead(ids) {
    if (!ids.length) return;
    const r = id => doc(db, "users", KDB.uid, "notifs", id), b = writeBatch(db); ids.forEach(id => b.update(r(id), { read: true }));
    try { await b.commit(); } catch (e) { if (ids.length < 2) throw e; await Promise.all(ids.map(id => updateDoc(r(id), { read: true }).catch(() => {}))); }
  },

  // ---------- Şikâyet, engel ----------
  report(key, reason, preview, extra) {
    const d = { by: KDB.uid, key, reason, preview: preview || null, status: "bekliyor", ts: serverTimestamp() };
    if (extra) { if (extra.target) d.target = extra.target; if (extra.detay) d.detay = String(extra.detay).trim().slice(0, 500); if (extra.konu) d.konu = String(extra.konu).slice(0, 60); if (extra.sec && extra.sec.length) d.sec = extra.sec.slice(0, 10).map(String); if (extra.gor && extra.gor.length) d.gor = extra.gor.slice(0, 3); if (extra.cid) d.cid = extra.cid; if (extra.mids && extra.mids.length) d.mids = extra.mids.slice(-20); if (extra.msgs && extra.msgs.length) d.msgs = extra.msgs.slice(-30); }
    return addDoc(collection(db, "reports"), d);
  },
  listenReports(cb) {
    stop("reports");
    unsubs.reports = onSnapshot(query(collection(db, "reports"), orderBy("ts", "desc"), limit(100)),
      s => cb(s.docs.map(d => ({ id: d.id, ...d.data(), ts: ms(d.data().ts) }))), e => cb(null));
  },
  // durum: "inceleniyor" (kim, ne zaman aldı) ya da kapanış sonucu (22 Aralık 2026)
  setReport(id, status) { return updateDoc(doc(db, "reports", id), status === "inceleniyor" ? { status, incBy: KDB.uid, incAt: serverTimestamp() } : { status, doneBy: KDB.uid, doneAt: serverTimestamp() }); },
  // şikâyet kartı: içerik gerçekten yok mu, yoksa okunamadı mı ayrılsın diye hata yutulmaz (getPost hatada da null döner)
  async sikayetIcerik(pid, cid) { const al = async r => { const s = await getDoc(r); return s.exists() ? { id: s.id, ...s.data(), ts: ms(s.data().ts) } : null; };
    const [p, c] = await Promise.all([al(doc(db, "posts", pid)), cid ? al(doc(db, "posts", pid, "comments", cid)) : null]); return { p, c }; },
  async sikayetOzet(id) { return (await callFn("sikayetOzet", { id })).data; },
  // Ekip içerik kaldırır: siler ve yazan üyeye sebebiyle bildirim bırakır, ikisini de sunucu yapar (23 Aralık 2026).
  // o: {tur:"itiraf",pid} | {tur:"yorum",pid,cid} | {tur:"mesaj",cid,mids} | {tur:"foto",uid} | {tur:"astro",id}; s: {sebep, not}
  // metin: üyenin okuyacağı hazır yazı (27 Aralık 2026). o.rid: hangi şikâyetten silindi, o.engelle: ikisinin konuşması da kapansın
  async icerikKaldir(o, s) { return (await callFn("icerikKaldir", { ...o, sebep: s.sebep, not: s.not || "", ...(s.metin ? { metin: s.metin } : {}) })).data; },
  // Şikâyet, Bize anlat ve canlı destek kararları (functions/karar.js)
  async sikayetIslem(is, o) { return (await callFn("sikayetIslem", { is, ...o })).data; },
  async anlatKisiler() { return (await callFn("anlatKisiler", {})).data; },
  async anlatKisiBul(rid) { return (await callFn("anlatKisiBul", { rid })).data; },
  async sikayetOku(id) { const s = await getDoc(doc(db, "reports", id)); return s.exists() ? { id: s.id, ...s.data(), ts: ms(s.data().ts) } : null; },
  async sikayetCevap(nid, t) { return (await callFn("sikayetCevap", { nid, t })).data; },
  destekEkipDinle(cb) { stop("dsEk"); unsubs.dsEk = onSnapshot(collection(db, "destekEkip"), s => { const o = {}; s.docs.forEach(d => { o[d.id] = d.data(); }); cb(o); }, () => cb({})); },
  // Moderatör: bildirilen mesajları sil (yerine "moderatör tarafından silindi" yazısı çıkar)
  async modDeleteMsgs(cid, mids) {
    const b = writeBatch(db);
    mids.forEach(id => b.update(doc(db, "chats", cid, "messages", id), { t: "", mod: true, img: deleteField(), aud: deleteField(), dur: deleteField() }));
    await b.commit();
  },
  async ban(uid, reason, aciklama, sure) { const r = await callFn("banla", { uid, reason, aciklama, sure }); return r.data; },
  async unban(uid) { const r = await callFn("banKaldir", { uid }); return r.data; },
  listenBans(cb) { stop("bans"); unsubs.bans = onSnapshot(collection(db, "bans"), s => cb(s.docs.map(d => ({ id: d.id, ...d.data() }))), e => cb([])); },
  async myBan() { try { const s = await Promise.race([getDoc(doc(db, "bans", KDB.uid)), new Promise((_, rej) => setTimeout(() => rej(new Error("zaman aşımı")), 6000))]); if (!s.exists()) return null; const d = s.data(), u = d.until && d.until.toMillis ? d.until.toMillis() : null; if (u && u <= Date.now()) return null; return { ...d, untilMs: u }; } catch (e) { return null; } },
  // Uygulama açıkken gelen ban (27 Aralık 2026). Cihazda kalmış eski kayda güvenilmez (ban kalkmış olabilir): sadece sunucudan gelen sayılır.
  banDinle(cb) { stop("banim"); if (!KDB.uid) return; unsubs.banim = onSnapshot(doc(db, "bans", KDB.uid), { includeMetadataChanges: true }, s => {
    if (s.metadata.fromCache || !s.exists()) return;
    const d = s.data(), u = d.until && d.until.toMillis ? d.until.toMillis() : null; if (u && u <= Date.now()) return;
    cb({ ...d, untilMs: u });
  }, () => {}); },
  // sahip: config/admins. Yönetici: sahip + config/mods. Moderatör: config/moderators (isMod'da)
  async isOwner() { try { const s = await getDoc(doc(db, "config", "admins")); KDB.owners = s.exists() ? (s.data().uids || []) : []; return KDB.owners.includes(KDB.uid); } catch (e) { return false; } },
  async isAdmin() { if (await KDB.isOwner()) return true; try { const s = await getDoc(doc(db, "config", "mods")); return s.exists() && (s.data().uids || []).includes(KDB.uid); } catch (e) { return false; } },
  block(uid) { return setDoc(doc(db, "users", KDB.uid, "blocks", uid), { ts: serverTimestamp() }); },
  // hesabımı askıya al / aç (sunucu yapar) ve askıdakiler listesi
  sahneDurum() { if (IS_TEST || EMU0) return Promise.reject(new Error("test")); return callFn("sahneDurum", {}).then(r => r.data); },
  sahneRolTak(rol) { return callFn("sahneRolTak", { rol: rol || null }).then(r => r.data); },
  itirafAlkis(pid) { return callFn("itirafAlkis", { pid }).then(r => r.data); },
  alkisSirasi() { if (IS_TEST || EMU0) return Promise.reject(new Error("test")); return callFn("alkisSirasi", {}).then(r => r.data); },
  // geleceğe mektup
  async mektupYaz(t, sarki, acMs, renk, simge, sor) {
    const id = doc(collection(db, "users", KDB.uid, "mektup")).id, b = writeBatch(db), ac = Timestamp.fromMillis(acMs);
    b.set(doc(db, "users", KDB.uid, "mektupIc", id), sarki ? { t, sarki } : { t });
    b.set(doc(db, "users", KDB.uid, "mektup", id), { ac, ts: serverTimestamp(), renk, simge, sor: !!sor });
    b.set(doc(db, "mektupSaati", KDB.uid + "_" + id), { uid: KDB.uid, ac });
    await b.commit(); return id;
  },
  async mektuplar() { const s = await getDocs(collection(db, "users", KDB.uid, "mektup")); return s.docs.map(d => ({ id: d.id, ...d.data(), ac: ms(d.data().ac) })); },
  async mektupIc(id) { const s = await getDoc(doc(db, "users", KDB.uid, "mektupIc", id)); return s.exists() ? s.data() : null; },
  mektupIsaret(id, f) { return updateDoc(doc(db, "users", KDB.uid, "mektup", id), f); },
  async mektupSil(id) { const b = writeBatch(db); b.delete(doc(db, "users", KDB.uid, "mektup", id)); b.delete(doc(db, "users", KDB.uid, "mektupIc", id)); await b.commit().catch(() => {}); await deleteDoc(doc(db, "mektupSaati", KDB.uid + "_" + id)).catch(() => {}); },
  async hesapAskiya(silerken) { return (await callFn("hesapAskiya", silerken ? { silerken: true } : {})).data; },
  // Hesabını silen neden gidiyor (26 Aralık 2026). Yazılamazsa ya da ağ yavaşsa silme beklemez.
  ayrilisYaz(neden, not) { return Promise.race([setDoc(doc(db, "ayrilis", KDB.uid), { tur: "sil", neden, not: String(not || "").slice(0, 500), ts: serverTimestamp() }), new Promise(r => setTimeout(r, 4000))]).catch(e => console.warn("ayrilis", e && e.code)); },
  // Hesabı silme isteği (27 Aralık 2026): 90 gün gizli bekler, dönmezse sunucu kalıcı siler. Dönen: silineceği an (ms)
  async hesapSilBekle(neden, not) { return (await callFn("hesapAskiya", { sil: true, neden, not: String(not || "").slice(0, 500) })).data.sil; },
  // silinmeyi bekliyorsa silineceği an, değilse 0
  async silmeTarihi() { const s = await getDoc(doc(db, "users", KDB.uid, "private", "silme")); return s.exists() ? ms(s.data().sil) : 0; },
  // yönetici: silme isteyenler. sil doluysa bekliyor, don doluysa geri dönmüş
  async silmeBekleyen() { const s = await getDocs(query(collection(db, "ayrilis"), where("tur", "in", ["bekle", "dondu"]), limit(1000))); return s.docs.map(d => ({ id: d.id, neden: d.data().neden || "", ts: ms(d.data().ts), sil: d.data().sil ? ms(d.data().sil) : 0, don: d.data().don ? ms(d.data().don) : 0 })); },
  async hesapAc() { return (await callFn("hesapAc", {})).data; },
  listenAskida(cb) { stop("askida"); unsubs.askida = onSnapshot(collection(db, "askida"), s => cb(s.docs.map(d => d.id)), e => cb([])); },
  listenBlocks(cb) { stop("blocks"); unsubs.blocks = onSnapshot(collection(db, "users", KDB.uid, "blocks"), s => cb(s.docs.map(d => d.id)), e => console.warn("blocks", e)); },
  // beni engelleyenler (sunucu yazar: engelAynasi). Onların itiraf ve yorumlarını göstermemek için; ekranda asla liste olarak gösterilmez
  listenEngelleyen(cb) { stop("engelleyen"); unsubs.engelleyen = onSnapshot(collection(db, "users", KDB.uid, "engelleyen"), s => cb(s.docs.map(d => d.id)), e => console.warn("engelleyen", e && e.code)); },
  // yönetici: toplu bildirim (duyuru) gönder, geçmişini oku
  async duyuru(metin, hedef, uid, kanal, konu, play, pencere) { return (await callFn("duyuruGonder", { metin, hedef, uid, kanal: kanal || "bildirim", konu: konu || "", play: play === true, pencere: pencere === true })).data; },
  // yönetici: mail durumu / otomatik mail anahtarı / örnek mail ({islem:"oto",tur,acik} | {islem:"ornek",tur} | {})
  // giriş kodu: girişli cihazda kod al, diğer cihazda kodla gir
  async girisKoduAl() { return (await callFn("girisKoduAl", {})).data; },
  // e-posta kodu: e-posta ya da takma ad yaz, maile 6 haneli kod gelsin, kodu yazıp gir (üyelik de aynı yoldan)
  async kodGonder(kim) { return (await dogrudanFn("epostaKoduGonder", { kim })).data; },
  async kodIleGir(ref, kod) { const r = await dogrudanFn("epostaKoduGir", { ref, kod }); const u = (await signInWithCustomToken(auth, r.data.token)).user; try { await u.reload(); } catch (e) {} return { user: auth.currentUser || u, yeni: !!r.data.yeni }; },
  // 22 Aralık 2026: bu çağrı da mail kodu gibi doğrudan sunucuya gider (kütüphane yolu bazı tarayıcılarda istek çıkmadan "functions/internal" veriyordu)
  async girisKoduIleGir(kod) { const r = await dogrudanFn("girisKoduKullan", { kod }); const u = (await signInWithCustomToken(auth, r.data.token)).user; try { await u.reload(); } catch (e) {} return auth.currentUser || u; },
  async etkGecmis() { return (await callFn("etkGecmis", {}, { timeout: 540000 })).data; }, // yönetici: etkileşim sayaçlarının bir kerelik geçmiş sayımı
  // üye başına mesaj sayıları: {uid: [attığı, gelen, karşılıklı yazıştığı kişi]}. Sadece sayı; kiminle yazıştığı ve mesajlar dönmez.
  async adminMesajSayilari() { return ((await callFn("adminMesajSayilari", {})).data || {}).say || {}; },
  // üye başına geldiği link ve sonradan kaç gün girdiği: {uid: [kod, farklı gün, en son kaçıncı gün]}
  async adminKaynakKalan() { return ((await callFn("adminKaynakKalan", {})).data || {}).uye || {}; },
  // beğeniler ve mesaj istekleri karşılık buluyor mu: sadece toplam sayılar, kimin kimi beğendiği dönmez
  async adminKarsilik() { return (await callFn("adminKarsilik", {})).data || null; },
  // geri dönenler ve sitede geçen süre: sadece toplam sayılar. İlk açılışta son günler hesaplandığı için uzun sürebilir.
  async adminGeriDonen() { return (await callFn("adminGeriDonen", {}, { timeout: 300000 })).data || null; },
  // yönetici denetimi: perde arkasındaki gerçek fotoğraf ve kapak. Her açılış denetim kaydına yazılır.
  async adminUyeFoto(uid) { return (await callFn("adminUyeFoto", { uid })).data || {}; },
  // üye listesi için gerçek profil fotoğrafları: { uid: veri }. Fotoğrafı olmayan listede yok. Görülenler denetim kaydına yazılır.
  async adminUyeFotolar(uids) { return (await callFn("adminUyeFotolar", { uids })).data.f; },
  // üye başına yayındaki itiraf sayısı: { adli: {uid: n}, anon: {uid: n} }. Sadece sayı; hangi anonim itirafı kimin yazdığı dönmez.
  async adminItirafSayilari() { return (await callFn("adminAnonSayilari", { tam: true })).data; },
  // 1., 100., 500., 1000. itiraf: kim yazdı, ne yazdı, kat nasıl doldu. Anonimin yazanı dönmez.
  async adminPaylasim() { return (await callFn("adminPaylasim", {})).data || null; },// Paylaşım takvimi: liste ve dosya adresleri (functions/paylasim-takvim.js), sadece yönetici
  // Premium hediyesi (functions/premium-hediye.js): { uid, ay 1-12, id, metin (boşsa bildirim gitmez) }. Sadece yönetici
  async premiumHediye(d) { return (await callFn("premiumHediye", d)).data || {}; },
  async adminPremiumlar() { return (await callFn("adminPremiumlar", {})).data || null; },
  async adminItirafKat() { return (await callFn("adminItirafKat", {})).data || null; },
  // anonim itirafın ya da (cid verilirse) altındaki anonim yorumun yazanı: sadece yöneticiye döner (moderatöre de kapalı)
  // Admin modu (functions/admin-modu.js): is = ben | karne | ad | yorum | fm | duyuruKaldir. Sadece yönetici
  async adminModu(is, d) { return (await callFn("adminModu", { ...(d || {}), is })).data || {}; },
  async akisDuyuru(d) { return (await callFn("akisDuyuru", d, { timeout: 540000 })).data || {}; },
  listenDuyuru(cb) { stop("duyuru"); unsubs.duyuru = onSnapshot(doc(db, "config", "duyuru"), s => cb(s.exists() ? s.data() : null), () => cb(null)); },
  async anonYazan(pid, cid) { return ((await callFn("adminAnonYazan", cid ? { pid, cid } : { pid })).data || {}).uid || null; },
  async mailPanel(d) { return (await callFn("mailPanel", d || {})).data; },
  // yönetici: Brevo anahtarını kaydet (config/mail istemciye okumaya kapalı), kendine deneme maili at
  async mailAyarla(key, gonderen) { await setDoc(doc(db, "config", "mail"), { key, gonderen, updatedAt: Date.now() }, { merge: true }); },
  async mailDeneme() { return (await callFn("mailDeneme", {})).data; },
  async duyuruGecmis() { const s = await getDocs(query(collection(db, "duyurular"), orderBy("ts", "desc"), limit(20))); return s.docs.map(d => ({ id: d.id, ...d.data(), ts: ms(d.data().ts) })); },
  // yönetici: aynı anda en çok kaç üye sitedeydi ({n, ts}). rekorOlc sunucuya hemen saydırır, sonra kaydı okur.
  async rekorOku() { const s = await getDoc(doc(db, "istatistik", "rekor")); return s.exists() ? s.data() : null; },
  async rekorOlc() { await callFn("erisimKaydi", { act: "rekor" }); return KDB.rekorOku(); },
  // yönetici: son N günün huni sayaçları (istatistik/YYYY-AA-GG)
  // yönetici: tam son 24 saat. Tekil sayım kayıtları (bugün ve dün) zamanına göre süzülür; şehir kaydında il de var
  async istatistik24() {
    const gk = t => new Date(t + 3 * 36e5).toISOString().slice(0, 10), now = Date.now(), sinir = now - 864e5;
    const say = {}, sehir = {};
    for (const g of [...new Set([gk(now), gk(sinir)])]) {
      const s = await getDocs(collection(db, "istatistik", g, "tekil"));
      s.docs.forEach(d => { const x = d.data() || {}; if ((x.ts || 0) < sinir) return; const id = d.id, i = id.lastIndexOf("_"); if (i < 1) return; const alan = id.slice(0, i);
        if (alan === "sehir") { if (x.il) sehir[x.il] = (sehir[x.il] || 0) + 1; return; } if (/^kw\d+$/.test(alan)) return; say[alan] = (say[alan] || 0) + 1; });
    }
    return { say, sehir, at: now };
  },
  // yönetici: huni sayıları, tek kural (her cihaz seçilen aralıkta her adımda bir kez) — sunucu hesaplar
  async huniHesap(bas, bit) { return (await callFn("huniHesap", { bas, bit })).data; },
  duyuruAcildi(did, kanal, cid) { return callFn("duyuruAcildi", { did, kanal, cid }).catch(() => {}); },
  tanitimTik(tur) { return callFn("tanitimTik", { tur: tur || "ig" }).catch(() => {}); },
  kelimeYakala(i, an) { return callFn("kelimeYakala", { i, an: an !== false }).catch(() => {}); },
  async hazirCevap() { const s = await getDoc(doc(db, "config", "hazirCevap")); return s.exists() && Array.isArray(s.data().l) ? s.data().l : []; },
  // Kayıt en son listenin üstüne yapılır: iki yönetici aynı anda düzenlerse biri ötekininkini silmesin
  hazirCevapDegis(fn) { const r = doc(db, "config", "hazirCevap"); return runTransaction(db, async tx => { const s = await tx.get(r), l = fn(s.exists() && Array.isArray(s.data().l) ? s.data().l : []); tx.set(r, { l, updatedAt: serverTimestamp() }); }); },
  // Destek adı (24 Aralık 2026): üyeye sırayla İpek, Vera, Aylin. Bir üyeye verilen ad bir daha değişmez.
  async destekIsim(uid) {
    const r = doc(db, "destekIsim", uid), s = await getDoc(r); if (s.exists()) return s.data().i;
    return runTransaction(db, async tx => {
      const sr = doc(db, "destekIsim", "_sira"), [a, b] = [await tx.get(r), await tx.get(sr)]; if (a.exists()) return a.data().i;
      const n = b.exists() ? b.data().n : 0, i = ["İpek", "Vera", "Aylin"][n % 3];
      tx.set(r, { i, by: KDB.uid, ts: serverTimestamp() }); tx.set(sr, { n: n + 1, ts: serverTimestamp() }); return i;
    });
  },
  async istatistik(n = 60) { const s = await getDocs(collection(db, "istatistik")); return s.docs.map(d => ({ gun: d.id, ...d.data() })).sort((a, b) => b.gun.localeCompare(a.gun)).slice(0, n); }, // günde 1 belge: dizin gerektirmesin diye sıralama burada
  unblock(uid) { return deleteDoc(doc(db, "users", KDB.uid, "blocks", uid)); },
  async userPub(uid) { try { const s = await getDoc(doc(db, "users", uid)); return s.exists() ? { id: s.id, ...s.data() } : null; } catch (e) { return undefined; } },
  // doğrulanmış profil rozeti: sadece moderatör/yönetici
  setVerified(uid, on) { return updateDoc(doc(db, "users", uid), { dg: !!on }); },
  // ---------- Kaydedilen itiraflar ----------
  listenSaved(cb) { stop("kayit"); unsubs.kayit = onSnapshot(collection(db, "users", KDB.uid, "kayit"), s => cb(s.docs.map(d => ({ id: d.id, ts: ms(d.data().ts) }))), e => cb([])); },
  save(pid, on) { const r = doc(db, "users", KDB.uid, "kayit", pid); return on ? setDoc(r, { ts: serverTimestamp() }) : deleteDoc(r); },
  // bir üyenin adıyla yazdığı itirafları (anonimler bu sorguya hiç girmez: uid alanları yok). Profil ekranı için, en fazla 60
  async kisiItiraflari(uid) { const s = await getDocs(query(collection(db, "posts"), where("uid", "==", uid), limit(60)));
    return s.docs.map(d => ({ id: d.id, ...d.data(), ts: ms(d.data().ts) })); },
  async getPost(pid) { try { const s = await getDoc(doc(db, "posts", pid)); return s.exists() ? { id: s.id, ...s.data(), ts: ms(s.data().ts) } : null; } catch (e) { return null; } },
  // ---------- Yazıyor / görüldü ----------
  // ---------- Anlık durum ----------
  // durum: true (açık ve ekranda) / false (arka planda) / "gizli" (son görülmesini gizlemiş: hiç kayıt tutulmaz)
  async presence(durum) {
    try {
      const x = await rt(); if (!x) return; const { m, d } = x, r = m.ref(d, "durum/" + KDB.uid);
      KDB._durum = durum;
      if (!KDB._pres) {
        KDB._pres = true;
        m.onValue(m.ref(d, ".info/connected"), s => {
          if (s.val() !== true || KDB._durum === "gizli") return;
          m.onDisconnect(r).set({ on: false, ts: m.serverTimestamp() })
            .then(() => m.set(r, { on: KDB._durum === true, ts: m.serverTimestamp() })).catch(() => {});
        });
      }
      if (durum === "gizli") { await m.onDisconnect(r).cancel().catch(() => {}); await m.remove(r).catch(() => {}); return; }
      await m.set(r, { on: durum === true, ts: m.serverTimestamp() });
    } catch (e) { console.warn("durum", e); }
  },
  // karşı tarafın durumunu dinle; dönen fonksiyon dinlemeyi bırakır
  watchPresence(uid, cb) {
    let off = () => {}, dur = false;
    rt().then(x => { if (!x || dur) return; off = x.m.onValue(x.m.ref(x.d, "durum/" + uid), s => cb(s.val()), () => cb(null)); }).catch(() => {});
    return () => { dur = true; off(); };
  },
  // Şu an ekranda açık olan sohbet: sunucu bu sohbetten gelen mesaj için telefona/bilgisayara bildirim göndermesin diye.
  // Cihaz (sekme) başına ayrı kayıt; bağlantı kopunca kendiliğinden silinir. Sadece sunucu okuyabilir.
  async bakiyor(cid) {
    try {
      const x = await rt(); if (!x) return; const { m, d } = x;
      if (!KDB._bkId) KDB._bkId = Math.random().toString(36).slice(2, 12);
      const r = m.ref(d, "bakiyor/" + KDB.uid + "/" + KDB._bkId);
      if (cid) { await m.onDisconnect(r).remove(); await m.set(r, { c: String(cid), ts: m.serverTimestamp() }); }
      else { await m.onDisconnect(r).cancel().catch(() => {}); await m.remove(r); }
    } catch (e) {}
  },
  // Denetim merkezi (23 Aralık 2026): açık ekranın adı (akış, mesajlar...). Sadece yönetici okur; kiminle konuştuğu yazılmaz. Boşsa kayıt silinir.
  async nerede(e) {
    try {
      const x = await rt(); if (!x) return; const { m, d } = x;
      if (!KDB._nrId) KDB._nrId = Math.random().toString(36).slice(2, 12);
      const r = m.ref(d, "nerede/" + KDB.uid + "/" + KDB._nrId); KDB._nrE = e || "";
      if (e) { await m.onDisconnect(r).remove(); await m.set(r, { e, ts: m.serverTimestamp() }); }
      else { await m.onDisconnect(r).cancel().catch(() => {}); await m.remove(r); }
      if (!KDB._nrBag) { // bağlantı kopup gelince sunucu kaydı silmiş olur: açık ekranı yeniden yaz
        KDB._nrBag = true; let ilk = true;
        m.onValue(m.ref(d, ".info/connected"), async s => { if (s.val() !== true) return; if (ilk) { ilk = false; return; }
          if (!KDB._nrE || !KDB.uid) return; try { const r2 = m.ref(d, "nerede/" + KDB.uid + "/" + KDB._nrId); await m.onDisconnect(r2).remove(); await m.set(r2, { e: KDB._nrE, ts: m.serverTimestamp() }); } catch (h) {} });
      }
    } catch (h) {}
  },
  // Yönetici: canlı akış ve kim nerede. cb(veri) ya da izin yoksa cb(null). Dönen fonksiyon dinlemeyi bırakır.
  // İzin listesi sunucuda (fmYetki): ilk seferde yazılmamışsa adminFmDinleyen onu yazar, sonra bir kez daha denenir.
  _denDinle(yol, cb, tur) {
    let off = null, dur = false, n = 0;
    const bas = () => rt().then(x => { if (dur) return; if (!x) { cb(null); return; } const { m, d } = x, q = yol !== "akis" ? m.ref(d, yol) : tur ? m.query(m.ref(d, "denetim/akis"), m.orderByChild("t"), m.equalTo(tur), m.limitToLast(200)) : m.query(m.ref(d, "denetim/akis"), m.limitToLast(300));
      off = m.onValue(q, s => { const l = []; if (yol !== "akis") { cb(s.val() || {}); return; } s.forEach(c => { l.push({ id: c.key, ...c.val() }); }); cb(l); }, () => { off = null; if (dur) return; if (n++) { cb(null); return; } KDB.adminFmDinleyen().catch(() => {}).then(bas); }); }).catch(() => cb(null));
    bas(); return () => { dur = true; if (off) off(); };
  },
  // tur boşsa bütün hareketlerin sonu; doluysa sadece o türün son 200 satırı (mesajlar çok olduğu için diğerleri 300 satırda kayboluyordu)
  denetimAkis(cb, tur) { return KDB._denDinle("akis", cb, tur); },
  denetimNerede(cb) { return KDB._denDinle("nerede", cb); },
  // bir üyenin son 7 gündeki hareketleri, en yeni üstte
  async denetimKisi(uid) { const x = await rt(); if (!x) return []; const { m, d } = x, s = await m.get(m.query(m.ref(d, "denetim/akis"), m.orderByChild("u"), m.equalTo(uid), m.limitToLast(200))), l = []; s.forEach(c => { l.push({ id: c.key, ...c.val() }); }); return l.reverse(); },
  // Denetim kaydı: son 100 satır canlı, eskisi sayfa sayfa
  denetimKayit(cb) { return onSnapshot(query(collection(db, "denetim"), orderBy("ts", "desc"), limit(100)), s => cb(s.docs.map(d => ({ id: d.id, ...d.data(), ts: ms(d.data().ts) }))), e => { console.warn("denetim", e && e.code); cb(null); }); },
  async denetimEski(once, n = 200) { const s = await getDocs(query(collection(db, "denetim"), where("ts", "<", Timestamp.fromMillis(once)), orderBy("ts", "desc"), limit(n))); return s.docs.map(d => ({ id: d.id, ...d.data(), ts: ms(d.data().ts) })); },
  async denetimKayitKisi(uid) { const l = await Promise.all([["by", "=="], ["he", "=="], ["uy", "array-contains"]].map(([k, i]) => getDocs(query(collection(db, "denetim"), where(k, i, uid), limit(300))))), o = {}; l.flatMap(s => s.docs).forEach(d => { o[d.id] = { id: d.id, ...d.data(), ts: ms(d.data().ts) }; }); return Object.values(o).sort((x, y) => y.ts - x.ts); },
  // Kulis FM: şu an dinliyorum kaydı (cihaz başına). Artı sayı = dinlemeye başladığı an.
  // 29 Aralık 2026: telefon kilitlenince bağlantı kopuyor ama müzik çalıyor. Kopunca kayıt silinmez, EKSİ sayıya döner (= son görüldüğü an, dakikada bir tazelenir).
  // Eski sürümler ve sunucu eksi sayıyı saymaz. Durdur'a basınca ya da sayfa kapanınca kayıt tamamen silinir.
  _fmIz(m, r) { return m.onDisconnect(r).set(-Date.now()); },
  async fmDinliyor(on) {
    try {
      const x = await rt(); if (!x) return; const { m, d } = x;
      if (!KDB._fmId) KDB._fmId = Math.random().toString(36).slice(2, 12);
      const r = m.ref(d, "fmDinle/" + KDB.uid + "/" + KDB._fmId);
      KDB._fmOn = !!on;
      if (on) {
        if (!KDB._fmBas) KDB._fmBas = Date.now() - 6000; // başlama zamanı (yeniden yazarken korunur; kural "şimdiden ileri olamaz" der)
        await KDB._fmIz(m, r); await m.set(r, m.serverTimestamp());
        // 16 Aralık 2026: telefon kilitlenince ya da başka uygulamaya geçince bağlantı kopar, sunucu kaydı eksiye çevirir, müzik ise çalmaya devam eder.
        // Bağlantı geri gelince hâlâ dinliyorsa kaydı yeniden yaz (başlama zamanını koruyarak).
        if (!KDB._fmBagli) {
          KDB._fmBagli = true; let ilk = true;
          m.onValue(m.ref(d, ".info/connected"), async sn => {
            if (ilk) { ilk = false; return; }
            if (sn.val() !== true || !KDB._fmOn || !KDB.uid) return;
            try { const r2 = m.ref(d, "fmDinle/" + KDB.uid + "/" + KDB._fmId); await KDB._fmIz(m, r2); await m.set(r2, Math.min(KDB._fmBas, Date.now() - 6000)); } catch (e) {}
          });
          setInterval(() => { if (KDB._fmOn && KDB.uid) try { KDB._fmIz(m, m.ref(d, "fmDinle/" + KDB.uid + "/" + KDB._fmId)).catch(() => {}); } catch (e) {} }, 60000);
          addEventListener("pagehide", e => { if (e.persisted || !KDB._fmOn || !KDB.uid) return; try { const r3 = m.ref(d, "fmDinle/" + KDB.uid + "/" + KDB._fmId); m.onDisconnect(r3).remove().catch(() => {}); m.remove(r3).catch(() => {}); } catch (h) {} });
          // bu üyenin eskiden kalmış, süresi geçmiş kopuk kayıtlarını temizle
          m.get(m.ref(d, "fmDinle/" + KDB.uid)).then(sn => sn.forEach(c => { const v = c.val(); if (c.key !== KDB._fmId && typeof v === "number" && v < 0 && -v < Date.now() - 54e5) m.remove(c.ref).catch(() => {}); })).catch(() => {});
        }
      }
      else { KDB._fmBas = 0; await m.onDisconnect(r).cancel().catch(() => {}); await m.remove(r); }
    } catch (e) {}
  },
  // Yönetici: canlı yayın konusu (+ istenirse herkese bildirim). Dönüş: {konu, gitti, atlandi?, kalanDk?}
  fmYayin(konu, bildir) { return callFn("fmYayin", { konu: String(konu || ""), bildir: !!bildir }).then(r => r.data || {}); },
  adminFmDinleyen() { return callFn("adminFmDinleyen", {}).then(r => r.data || { kisi: 0 }); },
  // Yönetici: fmDinle'yi canlı dinle (kim dinliyor). cb({uid:{cihaz:ts}}) ya da izin yoksa cb(null). Döndürdüğü fonksiyon dinlemeyi bırakır.
  adminFmKimDinle(cb) {
    let off = null, dur = false;
    rt().then(x => { if (dur) return; if (!x) { cb(null); return; } const { m, d } = x;
      off = m.onValue(m.ref(d, "fmDinle"), s => cb(s.val() || {}), () => cb(null));
    }).catch(() => cb(null));
    return () => { dur = true; if (off) { try { off(); } catch (e) {} off = null; } };
  },
  // Kulis FM canlı sohbet: son 50 mesajı canlı dinle (cb(liste)); yazma/silme/susturma sunucudan
  fmSohbetDinle(cb) {
    let off = null, dur = false;
    rt().then(x => { if (dur) return; if (!x) { cb(null); return; } const { m, d } = x;
      off = m.onValue(m.query(m.ref(d, "fmSohbet"), m.orderByKey(), m.limitToLast(50)), s => { const l = []; s.forEach(c => { const v = c.val() || {}; l.push({ id: c.key, u: v.u, n: v.n, c: v.c, t: v.t, ts: v.ts, r: (v.r && typeof v.r === "object") ? v.r : {} }); }); cb(l); }, () => cb(null));
    }).catch(() => cb(null));
    return () => { dur = true; if (off) off(); };
  },
  fmSohbetYaz(t) { return callFn("fmSohbetYaz", { t }).then(r => r.data); },
  fmSohbetSil(o) { return callFn("fmSohbetSil", o || {}).then(r => r.data); },
  fmTepki(id, e) { return callFn("fmTepki", { id, e: e === null || e === undefined ? null : e }).then(r => r.data); },
  fmSustur(uid, dk) { return callFn("fmSustur", { uid, dk }).then(r => r.data); },
  async typingRt(cid, on) {
    try {
      const x = await rt(); if (!x) return; const { m, d } = x, r = m.ref(d, "yaz/" + cid + "/" + KDB.uid);
      if (on) { await m.set(r, on === "ses" ? -Date.now() : m.serverTimestamp()); // eksi: ses kaydediyor (h11-ses.js)
        m.onDisconnect(r).remove().catch(() => {}); }
      else await m.remove(r);
    } catch (e) {}
  },
  watchTyping(cid, uid, cb) {
    let off = () => {}, dur = false;
    rt().then(x => { if (!x || dur) return; off = x.m.onValue(x.m.ref(x.d, "yaz/" + cid + "/" + uid), s => cb(s.val()), () => cb(null)); }).catch(() => {});
    return () => { dur = true; off(); };
  },
  typing(cid) { return updateDoc(doc(db, "chats", cid), { ["ty." + KDB.uid]: Date.now() }).catch(() => {}); },
  seen(cid) { return updateDoc(doc(db, "chats", cid), { ["seen." + KDB.uid]: Date.now() }).catch(() => {}); },

  // ---------- Sohbet ----------
  chatId,
  listenChats(cb, _d = 0) {
    stop("chats");
    try { mkYenidenGonder(); } catch (e) {}
    unsubs.chats = onSnapshot(query(collection(db, "chats"), where("members", "array-contains", KDB.uid)),
      s => { s.docs.forEach(d => { const x = d.data(), e = SOH[d.id]; SOH[d.id] = { n: x.n, n0: x.n0, pu: Math.max(x.pu || 0, (e && e.pu) || 0), pm: { ...(e && e.pm), ...x.pm } }; });
        cb(s.docs.map(d => ({ id: d.id, ...d.data(), lastAt: ms(d.data().lastAt) }))); }, e => { console.warn("chats", e); yenidenDinle(() => KDB.listenChats(cb, _d + 1), _d); });
  },
  async startChat(toUid, fromText, first) {
    const cid = chatId(KDB.uid, toUid), ref = doc(db, "chats", cid);
    const ex = await getDoc(ref).catch(() => null);
    if (ex && ex.exists()) { await KDB.sendMsg(cid, first); return cid; }
    await KDB.hakAl("sohbet", toUid);
    // 1) isteği aç  2) ilk mesajı normal mesaj gibi gönder (sohbet sayacı n bir artar).
    // İkisini tek pakette yazmak, mesaj kuralındaki "önceki sayaç + 1" şartına takılıyordu (sohbet henüz yoktu) → 3-7 Aralık arası yeni istekler gitmedi.
    const b = writeBatch(db);
    b.set(ref, { members: [KDB.uid, toUid].sort(), reqBy: KDB.uid, status: "wait", match: false, from: fromText || null, last: first, lastBy: KDB.uid, lastAt: serverTimestamp() });
    stamp(b, "chAt");
    await b.commit();
    await KDB.sendMsg(cid, first); // hız sınırına takılırsa mesaj kuyruğu kendisi tekrar dener
    return cid;
  },
  acceptChat(cid) { return updateDoc(doc(db, "chats", cid), { status: "open" }); },
  declineChat(cid) { return deleteDoc(doc(db, "chats", cid)); },
  // ---------- Kulis Ekibi yazışması ----------
  listenEkipThread(cb) { stop("ekipT"); unsubs.ekipT = onSnapshot(doc(db, "ekip", KDB.uid), s => cb(s.exists() ? { ...s.data(), lastAt: s.data().lastAt ? ms(s.data().lastAt) : Date.now() } : null), e => cb(null)); },
  listenEkipThreads(cb) { stop("ekipL"); unsubs.ekipL = onSnapshot(query(collection(db, "ekip"), orderBy("lastAt", "desc"), limit(100)), s => cb(s.docs.map(d => ({ id: d.id, ...d.data(), lastAt: d.data().lastAt ? ms(d.data().lastAt) : Date.now() }))), e => cb([])); },
  listenEkipMsgs(uid, cb) { stop("ekipM"); unsubs.ekipM = onSnapshot(query(collection(db, "ekip", uid, "m"), orderBy("ts", "asc"), limitToLast(300)), s => cb(s.docs.map(d => ({ id: d.id, ...d.data(), bk: d.metadata.hasPendingWrites, ts: d.data().ts ? ms(d.data().ts) : Date.now() }))), e => cb([])); },
  stopEkipMsgs() { stop("ekipM"); },
  // staff: yönetici/moderatör olarak yaz; değilse kullanıcı kendi yazışmasına cevap verir
  // o: { id belge kimliği (tekrar denemede aynı mesaj iki kez gitmesin), ad destek adı, img ekran görüntüsü, c telefon türü }
  ekipSend(uid, t, role, o) {
    o = o || {}; const staff = !!role, b = writeBatch(db), m = { from: KDB.uid, staff, t, ts: serverTimestamp() }, kol = collection(db, "ekip", uid, "m");
    if (staff) { m.role = role; if (o.ad) m.ad = o.ad; } else { if (o.img) m.img = o.img; if (o.c) m.c = o.c; }
    b.set(o.id ? doc(kol, o.id) : doc(kol), m);
    b.set(doc(db, "ekip", uid), { uid, last: t.slice(0, 120), lastAt: serverTimestamp(), lastBy: KDB.uid, lastStaff: staff, staffUnread: !staff, userUnread: staff }, { merge: true });
    if (!staff) stamp(b, "msgAt");
    return b.commit();
  },
  yeniEkipId(uid) { return doc(collection(db, "ekip", uid, "m")).id; },
  // destek adları (28 Aralık 2026): { uid: ad }
  async destekAdlar() { const s = await getDocs(query(collection(db, "destekAd"), limit(60))), o = {}; s.docs.forEach(d => { o[d.id] = d.data().i; }); return o; },
  destekAdYaz(uid, i) { return setDoc(doc(db, "destekAd", uid), { i, by: KDB.uid, ts: serverTimestamp() }); },
  ekipRead(uid, staff) { return updateDoc(doc(db, "ekip", uid), staff ? { staffUnread: false } : { userUnread: false }).catch(() => {}); },
  // ---------- Kulis Destek Ekibi (19 Aralık 2026) ----------
  async destekBilgi() { return (await callFn("destekBilgi", {})).data; },
  async destekSor(t, g) { return (await callFn("destekSor", { t, g })).data; },
  async destekAktar(o) { return (await callFn("destekAktar", o)).data; },
  async destekTalep(islem) { return (await callFn("destekTalep", { islem })).data; },
  destekGeri(iyi) { return callFn("destekGeri", { iyi: !!iyi }).catch(() => {}); },
  async destekSSS() { const s = await getDocs(query(collection(db, "destekSSS"), limit(60))); return s.docs.map(d => ({ id: d.id, ...d.data(), ts: d.data().ts ? ms(d.data().ts) : 0 })); },
  async destekCevrimici() { const s = await getDocs(query(collection(db, "destekDurum"), where("ts", ">", Timestamp.fromMillis(Date.now() - 10 * 60e3)), limit(1))); return !s.empty; },
  destekBenCevrimici(acik) { const r = doc(db, "destekDurum", KDB.uid); return acik ? setDoc(r, { ts: serverTimestamp() }) : deleteDoc(r); },
  destekAc(uid) { return updateDoc(doc(db, "ekip", uid), { durum: "bekl" }); },
  destekKapat(uid) { return updateDoc(doc(db, "ekip", uid), { durum: "kapali", kapAt: serverTimestamp(), kapBy: KDB.uid }); },
  async destekBilinmeyen() { const s = await getDocs(query(collection(db, "destekBilinmeyen"), orderBy("n", "desc"), limit(25))); return s.docs.map(d => ({ id: d.id, ...d.data() })).filter(x => !x.cevaplandi); },
  destekBilinmeyenTamam(id) { return updateDoc(doc(db, "destekBilinmeyen", id), { cevaplandi: true }); },
  destekSSSEkle(o) { return addDoc(collection(db, "destekSSS"), { s: o.s, c: o.c, git: o.git || "", vitrin: !!o.vitrin, ekleyen: KDB.uid, ts: serverTimestamp() }); },
  // (19 Aralık 2026) talep etiketleri (sadece ekip)
  listenDestekEtiket(cb) { stop("dsEt"); unsubs.dsEt = onSnapshot(collection(db, "destekEtiket"), s => { const o = {}; s.docs.forEach(d => { const x = d.data(); o[d.id] = { e: Array.isArray(x.e) ? x.e : [], by: x.by, ts: x.ts && x.ts.toMillis ? x.ts.toMillis() : Date.now() }; }); cb(o); }, () => cb({})); },
  destekEtiketYaz(uid, e) { const l = [...new Set((e || []).map(x => String(x).trim().slice(0, 30)).filter(Boolean))].slice(0, 6); return l.length ? setDoc(doc(db, "destekEtiket", uid), { e: l, by: KDB.uid, ts: serverTimestamp() }) : deleteDoc(doc(db, "destekEtiket", uid)); },
  destekSSSSil(id) { return deleteDoc(doc(db, "destekSSS", id)); },
  async destekIst(gun) { const s = await getDoc(doc(db, "istatistik", "destek_" + gun)); return s.exists() ? s.data() : {}; },
  async destekLog(n = 30, once = 0) { const s = await getDocs(query(collection(db, "destekLog"), orderBy("ts", "desc"), ...(once ? [where("ts", "<=", Timestamp.fromMillis(once))] : []), limit(n))); return s.docs.map(d => ({ id: d.id, ...d.data(), ts: d.data().ts ? ms(d.data().ts) : 0 })); },
  // ---------- Perde ----------
  listenPerde(cb) {
    stop("perde");
    unsubs.perde = onSnapshot(query(collection(db, "perde"), where("members", "array-contains", KDB.uid)),
      s => cb(s.docs.map(d => ({ id: d.id, ...d.data(), bk: d.metadata.hasPendingWrites, ts: d.data().ts ? ms(d.data().ts) : Date.now() }))), e => console.warn("perde", e));
  },
  // en son izlediğim perde açılışının zamanı (hesapta, bütün cihazlarda ortak). Önbellekten değil sunucudan okunur; kayıt yoksa null
  async perdeSon() { const s = await getDocFromServer(doc(db, "users", KDB.uid, "senkron", "ana")); const v = s.exists() ? s.data().pz : null; return typeof v === "number" ? v : null; },
  perdeIste(other) {
    const m = [KDB.uid, other].sort(), b = writeBatch(db);
    b.set(doc(db, "perde", m.join("_")), { members: m, by: KDB.uid, status: "istek", ts: serverTimestamp() });
    return b.commit();
  },
  perdeKabul(other) { return updateDoc(doc(db, "perde", chatId(KDB.uid, other)), { status: "acik", ts: serverTimestamp() }); },
  perdeKapat(other) { return deleteDoc(doc(db, "perde", chatId(KDB.uid, other))); },
  async perdeFoto(uid) { const r = await callFn("perdeFoto", { uid }); return r.data || {}; },
  async getReal() { const s = await getDoc(doc(db, "users", KDB.uid, "gizli", "foto")); return s.exists() ? s.data() : null; },
  saveReal(av, banner) { return setDoc(doc(db, "users", KDB.uid, "gizli", "foto"), { av: av || null, banner: banner || null, ts: serverTimestamp() }).then(r => { try { if (typeof window.gorevGetir === "function") setTimeout(() => window.gorevGetir(false, true), 1200); } catch (e) {} return r; }); },
  adminDelReal(uid) { return deleteDoc(doc(db, "users", uid, "gizli", "foto")); },
  // TURN bilgisi arama anında sunucudan (turnAl) gelir; sunucu fonksiyonu yoksa eski yoldan okunur
  async getTurn(peer) {
    if (peer) { try { const r = await callFn("turnAl", { peer }); if (r.data && r.data.u) return r.data; } catch (e) { if (e && e.code === "functions/permission-denied") return null; } }
    try { const s = await getDoc(doc(db, "config", "turn")); return s.exists() ? s.data() : null; } catch (e) { return null; }
  },
  // Dosya yükle: dir "p" (profil görselleri) ya da "m" (mesaj ekleri). İndirme bağlantısını döndürür.
  async upload(dir, blob, ext) {
    const { getStorage, ref: sRef, uploadBytes, getDownloadURL } = await fbStE(); const st = getStorage(app);
    // fotoğrafın eni-boyu dosya adında (_800x1000): sohbette yüklenmeden yeri ayrılır, ekran kaymaz (20 Aralık 2026)
    const boy = blob && blob._w > 0 && blob._h > 0 ? "_" + Math.round(blob._w) + "x" + Math.round(blob._h) : blob && /^[0-9a-z]{40}$/.test(blob._dl || "") ? "_d" + blob._dl : ""; // sesin dalgası da adında (h11-ses.js)
    const name = Date.now().toString(36) + Math.random().toString(36).slice(2, 10) + boy + "." + ext;
    const r = sRef(st, `${dir}/${KDB.uid}/${name}`);
    await uploadBytes(r, blob, { contentType: blob.type, cacheControl: "public,max-age=31536000" });
    const u = await getDownloadURL(r);
    // test (emülatör): bağlantı gerçek biçimine çevrilir, test tarayıcısı onu emülatöre yönlendirir (canlıda EMU hep false)
    return EMU ? u.replace(/^http:\/\/(127\.0\.0\.1|localhost):9199/, "https://firebasestorage.googleapis.com") : u;
  },
  // ---------- Kulis Hikâyeleri (11 Aralık 2026) ----------
  // hikayeler/{id}: yöneticinin attığı 24 saatlik hikâyeler. Dosya h/{uid}/... altında.
  // hikayeGor/{hid}/k/{uid}: kim gördü (kişi kendi kaydını bir kez yazar, sadece yönetici okur).
  listenHikayeler(cb) {
    stop("hk");
    unsubs.hk = onSnapshot(query(collection(db, "hikayeler"), where("bitis", ">", new Date()), orderBy("bitis", "asc"), limit(30)),
      s => cb(s.docs.map(d => ({ id: d.id, ...d.data(), ts: ms(d.data().ts), bitis: ms(d.data().bitis) }))), e => { console.warn("hk", e); cb([]); });
  },
  async hikayeYukle(file, tur) {
    await auth.currentUser.getIdToken(true).catch(() => {});// yönetici damgası jetona gelsin (dosya kuralı buna bakar)
    const { getStorage, ref: sRef, uploadBytes, getDownloadURL } = await fbSt(); const st = getStorage(app);
    const ext = tur === "video" ? ((file.type.split("/")[1] || "mp4").replace("quicktime", "mov")) : "jpg";
    const r = sRef(st, `h/${KDB.uid}/${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}.${ext}`);
    await uploadBytes(r, file, { contentType: file.type, cacheControl: "public,max-age=86400" });
    return await getDownloadURL(r);
  },
  hikayeEkle(h) {
    return addDoc(collection(db, "hikayeler"), { tur: h.tur, url: h.url, sure: Math.max(1, Math.min(60, Math.round(h.sure || 5))), metin: String(h.metin || "").slice(0, 120),
      by: KDB.uid, ts: serverTimestamp(), bitis: new Date(Date.now() + 24 * 3600e3) });
  },
  hikayeSil(id) { return deleteDoc(doc(db, "hikayeler", id)); },
  hikayeGordum(hid, n) { return setDoc(doc(db, "hikayeGor", hid, "k", KDB.uid), { ts: serverTimestamp(), n: String(n || "").slice(0, 20) }).catch(() => {}); },
  async hikayeGorenler(hid) {
    const s = await getDocs(query(collection(db, "hikayeGor", hid, "k"), orderBy("ts", "desc"), limit(1000)));
    return s.docs.map(d => ({ uid: d.id, n: d.data().n || "", ts: ms(d.data().ts) }));
  },
  // Perde arkası görsel: herkese açık bağlantı OLUŞTURULMAZ, sadece depodaki yol döner
  async uploadReal(blob) {
    const { getStorage, ref: sRef, uploadBytes, getDownloadURL } = await fbSt(); const st = getStorage(app);
    const path = `r/${KDB.uid}/${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}.jpg`;
    await uploadBytes(sRef(st, path), blob, { contentType: "image/jpeg" });
    return path;
  },
  // Fotoğraf ya da sesli mesaj gönder
  // yazildi: belge yazıldığı an (ekrandaki "yükleniyor" önizlemesi o an kalkar, aynı fotoğraf iki kez görünmez)
  // belge kimliği bir kez alınır: tekrar denemede aynı belgeye yazılır, aynı fotoğraf iki kez gitmez
  yeniMesajId(cid) { return doc(collection(db, "chats", cid, "messages")).id; },
  sendMedia(cid, m, yazildi, sabitId) { const id = sabitId || doc(collection(db, "chats", cid, "messages")).id; return mkGonder(() => { const p = KDB._sendMedia(cid, m, id); try { yazildi && yazildi(); } catch (e) {} return p; }, null, [cid, id]); },
  async _sendMedia(cid, m, id) {
    const b = writeBatch(db), d = { uid: KDB.uid, t: m.t || "", ts: serverTimestamp() };
    if (m.img) d.img = m.img;
    if (m.img && m.tek) { d.tek = true; d.t = ""; }
    if (m.aud) { d.aud = m.aud; d.dur = Math.max(1, Math.min(120, Math.round(m.dur || 1))); if (m.re) d.re = m.re; }
    const ref = id ? doc(db, "chats", cid, "messages", id) : doc(collection(db, "chats", cid, "messages"));
    b.set(ref, d);
    b.update(doc(db, "chats", cid), { last: m.img ? (m.tek ? "① Fotoğraf" : "📷 Fotoğraf") : "🎤 Sesli mesaj", lastBy: KDB.uid, lastAt: serverTimestamp(), n: increment(1) });
    stamp(b, "msgAt");
    await b.commit();
    return ref.id;
  },
  // ss: iPhone uygulamasında ekran görüntüsü alınınca sohbete düşen haber (h9-ekran-goruntusu.js). Normal mesaj kuyruğundan gider.
  sendMsg(cid, t, re, g, ss) {
    const kayit = { k: doc(collection(db, "chats", cid, "messages")).id, cid, t, re: re || null, g: g || null, ...(ss ? { ss: true } : {}), at: Date.now(), sahip: KDB.uid };
    MK.bek.push(kayit); mkKaydet();
    // sırada bekleyecekse (öncekiler daha gitmedi) hemen saat simgesiyle görünsün; hemen yazıldıysa Firestore kendisi gösterir
    setTimeout(() => { if (!kayit.yazildi) mkTazele(cid); }, 0);
    return mkGonder(() => mesajYaz(cid, t, re, g, kayit.k, ss), kayit);
  },
  // gidemeyen mesaj: tekrar dene / sil (sohbet ekranındaki "Gönderilemedi" satırı)
  mesajTekrar(k) {
    const x = MK.bek.find(y => y.k === k); if (!x || !x.hata) return Promise.resolve();
    x.hata = false; x.at = Date.now(); mkKaydet(); mkTazele(x.cid);
    return mkGonder(() => mesajYaz(x.cid, x.t, x.re, x.g, x.k), x);
  },
  bekleyenSil(k) { const x = MK.bek.find(y => y.k === k); MK.bek = MK.bek.filter(y => y.k !== k); mkKaydet(); if (x) mkTazele(x.cid); },
  bekleyenVar(cid) { return MK.bek.some(x => x.cid === cid && (!x.sahip || x.sahip === KDB.uid)); },
  // ---- Sohbet oyunları (chats/{cid}/oyunlar) ----
  // Davet: oyun belgesi + sohbete davet kartı mesajı tek pakette gider (mesaj sayacı ve hız sınırı normal mesaj gibi).
  oyunDavet(...a) { let id = null; return mkGonder(async () => { id = await KDB._oyunDavet(...a); }, null, null, a[0]).then(() => id); },
  async _oyunDavet(cid, k, to, st, sira, metin) {
    const b = writeBatch(db), g = doc(collection(db, "chats", cid, "oyunlar"));
    b.set(g, { k, by: KDB.uid, to, du: "davet", sira: sira || "", st: JSON.stringify(st || {}), kaz: "", v: 0, ts: serverTimestamp(), at: serverTimestamp() });
    b.set(doc(collection(db, "chats", cid, "messages")), { uid: KDB.uid, t: metin, ts: serverTimestamp(), oy: { id: g.id, k, tip: "davet" } });
    b.update(doc(db, "chats", cid), { last: metin.slice(0, 120), lastBy: KDB.uid, lastAt: serverTimestamp(), n: increment(1) });
    stamp(b, "msgAt");
    await b.commit();
    return g.id;
  },
  // Hamle: güncel belgeyi okur, fn(oyun) yeni alanları döner (ya da null: değişiklik yok). Sürüm (v) bir artar.
  async oyunYaz(cid, gid, fn) {
    const ref = doc(db, "chats", cid, "oyunlar", gid);
    return runTransaction(db, async tx => {
      const d = await tx.get(ref);
      if (!d.exists()) throw Object.assign(new Error("oyun yok"), { code: "not-found" });
      const o = d.data(); let st = {}; try { st = JSON.parse(o.st || "{}"); } catch (e) {}
      const y = fn({ ...o, id: gid, st });
      if (!y) return null;
      const g = { v: (o.v || 0) + 1, at: serverTimestamp() };
      if ("st" in y) g.st = JSON.stringify(y.st);
      ["du", "sira", "kaz"].forEach(k => { if (k in y) g[k] = y[k]; });
      tx.update(ref, g);
      return y;
    });
  },
  // Oyun bitince sohbete sonuç kartı (normal mesaj gibi sayılır). Hız sınırına takılırsa bir kez daha dener.
  async oyunSonucKarti(cid, gid, k, metin) {
    const yaz = async () => { const b = writeBatch(db);
      b.set(doc(collection(db, "chats", cid, "messages")), { uid: KDB.uid, t: metin, ts: serverTimestamp(), oy: { id: gid, k, tip: "sonuc" } });
      b.update(doc(db, "chats", cid), { last: metin.slice(0, 120), lastBy: KDB.uid, lastAt: serverTimestamp(), n: increment(1) });
      stamp(b, "msgAt"); await b.commit(); };
    await mkGonder(yaz);
  },
  listenOyunlar(cid, cb) {
    stop("oyunlar");
    unsubs.oyunlar = onSnapshot(query(collection(db, "chats", cid, "oyunlar"), orderBy("ts", "desc"), limit(40)),
      s => cb(s.docs.map(d => { const o = d.data(); let st = {}; try { st = JSON.parse(o.st || "{}"); } catch (e) {} return { id: d.id, ...o, st, ts: ms(o.ts), at: ms(o.at) }; })),
      e => { console.warn("oyunlar", e); cb(null); });
  },
  stopOyunlar() { stop("oyunlar"); },
  // ---- Sohbet serisi ----
  seriKurtar(cid) { return callFn("seriKurtar", { cid }).then(r => r.data); },
  async seriHakKullandi() { const d = await getDoc(doc(db, "users", KDB.uid, "meta", "seriKurtar")).catch(() => null); return d && d.exists() ? (d.data().ay || "") : ""; },
  // (20 Aralık 2026) WhatsApp gibi: sohbet son 50 mesajla açılır, yukarı kaydırınca 50'şer eski mesaj gelir (mesajDahaYukle).
  // Eskiden son 500 mesajın hepsi geliyor ve her değişiklikte hepsi elden geçiyordu: telefonda sohbet geç açılıyor, yazarken takılıyordu.
  // sonAt: sohbet listesindeki son mesaj zamanı. Cihazdaki kopyanın en yeni mesajı bundan eskiyse kopya eksiktir (eksik: true):
  // ekran onu "son mesaj" gibi göstermez, altta "yükleniyor" çıkar, bağlantı beklemeden tazelenir (21 Aralık 2026).
  listenMsgs(cid, cb, n, sonAt, _devam) {
    n = n || 50;
    let son = [], taban = [], dusen = [], bekci = null, tazelendi = false, hepsi, cache = true, sunucuGeldi = false, yerelId = new Set();
    const eski = _devam ? unsubs.msgs : null, eskiLimit = MK.limit;
    if (!_devam) stop("msgs");
    const L = MK.limit = { cid, cb, n, sonAt, yukleniyor: !!_devam };
    // kendi gönderdiğimiz (sunucuyla daha eşitlenmemiş) mesajlar sayılmaz: onlar yeni ama aradaki mesajlar hâlâ eksik olabilir
    const eksikMi = () => { if (!cache || !sonAt) return false; const k = son.filter(x => !yerelId.has(x.id)); const l = k.length ? k[k.length - 1].ts || 0 : 0; return l + 1500 < sonAt; };
    // (22 Aralık 2026) Sunucuya daha ulaşmamış mesajın saati telefonun saatinden tahmin edilir. Telefonun saati geriyse yeni mesaj, karşıdan
    // az önce gelen mesajın (ya da kendi fotoğrafının) ÜSTÜNDE görünüp onaylanınca aşağı atlıyordu. Bekleyen mesaj, ilk görüldüğü anda
    // onaylanmış son mesajdan sonraya konur ve onaylanana kadar yerini korur.
    const bekSaat = new Map(), saatDuzelt = l => {
      const sonOnay = l.reduce((m, x) => x._pw ? m : Math.max(m, x.ts || 0), 0);
      l.filter(x => x._pw).sort((a, b) => (a.ts || 0) - (b.ts || 0)).forEach(x => { if (!bekSaat.has(x.id)) bekSaat.set(x.id, Math.max(x.ts || 0, sonOnay + 1, ...[...bekSaat.values()].map(v => v + 1))); x.ts = bekSaat.get(x.id); });
      for (const x of l) if (!x._pw) bekSaat.delete(x.id);
    };
    // bekl (saat simgesi) her yayında yeniden hesaplanır: sunucu onayı dinleyiciden önce gelirse saat hemen kalkar
    const yay = () => { if (_devam && !sunucuGeldi) return; cb(mkEkle(cid, dusen.concat(son).map(x => { const { _pw, ...y } = x; return _pw && !MK.onay.has(x.id) ? { ...y, bekl: true } : y; })), { hepsi, n, eksik: eksikMi(), cache }); };
    // eski mesajlar yüklenirken ekranı eski dinleyici tutar: o arada gönderilen mesaj ve tik değişikliği de ondan geçer (22 Aralık 2026)
    if (!_devam) MK.dinle = { cid, yeniden: yay };
    const un = onSnapshot(query(collection(db, "chats", cid, "messages"), orderBy("ts", "asc"), limitToLast(n)), { includeMetadataChanges: true },
      // gönderilen mesajın saati sunucu onaylayana kadar boş: yerel tahmini saat kullanılır ve sıraya göre dizilir
      // (yoksa yeni mesaj bir anlığına listenin başına düşüp görünmüyordu). bekl: sunucuya daha ulaşmadı (saat simgesi)
      s => {
        son = s.docs.map(d => { const v = d.data({ serverTimestamps: "estimate" }); return { id: d.id, ...v, ts: ms(v.ts), _pw: d.metadata.hasPendingWrites }; }); saatDuzelt(son); son.sort((a, b) => (a.ts || 0) - (b.ts || 0));
        // sorgu "son n mesaj"dır: yeni mesaj gelince en eskisi sorgudan düşer. Ekrandan düşmesin, yukarıda okuyanın mesajı elinden
        // gitmesin (22 Aralık 2026). taban: sunucudan gelen, arası eksiksiz son liste. Yeni pencereyle ortak mesaj varsa ikisi uç uca
        // eklidir ve düşenler korunur; ortak yoksa (uzun kopukluk) arada eksik mesaj olabilir, eskiler bırakılır: konuşmada delik olmaz.
        { const sunucudan = !s.metadata.fromCache; dusen = pencereDusen(taban, son, n, sunucudan);
          if (sunucudan) taban = dusen.concat(son);
          L.fazla = dusen.length; L.dusen = dusen; }
        cache = s.metadata.fromCache;
        yerelId = new Set(s.docs.filter(d => d.metadata.hasPendingWrites).map(d => d.id));
        // sohbet açılınca liste önce cihazdaki kopyadan gelir (son mesajlar eksik olabilir); sunucudan 3 sn'de cevap gelmezse
        // bağlantı sessizce kopmuş demektir: bir kez tazelenir
        clearTimeout(bekci);
        // cihazdaki kopya eksikse (sohbet listesinde daha yeni mesaj var) beklemeden, değilse 3 sn sonra
        if (s.metadata.fromCache && !tazelendi) bekci = setTimeout(() => { if (navigator.onLine !== false) { tazelendi = true; try { KDB.baglantiTazele(); } catch (e) {} } }, eksikMi() ? 600 : 3000);
        // daha eski mesaj var mı: sadece sunucudan gelen listeye güvenilir (cihazdaki kopya eksik olabilir)
        if (!s.metadata.fromCache) {
          hepsi = s.size < n;
          // daha fazla yüklerken eski dinleyici, yenisi sunucudan cevap alana kadar ekranı tutar (arada eksik kopya görünmez)
          if (_devam && !sunucuGeldi) { sunucuGeldi = true; L.yukleniyor = false; try { eski && eski(); } catch (e) {} MK.dinle = { cid, yeniden: yay }; }
          sunucuGeldi = true;
        }
        yay();
      }, e => { console.warn("msgs", e);
        // eski mesajlar gelirken hata: eski dinleyici hâlâ açık, ona dönülür (yeni mesajlar gelmeye devam eder, yükleme yeniden denenir)
        if (_devam && !sunucuGeldi && MK.limit === L) { clearTimeout(bekci); unsubs.msgs = eski; MK.limit = eskiLimit; } });
    unsubs.msgs = () => { clearTimeout(bekci); if (MK.dinle && MK.dinle.yeniden === yay) MK.dinle = null; un(); if (_devam && !sunucuGeldi) try { eski && eski(); } catch (e) {} };
  },
  stopMsgs() { stop("msgs"); MK.limit = null; },
  // yukarı kaydırınca: 50 eski mesaj daha. Eski dinleyici, yenisi sunucudan cevap alana kadar açık kalır (arada cihaz kopyasına düşmez)
  mesajYukleniyor() { return !!(MK.limit && MK.limit.yukleniyor); },
  mesajDahaYukle() { const L = MK.limit; if (!L || L.yukleniyor) return false; const g = L.n + (L.fazla || 0); KDB.listenMsgs(L.cid, L.cb, g + Math.max(50, Math.round(g / 2)), L.sonAt, true); return true; },
  // ekranda duran ama sorgudan düşmüş eski mesaja tepki verildiyse / silindiyse / düzenlendiyse: sorgu onu da kapsayacak kadar büyür
  _dusenTazele(ids) { const L = MK.limit; if (!L || L.yukleniyor || !(L.dusen || []).some(x => ids.includes(x.id))) return; KDB.listenMsgs(L.cid, L.cb, L.n + L.dusen.length, L.sonAt, true); },
  // Uygulamaya geri dönüş (17 Aralık 2026): iPhone arka planda bağlantıyı sessizce kesiyor, SDK bunu ancak bir süre sonra fark edip
  // yeniden bağlanıyordu; sohbet geç geliyordu. Dönüşte bağlantı beklenmeden kapatılıp açılır, bütün dinleyiciler hemen tazelenir.
  // Gönderilmeyi bekleyen mesajlar kaybolmaz (yerel kuyrukta durur, bağlantı açılınca gider).
  // Telefondaki depo cevap veriyor mu? İnternete çıkmaz, sadece cihazdaki kopyaya sorar. Dönen söz depo cevap verince biter, takılıysa hiç bitmez.
  // Tek belge sorulur ve dinleyicilerden ÖNCE çağrılır: sorgular sırayla işlenir, en sona konunca (62 işin arkasına) yavaş telefonda 10 saniyeyi buluyordu.
  depoCevap: () => BELLEK ? Promise.resolve() : getDocFromCache(doc(db, "config", "surum")).then(() => {}, () => {}),
  // Depo takıldı: sonraki açılışlar 24 saat depoyu beklemez. Bir hafta içindeki takılmalar sayılır.
  depoTakildi() { const d = depoOku(); try { localStorage.setItem(DEPO_K, JSON.stringify({ t: Date.now(), n: d && Date.now() - d.t < 30 * 864e5 ? d.n + 1 : 1 })); } catch (e) {} },
  async baglantiTazele() { if (KDB._tazeleniyor) return; KDB._tazeleniyor = true; KDB._tazeSay = (KDB._tazeSay || 0) + 1;
    try { await disableNetwork(db); } catch (e) {} finally { try { await enableNetwork(db); } catch (e) { console.warn("enableNetwork", e); } KDB._tazeleniyor = false; } },
  // teşhis: mesaj kuyruğunun durumu (sadece sayılar)
  _mkDurum() { const b = MK.bek.filter(x => !x.hata); return { sira: b.length, yazildi: b.filter(x => x.yazildi).length, hata: MK.bek.filter(x => x.hata).length, enEski: b.length ? Math.round((Date.now() - Math.min(...b.map(x => x.at))) / 1000) : 0, taze: !!KDB._tazeleniyor, tazeSay: KDB._tazeSay || 0, onLine: navigator.onLine }; },
  // tek görünümlük fotoğraf açıldı: bağlantı silinir (dosyayı sunucu siler)
  // sesli mesajı dinledim: sadece alıcı, bir kez
  sesDinlendi(cid, mid) { return updateDoc(doc(db, "chats", cid, "messages", mid), { din: serverTimestamp() }); },
  tekAcildi(cid, mid) { return updateDoc(doc(db, "chats", cid, "messages", mid), { img: deleteField(), acildi: serverTimestamp() }); },

  // ---------- Telefona bildirim ----------
  async pushSupported() { if (capPush()) return !IS_TEST; try { return !IS_TEST && "Notification" in window && "serviceWorker" in navigator && await (await fbMsg()).isSupported(); } catch (e) { return false; } },
  async enablePush() {
    if (capPush()) {
      // Capacitor uygulaması: telefonun kendi bildirim sistemi (FCM, native anahtar)
      const M = window.Capacitor.Plugins.FirebaseMessaging;
      const p = await M.requestPermissions();
      if (!p || p.receive !== "granted") { try { localStorage.setItem("kulis_push_red", "true"); } catch (e) {} throw new Error("bildirim izni verilmedi"); }
      const { token } = await M.getToken();
      if (!token) throw new Error("anahtar alınamadı");
      await setDoc(doc(db, "users", KDB.uid, "push", token), { ts: serverTimestamp(), ua: "kulis-app " + (window.KulisEkran && typeof window.KulisEkran.arama === "function" ? "ar1 " : "") + navigator.userAgent.slice(0, 140), ...(await voipAnahtar()) });
      try { localStorage.setItem("kulis_push", token); } catch (e) {}
      return token;
    }
    const reg = await navigator.serviceWorker.register("sw.js");
    await navigator.serviceWorker.ready;
    const { getMessaging, getToken } = await fbMsg();
    const token = await getToken(getMessaging(app), { vapidKey: VAPID, serviceWorkerRegistration: reg });
    if (!token) throw new Error("anahtar alınamadı");
    await setDoc(doc(db, "users", KDB.uid, "push", token), { ts: serverTimestamp(), ua: navigator.userAgent.slice(0, 160) });
    try { localStorage.setItem("kulis_push", token); } catch (e) {}
    return token;
  },
  async disablePush() {
    let t = null; try { t = localStorage.getItem("kulis_push"); localStorage.removeItem("kulis_push"); } catch (e) {}
    if (t) await deleteDoc(doc(db, "users", KDB.uid, "push", t)).catch(() => {});
    if (capPush()) { try { await window.Capacitor.Plugins.FirebaseMessaging.deleteToken(); } catch (e) {} return; }
    try { const { getMessaging, deleteToken } = await fbMsg(); await deleteToken(getMessaging(app)); } catch (e) {}
  },
  // her açılışta anahtarı tazele (Google zamanla yeniler)
  async refreshPush() {
    try { if (!localStorage.getItem("kulis_push") || (!capPush() && Notification.permission !== "granted")) return; const old = localStorage.getItem("kulis_push"); const t = await KDB.enablePush(); if (old && old !== t) await deleteDoc(doc(db, "users", KDB.uid, "push", old)).catch(() => {}); } catch (e) {}
  },

  // ---------- Anonim itiraf (sunucu yazar) ----------
  // (31 Aralık 2026) İtiraf akışa düşüp cevabı yolda kaybolunca üyeye "gönderilemedi" yazıyordu. Hata gelince önce düşmüş mü diye bakılır;
  // yeniden basınca gelen "15 dakika" cevabında da bakılır. Aynı metin son 15 dakikada düşmüşse gönderilmiş sayılır. Test: tests/site/mesaj-neden.mjs
  async anonPost(t, cat, kart) {
    try { const r = await callFn("anonimItiraf", { t, cat, ...(Number.isInteger(kart) ? { kart } : {}) }); return r.data.id; }
    catch (e) {
      const hiz = /hiz/.test(String(e && e.message)), kopuk = /internal|unavailable|deadline|cancelled|unknown/.test(String(e && e.code));
      if (hiz || kopuk) for (const ms of hiz ? [0] : [300, 2500]) {
        await new Promise(r => setTimeout(r, ms));
        const id = await Promise.race([KDB.anonDustuMu(t, kart).catch(() => null), new Promise(r => setTimeout(() => r(null), 5000))]);
        if (id) return id;
      }
      throw e;
    }
  },
  async anonDustuMu(t, kart) {
    const s = await getDocsFromServer(query(collection(db, "users", KDB.uid, "anon"), orderBy("ts", "desc"), limit(1))), d = s.docs[0];
    if (!d || !d.data().ts || Date.now() - d.data().ts.toMillis() > 15 * 60e3) return null;
    const p = await getDocFromServer(doc(db, "posts", d.id));
    return p.exists() && p.data().t === String(t).trim() && (p.data().kart ?? null) === (Number.isInteger(kart) ? kart : null) ? d.id : null;
  },
  listenMyAnon(cb) { stop("anon"); unsubs.anon = onSnapshot(collection(db, "users", KDB.uid, "anon"), s => cb(s.docs.map(d => d.id)), e => cb([])); },

  // ---------- Davet ----------
  // bekleyen Premium günlerinin hepsi: hediye, görev, davet (Profilim > Premium hediyen)
  async premiumBekleyen() { const b = await getDoc(doc(db, "premiumBanka", KDB.uid)); return b.exists() ? Math.max(0, b.data().gun || 0) : 0; },
  async refInfo() {
    const [s, b] = await Promise.all([getDoc(doc(db, "users", KDB.uid, "private", "ref")).catch(() => null), getDoc(doc(db, "premiumBanka", KDB.uid)).catch(() => null)]);
    return { count: 0, ...(s && s.exists() ? s.data() : {}), bankaGun: b && b.exists() ? Math.max(0, (b.data().gun || 0) - (b.data().hediye || 0)) : 0 }; // panelden hediye edilen günler davet ödülü sayılmaz
  },

  // ---------- Moderatörler ve öne çıkarma ----------
  // yetkiler: config/mods = YÖNETİCİLER (sahiple aynı yetki), config/moderators = MODERATÖRLER (sadece moderasyon)
  async isMod() { try { if (await KDB.isAdmin()) return true; const s = await getDoc(doc(db, "config", "moderators")); return s.exists() && (s.data().uids || []).includes(KDB.uid); } catch (e) { return false; } },
  listenMods(cb) { stop("mods"); unsubs.mods = onSnapshot(doc(db, "config", "mods"), s => cb(s.exists() ? (s.data().uids || []) : []), e => cb([])); },
  setMods(uids) { return setDoc(doc(db, "config", "mods"), { uids, updatedAt: serverTimestamp() }); },
  // Harcamalar (yönetici paneli > Sistem > Harcamalar)
  listenHarcamalar(cb) {
    stop("harcama");
    unsubs.harcama = onSnapshot(query(collection(db, "harcamalar"), orderBy("tarih", "desc"), limit(500)),
      s => cb(s.docs.map(d => ({ id: d.id, ...d.data(), ts: ms(d.data().ts) }))), e => { console.warn("harcama", e); cb(null); });
  },
  harcamaKaydet(id, h) {
    const d = { tarih: h.tarih, kalem: String(h.kalem).slice(0, 120), kat: h.kat, tl: Math.round(Number(h.tl) * 100) / 100, tahmini: !!h.tahmini, by: KDB.uid, ts: serverTimestamp() };
    if (h.dvz && h.dvz !== "TRY") { d.dvz = h.dvz; d.orj = Math.round(Number(h.orj || 0) * 100) / 100; }
    if (h.not) d.not = String(h.not).slice(0, 300);
    return id ? setDoc(doc(db, "harcamalar", id), d) : addDoc(collection(db, "harcamalar"), d);
  },
  harcamaSil(id) { return deleteDoc(doc(db, "harcamalar", id)); },
  // Geliştirme istekleri (yönetici paneli > Sistem)
  listenIstekler(cb) {
    stop("gIstek");
    unsubs.gIstek = onSnapshot(query(collection(db, "gelistirmeIstek"), orderBy("ts", "desc"), limit(300)),
      s => cb(s.docs.map(d => ({ id: d.id, ...d.data(), ts: ms(d.data().ts), dTs: ms(d.data().dTs) }))), e => { console.warn("gIstek", e); cb(null); });
  },
  stopIstekler() { stop("gIstek"); },
  istekEkle(t, n) { return addDoc(collection(db, "gelistirmeIstek"), { t: String(t).slice(0, 1000), by: KDB.uid, n: String(n || "").slice(0, 30), ts: serverTimestamp(), d: "yeni" }); },
  istekDurum(id, d) { return updateDoc(doc(db, "gelistirmeIstek", id), { d, dBy: KDB.uid, dTs: serverTimestamp() }); },
  istekSil(id) { return deleteDoc(doc(db, "gelistirmeIstek", id)); },
  async silinenler() { const s = await getDocs(query(collection(db, "silinenler"), orderBy("ts", "desc"), limit(300))); return s.docs.map(d => ({ id: d.id, ...d.data(), ts: ms(d.data().ts) })); },
  // "Hesabımı sil"e basıp askıya almayı seçenler (sadece yönetici okur)
  // yönetici: bugüne kadar silinen hesap sayısı (belgeleri indirmez)
  async silinenSayisi() { const r = await getCountFromServer(collection(db, "silinenler")); return r.data().count; },
  async silmeyipDonduran() { const s = await getDocs(query(collection(db, "ayrilis"), where("tur", "==", "aski"), limit(300))); return s.docs.map(d => ({ id: d.id, ts: ms(d.data().ts), don: ms(d.data().don) })); },
  listenModerators(cb) { stop("moderators"); unsubs.moderators = onSnapshot(doc(db, "config", "moderators"), s => cb(s.exists() ? (s.data().uids || []) : []), e => cb([])); },
  setModerators(uids) { return setDoc(doc(db, "config", "moderators"), { uids, updatedAt: serverTimestamp() }); },
  setFeature(pid, until) { return updateDoc(doc(db, "posts", pid), { feat: until || null }); },

  // ---------- Yasaklı kelimeler (sunucu filtresi) ----------
  listenModeration(cb) { stop("mod"); unsubs.mod = onSnapshot(doc(db, "config", "moderation"), s => cb(s.exists() ? s.data() : null), e => cb(null)); },
  setModeration(words, re) { return setDoc(doc(db, "config", "moderation"), { words, re, updatedAt: serverTimestamp() }); },

  // ---------- Hata kaydı ----------
  // v: hatanın çıktığı site sürümü (27 Aralık 2026'ya kadar hep "12" yazıyordu, düzeltmeden sonra mı önce mi olduğu anlaşılmıyordu)
  logError(msg, where) {
    if (!auth.currentUser) return Promise.resolve();
    const b = writeBatch(db);
    b.set(doc(collection(db, "errors")), { uid: auth.currentUser.uid, msg: String(msg).slice(0, 600), where: String(where || "").slice(0, 200), ua: navigator.userAgent.slice(0, 200), v: SITE_SURUM, ts: serverTimestamp() });
    stamp(b, "errAt");
    return b.commit().catch(() => {});
  },
  listenErrors(cb) { stop("errs"); unsubs.errs = onSnapshot(query(collection(db, "errors"), orderBy("ts", "desc"), limit(50)), s => cb(s.docs.map(d => ({ id: d.id, ...d.data(), ts: ms(d.data().ts) }))), e => cb(null)); },
  deleteError(id) { return deleteDoc(doc(db, "errors", id)); },

  // ---------- Ayarlar ----------
  listenSettings(cb) { stop("set"); unsubs.set = onSnapshot(doc(db, "users", KDB.uid, "settings", "main"), s => cb(s.exists() ? s.data() : {}), e => cb({})); },
  async getSettings(uid) { try { const s = await getDoc(doc(db, "users", uid, "settings", "main")); return s.exists() ? s.data() : {}; } catch (e) { return {}; } },
  saveSettings(d) { return setDoc(doc(db, "users", KDB.uid, "settings", "main"), { ...d, updatedAt: serverTimestamp() }, { merge: true }); },

  // ---------- Sesli / görüntülü arama (WebRTC sinyalleşme) ----------
  async callStart(to, type, offer) {
    const ref = doc(collection(db, "calls")), b = writeBatch(db);
    b.set(ref, { from: KDB.uid, to, members: [KDB.uid, to], type, status: "ring", offer, ts: serverTimestamp() });
    stamp(b, "callAt");
    await b.commit();
    return ref.id;
  },
  callUpdate(id, d) { return updateDoc(doc(db, "calls", id), d); },
  async getCall(id) { const s = await getDoc(doc(db, "calls", id)); return s.exists() ? { id: s.id, ...s.data(), ts: ms(s.data().ts) } : null; },
  listenCall(id, cb) { stop("call"); unsubs.call = onSnapshot(doc(db, "calls", id), s => cb(s.exists() ? { id: s.id, ...s.data() } : null), e => cb(null)); },
  addCand(id, side, c) { return addDoc(collection(db, "calls", id, side), { c: JSON.stringify(c) }).catch(() => {}); },
  listenCand(id, side, cb) {
    stop("cand");
    unsubs.cand = onSnapshot(collection(db, "calls", id, side), s => s.docChanges().forEach(ch => { if (ch.type === "added") { try { cb(JSON.parse(ch.doc.data().c)); } catch (e) {} } }), e => {});
  },
  stopCall() { stop("call"); stop("cand"); },
  listenIncoming(cb) {
    stop("inc");
    unsubs.inc = onSnapshot(query(collection(db, "calls"), where("to", "==", KDB.uid), where("status", "==", "ring")),
      s => cb(s.docs.map(d => ({ id: d.id, ...d.data(), ts: ms(d.data().ts) }))), e => console.warn("inc", e));
  },

  // ---------- 5651 erişim kaydı (IP sunucuda tutulur) ----------
  logAccess(act, cihaz) { if (IS_TEST || !auth.currentUser) return Promise.resolve(); return callFn("erisimKaydi", { act, no: cihazNo(), ...(cihaz ? { cihaz } : {}) }).catch(() => {}); },

  adminBildirimAyar(d) { return callFn("adminBildirimAyar", d || {}).then(r => r.data); },
  adminAppCheck(zorla) { return callFn("adminAppCheck", typeof zorla === "boolean" ? { zorla } : {}).then(r => r.data); },
  adminBildirimDurum() { return callFn("adminBildirimDurum", {}).then(r => r.data && r.data.durum); },
  adminGorevDurum() { return callFn("adminGorevDurum", {}).then(r => r.data || { liste: [] }); },
  gorevDurum(bildir) { if (IS_TEST || EMU0) return Promise.reject(new Error("test")); return callFn("gorevDurum", bildir ? { bildir } : {}).then(r => r.data); },
  // ---------- Açılış dönemi (config/genel.acilis): açıkken herkes Kulis Tam ----------
  listenGenel(cb) {
    stop("genel");
    unsubs.genel = onSnapshot(doc(db, "config", "genel"), s => cb(s.exists() ? s.data() : null), e => cb(null));
  },
  // ---------- (19 Aralık 2026) Ana akıştaki sabit "Kulis Yönetimi" kural kartı (config/kural) ----------
  listenKural(cb) { stop("kural"); unsubs.kural = onSnapshot(doc(db, "config", "kural"), s => cb(s.exists() ? s.data() : null), () => cb(null)); },
  async setKural(k) { await setDoc(doc(db, "config", "kural"), { acik: !!k.acik, b: String(k.b || "").slice(0, 80), t: String(k.t || "").slice(0, 600), v: Math.floor(k.v || 1), updatedAt: Date.now(), by: KDB.uid }); },
  // ---------- Yayın sinyali (config/surum): canlıya alınınca yayın sistemi yeni sürüm kodunu yazar, açık uygulamalar yenilenir ----------
  listenSurum(cb) {
    stop("surum");
    unsubs.surum = onSnapshot(doc(db, "config", "surum"), s => cb(s.exists() ? s.data() : null), () => {});
  },
  async setFm(fm) { await setDoc(doc(db, "config", "genel"), { fm: fm || "", updatedAt: Date.now() }, { merge: true }); }, // Kulis FM: "" kapalı, "cfm" / "tcs" yayın
  async setHerkesGorsun(acik) { await setDoc(doc(db, "config", "genel"), { herkesGorsun: !!acik, updatedAt: Date.now() }, { merge: true }); },
  async setAcilis(acik) { await setDoc(doc(db, "config", "genel"), { acilis: !!acik, updatedAt: Date.now(), ...(acik ? { acilisBas: Date.now() } : {}) }, { merge: true }); },
  // ---------- Premium (Google Play ve App Store) ----------
  sinirli: false,
  sohbetHak(cid) { return callFn("sohbetHak", { cid }).then(r => r.data || {}); },
  async hakAl(tur, kime) { if (!KDB.sinirli) return; let r; try { r = await hakSor("hakAl", { tur, kime }); } catch (e) { return; } /* sunucuya ulaşılamadı: kural karar verir */ if (!r.data || !r.data.ok) throw Object.assign(new Error("sinir"), { code: "sinir" }); },
  listenDeneme(cb) { stop("deneme"); if (!KDB.uid) return; unsubs.deneme = onSnapshot(doc(db, "users", KDB.uid, "private", "deneme"), s => cb(s.exists() && s.data().acik === true), () => cb(false)); },
  listenPremium(cb) {
    stop("prem");
    unsubs.prem = onSnapshot(doc(db, "users", KDB.uid, "private", "premium"), s => cb(s.exists() ? s.data() : null), e => cb(null));
  },
  // g: Google { productId, purchaseToken } ya da Apple { jws }
  async verifyPurchase(g) {
    const t = await auth.currentUser.getIdToken();
    const r = await fetch("https://europe-west1-kulis-1647d.cloudfunctions.net/verifyPurchase", {
      method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + t },
      body: JSON.stringify(g)
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(j.error || "sunucu"), { code: j.error || r.status });
    return j;
  },

  // ---------- Eşleş: kaydırılan itiraf 1 hafta bir daha gösterilmez (hesaba bağlı, her cihazda aynı) ----------
  kaydir(pid) { if (KDB.uid && pid) return setDoc(doc(db, "users", KDB.uid, "kaydir", String(pid)), { ts: serverTimestamp() }).catch(e => console.warn("kaydir", e.code)); },
  kaydirGeriAl(pid) { if (KDB.uid && pid) return deleteDoc(doc(db, "users", KDB.uid, "kaydir", String(pid))).catch(() => {}); },
  async kaydirdiklarim(sonra) {
    const uid = KDB.uid; if (!uid) return new Set();
    const sinir = new Date(Date.now() - 7 * 864e5), kol = collection(db, "users", uid, "kaydir");
    // sonra: sadece o andan sonra (başka cihazda) kaydırılanlar, bütün liste yeniden okunmaz
    if (sonra) { const y = await getDocs(query(kol, where("ts", ">", new Date(sonra)), limit(500))); return new Set(y.docs.map(d => d.id)); }
    const s = await getDocs(query(kol, where("ts", ">", sinir), limit(3000)));
    // süresi dolanları arada temizle
    getDocs(query(kol, where("ts", "<=", sinir), limit(200))).then(e => e.docs.forEach(d => deleteDoc(d.ref).catch(() => {}))).catch(() => {});
    return new Set(s.docs.map(d => d.id));
  },
  // ---------- Profil ziyaretleri ----------
  ziyaret(to) { return setDoc(doc(db, "users", to, "ziyaret", KDB.uid), { ts: serverTimestamp() }); },
  listenZiyaret(cb) {
    stop("ziyaret");
    unsubs.ziyaret = onSnapshot(query(collection(db, "users", KDB.uid, "ziyaret"), orderBy("ts", "desc"), limit(60)),
      s => cb(s.docs.map(d => ({ uid: d.id, ts: d.data().ts && d.data().ts.toMillis ? d.data().ts.toMillis() : Date.now() }))), e => console.warn("ziyaret", e.code));
  },
  // ---------- Anonim sorular ----------
  gifAra(q) { return callFn("gifAra", { q: q || "" }).then(r => (r.data && r.data.r) || []); },
  anonimSoru(n, t, i) { return callFn("anonimSoru", i ? { n, t, i } : { n, t }).then(r => r.data); },
  itirafOzet(pid) { return callFn("itirafOzet", { pid }).then(r => r.data); },
  async haftanin() { const s = await getDoc(doc(db, "config", "haftanin")).catch(() => null); if (!s || !s.exists()) return null; const d = s.data(); return { ...d, ts: d.ts ? ms(d.ts) : 0 }; },
  listenSorular(cb) {
    stop("sorular");
    unsubs.sorular = onSnapshot(query(collection(db, "users", KDB.uid, "sorular"), orderBy("ts", "desc"), limit(60)),
      s => cb(s.docs.map(d => ({ id: d.id, t: d.data().t, cevap: !!d.data().cevap, pid: d.data().pid || null, ts: d.data().ts && d.data().ts.toMillis ? d.data().ts.toMillis() : Date.now() }))), e => console.warn("sorular", e.code));
  },
  soruCevaplandi(id, pid) { return updateDoc(doc(db, "users", KDB.uid, "sorular", id), { cevap: true, pid }); },
  soruSil(id) { return deleteDoc(doc(db, "users", KDB.uid, "sorular", id)); },
  // ---------- Günlük seri ----------
  async seriOku() { try { const s = await getDoc(doc(db, "seriler", KDB.uid)); if (!s.exists()) return null; const d = s.data(), u = d.until && d.until.toMillis ? d.until.toMillis() : null; if (u && u <= Date.now()) return null; return { ...d, untilMs: u }; } catch (e) { return null; } },
  seriYaz(d) { return setDoc(doc(db, "seriler", KDB.uid), { gun: d.gun, n: d.n, en: d.en, ts: serverTimestamp() }); },
  // ---------- Krediler (öne çıkarma, süper beğeni) ----------
  listenKredi(cb) {
    stop("kredi");
    unsubs.kredi = onSnapshot(doc(db, "users", KDB.uid, "private", "kredi"), s => cb(s.exists() ? s.data() : {}), () => cb({}));
  },
  oneCikar(pid) { return callFn("oneCikar", { pid }).then(r => r.data); },
  superBegen(to, pid) { return callFn("superBegen", { to, pid: pid || null }).then(r => r.data); },
  async verifyProduct(g) {
    const tok = await auth.currentUser.getIdToken();
    const r = await fetch("https://europe-west1-kulis-1647d.cloudfunctions.net/verifyProduct", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + tok }, body: JSON.stringify(g) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(j.error || "sunucu"), { code: j.error || r.status });
    return j;
  },
  // ---------- Mesaj tepkisi ----------
  // kendi mesajlarını sil: iki taraftan da kalkar (içerik boşalır, "silindi" işareti kalır). En fazla 100'lük paketler.
  async mesajSil(cid, mids, sonMuydu) {
    for (let i = 0; i < mids.length; i += 100) {
      const b = writeBatch(db);
      mids.slice(i, i + 100).forEach(id => b.update(doc(db, "chats", cid, "messages", id), { t: "", sil: true, img: deleteField(), aud: deleteField(), dur: deleteField(), g: deleteField(), re: deleteField(), tp: deleteField() }));
      if (sonMuydu && i + 100 >= mids.length) b.update(doc(db, "chats", cid), { last: "Mesaj silindi" });
      await b.commit();
    }
    KDB._dusenTazele(mids);
  },
  // sohbet sil: iki taraftan da kalkar (mesajları sunucuda sohbetTemizle kapalı arşive taşır)
  // eşleşme sohbetlerini sil: eşleşme biter, 30 gün yeniden eşleşme/istek yok (sunucu yapar)
  // Kulis Astroloğu: soru/ek soru/cevap sunucudan; liste canlı dinlenir (sadece kendi soruların; yönetim ekibi hepsini)
  // doğum saati ve ili (kayıtta ya da sonradan Astrolog ekranında)
  async dogumOku() { const d = await getDoc(doc(db, "users", KDB.uid, "private", "dogum")).catch(() => null); return d && d.exists() ? d.data() : null; },
  async dogumKaydet(x) { await setDoc(doc(db, "users", KDB.uid, "private", "dogum"), { saat: x.saat || null, il: String(x.il || ""), yak: !!x.yak, bilmiyor: !x.saat, ts: serverTimestamp() }); },
  astroBak(id, n) { return updateDoc(doc(db, "astro", id), { bakan: { uid: KDB.uid, n: String(n || "Ekip").slice(0, 20), ts: serverTimestamp() } }).catch(() => {}); },
  // (19 Aralık 2026) ekibin ortak astrolog taslakları
  astroTaslakDinle(cb) { stop("astroTsk"); unsubs.astroTsk = onSnapshot(query(collection(db, "astroTaslak"), limit(300)), s => { const o = {}; s.docs.forEach(d => { const x = d.data(); o[d.id] = { t: x.t || "", by: x.by, n: x.n || "", u: x.u || "", ts: x.ts && x.ts.toMillis ? x.ts.toMillis() : Date.now(), yerel: d.metadata.hasPendingWrites }; }); cb(o); }, e => console.warn("astroTaslak", e)); },
  astroTaslakYaz(id, t, n) { return t ? setDoc(doc(db, "astroTaslak", id), { t: String(t).slice(0, 3000), by: KDB.uid, n: String(n || "Ekip").slice(0, 30), ts: serverTimestamp() }) : deleteDoc(doc(db, "astroTaslak", id)); },
  astroBirak(id) { return updateDoc(doc(db, "astro", id), { bakan: deleteField() }).catch(() => {}); },
  async astroSor(konu, metin) { return (await callFn("astroSor", { konu, metin })).data; },
  async astroEk(id, metin) { return (await callFn("astroEk", { id, metin })).data; },
  async astroCevap(id, metin) { return (await callFn("astroCevap", { id, metin })).data; },
  astroOkudum(id) { return updateDoc(doc(db, "astro", id), { okundu: true }).catch(() => {}); },
  astroSil(id) { return deleteDoc(doc(db, "astro", id)); },
  astroDinle(cb) { stop("astro"); const ms = v => (v && v.toMillis ? v.toMillis() : 0); unsubs.astro = onSnapshot(query(collection(db, "astro"), where("uid", "==", KDB.uid), limit(40)), s => cb(s.docs.map(d => { const x = d.data(); return { ...x, id: d.id, ts: ms(x.ts), son: ms(x.son), cevap: x.cevap ? { ...x.cevap, ts: ms(x.cevap.ts) } : null, ek: x.ek ? { ...x.ek, ts: ms(x.ek.ts) } : null, ekCevap: x.ekCevap ? { ...x.ekCevap, ts: ms(x.ekCevap.ts) } : null }; }).sort((a, b) => (b.son || b.ts || Date.now()) - (a.son || a.ts || Date.now()))), e => console.warn("astro", e)); },
  // yeni yönetim görünümü (21 Ara 2026): astrolog arşivinden sadece zamanlar (gün gün soru, ek soru, cevap sayısı için)
  async astroArsivListe() { const ms = v => (v && v.toMillis ? v.toMillis() : 0); const s = await getDocs(collection(db, "astroArsiv")); return s.docs.map(d => { const x = d.data(); return { ts: ms(x.ts), cv: x.cevap ? ms(x.cevap.ts) : 0, ek: x.ek ? ms(x.ek.ts) : 0, ekCv: x.ekCevap ? ms(x.ekCevap.ts) : 0 }; }); },
  astroAdminDinle(cb) { stop("astroAdm"); const ms = v => (v && v.toMillis ? v.toMillis() : 0); unsubs.astroAdm = onSnapshot(query(collection(db, "astro"), orderBy("son", "desc"), limit(600)), s => cb(s.docs.map(d => { const x = d.data(); return { ...x, id: d.id, ts: ms(x.ts), son: ms(x.son), bakan: x.bakan ? { ...x.bakan, ts: ms(x.bakan.ts) || Date.now() } : null, cevap: x.cevap ? { ...x.cevap, ts: ms(x.cevap.ts) } : null, ek: x.ek ? { ...x.ek, ts: ms(x.ek.ts) } : null, ekCevap: x.ekCevap ? { ...x.ekCevap, ts: ms(x.ekCevap.ts) } : null }; })), e => console.warn("astroAdm", e)); },
  async eslesmeBitir(cids) { if (!cids.length) return; await callFn("eslesmeBitir", { cids }); },
  // biten eşleşmelerin bekleme kayıtları: { karşı uid: bitiş ms }
  listenEslesBitis(cb) { stop("esBitis"); unsubs.esBitis = onSnapshot(query(collection(db, "eslesBitis"), where("members", "array-contains", KDB.uid)), s => { const o = {}, red = {}; /* red: isteğimi reddedenler, sadece yeni istek atamam (kadin.js) */ s.docs.forEach(d => { const x = d.data(), u = (x.members || []).find(m => m !== KDB.uid), t = x.until && x.until.toMillis ? x.until.toMillis() : 0; if (u && t > Date.now()) { if (!x.kim) o[u] = t; else if (x.kim === KDB.uid) red[u] = t; } }); cb(o, red); }, e => console.warn("esBitis", e)); },
  async eslesBekliyor(toUid) { const d = await getDoc(doc(db, "eslesBitis", chatId(KDB.uid, toUid))).catch(() => null); const u = d && d.exists() && !d.data().kim ? d.data().until : null; return !!(u && u.toMillis && u.toMillis() > Date.now()); },
  async sohbetSil(cids) { for (let i = 0; i < cids.length; i += 400) { const b = writeBatch(db); cids.slice(i, i + 400).forEach(id => b.delete(doc(db, "chats", id))); await b.commit(); } },
  // kendi yazı mesajını düzenle (15 dakika içinde); son mesajsa sohbet listesindeki önizleme de güncellenir
  async mesajDuzenle(cid, mid, t, sonMu) {
    const b = writeBatch(db);
    b.update(doc(db, "chats", cid, "messages", mid), { t, ed: serverTimestamp() });
    if (sonMu) b.update(doc(db, "chats", cid), { last: t.slice(0, 120) });
    await b.commit(); KDB._dusenTazele([mid]);
  },
  // sohbet ayarları: sabitle (sb), arşivle (ar), sessize al (ss). Sadece kişinin kendisi görür.
  listenSohbetAyar(cb) { stop("sAyar"); unsubs.sAyar = onSnapshot(collection(db, "users", KDB.uid, "sohbetAyar"), s => { const o = {}; s.docs.forEach(d => o[d.id] = d.data()); cb(o); }, e => console.warn("sAyar", e)); },
  sohbetAyar(cid, v) { return setDoc(doc(db, "users", KDB.uid, "sohbetAyar", cid), { ...v, ts: serverTimestamp() }, { merge: true }); },
  mesajTepki(cid, mid, e) { return updateDoc(doc(db, "chats", cid, "messages", mid), { ["tp." + KDB.uid]: e || deleteField() }).then(() => KDB._dusenTazele([mid])); },
  // Sohbet listesinde "… mesajına 😂 tepki verdin" önizlemesi: sohbet belgesine son tepki yazılır (ltp). Kaldırılınca silinir.
  // Tepkinin kendisinden ayrı yazılır: bu başarısız olsa bile tepki gitmiş olur.
  tepkiOnizleme(cid, mid, e, t) {
    const v = e ? { by: KDB.uid, e, mid: String(mid).slice(0, 40), t: String(t || "").slice(0, 80), at: serverTimestamp() } : deleteField();
    return updateDoc(doc(db, "chats", cid), { ltp: v }).catch(() => {});
  },
  // ---------- Selfie doğrulama ----------
  async dogrulamaGonder(blob, poz) {
    const { getStorage, ref: sRef, uploadBytes } = await fbSt(); const st = getStorage(app);
    const path = `v/${KDB.uid}/${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}.jpg`;
    await uploadBytes(sRef(st, path), blob, { contentType: "image/jpeg" });
    await setDoc(doc(db, "dogrulama", KDB.uid), { path, poz, ts: serverTimestamp(), durum: "bekliyor" });
  },
  async dogrulamaDurum() { try { const s = await getDoc(doc(db, "dogrulama", KDB.uid)); if (!s.exists()) return null; const d = s.data(), u = d.until && d.until.toMillis ? d.until.toMillis() : null; if (u && u <= Date.now()) return null; return { ...d, untilMs: u }; } catch (e) { return null; } },
  async dogrulamaBekleyen() {
    const s = await getDocs(query(collection(db, "dogrulama"), where("durum", "==", "bekliyor"), limit(50)));
    return s.docs.map(d => ({ uid: d.id, ...d.data(), ts: d.data().ts && d.data().ts.toMillis ? d.data().ts.toMillis() : 0 }));
  },
  dogrulamaFoto(uid) { return callFn("dogrulamaFoto", { uid }).then(r => r.data); },
  async dogrulamaKarar(uid, onay) {
    await updateDoc(doc(db, "dogrulama", uid), { durum: onay ? "onay" : "ret", by: KDB.uid, sts: serverTimestamp() });
    if (onay) await updateDoc(doc(db, "users", uid), { dg: true });
  },

  // ---------- Eşleş ----------
  async like(toUid, pid) {
    if (await KDB.eslesBekliyor(toUid)) return null; // yakın zamanda biten eşleşme: beğeni yazılmaz, eşleşme açılmaz
    // bu kişiyi daha önce (başka bir itirafından) beğendiysen kayıt zaten var: yeniden yazmak kuralda "değiştirme" sayılıp reddediliyordu
    const benim = await getDoc(doc(db, "likes", KDB.uid + "_" + toUid)).catch(() => null);
    if (!benim || !benim.exists()) await KDB.hakAl("begeni", toUid);
    if (!benim || !benim.exists()) await setDoc(doc(db, "likes", KDB.uid + "_" + toUid), { from: KDB.uid, to: toUid, pid: pid || null, ts: serverTimestamp() });
    const back = await getDoc(doc(db, "likes", toUid + "_" + KDB.uid)).catch(() => null);
    if (!back || !back.exists()) {
      // anonim itirafımı beğenmiş biri mi? Öyleyse eşleşmeyi sunucu açar
      const ab = await getDoc(doc(db, "users", KDB.uid, "anonBegenen", toUid)).catch(() => null);
      if (ab && ab.exists()) { const r = await callFn("anonGeriBegen", { from: toUid }); return (r.data && r.data.cid) || null; }
    }
    if (back && back.exists()) {
      const cid = chatId(KDB.uid, toUid), ref = doc(db, "chats", cid);
      const ex = await getDoc(ref).catch(() => null);
      // ikimizin beğenisi de zaten vardı ama sohbet yok: bu eşleşmenin sohbeti silinmiş, yeniden açılmaz (sunucu da kapatır)
      if ((!ex || !ex.exists()) && benim && benim.exists()) { callFn("bitenEslesmeler", {}).catch(() => {}); return null; }
      if (ex && ex.exists()) return null; // zaten eşleşmiş/sohbetiniz var: ikinci "eşleştiniz" olmaz
      await setDoc(ref, { members: [KDB.uid, toUid].sort(), reqBy: KDB.uid, status: "open", match: true, from: null, last: null, lastBy: KDB.uid, lastAt: serverTimestamp() });
      return cid;
    }
    return null;
  },
  listenLikesToMe(cb) {
    stop("likesIn");
    unsubs.likesIn = onSnapshot(query(collection(db, "likes"), where("to", "==", KDB.uid)), s => cb(s.docs.map(d => d.data())), e => console.warn("likesIn", e));
  },
  bitenEslesmeler() { return callFn("bitenEslesmeler", {}).then(r => r.data); },
  eslesYas(uids, pids) { return callFn("eslesYas", { uids: uids || [], pids: pids || [] }).then(r => r.data || {}); },
  anonTanidik() { return callFn("anonTanidik", {}).then(r => new Set((r.data && r.data.pids) || [])); },
  anonBegenTara() { return callFn("anonBegenTara", {}).then(r => r.data); },
  listenAnonBegenen(cb) {
    stop("anonBeg");
    unsubs.anonBeg = onSnapshot(collection(db, "users", KDB.uid, "anonBegenen"), s => cb(s.docs.map(d => d.data())), e => { console.warn("anonBeg", e); cb([]); });
  },
  listenMyLikes(cb) {
    stop("likesOut");
    unsubs.likesOut = onSnapshot(query(collection(db, "likes"), where("from", "==", KDB.uid)), s => cb(s.docs.map(d => d.data())), e => console.warn("likesOut", e));
  }
};
// Sohbet penceresi (son n mesaj) kayınca sorgudan düşen ama ekranda kalması gereken eski mesajlar. Sonuç + son her zaman kesintisizdir.
// Testi: tests/site/mesaj-pencere.mjs
function pencereDusen(taban, son, n, sunucudan) {
  if (!taban.length || !son.length || (sunucudan && son.length < n)) return [];
  const v = new Set(son.map(x => x.id)), ilkTs = son[0].ts || 0;
  if (!taban.some(x => v.has(x.id))) return [];
  const d = taban.filter(x => !v.has(x.id) && (x.ts || 0) <= ilkTs);
  return d.some(x => x._pw) ? [] : d.slice(-300);
}
window.KDB = KDB;
window.dispatchEvent(new Event("kdb-ready"));
