// Sahip / yönetici / moderatör ayrımı (emülatörde): sunucu fonksiyonlarında sahibe özel işlemler.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,database,functions --project kulis-1647d "node tests/sunucu/yetki.cjs"
process.env.FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099"; process.env.FIREBASE_DATABASE_EMULATOR_HOST="127.0.0.1:9000";
const path=require("path"), admin=require(path.join(__dirname,"../../functions/node_modules/firebase-admin"));
admin.initializeApp({projectId:"kulis-1647d",databaseURL:"https://kulis-1647d-default-rtdb.europe-west1.firebasedatabase.app"}); const db=admin.firestore();
const P="kulis-1647d"; const sorun=[]; const k=(ad,ok,not="")=>{console.log((ok?"✅ ":"❌ ")+ad+(not&&!ok?" — "+not:""));if(!ok)sorun.push(ad)};
(async()=>{
  const SAHIP="sahipUid0000000000000000001", YON="yonUid000000000000000000001", MOD="modUid000000000000000000001", A="aliUid00000000000000000000a";
  await db.doc("config/admins").set({uids:[SAHIP]}); await db.doc("config/mods").set({uids:[YON]}); await db.doc("config/moderators").set({uids:[MOD]});
  for(const u of [SAHIP,YON,MOD,A]){await admin.auth().createUser({uid:u,email:u.slice(0,8).toLowerCase()+"@ornek.com",emailVerified:true}).catch(()=>{});await db.doc(`users/${u}`).set({n:u.slice(0,6),g:"Erkek"})}
  const tok=async uid=>{const r=await fetch(`http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=x`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token:await admin.auth().createCustomToken(uid),returnSecureToken:true})});return (await r.json()).idToken};
  const fn=async(ad,uid,data)=>{const r=await fetch(`http://127.0.0.1:5001/${P}/europe-west1/${ad}`,{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+await tok(uid)},body:JSON.stringify({data})});return r.json()};
  const red=r=>!!(r&&r.error&&/PERMISSION/.test(r.error.status||""));
  let r=await fn("duyuruGonder",YON,{hedef:"herkes",metin:"herkese deneme",kanal:"bildirim"}); k("Yönetici herkese duyuru gönderebilir",r.result&&!r.error,JSON.stringify(r));
  r=await fn("duyuruGonder",MOD,{hedef:"herkes",metin:"herkese deneme",kanal:"bildirim"}); k("Moderatör herkese duyuru gönderemez",red(r),JSON.stringify(r));
  r=await fn("duyuruGonder",YON,{hedef:"kisi",uid:A,metin:"kişiye deneme",kanal:"bildirim"}); k("Yönetici bir kişiye duyuru gönderebilir",r.result&&!r.error,JSON.stringify(r));
  r=await fn("duyuruGonder",SAHIP,{hedef:"herkes",metin:"herkese deneme",kanal:"bildirim"}); k("Sahip herkese duyuru gönderebilir",r.result&&!r.error,JSON.stringify(r));
  r=await fn("mailDeneme",YON,{}); k("Yönetici mail denemesine yetkili",!red(r),JSON.stringify(r));
  r=await fn("mailDeneme",SAHIP,{}); k("Sahip mail denemesine yetkili (ayar yoksa 'ayarsiz')",!red(r),JSON.stringify(r));
  r=await fn("adminAppCheck",YON,{zorla:true}); k("Yönetici bot korumasını değiştirebilir",!red(r),JSON.stringify(r));
  r=await fn("adminAppCheck",YON,{}); k("Yönetici bot koruması durumunu okuyabilir",!red(r),JSON.stringify(r));
  r=await fn("adminAppCheck",SAHIP,{zorla:false}); k("Sahip bot korumasını değiştirebilir",!red(r),JSON.stringify(r));
  r=await fn("banla",MOD,{uid:A,reason:"Spam / reklam"}); k("Moderatör sebepli ban atabilir",r.result&&r.result.ok,JSON.stringify(r));
  const b=await db.doc(`bans/${A}`).get(); k("Ban sebebi ve banlayan kayda geçti",b.exists&&b.data().reason==="Spam / reklam"&&b.data().by===MOD,JSON.stringify(b.data()));
  r=await fn("banla",YON,{uid:MOD,reason:"x"}); k("Ekip üyesi banlanamaz",!!(r.error),JSON.stringify(r));
  console.log(sorun.length?"SORUN: "+sorun.length:"HEPSİ TEMİZ"); process.exit(sorun.length?1:0);
})().catch(e=>{console.error(e);process.exit(2)});
