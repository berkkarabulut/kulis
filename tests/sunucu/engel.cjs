// Engel aynası (23 Aralık 2026, emülatörde): engelleyince users/{engellenen}/engelleyen/{engelleyen} yazılıyor, engel kalkınca siliniyor mu;
// engellenen gerçek fotoğrafa ve yoruma sunucudan da ulaşamıyor mu; hesap silinince kayıt kalıyor mu.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,database,functions --project kulis-1647d "node tests/sunucu/engel.cjs"
process.env.FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099"; process.env.FIREBASE_DATABASE_EMULATOR_HOST="127.0.0.1:9000";
const path=require("path"), admin=require(path.join(__dirname,"../../functions/node_modules/firebase-admin"));
admin.initializeApp({projectId:"kulis-1647d",databaseURL:"https://kulis-1647d-default-rtdb.europe-west1.firebasedatabase.app"}); const db=admin.firestore();
const P="kulis-1647d"; const sorun=[]; const k=(ad,ok,not="")=>{console.log((ok?"✅ ":"❌ ")+ad+(not&&!ok?" — "+not:""));if(!ok)sorun.push(ad)};
(async()=>{
  const A="aylaUid0000000000000000000a", B="mertUid0000000000000000000b", C="canUid00000000000000000000c";
  for(const u of [A,B,C]){await admin.auth().createUser({uid:u,email:u.slice(0,7).toLowerCase()+"@ornek.com",emailVerified:true}).catch(()=>{});await db.doc(`users/${u}`).set({n:u.slice(0,6),g:"Erkek"})}
  const tok=async uid=>{const r=await fetch(`http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=x`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token:await admin.auth().createCustomToken(uid),returnSecureToken:true})});return (await r.json()).idToken};
  const fn=async(ad,uid,data)=>{const r=await fetch(`http://127.0.0.1:5001/${P}/europe-west1/${ad}`,{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+await tok(uid)},body:JSON.stringify({data:data||{}})});return r.json()};
  const var_=async p=>(await db.doc(p).get()).exists, olana=async(p,ist)=>{for(let i=0;i<60;i++){if(await var_(p)===ist)return true;await new Promise(r=>setTimeout(r,250))}return false};
  await db.doc("posts/pA00000000000001").set({uid:A,t:"adıyla yazılmış itiraf",cat:"kimse",r:{},cm:0,ts:1});
  await db.doc("posts/pX00000000000001").set({uid:"anon",anon:true,t:"anonim itiraf metni",cat:"kimse",r:{},cm:0,ts:1}); await db.doc("anonOwners/pX00000000000001").set({uid:A});
  await db.doc(`perde/${A}_${B}`).set({members:[A,B],by:A,status:"acik",ts:1});
  let r=await fn("perdeFoto",B,{uid:A}); k("Engel yokken perdesi açık kişinin fotoğrafı istenebiliyor",!!r.result,JSON.stringify(r));
  await db.doc(`users/${A}/blocks/${B}`).set({ts:1});
  k("Engelleyince ayna kaydı yazılıyor",await olana(`users/${B}/engelleyen/${A}`,true));
  k("Engelleyenin kendisine kayıt düşmüyor",!(await var_(`users/${A}/engelleyen/${B}`)));
  r=await fn("perdeFoto",B,{uid:A}); k("Engellenen, gerçek fotoğrafı alamıyor",!!r.error,JSON.stringify(r));
  r=await fn("anonimYorum",B,{pid:"pA00000000000001",t:"anonim yorum denemesi"}); k("Engellenen, adıyla yazılan itirafa anonim yorum yazamıyor",!!r.error,JSON.stringify(r));
  r=await fn("anonimYorum",B,{pid:"pX00000000000001",t:"anonim yorum denemesi"}); k("Anonim itirafta engel hata vermiyor (yazar ele verilmez)",!!(r.result&&r.result.id),JSON.stringify(r));
  r=await fn("anonimYorum",C,{pid:"pA00000000000001",t:"anonim yorum denemesi"}); k("Engellenmeyen yorum yazıyor",!!(r.result&&r.result.id),JSON.stringify(r));
  await db.doc(`users/${A}/blocks/${B}`).delete(); k("Engel kalkınca ayna kaydı siliniyor",await olana(`users/${B}/engelleyen/${A}`,false));
  const bl=db.doc(`users/${A}/blocks/${B}`); for(let i=0;i<4;i++){await bl.set({ts:i});await bl.delete()} await bl.set({ts:9}); k("Hızlı aç kapa: son durum doğru (engelli)",await olana(`users/${B}/engelleyen/${A}`,true)); await new Promise(r=>setTimeout(r,3000)); k("Biraz sonra da doğru",await var_(`users/${B}/engelleyen/${A}`));
  await db.doc(`users/${C}/blocks/${A}`).set({ts:1}); await olana(`users/${A}/engelleyen/${C}`,true);
  await db.doc(`users/${A}`).delete(); k("Hesap silinince engelledikleri ve engelleyenleri kayıtlardan kalkıyor",await olana(`users/${B}/engelleyen/${A}`,false)&&await olana(`users/${A}/engelleyen/${C}`,false)&&await olana(`users/${A}/blocks/${B}`,false));
  console.log(sorun.length?"SORUN: "+sorun.length:"HEPSİ TEMİZ"); process.exit(sorun.length?1:0);
})().catch(e=>{console.error(e);process.exit(2)});
