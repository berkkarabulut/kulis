// Sahne yolculuğu (emülatörde): alkış hesabı, günlük sınırlar, basamak profilde.
process.env.FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099"; process.env.FIREBASE_DATABASE_EMULATOR_HOST="127.0.0.1:9000";
const path=require("path"), admin=require(path.join(__dirname,"../../functions/node_modules/firebase-admin"));
admin.initializeApp({projectId:"kulis-1647d",databaseURL:"https://kulis-1647d-default-rtdb.europe-west1.firebasedatabase.app"}); const db=admin.firestore();
const P="kulis-1647d"; const sorun=[]; const k=(ad,ok,not="")=>{console.log((ok?"✅ ":"❌ ")+ad+(not&&!ok?" — "+not:""));if(!ok)sorun.push(ad)};
(async()=>{
  const A="sahneUid000000000000000000a", B="sahneUid000000000000000000b";
  for(const u of [A,B]){await admin.auth().createUser({uid:u,email:u.slice(0,9).toLowerCase()+u.slice(-1)+"@ornek.com",emailVerified:true}).catch(()=>{});await db.doc(`users/${u}`).set({n:u.slice(0,6),g:"Erkek"})}
  const T=admin.firestore.Timestamp.fromMillis(Date.now()-3600e3);
  // aynı gün 4 itiraf: sadece 2'si sayılır; bir itirafta 50 tepki: 30'u sayılır
  for(let i=0;i<4;i++)await db.doc(`posts/sp${i}`).set({uid:A,t:"itiraf metni burada uzun",cat:"kimse",r:i===0?{bende:50}:{bende:2},cm:0,ts:T});
  await db.doc(`chats/${A}_${B}`).set({members:[A,B],status:"open",n:8});
  await db.doc(`chats/${A}_x`).set({members:[A,"x"],status:"wait",n:9});
  const tok=async uid=>{const r=await fetch(`http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=x`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token:await admin.auth().createCustomToken(uid),returnSecureToken:true})});return (await r.json()).idToken};
  const fn=async(ad,uid,data)=>{const h={"Content-Type":"application/json"};if(uid)h.Authorization="Bearer "+await tok(uid);const r=await fetch(`http://127.0.0.1:5001/${P}/europe-west1/${ad}`,{method:"POST",headers:h,body:JSON.stringify({data:data||{}})});return r.json()};
  let r=await fn("sahneDurum",null); k("Giriş yapmadan hesaplanmaz",!!(r&&r.error));
  r=await fn("sahneDurum",A); const d=r.result||{};
  k("İtiraf: aynı gün en fazla 2 sayılır",d.parca&&d.parca.itiraf===2,JSON.stringify(d));
  k("Tepki: bir itirafta en fazla 30",d.parca&&d.parca.tepki===36,JSON.stringify(d));
  k("Sadece açık ve en az 6 mesajlı sohbet sayılır",d.parca&&d.parca.sohbet===1,JSON.stringify(d));
  k("Alkış doğru: 10 + 30 + 20 + 36 = 96",d.alkis===96,JSON.stringify(d));
  k("Basamak Seyirci (0)",d.b===0);
  const r2=await fn("sahneDurum",A); k("Aynı gün tekrar çağırınca gün sayısı artmaz",r2.result&&r2.result.parca.gun===1,JSON.stringify(r2));
  await db.doc(`users/${A}/private/sahne`).set({gunSay:30,sonGun:"2000-01-01"},{merge:true});
  const r3=await fn("sahneDurum",A); k("Yeni gün sayılır ve basamak yükselir (Oyuncu)",r3.result&&r3.result.parca.gun===31&&r3.result.b===2,JSON.stringify(r3));
  k("Basamak profile yazıldı",(await db.doc(`users/${A}`).get()).data().sahne===2);
  await db.doc(`users/${A}/private/sahne`).set({gunSay:0,sonGun:"1999-01-01"},{merge:true});
  const r4=await fn("sahneDurum",A); k("Basamak düşmez",r4.result&&r4.result.b===2,JSON.stringify(r4));
  console.log(sorun.length?"SORUN: "+sorun.length:"HEPSİ TEMİZ"); process.exit(sorun.length?1:0);
})().catch(e=>{console.error(e);process.exit(2)});
