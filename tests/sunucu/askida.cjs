// Hesabımı askıya al / aç (emülatörde): fonksiyonlar doğru işaretleri koyup kaldırıyor mu, başkası kullanabiliyor mu.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,database,functions --project kulis-1647d "node tests/sunucu/askida.cjs"
process.env.FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099"; process.env.FIREBASE_DATABASE_EMULATOR_HOST="127.0.0.1:9000";
const path=require("path"), admin=require(path.join(__dirname,"../../functions/node_modules/firebase-admin"));
admin.initializeApp({projectId:"kulis-1647d",databaseURL:"https://kulis-1647d-default-rtdb.europe-west1.firebasedatabase.app"}); const db=admin.firestore();
const P="kulis-1647d"; const sorun=[]; const k=(ad,ok,not="")=>{console.log((ok?"✅ ":"❌ ")+ad+(not&&!ok?" — "+not:""));if(!ok)sorun.push(ad)};
(async()=>{
  const A="askiUid0000000000000000000a", B="bobUid000000000000000000000b";
  for(const u of [A,B]){await admin.auth().createUser({uid:u,email:u.slice(0,8).toLowerCase()+"@ornek.com",emailVerified:true}).catch(()=>{});await db.doc(`users/${u}`).set({n:u.slice(0,6),g:"Erkek"})}
  await db.doc("posts/pa1").set({uid:A,t:"adıyla yazılmış itiraf metni",cat:"kimse",r:{},cm:0,ts:1});
  await db.doc("posts/pb1").set({uid:B,t:"başkasının itirafı burada",cat:"kimse",r:{},cm:0,ts:1});
  await db.doc("posts/pan").set({uid:"anon",anon:true,t:"anonim itiraf metni burada",cat:"kimse",r:{},cm:0,ts:1});
  await db.doc(`users/${A}/anon/pan`).set({ts:1});
  await db.doc("posts/pb1/comments/cmA").set({uid:"anon",anon:true,t:"anonim yorum",ts:1});
  await db.doc(`users/${A}/anonCm/cmA`).set({pid:"pb1",ts:1});
  await db.doc(`users/${A}/push/t1`).set({token:"x"});
  const tok=async uid=>{const r=await fetch(`http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=x`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token:await admin.auth().createCustomToken(uid),returnSecureToken:true})});return (await r.json()).idToken};
  const fn=async(ad,uid,data)=>{const h={"Content-Type":"application/json"};if(uid)h.Authorization="Bearer "+await tok(uid);const r=await fetch(`http://127.0.0.1:5001/${P}/europe-west1/${ad}`,{method:"POST",headers:h,body:JSON.stringify({data:data||{}})});return r.json()};
  const g=async p=>(await db.doc(p).get());

  let r=await fn("hesapAskiya",null); k("Giriş yapmadan askıya alınamaz",!!(r&&r.error),JSON.stringify(r));
  r=await fn("hesapAskiya",A); k("Askıya alma çalışır",r.result&&r.result.ok,JSON.stringify(r));
  k("Profilde askida işareti var",(await g(`users/${A}`)).data().askida===true);
  k("askida/ listesine eklendi",(await g(`askida/${A}`)).exists);
  k("Adıyla yazdığı itiraf işaretlendi",(await g("posts/pa1")).data().askida===true);
  k("Anonim itirafı işaretlendi",(await g("posts/pan")).data().askida===true);
  k("Anonim yorumu işaretlendi",(await g("posts/pb1/comments/cmA")).data().askida===true);
  k("Başkasının itirafına dokunulmadı",(await g("posts/pb1")).data().askida===undefined);
  k("Telefon bildirim kaydı silindi",!(await g(`users/${A}/push/t1`)).exists);
  k("Hiçbir itiraf silinmedi",(await g("posts/pa1")).exists&&(await g("posts/pan")).exists);
  k("B askıda değil",!(await g(`askida/${B}`)).exists);

  r=await fn("hesapAc",A); k("Hesabı açma çalışır",r.result&&r.result.ok,JSON.stringify(r));
  k("Profildeki işaret kalktı",(await g(`users/${A}`)).data().askida===undefined);
  k("askida/ listesinden çıktı",!(await g(`askida/${A}`)).exists);
  k("İtiraf işaretleri kalktı",(await g("posts/pa1")).data().askida===undefined&&(await g("posts/pan")).data().askida===undefined);
  k("Yorum işareti kalktı",(await g("posts/pb1/comments/cmA")).data().askida===undefined);
  k("İtiraf metinleri yerinde",(await g("posts/pa1")).data().t==="adıyla yazılmış itiraf metni");
  console.log(sorun.length?"SORUN: "+sorun.length:"HEPSİ TEMİZ"); process.exit(sorun.length?1:0);
})().catch(e=>{console.error(e);process.exit(2)});
