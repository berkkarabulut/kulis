// Kulis FM dinleyici sayacı (emülatörde): RTDB kuralları + adminFmDinleyen.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,database,functions --project kulis-1647d "node tests/sunucu/fm-dinleyen.cjs"
process.env.FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099"; process.env.FIREBASE_DATABASE_EMULATOR_HOST="127.0.0.1:9000";
const path=require("path"), admin=require(path.join(__dirname,"../../functions/node_modules/firebase-admin"));
const RTDB="https://kulis-1647d-default-rtdb.europe-west1.firebasedatabase.app";
admin.initializeApp({projectId:"kulis-1647d",databaseURL:RTDB}); const db=admin.firestore();
const P="kulis-1647d"; const sorun=[]; const k=(ad,ok,not="")=>{console.log((ok?"✅ ":"❌ ")+ad+(not&&!ok?" — "+not:""));if(!ok)sorun.push(ad)};
const NS="kulis-1647d-default-rtdb";
(async()=>{
  const ADM="adminUid0000000000000000001", A="aliUid00000000000000000000a", B="ayseUid0000000000000000000b", C="canUid00000000000000000000c";
  await db.doc("config/admins").set({uids:[ADM]});
  for(const u of [A,B,C,ADM]) await admin.auth().createUser({uid:u,email:u.slice(0,6)+"@ornek.com",emailVerified:true}).catch(()=>{});
  await admin.auth().createUser({uid:"dogrusuzUid00000000000000x",email:"dg@ornek.com",emailVerified:false}).catch(()=>{});
  const tok=async uid=>{const r=await fetch(`http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=x`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token:await admin.auth().createCustomToken(uid),returnSecureToken:true})});return (await r.json()).idToken};
  const rt=async(uid,yol,yontem,veri)=>{const t=await tok(uid);const r=await fetch(`http://127.0.0.1:9000/${yol}.json?ns=${NS}&auth=${t}`,{method:yontem,headers:{"Content-Type":"application/json"},body:veri===undefined?undefined:JSON.stringify(veri)});return r.status};
  const simdi={".sv":"timestamp"};
  k("Üye kendi dinleme kaydını yazabiliyor",await rt(A,`fmDinle/${A}/cihaz1`,"PUT",simdi)===200);
  k("Aynı üye ikinci cihazdan da yazabiliyor",await rt(A,`fmDinle/${A}/cihaz2`,"PUT",simdi)===200);
  k("Başka üye yazabiliyor",await rt(B,`fmDinle/${B}/x`,"PUT",simdi)===200);
  k("Başkasının yerine yazamıyor",await rt(C,`fmDinle/${A}/sahte`,"PUT",simdi)!==200);
  k("E-postası doğrulanmamış yazamıyor",await rt("dogrusuzUid00000000000000x",`fmDinle/dogrusuzUid00000000000000x/a`,"PUT",simdi)!==200);
  k("Sayı dışında veri yazılamıyor",await rt(C,`fmDinle/${C}/a`,"PUT",{x:1})!==200);
  k("Gelecek zaman yazılamıyor",await rt(C,`fmDinle/${C}/a`,"PUT",Date.now()+3600e3)!==200);
  k("Uzun cihaz kimliği reddediliyor",await rt(C,`fmDinle/${C}/${"x".repeat(30)}`,"PUT",simdi)!==200);
  k("Üye (doğrulanmış) dinleyen listesini okuyabiliyor",await rt(A,`fmDinle`,"GET")===200);
  k("E-postası doğrulanmamış listeyi okuyamıyor",await rt("dogrusuzUid00000000000000x",`fmDinle`,"GET")!==200);
  // eski (6 saati geçmiş) kayıt sayılmaz
  await admin.database().ref(`fmDinle/${C}/eski`).set(Date.now()-7*36e5);
  const cagir=async uid=>{const r=await fetch(`http://127.0.0.1:5001/${P}/europe-west1/adminFmDinleyen`,{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+await tok(uid)},body:JSON.stringify({data:{}})});return r.json()};
  const y=await cagir(A); k("Normal üye sayıyı göremiyor",!!(y.error&&/PERMISSION/.test(y.error.status)),JSON.stringify(y));
  const r1=await cagir(ADM); k("Yönetici sayıyı görüyor: 2 kişi, 3 cihaz (eski kayıt hariç)",r1.result&&r1.result.kisi===2&&r1.result.cihaz===3,JSON.stringify(r1));
  k("Kimin dinlediği dönmüyor, sadece sayı",r1.result&&Object.keys(r1.result).sort().join(",")==="cihaz,kisi,ts",JSON.stringify(r1.result));
  k("Üye durunca kaydını silebiliyor",await rt(A,`fmDinle/${A}/cihaz1`,"DELETE")===200);
  await rt(A,`fmDinle/${A}/cihaz2`,"DELETE");
  const r2=await cagir(ADM); k("Durunca sayı düşüyor: 1 kişi",r2.result&&r2.result.kisi===1,JSON.stringify(r2));
  // --- kim dinliyor (14 Aralık 2026): doğrulanmış herkes fmDinle'yi canlı okuyabilir ---
  const bekleDurum=async(uid,ist,ms=15000)=>{const son=Date.now()+ms;let d;while(Date.now()<son){d=await rt(uid,`fmDinle`,"GET");if(ist(d))return d;await new Promise(r=>setTimeout(r,500))}return d};
  k("Yönetici (sayıyı bir kez sorduktan sonra) dinleyen listesini okuyabiliyor",(await bekleDurum(ADM,d=>d===200))===200);
  k("Başka üye de listeyi okuyabiliyor",await rt(B,`fmDinle`,"GET")===200);
  k("Üye yetki listesini okuyamıyor",await rt(A,`fmYetki`,"GET")!==200);
  k("Üye kendine yetki yazamıyor",await rt(A,`fmYetki/${A}`,"PUT",true)!==200);
  const MODR="modUid000000000000000000000m", YON="yonUid000000000000000000000y";
  for(const u of [MODR,YON]) await admin.auth().createUser({uid:u,email:u.slice(0,6)+"@ornek.com",emailVerified:true}).catch(()=>{});
  await db.doc("config/moderators").set({uids:[MODR]});
  await db.doc("config/mods").set({uids:[YON]});
  k("Yönetici (config/mods) rol yazılınca listeyi okuyabiliyor",(await bekleDurum(YON,d=>d===200))===200);
  k("Moderatör de listeyi okuyabiliyor",await rt(MODR,`fmDinle`,"GET")===200);
  const liste=await (async()=>{const t=await tok(ADM);return (await fetch(`http://127.0.0.1:9000/fmDinle.json?ns=${NS}&auth=${t}`)).json()})();
  k("Okunan listede kimin dinlediği var (uid)",liste&&typeof liste==="object"&&!!liste[B],JSON.stringify(liste));
  await db.doc("config/mods").set({uids:[]});
  k("Sahip yöneticilikten çıkan biri yüzünden yetkisini kaybetmiyor",await rt(ADM,`fmDinle`,"GET")===200);
  // eski ayarlar bozulmadı: config/genel'e fm yazma kuralı
  console.log(sorun.length?"SORUN: "+sorun.length:"HEPSİ TEMİZ"); process.exit(sorun.length?1:0);
})().catch(e=>{console.error(e);process.exit(2)});
