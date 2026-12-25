// Sıkıştırılmış Android paketi, sıkıştırılmamış olanla BİREBİR aynı mı davranıyor? (emülatörde çalışır)
// Kullanım: node eklenti.mjs <çıktı klasörü> <eski.apk> <yeni.apk>
// Her adım iki pakette de yapılır. Şartı olan adımda yeni paket şartı sağlamalı (emülatör bazen eski pakette takılıyor, o farkı saymıyoruz);
// şartı olmayan adımda (giriş hatası, puanlama, eklenti listesi) yeni paketin sonucu eskisiyle aynı olmalı.
import { execFileSync, execSync } from "node:child_process"; import fs from "node:fs";
const [OUT, ESKI, YENI] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true });
const PKT = "com.kulistr.app", sleep = ms => new Promise(r => setTimeout(r, ms));
const adb = (...a) => { try { return execFileSync("adb", a, { encoding: "utf8", timeout: 40000, maxBuffer: 5e7, stdio: ["ignore", "pipe", "pipe"] }) } catch (e) { return "HATA " + (e.stdout || "") + (e.stderr || e.message) } };
const sh = c => adb("shell", c);
const API = +sh("getprop ro.build.version.sdk");
const resim = ad => { try { execSync(`adb exec-out screencap -p > ${OUT}/api${API}-${ad}.png`) } catch (e) { } };
const odak = () => { const m = sh("dumpsys window").match(/mCurrentFocus=.*?\s([\w.]+)\/([\w.$]+)/); return m ? m[1] + "/" + m[2] : "" };
const agac = () => { sh("uiautomator dump /sdcard/d.xml"); return sh("cat /sdcard/d.xml") };
const dugum = (x, re) => { for (const n of x.match(/<node [^>]*>/g) || []) if (re.test(n)) { const b = n.match(/bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/); if (b) return [(+b[1] + +b[3]) >> 1, (+b[2] + +b[4]) >> 1] } };
async function dokun(re, sn = 12) { for (let i = 0; i < sn / 2; i++) { const p = dugum(agac(), re); if (p) { sh(`input tap ${p[0]} ${p[1]}`); await sleep(1500); return true } await sleep(1500) } return false }
let ws, no = 0; const bek = new Map();
async function baglan() {
  try { ws && ws.close() } catch (e) { }
  for (let i = 0; i < 40; i++) {
    try {
      const pid = sh(`pidof ${PKT}`).trim().split(" ")[0]; if (!pid || /HATA/.test(pid)) throw 0;
      adb("forward", "--remove-all"); adb("forward", "tcp:9222", `localabstract:webview_devtools_remote_${pid}`);
      const l = await (await fetch("http://127.0.0.1:9222/json", { signal: AbortSignal.timeout(4000) })).json(); const p = l.find(x => x.type === "page"); if (!p) throw 0;
      ws = new WebSocket(p.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; setTimeout(j, 5000) });
      ws.onmessage = m => { const d = JSON.parse(m.data); if (bek.has(d.id)) { bek.get(d.id)(d); bek.delete(d.id) } };
      const bu = ws; ws.onclose = () => { if (bu !== ws) return; for (const f of bek.values()) f({ kopuk: 1 }); bek.clear() };
      return p.url } catch (e) { await sleep(1500) } }
  throw new Error("WebView'e bağlanılamadı") }
const cdp = (method, params = {}, ms = 45000) => new Promise(r => { if (ws.readyState !== 1) return r({ kopuk: 1 }); const i = ++no; bek.set(i, r); setTimeout(() => { if (bek.delete(i)) r({ zaman: 1 }) }, ms); ws.send(JSON.stringify({ id: i, method, params })) });
async function ev(expr, ms) { const r = await cdp("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true, userGesture: true }, ms); if (r.zaman) return "ZAMAN AŞIMI"; if (r.kopuk) return "KOPTU (uygulama kapandı)"; if (r.result?.exceptionDetails) return "HATA " + (r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text).slice(0, 200); return r.result?.result?.value }
// eklenti çağrısı: başarı/hata ikisi de sonuç olarak döner, eski paketle karşılaştırılır
const cagir = (e, m, p = "{}", ms) => ev(`Capacitor.Plugins.${e}.${m}(${p}).then(v=>({tamam:v===undefined?null:v}),x=>({hata:String(x&&x.message||x),kod:x&&x.code||null}))`, ms);
const olay = ad => ev(`__olay.filter(o=>o[0]===${JSON.stringify(ad)}).map(o=>o[1])`);
const bekleOlay = async (ad, sn = 15) => { for (let i = 0; i < sn; i++) { const o = await olay(ad); if (Array.isArray(o) && o.length) return o; await sleep(1000) } return [] };
const ac = async () => { sh(`am start -W -n ${PKT}/.MainActivity`); await sleep(4000); return baglan() };
const IZIN = /resource-id="[^"]*permission_allow(_foreground_only)?_button"/, bildirim = (id, baslik) => sh(`am broadcast -a com.google.android.c2dm.intent.RECEIVE -n ${PKT}/com.google.firebase.iid.FirebaseInstanceIdReceiver --es google.message_id ${id} --es from 1 --es gcm.n.e 1 --es gcm.n.title '${baslik}' --es gcm.n.body 'deneme' --es gcm.n.android_channel_id kulis_deneme --es url /sohbet/42`);

async function kos(ad, apk) {
  const s = {}, k = async (isim, f) => { try { s[isim] = await f() } catch (e) { s[isim] = "HATA " + (e.message || e) } console.log(`  [${ad}] ${isim}: ${JSON.stringify(s[isim])?.slice(0, 420)}`);
    if (/KOPTU|ZAMAN AŞIMI/.test(JSON.stringify(s[isim]) || "")) { console.log(`  --- ${ad} ${isim} kayıt (odak ${odak()}, pid ${sh("pidof " + PKT).trim()})`); console.log(adb("logcat", "-d", "-b", "crash").split("\n").slice(-45).join("\n")); console.log(adb("logcat", "-d", "-b", "main,system").split("\n").filter(l => /kulistr|Capacitor|AndroidRuntime|ANR in|chromium|FirebaseMess|Permission/.test(l)).slice(-60).map(l => l.slice(0, 300)).join("\n")); resim(`${ad}-hata-${isim}`); sh(`am force-stop ${PKT}`); try { await ac() } catch (e) { console.log("yeniden açılamadı", e.message) } } };
  adb("uninstall", PKT); console.log(ad, "kurulum:", adb("install", "-r", apk).trim().split("\n").pop()); adb("logcat", "-b", "all", "-c");
  await k("acilis", async () => { const u = await ac(); return { u, odak: odak() } });
  await k("eklentiler", () => ev(`(Capacitor.PluginHeaders||[]).map(p=>p.name+":"+p.methods.map(m=>m.name+"/"+m.rtype).sort().join(",")).sort()`));
  await k("yerel_mi", () => ev(`[Capacitor.isNativePlatform(),Capacitor.getPlatform(),Capacitor.isPluginAvailable("InAppReview")]`));
  console.log(`  [${ad}] ilk olaylar: ${JSON.stringify(await ev("({n:__olay,hazir:document.readyState,w:performance.now()|0,ua:navigator.userAgent.match(/Chrome.[0-9]+/)[0]})"))}`);
  await k("App.getInfo", () => cagir("App", "getInfo"));
  await k("App.getState", () => cagir("App", "getState"));
  // bildirim izni (Android 13+ sorar), izin cevabı eklentiye geri dönmeli
  // önce "izin verme" (Android 13+): cevap doğru dönmeli, uygulama çökmemeli; sonra tekrar isteyip izin ver
  if (API >= 33) await k("bildirim_izni_ret", async () => { const once = await cagir("FirebaseMessaging", "checkPermissions", "{}", 8000); const p = cagir("FirebaseMessaging", "requestPermissions", "{}", 60000); await sleep(2500); const bas = await dokun(/resource-id="[^"]*permission_deny_button"/, 20); return { once, bas, cevap: await p, son: await cagir("FirebaseMessaging", "checkPermissions", "{}", 8000) } });
  await k("bildirim_izni", async () => { const p = cagir("FirebaseMessaging", "requestPermissions", "{}", 60000); await sleep(2500); let sordu = false; if (API >= 33) sordu = await dokun(IZIN, 20); return { sordu, cevap: await p, son: await cagir("FirebaseMessaging", "checkPermissions", "{}", 8000) } });
  await k("bildirim_kanali", async () => { const a = await cagir("FirebaseMessaging", "createChannel", `{id:"kulis_deneme",name:"Deneme",importance:4}`); const l = await cagir("FirebaseMessaging", "listChannels"); return { a, var: !!l?.tamam?.channels?.some(c => c.id === "kulis_deneme") } });
  await k("bildirim_adresi", async () => { const t = await cagir("FirebaseMessaging", "getToken", "{}", 60000); return t?.tamam?.token ? { uzun: t.tamam.token.length > 100 } : t });
  await k("bildirim_acikken", async () => { bildirim("m1" + ad, "Acikken"); const o = await bekleOlay("notificationReceived"); return o.map(x => ({ t: x.notification?.title, b: x.notification?.body, d: x.notification?.data?.url })) });
  await k("bildirim_arkada_ve_dokununca", async () => { sh("input keyevent KEYCODE_HOME"); await sleep(2500); bildirim("m2" + ad, "Arkadayken"); await sleep(5000); const geldi = /Arkadayken/.test(sh("dumpsys notification --noredact")); sh("cmd statusbar expand-notifications"); await sleep(2500); resim(ad + "-bildirim"); const bas = await dokun(/text="Arkadayken"/, 16); await sleep(4000); const o = await bekleOlay("notificationActionPerformed"); return { geldi, bas, odak: odak(), d: o.map(x => x.notification?.data?.url) } });
  sh("cmd statusbar collapse");
  await k("durum_degisimi", async () => (await olay("appStateChange")).length >= 2);
  await k("oturum", () => cagir("FirebaseAuthentication", "getCurrentUser"));
  for (const [isim, p] of [["google_giris", "{}"], ["google_giris_klasik", "{useCredentialManager:false}"]]) await k(isim, async () => { await ev(`(window.__g="bekliyor",Capacitor.Plugins.FirebaseAuthentication.signInWithGoogle(${p}).then(()=>__g="tamam",e=>__g=String(e&&e.message||e)),1)`); await sleep(12000); const od = odak(); resim(ad + "-" + isim); const ilk = await ev("__g"); for (let i = 0; i < 4 && !odak().startsWith(PKT); i++) { sh("input keyevent KEYCODE_BACK"); await sleep(2500) } return { ekran: od, ilk, geri_donunce: await ev("__g") } });
  await k("puanlama", () => cagir("InAppReview", "requestReview", "{}", 30000)); await sleep(1500);
  for (let i = 0; i < 3 && !odak().startsWith(PKT); i++) { sh("input keyevent KEYCODE_BACK"); await sleep(1500) }
  await k("foto_secici", async () => { await ev(`document.getElementById("foto").click()`); await sleep(5000); const o = odak(); resim(ad + "-foto"); for (let i = 0; i < 4 && !odak().startsWith(PKT); i++) { sh("input keyevent KEYCODE_BACK"); await sleep(1500) } return { ekran: o.split("/")[0], geri: odak().startsWith(PKT) } });
  for (const [isim, c] of [["mikrofon", "{audio:true}"], ["kamera", "{video:true}"]]) await k(isim, async () => { const p = ev(`navigator.mediaDevices.getUserMedia(${c}).then(s=>{const t=s.getTracks().map(t=>t.kind+":"+t.readyState);s.getTracks().forEach(t=>t.stop());return t},e=>"hata "+e.name)`, 60000); await sleep(2000); const sordu = await dokun(IZIN, 14); return { sordu, sonuc: await p } });
  // klavye: açılınca site bir kez küçülmeli (küçülmezse klavye sohbeti kapatır, iki kez küçülürse boşluk kalır), kapanınca eski boyuna dönmeli
  await k("klavye", async () => { const boy = () => ev("innerHeight"); const once = await boy(); await dokun(/class="android.widget.EditText"/, 16); await sleep(3500); const acik = "mInputShown=true"; const g = sh("dumpsys input_method").includes(acik), sonra = await boy(); resim(ad + "-klavye"); if (g) sh("input keyevent KEYCODE_BACK"); await sleep(2500); return { acildi: g, oran: Math.round(20 * sonra / once) / 20, dondu: (await boy()) === once } });
  await k("geri_tusu", async () => { await ev("__olay=__olay.filter(o=>o[0]!=='backButton')"); sh("input keyevent KEYCODE_BACK"); await sleep(1500); return { olay: (await olay("backButton")).length, acik: odak().startsWith(PKT) } });
  await k("site_linki", async () => { sh(`am start -a android.intent.action.VIEW -c android.intent.category.BROWSABLE -d https://kulistr.com/deneme ${PKT}`); return (await bekleOlay("appUrlOpen")).map(x => x.url) });
  await k("kayit_kaliyor", async () => { await ev(`localStorage.setItem("dnm","42")`); await sleep(3000); sh(`am force-stop ${PKT}`); await sleep(1500); await ac(); return ev(`localStorage.getItem("dnm")`) });
  // 5 kez sıfırdan aç: sayfa açılırken kurulan dinleyiciler her seferinde çalışıyor mu (hızlı açılışta yarış var mı)
  const tani = []; await k("dinleyici_5_acilis", async () => { let n = 0; for (let i = 0; i < 5; i++) { sh(`am force-stop ${PKT}`); await sleep(1200); await ac(); await sleep(2500); sh("input keyevent KEYCODE_BACK"); await sleep(2500); const o = await ev("__olay.map(x=>x[0])"); tani.push(o); if (o?.includes?.("backButton")) n++; } return n }); console.log(`  [${ad}] olaylar: ${JSON.stringify(tani)}`);
  await k("cikis", async () => { await ev(`(Capacitor.Plugins.App.exitApp(),1)`, 4000); await sleep(3000); return { kapandi: !odak().startsWith(PKT) } });
  await k("cokme_yok", async () => { const c = adb("logcat", "-d", "-b", "crash"); fs.writeFileSync(`${OUT}/api${API}-${ad}-cokme.txt`, c); return !c.includes(PKT) });
  await k("eksik_sinif_yok", async () => { const l = adb("logcat", "-d").split("\n").filter(x => /ClassNotFoundException|NoSuchMethodError|NoClassDefFoundError|NoSuchFieldError/.test(x) && /kulistr|capacitor|capawesome|firebase|credentials|play\.core/.test(x)); return l.slice(0, 4) });
  fs.writeFileSync(`${OUT}/api${API}-${ad}.json`, JSON.stringify(s, null, 1)); return s }

adb("root"); await sleep(3000); adb("wait-for-device"); sh("settings put global window_animation_scale 0"); sh("input keyevent 82");
console.log(`SONUC api${API} webview:`, (sh("dumpsys webviewupdate").match(/Current WebView package[^\n]*/) || [""])[0]);
const e = await kos("eski", ESKI), y = await kos("yeni", YENI);
// mutlaka sağlanması gerekenler (iki pakette de aynı şekilde bozuksa fark etmeyiz diye)
const sart = { yerel_mi: v => v?.[0] === true && v?.[2] === true, eklentiler: v => ["App:", "FirebaseAuthentication:", "FirebaseMessaging:", "InAppReview:"].every(a => v?.some?.(x => x.startsWith(a))),
  bildirim_izni_ret: v => v?.once?.tamam?.receive === "prompt" && v.bas && v.cevap?.tamam?.receive === "prompt-with-rationale", bildirim_izni: v => v?.cevap?.tamam?.receive === "granted" && (API < 33 || v.sordu), bildirim_kanali: v => v?.var || API < 26, bildirim_acikken: v => v?.[0]?.t === "Acikken" && v[0].d === "/sohbet/42", bildirim_arkada_ve_dokununca: v => v?.geldi && v.d?.[0] === "/sohbet/42",
  google_giris_klasik: v => /12501/.test(v?.geri_donunce || "") && /com.google.android.gms/.test(v?.ekran || ""), foto_secici: v => v?.ekran && !v.ekran.startsWith(PKT) && v.geri, mikrofon: v => v?.sordu && Array.isArray(v.sonuc), kamera: v => v?.sordu, geri_tusu: v => v?.olay === 1 && v.acik,
  site_linki: v => v?.includes?.("https://kulistr.com/deneme"), klavye: v => v?.acildi && v.oran >= .55 && v.oran <= .8 && v.dondu, kayit_kaliyor: v => v === "42", dinleyici_5_acilis: v => v >= 4, cikis: v => v?.kapandi, durum_degisimi: v => v === true, oturum: v => v?.tamam && v.tamam.user === null, cokme_yok: v => v === true, eksik_sinif_yok: v => Array.isArray(v) && !v.length };
// Google'ın kendi hata metninde sınıf adı geçiyor, sıkıştırınca kısalıyor ("Missing Feature{" -> "Missing d{"). Site bu metne bakmıyor (kulis-db.js capGoogleCred), aynı say.
// 10 "Caller not whitelisted" ile 16 "Cannot find a matching credential": hesapsız emülatörde Play Hizmetleri açıldıktan sonra zamanla 10'dan 16'ya dönüyor, paketle ilgisi yok.
// bildirim adresi Google sunucusundan geliyor, emülatörde bazen AUTHENTICATION_FAILED dönüyor: iki pakette de olabilir, farkı sıkıştırmadan saymıyoruz.
const duz = v => JSON.stringify(v)?.replace(/Missing \w+\{/g, "Missing X{").replace(/one tap: 1[06]: [^"]*/g, "one tap: X").replace(/java\.util[^"]*AUTHENTICATION_FAILED/g, "GECICI");
// eski pakette de birebir aynı takılma: emülatör sorunu, sıkıştırmadan değil. Bunlarda ise mazeret yok:
const zorunlu = ["yerel_mi", "eklentiler", "bildirim_izni", "bildirim_izni_ret", "bildirim_kanali", "mikrofon", "kamera", "kayit_kaliyor", "cokme_yok", "eksik_sinif_yok"];
let kaldi = 0, atla = 0; for (const a of Object.keys(y)) { const gec = [e[a], y[a]].some(v => duz(v)?.includes("GECICI")), ayni = duz(e[a]) === duz(y[a]) || (a === "bildirim_adresi" && gec) || a === "dinleyici_5_acilis", tamam = !sart[a] || !!sart[a](y[a]); const ikisi = sart[a] && !tamam && JSON.stringify(e[a]) === JSON.stringify(y[a]) && !zorunlu.includes(a), gecti = ikisi || (sart[a] ? tamam : ayni); if (!gecti) kaldi++; if (ikisi) atla++; console.log(`SONUC api${API} ${a}: ${ikisi ? "ATLANDI (eski pakette de aynı)" : gecti ? "GECTI" : "KALDI"}${ayni ? "" : ` (fark) eski=${JSON.stringify(e[a])?.slice(0, 300)} yeni=${JSON.stringify(y[a]).slice(0, 300)}`}${tamam ? "" : ` (şart sağlanmadı) ${JSON.stringify(y[a]).slice(0, 300)}`}`) }
console.log(`SONUC api${API} TOPLAM: ${Object.keys(y).length - kaldi}/${Object.keys(y).length} ${kaldi ? "KALDI" : "GECTI"}${atla ? ` (${atla} adım emülatörde ölçülemedi)` : ""}`); process.exit(kaldi ? 1 : 0);
