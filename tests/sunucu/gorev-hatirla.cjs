// 19:40 işindeki kurucu görevi hatırlatması (emülatörde): 3 farklı gün itiraf görevi bitmemişse, dün yazmış ama bugün yazmamış üyeye gider. Gerçek bildirim gitmez.
process.env.FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099"; process.env.FIREBASE_DATABASE_EMULATOR_HOST="127.0.0.1:9000";
process.env.GCLOUD_PROJECT="kulis-1647d"; process.env.FIREBASE_CONFIG=JSON.stringify({projectId:"kulis-1647d"});
const path=require("path"),admin=require(path.join(__dirname,"../../functions/node_modules/firebase-admin"));
const F=require(path.join(__dirname,"../../functions/index.js")),db=admin.firestore(),T=admin.firestore.Timestamp;
const giden=[];Object.getPrototypeOf(admin.messaging()).sendEachForMulticast=async m=>{giden.push(m);return {successCount:m.tokens.length,failureCount:0,responses:m.tokens.map(()=>({success:true}))}};
let hata=0;const k=(ad,ok,not="")=>{console.log((ok?"✅ ":"❌ ")+ad+(!ok&&not!==""?" — "+not:""));if(!ok)hata++};
setTimeout(()=>{console.error("❌ 3 dakikada bitmedi");process.exit(1)},180e3);
(async()=>{
  const now=Date.now(),U={bir:[1],iki:[1,5],uc:[1,4,9],bugun:[0,1],onceki:[2,3]},metin=u=>JSON.stringify(giden.filter(m=>m.tokens.includes("tok_"+u)).map(m=>m.data||m));
  await db.doc("config/genel").set({acilis:true});
  for(const [u,g] of Object.entries(U)){await db.doc("users/gh_"+u).set({n:u,lastSeen:T.now(),createdAt:T.now()});await db.doc(`users/gh_${u}/push/tok_${u}`).set({ua:"kulis-app Android"});
    for(const i of g)await db.collection("posts").add({uid:"gh_"+u,t:"yeterince uzun bir deneme itirafı yazısı",ts:T.fromMillis(now-i*864e5)})}
  await F.senYokken.run({});
  k("1 gün yazana 2/3 çağrısı gidiyor",/Bugün de yaz, 2\/3 gün olsun/.test(metin("bir")),metin("bir"));
  k("Aralıklı 2 gün yazana 2/3 yazıyor",/2\/3 gündesin/.test(metin("iki")),metin("iki"));
  k("3 farklı günü bitirene gitmiyor",metin("uc")==="[]",metin("uc"));k("Bugün yazana gitmiyor",metin("bugun")==="[]",metin("bugun"));k("Dün yazmayana gitmiyor",metin("onceki")==="[]",metin("onceki"));
  k("Seri kelimesi kalmadı",!/seri/i.test(metin("bir")+metin("iki")));const n=giden.length;await F.senYokken.run({});k("Aynı gün ikinci kez gitmiyor",giden.length===n,String(giden.length-n));
  console.log(hata?`\n${hata} SORUN`:"\nHEPSİ TEMİZ");process.exit(hata?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
